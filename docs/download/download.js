"use strict";

const releaseApi = "https://api.github.com/repos/kk-prod-dev/MTR-Schedule-manager/releases/latest";
const releaseAssetPrefix = "https://github.com/kk-prod-dev/MTR-Schedule-manager/releases/download/";
const russian = /^ru\b/i.test(navigator.language);
const copy = russian ? {
  title: "Скачать MTR Schedule Manager",
  loading: "Ищем последний стабильный выпуск…",
  unavailable: "Список установщиков недоступен. Откройте страницу релизов на GitHub.",
  version: version => `Последний стабильный выпуск · ${version}`,
  choose: "Выбрать установщик",
  mac: "Выбрать чип Mac",
  forOS: os => `Скачать для ${os}`,
  all: "Все загрузки",
  releases: "Релизы на GitHub",
  history: "История релизов на GitHub",
} : {
  title: "Download MTR Schedule Manager",
  loading: "Checking for the latest stable release…",
  unavailable: "The installer list is unavailable. Open the releases page on GitHub.",
  version: version => `Latest stable release · ${version}`,
  choose: "Choose an installer",
  mac: "Choose your Mac chip",
  forOS: os => `Download for ${os}`,
  all: "All downloads",
  releases: "Open GitHub Releases",
  history: "Release history on GitHub",
};

const installerTypes = [
  { os: "Windows", label: "Windows (x64) · EXE", pattern: /^MTRScheduleManager-Setup-.+\.exe$/i },
  { os: "macOS", label: "macOS (Apple Silicon) · DMG", pattern: /^MTRScheduleManager-.+-arm64\.dmg$/i },
  { os: "macOS", label: "macOS (Intel) · DMG", pattern: /^MTRScheduleManager-.+-x64\.dmg$/i },
  { os: "macOS", label: "macOS · DMG", pattern: /^MTRScheduleManager-.+\.dmg$/i },
  { os: "Linux", label: "Linux · AppImage", pattern: /^MTRScheduleManager-.+\.AppImage$/i },
];

function platform() {
  const { userAgent, platform, maxTouchPoints, userAgentData } = navigator;
  // iPadOS desktop mode reports itself as Mac in older browser APIs.
  if (userAgentData?.mobile || /Android|iPhone|iPad|CrOS/i.test(userAgent)
      || (platform === "MacIntel" && maxTouchPoints > 1)) return null;

  const platformInfo = userAgentData?.platform || `${platform} ${userAgent}`;
  if (/Windows|Win32/i.test(platformInfo)) return "Windows";
  if (/macOS|MacIntel|Macintosh/i.test(platformInfo)) return "macOS";
  if (/Linux/i.test(platformInfo)) return "Linux";
  return null;
}

function listInstallers(assets) {
  return assets.flatMap(asset => {
    const type = installerTypes.find(entry => entry.pattern.test(asset.name));
    const url = asset.browser_download_url;
    return type && typeof url === "string" && url.startsWith(releaseAssetPrefix)
      ? [{ ...type, url }]
      : [];
  }).sort((a, b) => a.label.localeCompare(b.label));
}

const status = document.getElementById("status");
const recommended = document.getElementById("recommended");
const downloads = document.getElementById("downloads");
const installers = document.getElementById("installers");

document.documentElement.lang = russian ? "ru" : "en";
document.title = copy.title;
status.textContent = copy.loading;
recommended.textContent = copy.releases;
document.getElementById("all-downloads").textContent = copy.all;
document.getElementById("releases").textContent = copy.history;

async function loadRelease() {
  try {
    const response = await fetch(releaseApi, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const release = await response.json();
    const files = listInstallers(release.assets);
    if (!files.length) throw new Error("Release has no installers");

    for (const file of files) {
      const link = document.createElement("a");
      link.href = file.url;
      link.textContent = file.label;
      const item = document.createElement("li");
      item.append(link);
      installers.append(item);
    }

    downloads.hidden = false;
    status.textContent = copy.version(release.tag_name);
    const os = platform();
    const matches = files.filter(file => file.os === os);
    if (matches.length === 1 && os !== "macOS") {
      recommended.href = matches[0].url;
      recommended.textContent = copy.forOS(os);
      return;
    }

    recommended.href = "#downloads";
    recommended.textContent = os === "macOS" && matches.length ? copy.mac : copy.choose;
    recommended.addEventListener("click", () => { downloads.open = true; });
  } catch {
    status.textContent = copy.unavailable;
  }
}

loadRelease();
