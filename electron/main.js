"use strict";

const path = require("path");
const { readFileSync, mkdirSync, writeFileSync, rmSync } = require("fs");
const { app, BrowserWindow, WebContentsView, Menu, shell, dialog, ipcMain, session, Tray } = require("electron");
const http = require("http");
const { applyMagicMapLanguage } = require("./magicMapLanguage");
const magicGerman = require("./magic-map-de.json");

// ---------------------------------------------------------------------------
// Подготовка окружения ДО запуска сервера.
// Сервер (../server.js) читает config.js, который смотрит на эти переменные.
// ---------------------------------------------------------------------------

// Данные пишем в userData (это writable-каталог пользователя), а не рядом с
// кодом — внутри установленного приложения исходники доступны только на чтение.
const dataDir = path.join(app.getPath("userData"), "data");
process.env.MTR_DATA_DIR = dataDir;
process.env.MTR_BIND_HOST = "127.0.0.1";

// PORT=0 → ОС сама выберет свободный порт, конфликтов с чужими процессами нет.
if (process.env.PORT === undefined) {
  process.env.PORT = "0";
}

const isDev = !app.isPackaged;

// Имя приложения и AppUserModelID (Windows). Без явного AUMID системные
// уведомления показывают источник как "electron.app…"/имя exe вместо
// названия приложения — из-за этого в заголовке всплывашки было "electronapp".
// AUMID должен совпадать с appId сборки (electron-builder регистрирует его
// у ярлыка с именем "MTR Schedule Manager").
app.setName("MTR Schedule Manager");
if (process.platform === "win32") {
  app.setAppUserModelId("eu.georail.schedule");
}

let mainWindow = null;
let appView = null; // WebContentsView с самим приложением (под панелью заголовка)
let serverPort = null;
let serverInstance = null;
let backgroundEnabled = false;
let quitting = false;
let hiddenAtLogin = false;
let tray = null;
const backgroundArg = "--background";
const linuxStartupFile = path.join(
  path.isAbsolute(process.env.XDG_CONFIG_HOME || "") ? process.env.XDG_CONFIG_HOME : path.join(app.getPath("home"), ".config"),
  "autostart", "mtr-schedule-manager.desktop"
);
const loginOptions = process.platform === "win32" ? { args: [backgroundArg] } : {};
const supportsAutostart = app.isPackaged && ["win32", "darwin", "linux"].includes(process.platform);

function autostartEnabled() {
  if (!supportsAutostart) return false;
  if (process.platform !== "linux") {
    const status = app.getLoginItemSettings(loginOptions);
    return status.openAtLogin && (process.platform !== "win32" || status.executableWillLaunchAtLogin);
  }
  try {
    const entry = readFileSync(linuxStartupFile, "utf8");
    return /^Exec=/m.test(entry) && !/^Hidden=true\s*$/m.test(entry);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return false;
  }
}

function setAutostart(enabled) {
  if (process.platform !== "linux") {
    app.setLoginItemSettings({ ...loginOptions, openAtLogin: enabled });
  } else if (enabled) {
    const executable = process.env.APPIMAGE || process.execPath;
    const escaped = executable.replace(/%/g, "%%").replace(/["`$\\]/g, "\\$&").replace(/\\/g, "\\\\");
    mkdirSync(path.dirname(linuxStartupFile), { recursive: true });
    writeFileSync(linuxStartupFile, `[Desktop Entry]\nType=Application\nName=MTR Schedule Manager\nExec="${escaped}" ${backgroundArg}\n`);
  } else {
    rmSync(linuxStartupFile, { force: true });
  }
}

function applyBackgroundMode(enabled) {
  backgroundEnabled = enabled;
  appView?.webContents.setBackgroundThrottling(!enabled);
  if (!enabled) {
    tray?.destroy();
    tray = null;
    return;
  }
  if (tray) return;
  try {
    tray = new Tray(resolveIcon());
    const ru = app.getLocale().startsWith("ru");
    tray.setToolTip(app.getName());
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: ru ? "Открыть" : "Open", click: focusMainWindow },
      { label: ru ? "Выход" : "Quit", click: () => app.quit() },
    ]));
    tray.on("click", focusMainWindow);
  } catch (error) {
    console.warn("[tray]", error.message);
  }
}

