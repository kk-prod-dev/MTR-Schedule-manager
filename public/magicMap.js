window.MagicMap = (() => {
  const panel = document.getElementById("tab-geo");
  const frameSlot = document.getElementById("geoMagicFrameSlot");
  const notice = document.getElementById("geoMagicNotice");
  const external = document.getElementById("geoMagicExternal");
  const retry = document.getElementById("geoMagicRetry");
  let pending;
  let switching = false;

  function syncLanguage(frame) {
    frame.title = t("geoMagicView");
    window.electronAPI?.setMagicMapLanguage?.(new URL(frame.src).origin, currentLang());
  }

  function render() {
    if (!panel.classList.contains("active")) return;
    const viewer = pending?.viewer;
    external.hidden = !viewer;
    frameSlot.hidden = !viewer?.framed;
    retry.hidden = !pending?.failed;
    if (viewer) external.href = viewer.url;
    else external.removeAttribute("href");
    const key = pending?.failed ? "geoMagicUnavailable" :
      !viewer ? "magicLoadingData" : !viewer.framed ? "geoMagicBlocked" : "";
    const message = key ? t(key) : "";
    if (notice.textContent !== message) notice.textContent = message;
    if (!viewer?.framed) return;

    const existing = frameSlot.firstChild;
    if (existing?.src === viewer.url) {
      syncLanguage(existing);
      return;
    }
    const frame = document.createElement("iframe");
    frame.name = "magic-viewer";
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
    frame.referrerPolicy = "no-referrer";
    frame.title = t("geoMagicView");
    frame.addEventListener("load", () => syncLanguage(frame));
    frame.src = viewer.url;
    frameSlot.replaceChildren(frame);
  }

  async function activate() {
    render();
    if (switching || pending?.loading || !panel.classList.contains("active")) return;
    const server = currentServerKey();
    const address = window.MagicSettings.getAddress(server);
    const request = { abort: new AbortController(), loading: true, viewer: pending?.viewer };
    pending = request;
    try {
      const result = await window.MagicData.read("map/viewer", { server, address }, request.abort.signal);
      if (pending !== request) return;
      const url = new URL(result.url);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.origin === location.origin) {
        throw new Error("Invalid MAGIC viewer origin");
      }
      request.viewer = {
        url: url.href,
        framed: result.framed && !(location.protocol === "https:" && url.protocol === "http:"),
      };
    } catch {
      request.failed = true;
      request.viewer = null;
    } finally {
      request.loading = false;
    }
    if (pending === request) {
      if (!request.viewer?.framed) frameSlot.replaceChildren();
      render();
    }
  }

  function deactivate() {
    pending?.abort.abort();
    pending = null;
    frameSlot.replaceChildren();
    external.hidden = true;
    external.removeAttribute("href");
  }

  function profileChanging() {
    switching = true;
    deactivate();
    render();
  }

  function profileChanged() {
    switching = false;
    activate();
  }

  retry.addEventListener("click", () => {
    deactivate();
    activate();
    document.getElementById("nextPageTitle").focus();
  });
  setInterval(() => { if (!document.hidden) activate(); }, 30000);
  return { activate, deactivate, render, profileChanging, profileChanged };
})();
