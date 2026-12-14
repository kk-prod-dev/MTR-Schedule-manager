const express = require("express");
const path = require("path");
const fs = require("fs");
const config = require("./config");
const poller = require("./src/poller");
const store = require("./src/store");
const schedule = require("./src/schedule");
const analytics = require("./src/analytics");
const drafts = require("./src/drafts");
const { createMagicAuthRouter } = require("./src/magicAuth");
const { openPrefs } = require("./src/prefs");
const LocalSchedule = require("./public/localSchedule");
const { listStations, listRoutes, getRouteDetail, buildStationSchedule, getTurnaroundChain } = schedule;

const app = express();
app.use(express.static(path.join(__dirname, "public"), { etag: false, lastModified: false, cacheControl: false, setHeaders: (res) => { res.setHeader("Cache-Control", "no-store"); } }));

// ---- API ----

let serverRevision = 0;
let magicAddresses = {};
const prefsStore = openPrefs(path.join(config.DATA_DIR, "prefs.json"));
app.use("/api/magic", createMagicAuthRouter(() => config.BASE_URL, {
  getProfile: () => ({ revision: serverRevision, dimension: config.DIMENSION }),
  getTopology: store.getTopology,
  lookupPlatform: lookupMagicPlatform,
  getStationTimetable: stationId => ({
    ...buildStationSchedule(stationId),
    referenceTime: store.getDepartures()?.currentTime,
  }),
  dataDir: config.DATA_DIR,
  getRecordingAddress: server => Object.hasOwn(magicAddresses, server) ? magicAddresses[server] : "",
}));
// MAGIC parses its own request bodies. Canvas presets can exceed the default JSON limit.
app.use(express.json({ limit: "25mb" }));

const PKG_VERSION = (() => { try { return require("./package.json").version; } catch { return "?"; } })();

// Чейнджлог после обновления
app.get("/api/pending-changelog", (req, res) => {
  const f = require("path").join(config.DATA_DIR, "pending-changelog.json");
  try {
    if (fs.existsSync(f)) {
      const data = JSON.parse(fs.readFileSync(f, "utf8"));
      fs.unlinkSync(f); // показываем только один раз
      return res.json(data);
    }
  } catch {}
  res.status(404).json({ none: true });
});

app.get("/api/status", (req, res) => {
  res.json({ ...store.getStatus(), version: PKG_VERSION });
});

app.get("/api/stations", (req, res) => {
  res.json(listStations());
});

app.get("/api/stations/:id/schedule", (req, res) => {
  const dep = store.getDepartures();
  const fetchedAt = dep ? dep.fetchedAt : null;
  const cached = store.getScheduleCache(req.params.id, fetchedAt);
  if (cached) return res.json(cached);
  const result = buildStationSchedule(req.params.id);
  if (!result) return res.status(503).json({ error: "Данные ещё не получены от сервера MTR, подождите немного." });
  if (result.notFound) return res.status(404).json({ error: "Станция с таким id не найдена." });
  if (fetchedAt) store.setScheduleCache(req.params.id, result, fetchedAt);
  res.json(result);
});

app.get("/api/routes", (req, res) => {
  res.json(listRoutes());
});

app.get("/api/analytics/departure-profile", (req, res) => {
  const minutes = Number(req.query.shiftMin);
  const shift = Number.isFinite(minutes) ? minutes % 1440 * 60000 : 0;
  const result = schedule.getDepartureProfile(shift);
  if (!result) return res.sendStatus(503);
  res.json(result);
});

// Станции с координатами + маршруты — для генерации схемы сети
app.get("/api/scheme-data", (req, res) => {
  const result = schedule.getSchemeData();
  if (!result) return res.status(503).json({ error: "Данные ещё не получены от сервера MTR, подождите немного." });
  res.json(result);
});

// Цепочка оборота рейса: все рейсы прямого/обратного маршрутов, связанные
// через развороты на конечных, — при ручном сдвиге двигаются вместе
app.get("/api/turnaround-chain", (req, res) => {
  const routeId = req.query.routeId;
  const t0 = Number(req.query.t0);
  if (!routeId || !Number.isFinite(t0)) return res.status(400).json({ error: "Нужны параметры routeId и t0." });
  const result = getTurnaroundChain(routeId, t0);
  if (!result) return res.status(503).json({ error: "Данные ещё не получены от сервера MTR, подождите немного." });
  if (result.notFound) return res.status(404).json({ error: "Маршрут с таким id не найден." });
  res.json(result);
});