ipcMain.handle("autostart", (event, enabled) => {
  if (event.sender !== appView?.webContents || !supportsAutostart) return null;
  try {
    if (typeof enabled === "boolean") setAutostart(enabled);
    const active = autostartEnabled();
    applyBackgroundMode(active);
    return { enabled: active, failed: typeof enabled === "boolean" && enabled !== active };
  } catch (error) {
    console.warn("[autostart]", error.message);
    return { enabled: backgroundEnabled, failed: true };
  }
});

// Своя панель заголовка: окно без системной рамки, его собственная страница —
// electron/titlebar.html (значок, название; кнопки «свернуть / развернуть /
// закрыть» рисует система через titleBarOverlay в цветах приложения), а
// приложение — в отдельном WebContentsView ниже. Отдельный view, а не полоса
// внутри страницы: у страницы остаётся вся высота её окна, вёрстка на 100vh
// не съезжает. Цвета присылает страница приложения (set-titlebar-theme).
const TITLEBAR_H = 40;
const isMac = process.platform === "darwin";
let titlebarTheme = { bg: "#0B0B0E", fg: "#FBE5DC", muted: "#A0928E", accent: "#F68349", status: null };

// ---------------------------------------------------------------------------
// Один экземпляр приложения. Повторный запуск просто поднимает существующее окно.
// ---------------------------------------------------------------------------
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", focusMainWindow);
  app.whenReady().then(onReady).catch(fatal);
}

// ---------------------------------------------------------------------------
// Запуск
// ---------------------------------------------------------------------------
function onReady() {
  Menu.setApplicationMenu(null); // убрано по запросу (пункт 3)
  // Разрешаем запросы разрешений от нашего локального приложения (в т.ч.
  // local-fonts для queryLocalFonts — список шрифтов ПК в редакторе
  // расписаний, и notifications для уведомлений). Поведение совпадает с
  // дефолтом Electron (без обработчика всё тоже разрешено), но задано явно.
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    callback(true);
  });
  session.defaultSession.setPermissionCheckHandler(() => true);
  try { backgroundEnabled = autostartEnabled(); }
  catch (error) { console.warn("[autostart]", error.message); }
  let loginLaunch = process.argv.includes(backgroundArg);
  if (backgroundEnabled && isMac) {
    try { loginLaunch ||= app.getLoginItemSettings().wasOpenedAtLogin; }
    catch (error) { console.warn("[autostart]", error.message); }
  }
  applyBackgroundMode(backgroundEnabled);
  hiddenAtLogin = backgroundEnabled && loginLaunch && Boolean(tray);
  createWindow(hiddenAtLogin);
  stageReleaseNotes();
  startServer();
  if (hiddenAtLogin) mainWindow.webContents.once("did-finish-load", () => { hiddenAtLogin = false; });
  if (!isDev) {
    // Проверка обновлений не должна ронять приложение, если что-то не настроено.
    setTimeout(() => initAutoUpdate(), 3000);
  }
}

