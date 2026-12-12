window.HomeDispatch = (() => {
  const $ = (id) => document.getElementById(id);
  const panel = $("tab-home");
  const star = $("homeScopeStar");
  const station = $("homeStation");
  const svg = $("homeMap");
  const scene = svg.querySelector("g");
  const liveFreshMs = 5 * 60000;
  let model = null;
  let onlyFavorites = false;
  let stationId = "";
  let mapView = null;
  let mapKey = "";
  let drawnProject = null;
  let zoom = 1;
  const count = (n) => n.toLocaleString(currentLang());
  const isActive = () => panel.classList.contains("active");
  const message = (key) => `<p class="hint home-dispatch-message">${escapeHtml(t(key))}</p>`;
  const setMarkup = (root, html) => {
    if (root._homeMarkup === html) return;
    root.innerHTML = html;
    root._homeMarkup = html;
  };
  const snapshot = (slot) => model?.[slot]?.value;
  const missing = (slot) => model?.[slot]?.failed || homeStatus?.kind === "error" ? "homeNetworkUnavailable" : "statusWaiting";

  async function json(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  function read(slot, key, readValue, keepValue = false) {
    const profile = model;
    const old = profile[slot];
    if (old?.key === key && (!old.failed || Date.now() - old.failed < 15000)) return;
    const next = { key, value: keepValue ? old?.value : undefined };
    profile[slot] = next;
    Promise.resolve().then(readValue).then((value) => { next.value = value; }, () => { next.failed = Date.now(); })
      .then(() => {
        if (profile !== model || serverSwitching || profile.generation !== serverSwitchGeneration || profile[slot] !== next || !isActive()) return;
        if (slot === "topology") refresh();
        else render();
      });
  }

  function refresh() {
    if (!isActive() || serverSwitching) return;
    if (model?.generation !== serverSwitchGeneration) {
      model = { generation: serverSwitchGeneration };
      stationId = "";
      zoom = 1;
    }
    const topologyAt = homeStatus?.topology?.fetchedAt;
    const departuresAt = homeStatus?.departures?.fetchedAt;
    if (topologyAt) {
      read("topology", topologyAt, async () => {
        const [stations, routes] = await Promise.all([json("/api/stations"), json("/api/routes")]);
        return { stations, routes: routes.filter((route) => !route.isDraft) };
      }, true);
      if (!$("homeLocalMap").hidden) read("map", topologyAt, async () => {
        const data = await json("/api/scheme-data");
        const types = new Set(data.routes.map((route) => route.type));
        const project = window.NetworkScheme.buildFromMtr(data, types, {
          legend: { show: false },
          style: { bg: "#101014", labelColor: "#fbe5dc" },
        }, { alignTol: 15 }).project;
        return project;
      }, true);
    }
    if (departuresAt) {
      const shiftMin = displayShiftMs() / 60000;
      read("profile", `${departuresAt}:${shiftMin}`, () => json(`/api/analytics/departure-profile?shiftMin=${shiftMin}`));
      if (Date.now() - departuresAt < liveFreshMs) {
        const threshold = settings.delayThresholdMin || 3;
        read("delays", `${departuresAt}:${threshold}`, () => json(`/api/analytics/live-delays?thresholdMin=${threshold}`), true);
      }
      read("conflicts", `${topologyAt}:${state.minIntervalMin}:${Math.floor(Date.now() / CONFLICT_SCAN_TTL)}`, async () => {
        await runFullConflictScan();
        if (!_conflictScan.at || _conflictScan.interval !== (state.minIntervalMin || 3)) {
          throw new Error("Conflict scan incomplete");
        }
        return _conflictScan.stations;
      }, true);
    }
    render();
  }

  function scope() {
    const data = snapshot("topology");
    const favoriteStations = new Set(favorites.filter(isFavOnThisServer).map((entry) => entry.id));
    const favoriteRouteIds = new Set(favoriteRoutes.filter(isFavOnThisServer).map((entry) => entry.id));
    const routes = (data?.routes || []).filter((r) =>
      !onlyFavorites || favoriteRouteIds.has(r.id) || favoriteRouteIds.has(r.reverseRouteId));
    const routeIds = new Set(routes.map((r) => r.id));
    const stations = new Set(favoriteStations);
    for (const route of routes) for (const id of route.stationIds) stations.add(id);
    const stationList = (data?.stations || []).filter((s) => !onlyFavorites || stations.has(s.id));
    const stationIds = new Set(stationList.map((s) => s.id));
    const conflicts = snapshot("conflicts")?.filter((item) =>
      !onlyFavorites || favoriteStations.has(item.stationId) || item.routeIds.some((id) => routeIds.has(id)));
    const fresh = Date.now() - homeStatus?.departures?.fetchedAt < liveFreshMs;
    const delays = fresh ? snapshot("delays")?.filter((item) => routeIds.has(item.routeId)) : undefined;
    return { stationList, stationIds, favoriteStations, routes, routeIds, conflicts, delays, fresh };
  }

  function updateView() {
    if (!mapView || !drawnProject) return;
    const { x, y, width, height } = mapView;
    const selected = drawnProject.stations.find((s) => s.mtrStationId === stationId);
    const center = zoom > 1 && selected ? selected : { x: x + width / 2, y: y + height / 2 };
    svg.setAttribute("viewBox", [center.x - width / zoom / 2, center.y - height / zoom / 2, width / zoom, height / zoom].join(" "));
  }

  function renderMap(view) {
    const project = snapshot("map");
    const status = $("homeMapStatus");
    const available = !!project?.lines.length;
    svg.toggleAttribute("hidden", !available);
    status.hidden = available;
    if (!available) {
      status.textContent = t(project ? "homeNetworkEmpty" : missing("map"));
      scene.replaceChildren();
      drawnProject = null;
      return;
    }
    const conflicts = new Map((view.conflicts || []).map((r) => [r.stationId, r.conflictCount]));
    const delays = new Map((view.delays || []).map((r) => [r.routeId, r.maxDeviationMs]));
    const key = JSON.stringify([onlyFavorites, [...conflicts], [...delays], onlyFavorites ? [...view.routeIds] : [], onlyFavorites ? [...view.stationIds] : []]);
    if (drawnProject !== project || key !== mapKey) {
      window.SchemeCore.render(scene, project, { live: { conflictStations: conflicts, delayedRoutes: delays } });
      const bounds = scene.getBBox();
      mapView = { x: bounds.x - 26, y: bounds.y - 26, width: bounds.width + 52, height: bounds.height + 52 };
      const lineIds = new Set(project.lines.filter((l) => l.mtrRouteIds?.some((id) => view.routeIds.has(id))).map((l) => l.id));
      const stations = new Map(project.stations.map((s) => [s.id, s.mtrStationId]));
      for (const node of scene.querySelectorAll("[data-kind]")) {
        const kind = node.dataset.kind;
        if (kind === "line" || kind === "badge") {
          node.classList.toggle("home-map-dim", onlyFavorites && !lineIds.has(node.dataset.line || node.dataset.id));
        } else if (kind === "station" || kind === "label") {
          const id = stations.get(node.dataset.id);
          const eligible = view.stationIds.has(id);
          if (eligible) node.dataset.homeStation = id;
          node.classList.toggle("home-map-dim", onlyFavorites && !eligible);
        }
      }
      drawnProject = project;
      mapKey = key;
    }
    for (const node of scene.querySelectorAll("[data-home-station]")) {
      node.classList.toggle("home-map-selected", node.dataset.homeStation === stationId);
    }
    updateView();
  }

  function renderArrivals(view) {
    const nextOptions = view.stationList.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join("");
    if (station._options !== nextOptions) {
      station.innerHTML = nextOptions;
      station._options = nextOptions;
    }
    if (!view.stationIds.has(stationId)) {
      stationId = view.stationList.find((s) => view.favoriteStations.has(s.id))?.id || view.stationList[0]?.id || "";
      zoom = 1;
    }
    if (station.value !== stationId) station.value = stationId;
    station.disabled = $("homeStationOpen").disabled = !stationId;
    const root = $("homeArrivals");
    if (!stationId) {
      setMarkup(root, message(snapshot("topology") ? "homeNetworkEmpty" : missing("topology")));
      return;
    }
    const at = homeStatus?.departures?.fetchedAt;
    if (at) read("arrivals", `${stationId}:${at}`, () => json(`/api/stations/${encodeURIComponent(stationId)}/schedule`), true);
    const arrivals = snapshot("arrivals");
    if (!arrivals || arrivals.stationId !== stationId) {
      setMarkup(root, message(missing("arrivals")));
      return;
    }
    const age = Math.max(0, Date.now() - arrivals.departuresFetchedAt);
    const lookup = new Map(snapshot("topology").routes.map((r) => [r.id, r]));
    const rows = arrivals.entries.filter((entry) => !entry.isDraft && !entry.isOrigin && !entry.hiddenByReverse && Number.isFinite(entry.relArrivalMs) &&
      entry.relArrivalMs >= age && (!onlyFavorites || view.routeIds.has(entry.routeId) || view.favoriteStations.has(stationId)))
      .sort((a, b) => a.relArrivalMs - b.relArrivalMs).slice(0, 5);
    setMarkup(root, rows.length ? rows.map((row) => {
      const r = lookup.get(row.routeId);
      const heading = r?.terminus || row.routeName;
      const late = row.deviationMs > 60000;
      const dev = formatDeviationParen(row.deviationMs);
      return `<button type="button" class="home-dispatch-row" data-home-route="${escapeHtml(row.routeId)}">
        <b class="mono">${formatLocal(row.arrivalMs)}</b>
        <span class="home-row-detail"><span>${routeMarker(row.routeType, row.color, row.routeNumber, "sm")} ${escapeHtml(heading)}</span>
          <small>${escapeHtml(t("platformLabel"))} ${escapeHtml(row.platformName)}</small></span>
        <small class="${late ? "home-dispatch-late" : ""}">${escapeHtml(dev)}</small></button>`;
    }).join("") : message("homeNoArrivals"));
  }

  function renderIssues(view) {
    const conflicts = (view.conflicts || []).slice().sort((a,b) => b.conflictCount - a.conflictCount).slice(0, 3);
    const delays = (view.delays || []).slice(0, 3);
    const rows = [
      ...conflicts.map((item) => `<button type="button" class="home-dispatch-row" data-home-board="${escapeHtml(item.stationId)}">
        <span class="home-dispatch-late" aria-hidden="true">◎</span><span class="home-row-detail">${escapeHtml(item.stationName)}
        <small>${escapeHtml(t("conflictLabel"))}</small></span><b class="mono">${count(item.conflictCount)}</b></button>`),
      ...delays.map((item) => `<button type="button" class="home-dispatch-row" data-home-route="${escapeHtml(item.routeId)}">
        <span class="home-dispatch-late" aria-hidden="true">↗</span><span class="home-row-detail">${escapeHtml([item.routeNumber, item.routeName].filter(Boolean).join(" · "))}
        <small>${escapeHtml(t("nextKpiLateNow"))}</small></span><b class="mono home-dispatch-late">${escapeHtml(formatDeviationParen(item.maxDeviationMs))}</b></button>`),
    ];
    const note = homeStatus?.departures?.fetchedAt && !view.fresh ? message("homeLiveStale") : "";
    setMarkup($("homeIssues"), rows.length || note ? rows.join("") + note :
      message(view.conflicts && view.delays ? "homeNoIssues" : missing(view.conflicts ? "delays" : "conflicts")));
  }

  function renderCounts(view) {
    const source = snapshot("profile");
    const bins = Array(24).fill(0);
    for (const row of source || []) {
      if (!view.routeIds.has(row.routeId)) continue;
      row.counts.forEach((value,i) => { bins[i] += value; });
    }
    const metrics = [
      ["homeStations", snapshot("topology") ? view.stationList.length : null],
      ["homeNetworkDirections", snapshot("topology") ? view.routes.length : null],
      ["nextKpiTrips", source && snapshot("topology") ? bins.reduce((total, n) => total + n, 0) : null],
      ["homeConflictStations", view.conflicts?.length],
    ];
    setMarkup($("homeNetworkCards"), metrics.map(([label, value]) => `<article class="home-dispatch-panel home-metric">
      <h3>${escapeHtml(t(label))}</h3><b class="mono">${value == null ? "—" : count(value)}</b></article>`).join(""));
    const max = Math.max(1, ...bins);
    const chart = $("homeDepartureProfile");
    const hour = Math.floor(normalizeMs(Date.now() + currentTzOffsetMin() * 60000) / 3600000);
    setMarkup(chart, source && snapshot("topology") ? `<ol class="home-profile-bins">${bins.map((value, i) => {
      const hm = formatUtc(i * 3600000);
      const label = `${hm} · ${count(value)}`;
      return `<li aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" class="${hour === i ? "home-profile-now" : ""}">
        <span aria-hidden="true" class="home-profile-bar" style="--home-bin:${value / max * 100}%"></span>
        <small aria-hidden="true">${i % 3 === 0 ? hm : ""}</small></li>`;
    }).join("")}</ol>` : message(missing("profile")));
  }

  function render() {
    if (!isActive()) return;
    if (serverSwitching && model?.generation !== serverSwitchGeneration) { model = null; stationId = ""; }
    const view = scope();
    renderArrivals(view);
    if (!$("homeLocalMap").hidden) renderMap(view);
    renderIssues(view);
    renderCounts(view);
  }

  star.addEventListener("click", () => {
    onlyFavorites = !onlyFavorites;
    star.setAttribute("aria-pressed", String(onlyFavorites));
    star.firstElementChild.textContent = onlyFavorites ? "★" : "☆";
    render();
  });
  station.addEventListener("change", () => { stationId = station.value; render(); });
  $("homeStationOpen").addEventListener("click", () => { if (stationId) gotoStationSchedule(stationId); });
  panel.addEventListener("click", (event) => {
    const hit = event.target.closest("[data-home-station], [data-home-board], [data-home-route], [data-home-zoom]");
    if (!hit) return;
    if (hit.dataset.homeStation) { stationId = hit.dataset.homeStation; render(); }
    if (hit.dataset.homeBoard) gotoStationSchedule(hit.dataset.homeBoard);
    if (hit.dataset.homeRoute) openRouteModal(hit.dataset.homeRoute);
    if (hit.dataset.homeZoom) {
      zoom = hit.dataset.homeZoom === "fit" ? 1 : Math.max(1, Math.min(12, zoom * Number(hit.dataset.homeZoom)));
      updateView();
    }
  });
  return { refresh, render };
})();
