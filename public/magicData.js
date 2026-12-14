window.MagicData = (() => {
  const section = document.getElementById("nearestTrainSection");
  const board = document.getElementById("magicArrivalBoard");
  const heading = board.querySelector(".magic-board-heading");
  const list = document.getElementById("magicArrivalList");
  const scroll = document.getElementById("nearestBoardScroll");
  const status = document.getElementById("magicArrivalStatus");
  const dash = "—";
  const arrivals = {};
  const fleet = {};
  let switching = false;
  const statusKeys = {
    unsupported: "magicDataUnsupported",
    unavailable: "magicDataUnavailable",
    stale: "magicDataStale",
  };

  function reset(view) {
    view.pending?.abort();
    Object.assign(view, { key: null, pending: null, result: null });
  }

  function request(view, path) {
    const server = currentServerKey();
    const address = window.MagicSettings.getAddress(server);
    const key = JSON.stringify([server, address, path]);
    if (key !== view.key) {
      reset(view);
      view.key = key;
    }
    if (view.pending) return;
    const pending = new AbortController();
    view.pending = pending;
    read(path, { server, address }, pending.signal)
      .catch(() => {
        if (view === arrivals && view.result?.data) return { ...view.result, status: "stale" };
        if (view === fleet && view.result?.sources) {
          const sources = Object.fromEntries(Object.entries(view.result.sources).map(([name, info]) =>
            [name, info.lastUpdated ? { ...info, status: "stale" } : info]));
          return { ...view.result, sources };
        }
        return { status: "unavailable" };
      })
      .then(result => {
        if (view.pending !== pending || switching ||
          server !== currentServerKey() || address !== window.MagicSettings.getAddress(server)) return;
        view.pending = null;
        view.result = result;
        render();
      });
  }

  async function read(path, profile, signal, params) {
    const query = new URLSearchParams({ server: profile.server, address: profile.address, ...params });
    const response = await fetch(`/api/magic/${path}?${query}`, { signal });
    if (!response.ok) throw new Error(`MAGIC HTTP ${response.status}`);
    return response.json();
  }

  function statusLabel(info) {
    const key = statusKeys[info?.status];
    if (!key) return info ? "" : t("magicLoadingData");
    const time = info.lastUpdated
      ? dateTimeFormatter({ month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" })(info.lastUpdated) : "";
    return t(key, { time });
  }

  function renderBoard() {
    section.hidden = switching || !state.currentStationId;
    const result = arrivals.result;
    const show = Boolean(result?.data || window.MagicSettings.getAddress());
    heading.hidden = !show;
    const rows = result?.data?.arrivals || [];
    const message = show ? statusLabel(result) : "";
    const content = [message, result?.data && !rows.length ? t("magicNoArrivals") : ""]
      .filter(Boolean).join(" ");
    if (status.textContent !== content) status.textContent = content;
    status.hidden = !content;
    list.hidden = !rows.length;
    if (!rows.length) {
      list.replaceChildren();
      return;
    }
    const clock = dateTimeFormatter({ hour: "2-digit", minute: "2-digit" });
    const date = dateTimeFormatter({ month: "short", day: "numeric" });
    const knownRoutes = new Map([...state.routes, ...(state.currentDashboardEntries || [])].map(route =>
      [routeReference(route.id ?? route.routeId), route]));
    let previousDay = date(result.data.now);
    const departureTime = row => row.departure ?? row.arrival;
    list.innerHTML = `<tbody>${rows.map(row => {
      const when = departureTime(row);
      const day = date(when);
      const dayLabel = day !== previousDay ? `<small class="nb-magic-day">${escapeHtml(day)}</small>` : "";
      previousDay = day;
      const deviationSeconds = Math.round(Math.abs(row.deviation || 0) / 1000);
      const delay = row.realtime === false ? "" : deviationSeconds
        ? `<span class="${row.deviation > 0 ? "dev-pos" : "dev-neg"}">${row.deviation > 0 ? "+" : "−"}${escapeHtml(
          deviationSeconds < 60 ? formatSecondsShort(deviationSeconds) : formatMinutesShort(Math.round(deviationSeconds / 60))
        )}</span>`
        : row.deviation !== null ? `<span class="nb-ontime">${escapeHtml(t("nextOnTime"))}</span>` : "";
      const known = knownRoutes.get(row.routeId);
      const routeId = known?.id ?? known?.routeId;
      const type = known?.type ?? known?.routeType;
      const number = row.routeNumber || known?.number || known?.routeNumber;
      const marker = number ? routeMarker(type, row.routeColor || known?.color || "#888888", number, "md") : "";
      const destination = row.destination || row.routeName || dash;
      const detail = [
        row.routeName,
        row.arrival === null ? "" : `${t("arrivalLabel")} ${date(row.arrival)}, ${clock(row.arrival)}`,
        row.departure === null ? "" : `${t("colDepartureShort")} ${date(row.departure)}, ${clock(row.departure)}`,
        row.realtime === true ? t("magicRunning") : "",
        row.cars === null ? "" : t("nxcCars", { n: row.cars }),
      ].filter(Boolean).join(" · ");
      return `<tr class="nb-row nb-magic-row"${routeId ? ` data-route-id="${escapeHtml(routeId)}" tabindex="0"` : ""}>
        <td>${marker}${number && !routeMarkerShowsNumber(type) ? `<b>${escapeHtml(number)}</b>` : ""}</td>
        <td class="nb-terminus" title="${escapeHtml([destination, detail].filter(Boolean).join(" · "))}">${escapeHtml(destination)}</td>
        ${nearestPlatformCell(row.platformName)}
        <td>${dayLabel}<time datetime="${new Date(when).toISOString()}">${escapeHtml(clock(when))}</time></td>
        <td></td><td></td><td>${delay}</td>
      </tr>`;
    }).join("")}</tbody>`;
    enablePlatformScrolling(list);
  }

  function configuration(row) {
    const values = [["magicTrainList", row.trainCount], ["nxcCarsLabel", row.trainLength]]
      .filter(([, value]) => value != null);
    return values.length ? `<dl class="magic-fleet-config">${values.map(([key, value]) =>
      `<div><dt>${escapeHtml(t(key))}</dt><dd>${value}</dd></div>`).join("")}</dl>` : "";
  }

  function sidingsList(rows) {
    if (!rows.length) return "";
    return `<div class="magic-fleet-sidings">
      <p class="magic-fleet-label">${escapeHtml(t("magicSidings"))}</p>
      <ul>${rows.map(row => `<li><span>${escapeHtml(row.name || row.id)}</span>${configuration(row)}</li>`).join("")}</ul>
    </div>`;
  }

  function renderFleet() {
    const section = document.getElementById("magicRouteFleet");
    if (!section) return;
    const result = fleet.result;
    const depotLabel = document.getElementById("routeDepotLabel");
    const depotNames = document.getElementById("routeDepotNames");
    if (depotLabel && depotNames && state.lastRouteDetail?.id === section.dataset.routeId) {
      const depots = routeDepotList(state.lastRouteDetail.depots, switching ? [] : result?.depots);
      if (depotNames._markup !== depots) {
        depotNames.innerHTML = depots;
        depotNames._markup = depots;
      }
      depotLabel.hidden = depotNames.hidden = !depots;
    }
    const sources = Object.entries(result?.sources || {});
    const available = sources.some(([, info]) => info.status === "ok" || info.status === "stale");
    section.hidden = switching || (!available && !window.MagicSettings.getAddress());
    if (section.hidden) {
      section.replaceChildren();
      return;
    }
    const labels = { depots: "modalDepots", sidings: "magicSidings", trains: "magicTrainList", layout: "geoMagicView" };
    if (!result?.sources) {
      section.innerHTML = `<h4 class="nxc-cap">${escapeHtml(t("magicFleetTitle"))}</h4>
        <p class="hint small">${escapeHtml(statusLabel(result))}</p>`;
      return;
    }
    const messages = sources.map(([name, info]) => {
      const message = statusLabel(info);
      return message ? `<li>${escapeHtml(t(labels[name]))} · ${escapeHtml(message)}</li>` : "";
    }).join("");
    const trains = result.active.map(({ id, nextStop, platformName, speedKmh }) => {
      const point = nextStop?.position;
      const station = nextStop?.name || t("magicNextStation", { station: dash });
      const platform = `${t("colPlatform")} ${platformName || dash}`;
      let copy = "";
      if (point && Number.isFinite(point.x) && Number.isFinite(point.z)) {
        copy = Number.isFinite(point.y) ? routeCoordinateCopyButton(`${point.x} ${point.y} ${point.z}`)
          : routeCoordinateCopyButton(`${point.x} ${point.z}`, "X/Z");
      }
      return `<li class="magic-train-card">
        <div class="magic-train-label">
          <strong>→ ${escapeHtml(station)}</strong>
          <small>${escapeHtml([platform, id, speedKmh == null ? "" : new Intl.NumberFormat(currentLang(),
            { style: "unit", unit: "kilometer-per-hour", maximumFractionDigits: 1 }).format(speedKmh)]
            .filter(Boolean).join(" · "))}</small>
        </div>${copy}
      </li>`;
    }).join("");
    const activeCount = result.activeCount ?? (result.active.length ? `≥${result.active.length}` : dash);
    section.innerHTML = `<h4 class="nxc-cap">${escapeHtml(t("magicFleetTitle"))}</h4>
      <div class="magic-fleet-live">
        <p><span>${escapeHtml(t("nxcTabLive"))}</span><strong>${escapeHtml(activeCount)}</strong></p>
        ${trains ? `<ul class="magic-train-list" aria-label="${escapeHtml(t("magicTrainList"))}">${trains}</ul>` : ""}
      </div>
      ${result.depots.length ? `<ul class="magic-depot-list">${result.depots.map(depot => `<li>
        <strong>${escapeHtml(depot.name || depot.id)}</strong>${configuration(depot)}${sidingsList(depot.sidings)}
      </li>`).join("")}</ul>` : result.sources.depots.status === "ok"
        ? `<p class="hint small">${escapeHtml(t("magicNoDepots"))}</p>` : ""}
      ${sidingsList(result.sidings)}
      ${messages ? `<ul class="magic-fleet-notices hint small">${messages}</ul>` : ""}`;
  }

  function render() {
    renderBoard();
    renderFleet();
  }

  function refresh() {
    const stationId = state.currentStationId;
    const section = document.getElementById("magicRouteFleet");
    const timetableOpen = !switching && !document.hidden && !window.MagicStation?.isOpen() &&
      document.getElementById("tab-schedule").classList.contains("active");
    if (!timetableOpen && arrivals.pending) {
      arrivals.pending.abort();
      arrivals.pending = null;
    }
    if (!switching && !document.hidden) {
      if (timetableOpen && stationId && (!arrivals.result || arrivals.inView)) {
        request(arrivals, `stations/${encodeURIComponent(stationId)}/arrivals`);
      }
      if (section && routeModalOverlay.style.display !== "none") {
        request(fleet, `routes/${encodeURIComponent(section.dataset.routeId)}/fleet`);
      }
    }
    render();
  }

  function stationChanged() {
    if (arrivals.stationId !== state.currentStationId) {
      reset(arrivals);
      arrivals.stationId = state.currentStationId;
      scroll.scrollTop = 0;
      refresh();
    }
  }

  function routeChanged() {
    reset(fleet);
    renderFleet();
  }

  function profileChanging() {
    switching = true;
    reset(arrivals);
    routeChanged();
    scroll.scrollTop = 0;
    renderBoard();
  }

  function profileChanged() {
    switching = false;
    refresh();
  }

  function addressChanged() {
    reset(arrivals);
    reset(fleet);
    refresh();
  }

  new IntersectionObserver(([entry]) => {
    arrivals.inView = entry.isIntersecting;
    if (arrivals.inView) refresh();
  }, { root: scroll, rootMargin: "0px 0px 80px" }).observe(board);
  function openArrivalRoute(event) {
    const routeId = event.target.closest("tr[data-route-id]")?.dataset.routeId;
    if (routeId) openRouteModal(routeId);
  }
  list.addEventListener("click", openArrivalRoute);
  list.addEventListener("keydown", event => { if (event.key === "Enter") openArrivalRoute(event); });
  document.addEventListener("visibilitychange", refresh);
  setInterval(refresh, 15000);

  function routeReference(id) {
    return String(id).toLowerCase().split("-").map(part => part.replace(/^0+(?=.)/, "")).join("-");
  }

  return { read, routeReference, statusLabel, render, refresh, stationChanged, routeChanged, profileChanging, profileChanged, addressChanged };
})();