function createWindow(startHidden = false) {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 940,
    minHeight: 600,
    backgroundColor: titlebarTheme.bg,
    show: false,
    icon: resolveIcon(),
    title: "MTR Schedule Manager",
    titleBarStyle: "hidden",
    ...(isMac
      ? { trafficLightPosition: { x: 12, y: 10 } }
      : { titleBarOverlay: { color: titlebarTheme.bg, symbolColor: titlebarTheme.fg, height: TITLEBAR_H } }),
    // страница самого окна — только панель заголовка, без preload
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  mainWindow.loadFile(path.join(__dirname, "titlebar.html"), { query: { platform: process.platform, h: String(TITLEBAR_H) } });
  mainWindow.webContents.on("did-finish-load", applyTitlebarTheme);

  appView = new WebContentsView({
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.js"),
      backgroundThrottling: !backgroundEnabled,
    },
  });
  appView.setBackgroundColor(titlebarTheme.bg);
  mainWindow.contentView.addChildView(appView);
  layoutAppView();
  for (const ev of ["resize", "maximize", "unmaximize", "enter-full-screen", "leave-full-screen"]) {
    mainWindow.on(ev, layoutAppView);
  }
  // клавиатура — приложению, а не полосе заголовка
  mainWindow.on("focus", () => { if (appView) appView.webContents.focus(); });

  appView.webContents.on("before-input-event", (event, input) => {
    if (input.key === "F12") appView.webContents.openDevTools();
  });

  // Пока сервер поднимается — показываем заставку.
  let language = "auto";
  try {
    const saved = JSON.parse(readFileSync(path.join(dataDir, "prefs.json"), "utf8")).langMode;
    if (typeof saved === "string" && /^[a-z]{2}$/.test(saved)) language = saved;
  } catch {}
  appView.webContents.loadFile(path.join(__dirname, "loading.html"), { query: { v: app.getVersion(), language } });

  // Внешние ссылки открываем в системном браузере, а не внутри окна.
  appView.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  // Закрытие окна само по себе не выгружает страницу во view — без этого не
  // сработал бы её beforeunload (сохранение prefs при выходе). Сначала
  // закрываем страницу приложения, потом окно.
  let appClosed = false;
  let closing = false;
  let closeTimer;
  const finishClose = () => {
    clearTimeout(closeTimer);
    appClosed = true;
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
  };
  mainWindow.on("close", (e) => {
    if (!quitting && backgroundEnabled && tray) {
      e.preventDefault();
      mainWindow.hide();
      return;
    }
    if (appClosed || !appView || appView.webContents.isDestroyed()) return;
    e.preventDefault();
    if (closing) return;
    closing = true;
    const contents = appView.webContents;
    contents.once("destroyed", finishClose);
    closeTimer = setTimeout(finishClose, 3000);
    const save = isAppPage(contents.getURL())
      ? contents.executeJavaScript("typeof savePrefsOnExit === 'function' && savePrefsOnExit()").catch(() => {})
      : Promise.resolve();
    void save.finally(() => {
      if (!contents.isDestroyed()) contents.close({ waitForBeforeUnload: true });
    });
  });

  if (process.platform === "win32") {
    mainWindow.on("query-session-end", () => { quitting = true; });
  }
  mainWindow.on("closed", () => {
    mainWindow = null;
    appView = null;
  });

  // Заголовок и заставка загружаются в разных webContents. Окно должно
  // появиться даже при задержке первой отрисовки страницы заголовка.
  if (!startHidden) mainWindow.show();
}

function layoutAppView() {
  if (!mainWindow || mainWindow.isDestroyed() || !appView) return;
  const { width, height } = mainWindow.getContentBounds();
  const top = mainWindow.isFullScreen() ? 0 : TITLEBAR_H;
  appView.setBounds({ x: 0, y: top, width, height: Math.max(0, height - top) });
}

function applyTitlebarTheme() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const t = titlebarTheme;
  if (!isMac) {
    try { mainWindow.setTitleBarOverlay({ color: t.bg, symbolColor: t.fg, height: TITLEBAR_H }); } catch {}
  }
  layoutAppView();
  mainWindow.webContents.executeJavaScript(`window.applyTheme && applyTheme(${JSON.stringify(t)})`).catch(() => {});
}

