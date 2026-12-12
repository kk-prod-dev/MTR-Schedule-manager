window.HomeVanilla = (() => {
  const home = document.getElementById("tab-home");
  const map = document.getElementById("homeMapPanel");
  const title = document.getElementById("homeMapTitle");
  const expand = document.getElementById("homeMapFullscreen");
  const localMap = document.getElementById("homeLocalMap");
  const localControls = [localMap, document.getElementById("homeLocalMapTools"), document.getElementById("homeLocalMapLegend")];
  const slot = document.getElementById("homeVanillaFrame");
  const status = document.getElementById("homeVanillaStatus");
  const external = document.getElementById("homeVanillaExternal");
  let probe;
  const isExpanded = () => document.fullscreenElement === map || map.classList.contains("home-map-expanded");

  function syncExpansion() {
    const expanded = isExpanded();
    const label = t(expanded ? "homeMapCollapse" : "homeMapExpand");
    expand.setAttribute("aria-pressed", String(expanded));
    expand.setAttribute("aria-label", label);
    expand.title = label;
    expand.textContent = expanded ? "⤡" : "⤢";
  }

  function collapse() {
    if (document.fullscreenElement === map) document.exitFullscreen().catch(() => {});
    map.classList.remove("home-map-expanded");
    syncExpansion();
  }

  expand.addEventListener("click", async () => {
    if (isExpanded()) {
      collapse();
      return;
    }
    try {
      if (!map.requestFullscreen) throw new Error("Fullscreen unavailable");
      await map.requestFullscreen();
      if (!home.classList.contains("active")) collapse();
    } catch {
      if (home.classList.contains("active")) map.classList.add("home-map-expanded");
    }
    syncExpansion();
  });
  document.addEventListener("fullscreenchange", syncExpansion);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && map.classList.contains("home-map-expanded")) {
      collapse();
      expand.focus();
    }
  });

  function viewerUrl(value) {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.origin === location.origin) {
      throw new Error("Invalid MTR dashboard origin");
    }
    return url;
  }

  function render() {
    if (!home.classList.contains("active")) return;
    const viewer = probe?.viewer;
    const fallback = Boolean(probe?.failedAt || viewer && !viewer.framed);
    const needsLocalRefresh = fallback && localMap.hidden;
    localControls.forEach((element) => { element.hidden = !fallback; });
    title.dataset.i18n = fallback ? "boardModeScheme" : "homeVanillaTitle";
    title.textContent = t(title.dataset.i18n);
    slot.hidden = !viewer?.framed;
    const href = viewer?.url || probe?.external;
    external.hidden = !href;
    if (href) external.href = href;
    else external.removeAttribute("href");
    status.hidden = Boolean(viewer?.framed);
    const message = viewer?.framed ? "" : viewer ? "homeVanillaBlocked" : probe?.failedAt ? "homeVanillaUnavailable" : "statusConnecting";
    const statusText = message ? t(message) : "";
    if (status.textContent !== statusText) status.textContent = statusText;
    syncExpansion();
    if (needsLocalRefresh) window.HomeDispatch?.refresh();
    if (!viewer?.framed) {
      slot.replaceChildren();
      return;
    }
    if (slot.firstChild) {
      slot.firstChild.title = t("homeVanillaTitle");
      return;
    }
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
    frame.referrerPolicy = "no-referrer";
    frame.title = t("homeVanillaTitle");
    frame.src = viewer.url;
    slot.append(frame);
  }

  async function activate() {
    if (serverSwitching || !home.classList.contains("active")) return;
    const server = currentServerKey();
    if (probe?.server === server && (!probe.failedAt || Date.now() - probe.failedAt < 45000)) return;
    if (probe?.server !== server) deactivate();
    const request = { server, abort: new AbortController(), failedAt: probe?.failedAt };
    probe = request;
    try { request.external = viewerUrl(server).href; } catch {}
    render();
    try {
      const response = await fetch("/api/mtr-viewer", { signal: request.abort.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      const url = viewerUrl(result.url);
      request.viewer = {
        url: url.href,
        framed: result.framed && !(location.protocol === "https:" && url.protocol === "http:"),
      };
      request.failedAt = undefined;
    } catch {
      request.failedAt = Date.now();
    }
    if (probe === request) render();
  }

  function deactivate() {
    probe?.abort.abort();
    probe = null;
    slot.replaceChildren();
    if (isExpanded()) collapse();
    render();
  }

  return { activate, deactivate, render };
})();