app.get("/api/routes/:id", (req, res) => {
  const dep = store.getDepartures();
  const fetchedAt = dep ? dep.fetchedAt : null;
  const cached = store.getRouteCache(req.params.id, fetchedAt);
  if (cached) return res.json(cached);
  const result = getRouteDetail(req.params.id);
  if (!result) return res.status(503).json({ error: "Данные ещё не получены от сервера MTR, подождите немного." });
  if (result.notFound) return res.status(404).json({ error: "Маршрут с таким id не найден." });
  if (fetchedAt) store.setRouteCache(req.params.id, result, fetchedAt);
  res.json(result);
});

let _allConflictsCache = null;
let _allConflictsCacheAt = 0;
app.get("/api/analytics/all-conflicts", (req, res) => {
  const minMs = (Number(req.query.minIntervalMin) || 3) * 60000;
  const now = Date.now();
  if (_allConflictsCache && now - _allConflictsCacheAt < 60000) {
    return res.json(_allConflictsCache);
  }
  try {
    const stations = schedule.getAllConflictingStations(minMs);
    _allConflictsCache = stations;
    _allConflictsCacheAt = now;
    res.json(stations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Чанковое сканирование конфликтов по всей сети: фронтенд опрашивает
// срезами (offset/limit) и показывает прогресс «просмотрено X/Y станций».
app.route("/api/analytics/conflict-scan").get(conflictScan).post(conflictScan);
function conflictScan(req, res) {
  const local = req.method === "POST";
  if (local && req.body?.revision !== serverRevision) return res.status(409).json({ error: "serverChanged" });
  const minutes = Number(req.query.minIntervalMin ?? 3);
  const minMs = Math.max(0, Math.min(60, Number.isFinite(minutes) ? minutes : 3)) * 60000;
  const offset = Math.max(0, Number(req.query.offset) || 0);
  const limit = Math.max(1, Math.min(200, Number(req.query.limit) || 50));
  try {
    // ids=a,b,c — проверить только эти станции (схема сети)
    const ids = req.query.ids
      ? String(req.query.ids).split(",").filter((id) => /^[A-Za-z0-9_-]{1,64}$/.test(id)).slice(0, 200)
      : schedule.conflictCandidateIds();
    const slice = ids.slice(offset, offset + limit);
    const options = local ? { edits: LocalSchedule.readEdits(req.body.edits), includeDrafts: true,
      serverOffsetMin: Math.max(-1440, Math.min(1440, Number(req.body.serverOffset) || 0)) } : {};
    const conflicts = schedule.scanStationsForConflicts(slice, minMs, options);
    res.json({ total: ids.length, offset, limit, scanned: slice.length, conflicts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Маршруты, опаздывающие прямо сейчас больше порога (для уведомлений).
app.get("/api/analytics/live-delays", (req, res) => {
  const minMs = (Number(req.query.thresholdMin) || 3) * 60000;
  try {
    res.json(schedule.getLiveDelays(minMs));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/routes/:id/conflicts", (req, res) => {
  const minMs = (Number(req.query.minIntervalMin) || 3) * 60000;
  try {
    const pairs = schedule.getRouteConflictedTrips(req.params.id, minMs);
    res.json({ conflictPairs: pairs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/routes/:id/timetable", (req, res) => {
  const result = schedule.buildRouteTimetable(req.params.id);
  if (!result) {
    return res
      .status(503)
      .json({ error: "Данные ещё не получены от сервера MTR, подождите немного." });
  }
  if (result.notFound) {
    return res.status(404).json({ error: "Маршрут с таким id не найден." });
  }
  res.json(result);
});

app.get("/api/route-graph", (req, res) => {
  const { from, to } = req.query;
  if (!from || !to) {
    return res.status(400).json({ error: "Нужны параметры from и to (id станций)." });
  }
  const result = schedule.buildRouteGraph(from, to);
  if (!result) {
    return res
      .status(503)
      .json({ error: "Данные ещё не получены от сервера MTR, подождите немного." });
  }
  if (result.notFound) {
    return res.status(404).json({ error: "Одна из станций не найдена." });
  }
  res.json(result);
});

app.get("/api/analytics/route/:id", async (req, res) => {
  const revision = serverRevision;
  const fromTs = req.query.fromTs ? Number(req.query.fromTs) : undefined;
  const toTs = req.query.toTs ? Number(req.query.toTs) : undefined;
  const result = await analytics.getRouteDelayStats(req.params.id, { fromTs, toTs });
  if (revision !== serverRevision) return res.status(409).json({ error: "serverChanged" });
  res.json(result);
});

app.get("/api/analytics/overview", async (req, res) => {
  const revision = serverRevision;
  const fromTs = req.query.fromTs ? Number(req.query.fromTs) : undefined;
  const toTs = req.query.toTs ? Number(req.query.toTs) : undefined;
  const result = await analytics.getAllRoutesDelayStats({ fromTs, toTs });
  if (revision !== serverRevision) return res.status(409).json({ error: "serverChanged" });
  res.json(result);
});

app.get("/api/analytics/history-snapshot", async (req, res) => {
  // Читаем JSONL-историю опозданий и группируем по 5-минутным срезам времени
  const revision = serverRevision;
  let lines;
  try { lines = await store.readDelayHistory({ fromTs: Date.now() - 86400000 }); }
  catch { return res.status(503).json({ error: "historyUnavailable" }); }
  if (revision !== serverRevision) return res.status(409).json({ error: "serverChanged" });
  if (!lines.length) return res.json([]);
  // Группируем записи по 5-минутным интервалам
  const BUCKET_MS = 5 * 60 * 1000;
  const buckets = new Map();
  for (const entry of lines) {
    if (!Number.isFinite(entry.ts) || !Number.isFinite(entry.deviation)) continue;
    const bkey = Math.floor(entry.ts / BUCKET_MS) * BUCKET_MS;
    if (!buckets.has(bkey)) buckets.set(bkey, []);
    buckets.get(bkey).push(entry);
  }
  const snapshots = [];
  for (const [btime, entries] of Array.from(buckets.entries()).sort((a, b) => a[0] - b[0])) {
    const byRoute = new Map();
    for (const e of entries) {
      if (!byRoute.has(e.routeId)) byRoute.set(e.routeId, []);
      byRoute.get(e.routeId).push(e.deviation);
    }
    const routes = [];
    for (const [routeId, devs] of byRoute) {
      const avg = devs.reduce((a, b) => a + b, 0) / devs.length;
      routes.push({ routeId, avgMs: Math.round(avg) });
    }
    snapshots.push({ time: btime, routes });
  }
  res.json(snapshots.slice(-288)); // максимум 24ч × 12 срезов = 288 точек
});

// ---- Пробные (черновые) маршруты ----

app.get("/api/draft-helper/suggest", (req, res) => {
  const { type, fromStationId, toStationId } = req.query;
  if (!toStationId) {
    return res.status(400).json({ error: "Нужен параметр toStationId." });
  }
  const result = schedule.suggestDraftLeg({ type: type || null, fromStationId: fromStationId || null, toStationId });
  if (!result) {
    return res.status(503).json({ error: "Данные ещё не получены от сервера MTR, подождите немного." });
  }
  res.json(result);
});

app.get("/api/drafts", (req, res) => {
  res.json(drafts.list());
});

app.get("/api/drafts/:id", (req, res) => {
  const d = drafts.get(req.params.id);
  if (!d) return res.status(404).json({ error: "Пробный маршрут не найден." });
  res.json(d);
});

app.post("/api/drafts", (req, res) => {
  try {
    const created = drafts.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/drafts/:id", (req, res) => {
  try {
    const updated = drafts.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Пробный маршрут не найден." });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});



// ── Живые прибытия для конкретной станции (прокси к MTR arrivals API) ──
// MTR arrivals принимает platformId (signed int64 decimal), а не stationId.
// Мы накапливаем platformId из успешных ответов и переиспользуем их.
// Карта: stationId hex → Set<platformId signed decimal string>
const _platformIdCache = new Map();

async function fetchArrivalsFromMTR(ids, platformProfile) {
  const server = platformProfile?.server ?? config.BASE_URL;
  const dimension = platformProfile?.dimensionIndex ?? config.DIMENSION;
  const url = `${server}/mtr/api/map/arrivals?dimension=${dimension}`;
  const body = JSON.stringify(platformProfile
    ? { platformIdsHex: ids, maxCountPerPlatform: 4, maxCountTotal: 4 }
    : { stationIdsHex: ids, maxCountPerPlatform: 10 });
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body,
    ...(platformProfile ? { redirect: "error", signal: AbortSignal.timeout(1200) } : {}),
  });
  if (!res.ok) throw new Error(`MTR API error: ${res.status}`);
  const data = await res.json();
  return data.data || { arrivals: [] };
}

async function lookupMagicPlatform(profile, id) {
  // Query exactly one platform by its hex ID so no rounded JSON long is used as a join key.
  const { arrivals } = await fetchArrivalsFromMTR([id], profile);
  if (!Array.isArray(arrivals) || !arrivals.length) return "";
  const names = new Set(arrivals.map(row => row?.platformName?.trim()));
  return names.size === 1 ? [...names][0] || "" : "";
}

app.get("/api/stations/:id/arrivals", async (req, res) => {
  const revision = serverRevision;
  try {
    const hexId = req.params.id.toUpperCase();

    // MTR arrivals принимает stationIdsHex как HEX-строки (не decimal).
    // Исходный код: parseHexId() → Long.parseUnsignedLong(id, 16)
    // Собираем: stationId hex + известные platformId (тоже как hex)
    const knownPlatforms = _platformIdCache.get(hexId) || new Set();
    // platformId из arrivals храним как signed decimal → конвертируем в hex для запроса
    const platformHexIds = [...knownPlatforms].map(id => {
      let n = BigInt(id);
      if (n < 0n) n = n + (1n << 64n);
      return n.toString(16).toUpperCase();
    });
    const idsToQuery = [hexId, ...platformHexIds];
    const uniqueIds = [...new Set(idsToQuery)];
    const data = await fetchArrivalsFromMTR(uniqueIds);
    if (revision !== serverRevision) return res.status(409).json({ error: "serverChanged" });

    // Накапливаем platformId из ответа
    if (data.arrivals && data.arrivals.length > 0) {
      if (!_platformIdCache.has(hexId)) _platformIdCache.set(hexId, new Set());
      const cache = _platformIdCache.get(hexId);
      for (const a of data.arrivals) {
        if (a.platformId != null) {
          cache.add(String(a.platformId));
        }
      }
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Эндпоинт для просмотра накопленных platformId (для отладки)
app.get("/api/stations/:id/platforms", (req, res) => {
  const hexId = req.params.id.toUpperCase();
  const platforms = _platformIdCache.get(hexId);
  res.json({ stationId: hexId, platformIds: platforms ? [...platforms] : [] });
});

// Seed: принимаем список platformId снаружи (например из arrivals ответа в браузере)
// POST /api/platforms/seed { stationId: "hex", platformIds: ["123", "-456"] }
app.post("/api/platforms/seed", (req, res) => {
  const { stationId, platformIds } = req.body;
  if (!stationId || !Array.isArray(platformIds)) {
    return res.status(400).json({ error: "stationId и platformIds обязательны" });
  }
  const hexId = stationId.toUpperCase();
  if (!_platformIdCache.has(hexId)) _platformIdCache.set(hexId, new Set());
  const cache = _platformIdCache.get(hexId);
  platformIds.forEach(id => cache.add(String(id)));
  res.json({ ok: true, stationId: hexId, total: cache.size });
});

// Все накопленные платформы
app.get("/api/platforms/all", (req, res) => {
  const result = {};
  for (const [stationId, platforms] of _platformIdCache) {
    result[stationId] = [...platforms];
  }
  res.json(result);
});

// ── Настройка MTR-сервера (BASE_URL) ──────────────────────────────────
app.get("/api/server-url", (req, res) => {
  res.json({ url: config.BASE_URL, revision: serverRevision, dimension: config.DIMENSION });
});

app.get("/api/mtr-viewer", async (req, res) => {
  const revision = serverRevision;
  try {
    const url = new URL(config.BASE_URL);
    url.pathname = url.pathname.replace(/\/+$/, "") + "/";
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return res.sendStatus(400);
    const response = await fetch(url, { headers: { Accept: "text/html" }, signal: AbortSignal.timeout(6000) });
    await response.body?.cancel();
    if (revision !== serverRevision) return res.sendStatus(409);
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) return res.sendStatus(502);
    const frameOptions = response.headers.get("x-frame-options") || "";
    const policies = response.headers.get("content-security-policy") || "";
    const parentOrigin = `${req.protocol}://${req.get("host")}`;
    const allowed = [...policies.matchAll(/(?:^|[;,])\s*frame-ancestors\s+([^;,]+)/gi)].every((match) => {
      const sources = match[1].trim().split(/\s+/);
      return sources.includes("*") || sources.includes(parentOrigin);
    });
    res.set("Cache-Control", "no-store").json({
      url: response.url,
      framed: allowed && !/\b(?:deny|sameorigin)\b/i.test(frameOptions),
    });
  } catch {
    res.sendStatus(502);
  }
});

app.post("/api/server-url", async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "url обязателен" });
  }
  const normalized = url.replace(/\/+$/, ""); // убираем trailing slash
  try {
    const prefs = loadPrefs();
    prefs.serverUrl = normalized;
    savePrefs(prefs);
  } catch { return res.status(500).json({ error: "prefsUnavailable" }); }
  const revision = ++serverRevision;
  config.BASE_URL = normalized;
  _platformIdCache.clear();
  _allConflictsCache = null;
  // Перезапускаем поллер с новым URL и ЖДЁМ первого опроса, чтобы клиент
  // перезагружал списки уже с данными нового сервера, а не старого.
  try { await poller.restart(); } catch {}
  if (revision !== serverRevision) return res.status(409).json({ error: "serverChanged" });
  res.json({ ok: true, url: normalized, revision, dimension: config.DIMENSION });
});

// ── Пользовательские настройки (избранное, язык, часовой пояс, overrides) ──
// Хранятся в DATA_DIR/prefs.json, переживают перезапуск Electron.
function loadPrefs() {
  return prefsStore.read();
}
function savePrefs(data) {
  prefsStore.write(data);
  magicAddresses = data.magicAddresses || {};
}
function saveRendererPrefs(message) {
  const saved = prefsStore.saveFromWindow(message, { revision: serverRevision, server: config.BASE_URL });
  if (saved) magicAddresses = message.prefs?.magicAddresses || {};
  return saved;
}
app.get("/api/prefs", (req, res) => {
  try { res.json(loadPrefs()); }
  catch { res.status(500).json({ error: "prefsUnavailable" }); }
});
app.post("/api/prefs", (req, res) => {
  try {
    if (!saveRendererPrefs(req.body)) return res.status(409).json({ error: "serverChanged" });
    res.json({ ok: true });
  } catch { res.status(500).json({ error: "prefsUnavailable" }); }
});

// Просмотр схемы сети в системном браузере: редактор кладёт сюда схему
// (формат toPublished), страница map.html#v=<id> забирает её и опрашивает,
// чтобы правки появлялись во вкладке сами. Только в памяти — живёт, пока
// запущено приложение (поделиться с другими — HTML-файлом из редактора).
const schemeViews = new Map(); // id → { rev, data }
const SCHEME_VIEW_ID = /^[A-Za-z0-9_-]{1,64}$/;
const SCHEME_VIEW_MAX = 20;
app.post("/api/scheme-view", (req, res) => {
  const { id, data } = req.body || {};
  if (!SCHEME_VIEW_ID.test(String(id || ""))) return res.status(400).json({ error: "Некорректный id схемы." });
  if (!data || typeof data !== "object") return res.status(400).json({ error: "Нет данных схемы." });
  const prev = schemeViews.get(id);
  schemeViews.delete(id); // Map хранит порядок вставки — свежие в конце
  schemeViews.set(id, { rev: (prev ? prev.rev : 0) + 1, data });
  while (schemeViews.size > SCHEME_VIEW_MAX) schemeViews.delete(schemeViews.keys().next().value);
  res.json({ ok: true });
});
app.get("/api/scheme-view/:id", (req, res) => {
  const v = schemeViews.get(req.params.id);
  res.set("Cache-Control", "no-store");
  if (!v) return res.status(404).json({ error: "Схема не открыта в приложении." });
  if (String(v.rev) === String(req.query.rev)) return res.status(204).end();
  res.json(v);
});

app.delete("/api/drafts/:id", (req, res) => {
  const ok = drafts.remove(req.params.id);
  if (!ok) return res.status(404).json({ error: "Пробный маршрут не найден." });
  res.json({ deleted: true });
});

const server = app.listen(config.PORT, config.BIND_HOST, () => {
  const actualPort = server.address().port;
  console.log(`MTR Schedule Manager запущен: http://localhost:${actualPort}`);
  // Если запущены как дочерний процесс (например, из Electron) — сообщаем
  // родителю реальный порт. В обычном `node server.js` process.send нет.
  if (typeof process.send === "function") {
    process.send({ type: "server-ready", port: actualPort });
  }
  // Восстанавливаем сохранённый URL сервера из prefs.json ДО старта поллера
  (async () => {
    try {
      const prefs = loadPrefs();
      magicAddresses = prefs.magicAddresses || {};
      if (prefs.serverUrl) {
        config.BASE_URL = prefs.serverUrl;
        console.log("[server] BASE_URL из настроек:", config.BASE_URL);
      }
    } catch {}
    store.clearScheduleCache(); // сбрасываем кеш при старте
    poller.start();
  })();
});

// Экспортируем для Electron, который поднимает сервер внутри своего процесса.
module.exports = { app, server, saveRendererPrefs };