// IPC: страница приложения сообщает цвета и статус MTR.
ipcMain.on("set-titlebar-theme", (_evt, theme) => {
  const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
  let changed = false;
  for (const k of ["bg", "fg", "muted", "accent"]) {
    const v = theme && typeof theme[k] === "string" ? theme[k].trim() : "";
    if (HEX.test(v) && v !== titlebarTheme[k]) { titlebarTheme = { ...titlebarTheme, [k]: v }; changed = true; }
  }
  const lang = theme?.lang;
  if (typeof lang === "string" && /^[a-z]{2}$/.test(lang) && lang !== titlebarTheme.lang) {
    titlebarTheme = { ...titlebarTheme, lang };
    changed = true;
  }
  const st = theme && theme.status;
  const status = st && typeof st.text === "string"
    ? { text: st.text.slice(0, 120), state: ["ok", "warn", "error"].includes(st.state) ? st.state : "" }
    : null;
  if (JSON.stringify(status) !== JSON.stringify(titlebarTheme.status)) { titlebarTheme = { ...titlebarTheme, status }; changed = true; }
  if (changed) applyTitlebarTheme();
});

ipcMain.on("set-magic-map-language", (event, origin, language) => {
  const contents = appView?.webContents;
  if (!contents || event.sender !== contents || event.senderFrame !== contents.mainFrame ||
    event.senderFrame.origin !== `http://127.0.0.1:${serverPort}` || typeof origin !== "string" ||
    typeof language !== "string" || !/^[a-z]{2}$/.test(language)) return;
  const frame = contents.mainFrame.frames.find(candidate => {
    if (candidate.name !== "magic-viewer") return false;
    try {
      const url = new URL(candidate.url);
      return url.origin === origin && url.origin !== event.senderFrame.origin &&
        ["http:", "https:"].includes(url.protocol) && url.pathname === "/";
    } catch { return false; }
  });
  if (!frame) return;
  const german = language === "de" ? magicGerman : null;
  frame.executeJavaScript(`(${applyMagicMapLanguage})(${JSON.stringify(language)}, ${JSON.stringify(german)})`).catch(() => {});
});

// Поднимаем Express-сервер прямо внутри процесса Electron (Node встроен).
function startServer() {
  try {
    const mod = require("../server");
    serverInstance = mod.server;

    const onListening = () => {
      serverPort = serverInstance.address().port;
      loadApp();
    };

    if (serverInstance.listening) {
      onListening();
    } else {
      serverInstance.once("listening", onListening);
    }

    serverInstance.on("error", (err) => {
      showError("Не удалось запустить локальный сервер", err.message);
    });
  } catch (err) {
    showError("Ошибка при инициализации сервера", err.stack || err.message);
  }
}

async function loadApp() {
  if (!mainWindow || mainWindow.isDestroyed() || !appView) return;
  const url = `http://127.0.0.1:${serverPort}/`;
  // Ждём реального ответа от сервера (до 10 сек) вместо слепой задержки.
  // Так страница открывается только когда Express точно готов отдавать данные.
  const http = require("http");
  const ready = await new Promise((resolve) => {
    let attempts = 0;
    const check = () => {
      if (!mainWindow || mainWindow.isDestroyed()) { resolve(false); return; }
      http.get(`http://127.0.0.1:${serverPort}/api/status`, (res) => {
        res.resume();
        if (res.statusCode === 200) { resolve(true); }
        else { retry(); }
      }).on("error", retry);
    };
    const retry = () => {
      attempts++;
      if (attempts >= 20) { resolve(false); return; } // таймаут 10 сек
      setTimeout(check, 500);
    };
    check();
  });
  if (!mainWindow || mainWindow.isDestroyed() || !appView) return;
  // Минимальная пауза чтобы пользователь увидел заставку
  if (ready) await new Promise((r) => setTimeout(r, 200));
  const contents = appView.webContents;
  await contents.loadURL(url);
  if (!contents.isDestroyed()) contents.setZoomFactor(0.9);
}

// ---------------------------------------------------------------------------
// Авто-обновление (electron-updater + GitHub Releases).
// Активно только в собранном приложении и при наличии настроенного publish.
// ---------------------------------------------------------------------------
// IPC: клик по десктоп-уведомлению должен развернуть окно приложения.
function focusMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  hiddenAtLogin = false;
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
}
ipcMain.on("focus-window", focusMainWindow);

function isAppPage(url) {
  return Boolean(serverPort && url?.split("#", 1)[0] === `http://127.0.0.1:${serverPort}/`);
}

