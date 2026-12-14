(function () {
  const DAY = 86400000;
  const TOLERANCE = 90000;
  const normalize = value => ((value % DAY) + DAY) % DAY;
  const distance = (a, b) => Math.min(normalize(a - b), normalize(b - a));
  const draftClockOffset = (isDraft, serverOffsetMin) => isDraft ? serverOffsetMin * 60000 : 0;
  const empty = () => ({ trips: [], routes: {}, platforms: {} });
  const routeShift = (edits, routeId) => Object.hasOwn(edits.routes, routeId) ? edits.routes[routeId] : 0;
  const tripKey = (routeId, t0) => JSON.stringify([routeId, t0]);
  function readEdits(value) {
    const obj = item => item && typeof item === "object" && !Array.isArray(item) ? item : {};
    const trips = Array.isArray(value?.trips) ? value.trips.filter(row => typeof row?.routeId === "string" &&
      Number.isFinite(row.t0) && Number.isFinite(row.deltaMs)) : [];
    const routes = Object.fromEntries(Object.entries(obj(value?.routes)).filter(([, shift]) => Number.isFinite(shift)));
    const platforms = Object.fromEntries(Object.entries(obj(value?.platforms)).flatMap(([key, rows]) => {
      try {
        const ids = JSON.parse(key);
        if (Array.isArray(ids) && ids.length === 2 && ids.every(id => typeof id === "string") && Array.isArray(rows)) {
          return [[key, rows.filter(row => Number.isFinite(row?.t0) && typeof row.from === "string" && typeof row.to === "string")]];
        }
      } catch {}
      return [];
    }));
    return { trips, routes, platforms };
  }
  function closest(rows, t0) {
    let best, gap = TOLERANCE + 1;
    for (const row of rows) {
      const diff = distance(row.t0, t0);
      if (diff <= TOLERANCE && diff < gap) { best = row; gap = diff; }
    }
    return best;
  }
  function bindTrips(edits, entries) {
    const anchors = new Map();
    for (const { routeId, tripOriginMs } of entries) {
      if (!anchors.has(routeId)) anchors.set(routeId, new Map());
      anchors.get(routeId).set(tripOriginMs, { t0: tripOriginMs });
    }
    return { ...edits, anchors };
  }
  function matchesTrip(edits, routeId, row, t0) {
    const anchors = edits.anchors?.get(routeId);
    if (!anchors?.has(t0) || row.t0 === t0) return true;
    return closest(anchors.values(), row.t0)?.t0 === t0;
  }
  function tripEdit(edits, routeId, t0) {
    return closest(edits.trips.filter(row => row.routeId === routeId && matchesTrip(edits, routeId, row, t0)), t0);
  }
  function platformEdit(edits, stationId, routeId, t0) {
    const key = JSON.stringify([stationId, routeId]);
    const rows = Object.hasOwn(edits.platforms, key) ? edits.platforms[key] : [];
    return closest(rows.filter(row => matchesTrip(edits, routeId, row, t0)), t0);
  }
  function setTripShift(edits, routeId, t0, total) {
    const row = tripEdit(edits, routeId, t0);
    const deltaMs = total - routeShift(edits, routeId);
    if (row) edits.trips.splice(edits.trips.indexOf(row), 1);
    if (deltaMs) edits.trips.push({ routeId, t0, deltaMs });
  }
  function effectiveShift(edits, routeId, t0) {
    return routeShift(edits, routeId) + (tripEdit(edits, routeId, t0)?.deltaMs || 0);
  }
  function setPlatform(edits, stationId, routeId, t0, from, to) {
    const key = JSON.stringify([stationId, routeId]);
    const previous = platformEdit(edits, stationId, routeId, t0);
    const rows = (edits.platforms[key] ?? []).filter(row => row !== previous);
    if (to !== from) rows.push({ t0, from, to });
    if (rows.length) edits.platforms[key] = rows;
    else delete edits.platforms[key];
  }
  function project(entry, stationId, edits, platforms, extra = 0) {
    const { routeId, tripOriginMs, arrivalMs, departureMs, platformName } = entry;
    const delta = effectiveShift(edits, routeId, tripOriginMs) + extra;
    const moved = platformEdit(edits, stationId, routeId, tripOriginMs)?.to;
    const effPlatform = moved && (!platforms || platforms.includes(moved)) ? moved : platformName;
    const effArrival = normalize(arrivalMs + delta);
    return { ...entry, delta, effPlatform, effArrival,
      effDeparture: departureMs == null ? null : effArrival + normalize(departureMs - arrivalMs),
      entryKey: tripKey(routeId, tripOriginMs), isPlatformMoved: effPlatform !== platformName,
      isEdited: delta !== 0 || effPlatform !== platformName };
  }
  function linked(a, b) {
    return (a.reverseRouteId === b.routeId && a.reverseTripOriginMs === b.tripOriginMs) ||
      (b.reverseRouteId === a.routeId && b.reverseTripOriginMs === a.tripOriginMs);
  }
  function displayTrip(row, byKey) {
    if (!row.hiddenByReverse || !row.reverseRouteId || row.reverseTripOriginMs == null) return row;
    const partner = byKey.get(tripKey(row.reverseRouteId, row.reverseTripOriginMs));
    return partner && partner.effPlatform === row.effPlatform && partner.delta === row.delta ? partner : row;
  }
  function* conflictPairs(entries, intervalMs, isLinked = linked) {
    const platforms = new Map();
    for (const row of entries) {
      const key = row.effPlatform || "—";
      if (!platforms.has(key)) platforms.set(key, []);
      platforms.get(key).push(row);
    }
    for (const list of platforms.values()) {
      list.sort((a, b) => a.effArrival - b.effArrival);
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        const end = Math.max(a.effDeparture ?? a.effArrival, a.effArrival + (a.dwellTimeMs || 0));
        for (let step = 1; step < list.length; step++) {
          const index = (i + step) % list.length;
          const b = list[index];
          const arrival = b.effArrival + (index < i ? DAY : 0);
          if (arrival >= end + intervalMs) break;
          if (a.entryKey !== b.entryKey && !isLinked(a, b)) yield { a, b, end, arrival };
        }
      }
    }
  }
  const api = { empty, readEdits, normalize, distance, draftClockOffset, routeShift, tripKey, bindTrips, tripEdit, platformEdit,
    setTripShift, effectiveShift, setPlatform, project, displayTrip, conflictPairs };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.LocalSchedule = api;
})();