// IPC: renderer запрашивает сохранение prefs при закрытии
ipcMain.on("save-prefs-sync", (event, prefsJson) => {
  let saved = false;
  if (event.sender === appView?.webContents && event.senderFrame === event.sender.mainFrame &&
    isAppPage(event.sender.getURL()) && typeof prefsJson === "string") {
    try { saved = require("../server").saveRendererPrefs(JSON.parse(prefsJson)); }
    catch { /* Leave the existing preferences intact. */ }
  }
  event.returnValue = saved;
});

// IPC: сохранение диагностического отчёта через нативный диалог «Сохранить как».
ipcMain.handle("save-diagnostic", async (event, { filename, content }) => {
  try {
    const fs = require("fs");
    const downloads = app.getPath("downloads");
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: "Save diagnostic report",
      defaultPath: path.join(downloads, filename || "mtr-diagnostic.txt"),
      filters: [{ name: "Text", extensions: ["txt"] }],
    });
    if (canceled || !filePath) return { canceled: true };
    fs.writeFileSync(filePath, String(content ?? ""), "utf8");
    return { saved: true, path: filePath };
  } catch (err) {
    return { error: err && err.message ? err.message : String(err) };
  }
});

// Читает betaUpdates из prefs.json (его пишет renderer через /api/prefs).
// Отдельная функция, а не кеш: галочку могли поменять в прошлом запуске.
function readBetaUpdatesPref() {
  return readPrefFlag("betaUpdates");
}
function readPrefFlag(key) {
  try {
    const fs = require("fs");
    const prefsFile = path.join(dataDir, "prefs.json");
    if (!fs.existsSync(prefsFile)) return false;
    return JSON.parse(fs.readFileSync(prefsFile, "utf8"))[key] === true;
  } catch {
    return false;
  }
}

function initAutoUpdate() {
  let autoUpdater;
  try {
    ({ autoUpdater } = require("electron-updater"));
  } catch {
    return; // зависимость не установлена — тихо пропускаем
  }

  autoUpdater.autoDownload = true;
  // Бета-канал: с allowPrerelease=true updater видит пре-релизы GitHub.
  // По умолчанию выключено — обычные пользователи получают только стабильные.
  autoUpdater.allowPrerelease = readBetaUpdatesPref();

  // Переключение канала из настроек — без перезапуска приложения
  ipcMain.on("set-beta-updates", (_evt, enabled) => {
    autoUpdater.allowPrerelease = !!enabled;
    autoUpdater.checkForUpdates().catch((err) => {
      console.warn("[updater] recheck failed:", err.message);
    });
  });

  // Конвертируем HTML releaseNotes из GitHub в простой текст
  function parseReleaseNotes(notes) {
    if (!notes) return null;
    const raw = Array.isArray(notes)
      ? notes.map(n => n.note || "").join("\n")
      : String(notes);
    return raw
      .replace(/<li>/gi, "• ").replace(/<\/li>/gi, "\n")
      .replace(/<h[1-6][^>]*>/gi, "\n").replace(/<\/h[1-6]>/gi, "\n")
      .replace(/<br\s*\/?>|<p>/gi, "\n").replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\n{3,}/g, "\n\n").trim();
  }

  autoUpdater.on("update-downloaded", (info) => {
    const notes = parseReleaseNotes(info.releaseNotes);
    // Сохраняем для показа после перезапуска
    try {
      const pendingFile = require("path").join(require("electron").app.getPath("userData"), "pending-changelog.json");
      if (notes) fs.writeFileSync(pendingFile, JSON.stringify({ version: info.version, notes, translations: { en: notes } }), "utf8");
    } catch {}
    if (!mainWindow?.isVisible()) return;
    const detail = notes
      ? notes + "\n\nRestart now to install?"
      : "Restart the app to install the update.";
    const res = dialog.showMessageBoxSync(mainWindow, {
      type: "info",
      buttons: ["Restart now", "Later"],
      defaultId: 0,
      title: `Update v${info.version} ready`,
      message: `What's new in v${info.version}:`,
      detail,
    });
    if (res === 0) autoUpdater.quitAndInstall();
  });
  autoUpdater.on("error", (err) => {
    // Молча логируем: отсутствие релизов/сети не должно мешать работе.
    console.warn("[updater]", err == null ? "unknown" : err.message);
  });

  autoUpdater.checkForUpdatesAndNotify().catch((err) => {
    console.warn("[updater] check failed:", err.message);
  });

}

function stageReleaseNotes() {
  const profile = app.getPath("userData");
  const versionFile = path.join(profile, "last-version.txt");
  const currentVersion = app.getVersion();
  let lastSeenVersion = null;
  try { lastSeenVersion = readFileSync(versionFile, "utf8").trim(); } catch {}
  if (lastSeenVersion && lastSeenVersion !== currentVersion) {
    const downloaded = path.join(profile, "pending-changelog.json");
    const bundled = path.join(__dirname, "..", "pending-changelog.json");
    for (const file of [bundled, downloaded]) {
      try {
        const notes = JSON.parse(readFileSync(file, "utf8"));
        if (notes.version !== currentVersion || !(notes.translations || notes.notes)) continue;
        mkdirSync(dataDir, { recursive: true });
        writeFileSync(path.join(dataDir, "pending-changelog.json"), JSON.stringify(notes), "utf8");
        rmSync(downloaded, { force: true });
        break;
      } catch {}
    }
  }
  try { writeFileSync(versionFile, currentVersion, "utf8"); } catch {}
}

// ---------------------------------------------------------------------------
// Меню
// ---------------------------------------------------------------------------
function buildMenu() {
  const template = [
    {
      label: "Файл",
      submenu: [{ role: "quit", label: "Выход" }],
    },
    {
      label: "Вид",
      submenu: [
        { role: "reload", label: "Обновить" },
        { role: "forceReload", label: "Принудительно обновить" },
        { type: "separator" },
        { role: "resetZoom", label: "Сбросить масштаб" },
        { role: "zoomIn", label: "Увеличить" },
        { role: "zoomOut", label: "Уменьшить" },
        { type: "separator" },
        { role: "togglefullscreen", label: "Полный экран" },
        ...(isDev ? [{ role: "toggleDevTools", label: "Инструменты разработчика" }] : []),
      ],
    },
    {
      label: "Справка",
      submenu: [
        {
          label: "Проверить обновления",
          click: () => initAutoUpdate(),
        },
        {
          label: "Папка с данными",
          click: () => shell.openPath(dataDir),
        },
        { type: "separator" },
        {
          label: "О приложении",
          click: () =>
            dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "О приложении",
              message: app.getName(),
              detail: `Разработчик — ${require("../package.json").author}\nВерсия ${app.getVersion()}\nElectron ${process.versions.electron}\nNode ${process.versions.node}`,
            }),
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ---------------------------------------------------------------------------
// Вспомогательное
// ---------------------------------------------------------------------------
function resolveIcon() {
  // .ico на Windows, .png на Linux. На macOS иконку берёт сборщик из icns.
  const file = process.platform === "win32" ? "icon.ico" : "icon.png";
  return path.join(__dirname, "..", "build", file);
}

function showError(title, detail) {
  console.error(title, detail);
  if (mainWindow && !mainWindow.isDestroyed()) {
    dialog.showMessageBox(mainWindow, { type: "error", title, message: title, detail });
  } else {
    dialog.showErrorBox(title, detail || "");
  }
}

function fatal(err) {
  dialog.showErrorBox("Критическая ошибка", (err && (err.stack || err.message)) || String(err));
  app.quit();
}

// ---------------------------------------------------------------------------
// Жизненный цикл окна
// ---------------------------------------------------------------------------
app.on("before-quit", () => { quitting = true; });
app.on("window-all-closed", () => {
  if (quitting || process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (!app.isReady()) return;
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
    if (serverPort) loadApp();
  } else if (hiddenAtLogin) hiddenAtLogin = false;
  else focusMainWindow();
});
