const DAY_MS = 86400000;
const { createStationView, forecasts, forecastTimetable, stationApproaches, stationTimetable } = require("./magicStation");
const REFRESH_MS = 5000;
const STALE_MS = 30000;
const MAX_SNAPSHOTS = 128;
const DIMENSIONS = ["minecraft/overworld", "minecraft/the_nether", "minecraft/the_end"];

function hexId(value, groups = 1) {
  if (typeof value !== "string" || value.length > groups * 17 - 1) return null;
  const parts = value.toLowerCase().split("-");
  if (parts.length > groups || parts.some(part => !/^[0-9a-f]{1,16}$/.test(part))) return null;
  return parts.map(part => part.replace(/^0+(?=.)/, "")).join("-");
}

function reference(value, groups) {
  const id = hexId(value, groups);
  return id === "0" ? null : id;
}

const isRecord = value => Boolean(value && typeof value === "object" && !Array.isArray(value));
const text = value => typeof value === "string" ? value.trim().slice(0, 512) : "";
const count = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
const epoch = value => Number.isSafeInteger(value) && value > 0 && value <= 8640000000000000 - DAY_MS ? value : null;
const ids = (values, groups) => Array.isArray(values)
  ? [...new Set(values.map(value => reference(value, groups)).filter(Boolean))] : [];
const finite = value => Number.isFinite(value) ? value : null;
const position = row => Number.isFinite(row?.x) && Number.isFinite(row?.z) ? { x: row.x, z: row.z } : null;
const speedKmh = value => typeof value === "number" && Number.isFinite(value * 3600) ? Math.abs(value) * 3600 : null;

function mapStation(row) {
  const id = reference(row.id, 1);
  const point = position(row);
  return id && point ? { id, ...point, name: text(row.name) } : null;
}

function mapLines(body) {
  const stations = readRows(body?.stations, mapStation).filter(Boolean);
  const lines = readRows(body?.lines, row => ({
    id: reference(row.id, 2),
    paths: Array.isArray(row.path) ? row.path.filter(Array.isArray).map(segment =>
      segment.filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))) : [],
    stops: Array.isArray(row.stops) ? row.stops.filter(isRecord).flatMap(stop => {
      const point = position(stop);
      return point ? [{ ...point, y: finite(stop.y), stationId: reference(stop.stationId), platformId: reference(stop.platformId, 2),
        name: text(stop.name) }] : [];
    }) : [],
  })).filter(row => row.id);
  return { stations: [...uniqueIndex(stations).values()].filter(Boolean), lines: [...uniqueIndex(lines).values()].filter(Boolean) };
}

function readRows(rows, parse) {
  if (!Array.isArray(rows) || !rows.every(isRecord)) throw new Error("Invalid MAGIC list");
  return rows.map(parse);
}

function arrivalBoard(body) {
  const now = epoch(body?.now);
  if (now === null) throw new Error("Invalid MAGIC clock");
  const arrivals = readRows(body.arrivals, row => {
    const arrival = epoch(row.arrival);
    const departure = epoch(row.departure);
    if (arrival === null && departure === null) throw new Error("Invalid MAGIC arrival");
    return {
      arrival, departure,
      deviation: Number.isSafeInteger(row.deviation) ? row.deviation : null,
      realtime: typeof row.realtime === "boolean" ? row.realtime : null,
      routeId: reference(row.routeId, 2),
      routeName: text(row.routeName),
      routeNumber: text(row.routeNumber),
      routeColor: Number.isInteger(row.routeColor) && row.routeColor >= 0 && row.routeColor <= 0xffffff
        ? "#" + row.routeColor.toString(16).padStart(6, "0") : null,
      destination: text(row.destination),
      platformName: text(row.platformName),
      cars: count(row.cars),
      ...(typeof row.terminating === "boolean" ? { terminating: row.terminating } : {}),
    };
  });
  return {
    now,
    arrivals: arrivals.filter(row =>
      (row.departure ?? row.arrival) <= now + DAY_MS && (row.departure ?? row.arrival) >= now
    ).sort((a, b) => (a.departure ?? a.arrival) - (b.departure ?? b.arrival)),
  };
}

function entity(row) {
  const id = reference(row.id, 6);
  if (!id) throw new Error("Invalid MAGIC entity ID");
  return { id, name: text(row.name), trainCount: count(row.trainCount), trainLength: count(row.trainLength) };
}

function train(row, sidingId) {
  const id = reference(row.id, 2);
  if (!id) throw new Error("Invalid MAGIC train ID");
  return {
    id,
    sidingId: sidingId ?? reference(row.sidingId, 6),
    routeId: reference(row.routeId, 2),
    active: typeof row.isOnRoute === "boolean" ? row.isOnRoute : null,
    // MAGIC 1.6.0 exposes Vehicle.speed directly. Its Livemap converts blocks/ms using 3600.
    speedKmh: speedKmh(row.speed),
    platformId: reference(row.nextPlatformId ?? row.platformId, 2),
    platformName: text(row.nextPlatformName ?? row.platformName),
  };
}

const parsers = {
  "station-arrivals": arrivalBoard,
  depots: body => readRows(body?.depots, row => ({
    ...entity(row), routes: ids(row.routes, 2), sidings: ids(row.sidings, 6),
    position: ["x", "y", "z"].every(axis => Number.isSafeInteger(row.position?.[axis]))
      ? { x: row.position.x, y: row.position.y, z: row.position.z } : null,
  })),
  sidings: body => readRows(body?.sidings, row => {
    const siding = entity(row);
    return {
      ...siding,
      depotId: reference(row.depotId, 6),
      vehicles: row.vehicles == null ? null : readRows(row.vehicles, vehicle => train(vehicle, siding.id)),
    };
  }),
  trains: body => readRows(body?.trains, row => train(row)),
  "livemap/lines": mapLines,
};

function uniqueIndex(rows) {
  const index = new Map();
  for (const row of rows) {
    if (!index.has(row.id)) index.set(row.id, row);
    else if (JSON.stringify(index.get(row.id)) !== JSON.stringify(row)) index.set(row.id, null);
  }
  return index;
}

function fleetNextStops(platformIds, layout, topology) {
  const wanted = new Set(platformIds);
  const stops = uniqueIndex(layout.lines.flatMap(line => line.stops
    .filter(stop => wanted.has(stop.platformId) && stop.stationId)
    .map(stop => ({ id: stop.platformId, stationId: stop.stationId, name: stop.name, x: stop.x, y: stop.y, z: stop.z }))));
  const stations = new Map(layout.stations.map(row => [row.id, row.name]));
  const topologyStations = new Map((topology?.stations || []).map(row => [reference(row.id, 1), text(row.name)]));
  const heightsByPosition = new Map();
  const pointKey = (id, x, z) => JSON.stringify([id, x, z]);
  const wantedPositions = new Set([...stops.values()].filter(stop => stop && stop.y === null)
    .map(stop => pointKey(stop.stationId, stop.x, stop.z)));
  if (wantedPositions.size) {
    for (const route of topology?.routes || []) {
      for (const stop of route.stations || []) {
        if (!Number.isFinite(stop.y)) continue;
        const key = pointKey(reference(stop.id, 1), stop.x, stop.z);
        if (!wantedPositions.has(key)) continue;
        if (!heightsByPosition.has(key)) heightsByPosition.set(key, stop.y);
        else if (heightsByPosition.get(key) !== stop.y) heightsByPosition.set(key, null);
      }
    }
  }
  const result = new Map();
  for (const [platformId, stop] of stops) {
    if (!stop) continue;
    const name = stations.get(stop.stationId) || topologyStations.get(stop.stationId) || stop.name;
    if (!name) continue;
    // Livemap often supplies only X/Z. Use an altitude only if the MTR map
    // agrees on the station and the exact platform position.
    const y = stop.y ?? heightsByPosition.get(pointKey(stop.stationId, stop.x, stop.z)) ?? null;
    result.set(platformId, { name, position: { x: stop.x, y, z: stop.z } });
  }
  return result;
}

function routeFleet(routeId, depots, sidings, trains) {
  // Prefer one coherent fleet snapshot. Sidings contain the same vehicles in MAGIC 1.6.0.
  // A train absent from a newer /trains response must not be put back by an older /sidings response.
  const sidingIndex = uniqueIndex(sidings.data || []);
  const depotIndex = uniqueIndex(depots.data || []);
  const sidingVehicles = uniqueIndex([...sidingIndex.values()].filter(Boolean).flatMap(row => row.vehicles || []));
  const completeSidings = sidings.data && [...sidingIndex.values()].every(row => row?.vehicles);
  const useTrains = trains.status === "ok" || (trains.data && (sidings.status !== "ok" || !completeSidings));
  const primary = useTrains ? uniqueIndex(trains.data) : sidingVehicles;
  const snapshot = [...primary.values()].map(row => {
    const other = row && trains.status === "ok" && sidings.status === "ok" ? sidingVehicles.get(row.id) : null;
    if (!other || (row.routeId && other.routeId && other.routeId !== row.routeId) ||
      (row.sidingId && row.sidingId !== other.sidingId)) return row;
    return {
      ...row,
      sidingId: row.sidingId ?? other.sidingId,
      routeId: row.routeId ?? (row.active === other.active ? other.routeId : null),
      active: row.active ?? other.active,
      speedKmh: row.speedKmh ?? (row.active === other.active ? other.speedKmh : null),
      platformName: row.platformName || (row.platformId === other.platformId ? other.platformName : ""),
    };
  });
  const vehicles = snapshot.filter(row => row?.routeId === routeId);
  const active = vehicles.filter(row => row.active === true);
  const depotForSiding = new Map();
  for (const depot of depotIndex.values()) {
    for (const id of depot?.sidings || []) {
      const owner = depotForSiding.get(id);
      depotForSiding.set(id, owner === undefined || owner === depot.id ? depot.id : null);
    }
  }
  for (const siding of sidingIndex.values()) {
    if (!siding?.depotId) continue;
    const owner = depotForSiding.get(siding.id);
    depotForSiding.set(siding.id, owner === undefined || owner === siding.depotId ? siding.depotId : null);
  }
  const depotIds = new Set([...depotIndex.values()].filter(row => row?.routes.includes(routeId)).map(row => row.id));
  const observedSidingIds = new Set();
  for (const vehicle of vehicles) {
    if (vehicle.sidingId && depotForSiding.get(vehicle.sidingId) !== null) {
      observedSidingIds.add(vehicle.sidingId);
      const depotId = depotForSiding.get(vehicle.sidingId);
      if (depotId && (!depotIndex.has(depotId) || depotIndex.get(depotId))) depotIds.add(depotId);
    }
  }
  const sidingRow = id => {
    const row = sidingIndex.get(id);
    return { id, name: row?.name, trainCount: row?.trainCount, trainLength: row?.trainLength };
  };
  const vehicleListKnown = useTrains || completeSidings;
  const activeCountKnown = vehicleListKnown && snapshot.every(row =>
    row && (row.routeId === routeId ? row.active !== null : row.routeId || row.active === false)
  );
  return {
    depots: [...depotIds].map(id => ({
      id,
      name: depotIndex.get(id)?.name,
      trainCount: depotIndex.get(id)?.trainCount,
      trainLength: depotIndex.get(id)?.trainLength,
      position: depotIndex.get(id)?.position ?? null,
      sidings: [...depotForSiding].filter(([, depotId]) => depotId === id).map(([sid]) => sidingRow(sid)),
    })),
    sidings: [...observedSidingIds].filter(id => !depotIds.has(depotForSiding.get(id))).map(sidingRow),
    activeCount: activeCountKnown ? active.length : null,
    active,
  };
}

function createMagicData(request) {
  const cache = new Map();

  async function snapshot(profile, endpoint, station, options = {}) {
    const { refresh = REFRESH_MS, paths } = options;
    const key = JSON.stringify([profile.server, profile.dashboard, profile.dimension, profile.revision, endpoint, station, paths]);
    let entry = cache.get(key);
    if (!entry) {
      entry = {};
      cache.set(key, entry);
      if (cache.size > MAX_SNAPSHOTS) cache.delete(cache.keys().next().value);
    }
    if (entry.pending) return entry.pending;
    if (entry.result && Date.now() - entry.checkedAt < refresh) return entry.result;
    entry.pending = (async () => {
      const query = new URLSearchParams({ dimension: profile.dimension });
      if (station) query.set("station", station);
      if (paths === false) query.set("paths", "0");
      let result;
      try {
        const response = await request(profile.dashboard, `/api/${endpoint}?${query}`, paths === true ? { timeout: 15000 } : undefined);
        if (!response.ok) await response.body?.cancel();
        if ([404, 405, 410, 501].includes(response.status)) {
          entry.last = null;
          result = { status: "unsupported" };
        } else {
          if (!response.ok) throw new Error(`MAGIC HTTP ${response.status}`);
          const body = await response.json();
          const data = parsers[endpoint](body);
          const sourceTime = endpoint === "station-arrivals" ? data.now : epoch(body.cachedResponseTime);
          if (!entry.last || sourceTime === null || entry.last.sourceTime === null || sourceTime > entry.last.sourceTime) {
            entry.last = { data, sourceTime, lastUpdated: Date.now() };
          }
          const age = Date.now() - entry.last.lastUpdated;
          result = { status: age >= Math.max(STALE_MS, refresh * 2) ? "stale" : "ok", ...entry.last };
        }
      } catch {
        result = entry.last ? { status: "stale", ...entry.last } : { status: "unavailable" };
      }
      entry.result = result;
      entry.checkedAt = Date.now();
      return result;
    })().finally(() => { entry.pending = null; });
    return entry.pending;
  }

  return { snapshot };
}

function mountMagicData(router, request, { getProfile, getTopology, lookupPlatform, dataDir, recordingProfile, getStationTimetable }) {
  const client = createMagicData(request);
  const stationView = createStationView(request, { dataDir, recordingProfile });
  const platforms = new Map();

  function platformName(profile, id) {
    const key = JSON.stringify([profile.server, profile.dashboard, profile.dimension, profile.revision, id]);
    const entry = platforms.get(key);
    if (entry && entry.until > Date.now()) return entry.value;
    const record = { until: Date.now() + 30000 };
    record.value = Promise.resolve().then(() => lookupPlatform(profile, id)).catch(() => "").then(value => {
      if (value) record.until = Date.now() + 300000;
      return text(value);
    });
    platforms.set(key, record);
    if (platforms.size > MAX_SNAPSHOTS) platforms.delete(platforms.keys().next().value);
    return record.value;
  }

  function read(handler) {
    return async (req, res) => {
      const { server, dashboard } = res.locals.magic;
      const { revision, dimension } = getProfile();
      const topology = getTopology();
      const world = topology?.dimensions?.[dimension] || DIMENSIONS[dimension] || String(dimension);
      const profile = { server, dashboard, revision, dimension: world, dimensionIndex: dimension };
      try {
        const result = await handler(profile, topology, req.params.id, req);
        const current = getProfile();
        if (current.revision !== revision || current.dimension !== dimension) {
          return res.status(409).json({ error: "serverChanged" });
        }
        return result ? res.json(result) : res.status(404).json({ error: "unknownId" });
      } catch {
        const current = getProfile();
        if (current.revision !== revision || current.dimension !== dimension) {
          return res.status(409).json({ error: "serverChanged" });
        }
        return res.status(502).json({ error: "unavailable" });
      }
    };
  }

  function topologyId(rows, value, groups) {
    const id = reference(value, groups);
    return id && rows?.filter(row => reference(row.id, groups) === id).length === 1 ? id : null;
  }

  router.get("/map/viewer", read(async (profile, _topology, _id, req) => {
    // Load the real dashboard from its own origin so MAGIC supplies the style, terrain and all map assets.
    const url = new URL("/", profile.dashboard);
    url.searchParams.set("dimension", profile.dimension);
    const response = await request(profile.dashboard, url.pathname + url.search, { accept: "text/html" });
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
      await response.body?.cancel();
      return null;
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let head = "";
    try {
      while (head.length < 4096 && !head.includes("</title>")) {
        const { done, value } = await reader.read();
        if (done) break;
        head += decoder.decode(value, { stream: true });
      }
    } finally {
      await reader.cancel();
    }
    if (!/<title>\s*MAGIC\b[^<]*\b(?:Map|Dashboard)\b[^<]*<\/title>/i.test(head)) return null;
    const frameOptions = response.headers.get("x-frame-options") || "";
    const ancestors = response.headers.get("content-security-policy") || "";
    const parentOrigin = `${req.protocol}://${req.get("host")}`;
    const framed = !/\b(?:deny|sameorigin)\b/i.test(frameOptions) &&
      [...ancestors.matchAll(/(?:^|[;,])\s*frame-ancestors\s+([^;,]+)/gi)].every(match => {
        const sources = match[1].trim().split(/\s+/);
        return sources.includes("*") || sources.includes(parentOrigin);
      });
    return { url: url.href, framed };
  }));

  router.get("/capabilities", read(async (profile, topology) => {
    const station = topology?.stations?.find(row => reference(row.id, 1));
    const checks = ["depots", "sidings", "trains"].map(name => client.snapshot(profile, name));
    if (station) checks.push(client.snapshot(profile, "station-arrivals", reference(station.id, 1)));
    try {
      await Promise.any(checks.map(async pending => {
        const result = await pending;
        if (result.data === undefined) throw result;
      }));
      return { status: "supported" };
    } catch (failure) {
      const missing = failure.errors.every(result => result.status === "unsupported");
      return { status: missing ? "unsupported" : "unavailable" };
    }
  }));

  router.get("/stations/:id/arrivals", read((profile, topology, value) => {
    const id = topologyId(topology?.stations, value, 1);
    return id && client.snapshot(profile, "station-arrivals", id);
  }));

  router.get("/track-capability", read(async profile => ({
    status: await stationView.supports(profile) ? "supported" : "unavailable",
  })));

  router.get("/stations/:id/track-plan", read(async (profile, topology, value) => {
    const id = topologyId(topology?.stations, value, 1);
    if (!id) return null;
    const layout = await client.snapshot(profile, "livemap/lines", null, { refresh: 60000, paths: false });
    const platformIds = layout.data && new Set(layout.data.lines.flatMap(line =>
      line.stops.filter(stop => stop.stationId === id && stop.platformId).map(stop => stop.platformId)));
    const plan = await stationView.plan(profile, id, platformIds);
    return plan ? { status: "supported", plan } : { status: "unavailable" };
  }));

  router.get("/stations/:id/track-time", read(async (profile, topology, value, req) => {
    const id = topologyId(topology?.stations, value, 1);
    if (!id) return null;
    const now = Date.now();
    const interval = Math.max(0, Math.min(5, Number(req.query.interval) || 0));
    if (req.query.forecast === "1") {
      const withPaths = req.query.paths === "1";
      const [prediction, layout, plan] = await Promise.all([
        client.snapshot(profile, "station-arrivals", id, { refresh: 30000 }),
        withPaths && client.snapshot(profile, "livemap/lines", null, { refresh: 15 * 60000, paths: true }),
        withPaths && stationView.plan(profile, id),
      ]);
      const actualStationId = topology?.stations?.find(row => reference(row.id, 1) === id)?.id;
      const timetable = actualStationId && getStationTimetable?.(actualStationId);
      const schedule = timetable?.entries ? stationTimetable(timetable.entries, timetable.referenceTime, now) : [];
      const arrivals = prediction.data?.arrivals ?? [];
      const future = forecastTimetable(arrivals, schedule, now);
      return { status: prediction.status, now, sourceAt: prediction.lastUpdated,
        conflicts: forecasts(future, interval * 60000),
        arrivals, schedule, future,
        ...(withPaths && layout?.data && plan ? { approaches: stationApproaches(layout.data.lines, id, plan) } : {}) };
    }
    const at = Number(req.query.at);
    if (req.query.at !== undefined && (!epoch(at) || at > now)) return null;
    if (at && at < now - DAY_MS) return { now, frame: null, trail: [] };
    const plan = await stationView.plan(profile, id);
    const frame = plan ? await stationView.frame(profile, plan, at) : null;
    const selected = frame?.trains.find(row => row[0] === req.query.train);
    const [trail, fleet] = await Promise.all([
      selected ? stationView.trail(profile, plan, frame.at, selected[0]) : [],
      selected && !at && !frame.stale ? client.snapshot(profile, "trains") : null,
    ]);
    const vehicle = fleet?.status === "ok" && uniqueIndex(fleet.data).get(reference(selected[0], 1));
    const route = vehicle?.active === false ? null : vehicle?.routeId;
    const matchingRoutes = route ? (topology?.routes ?? []).filter(row => reference(row.id, 2) === route) : [];
    const routeId = matchingRoutes.length === 1 ? matchingRoutes[0].id : null;
    return { now, frame, trail, routeId };
  }));
  router.get("/routes/:id/fleet", read(async (profile, topology, value) => {
    const id = topologyId(topology?.routes, value, 2);
    if (!id) return null;
    const endpoints = ["depots", "sidings", "trains"];
    const results = await Promise.all(endpoints.map(name => client.snapshot(profile, name)));
    const sources = Object.fromEntries(results.map(({ status, lastUpdated }, i) =>
      [endpoints[i], { status, lastUpdated }]));
    const fleet = routeFleet(id, ...results);
    const platformIds = [...new Set(fleet.active.map(row => row.platformId).filter(Boolean))];
    if (platformIds.length) {
      const unnamed = lookupPlatform ? [...new Set(fleet.active.filter(row => !row.platformName)
        .map(row => hexId(row.platformId)).filter(Boolean))].slice(0, 12) : [];
      const [layout, names] = await Promise.all([
        client.snapshot(profile, "livemap/lines", null, { refresh: 60000, paths: false }),
        Promise.all(unnamed.map(async id => [id, await platformName(profile, id)])),
      ]);
      const stopByPlatform = layout.data ? fleetNextStops(platformIds, layout.data, topology) : new Map();
      sources.layout = { status: layout.status, lastUpdated: layout.lastUpdated };
      const nameByPlatform = new Map(names);
      fleet.active = fleet.active.map(row => ({
        ...row, platformName: row.platformName || nameByPlatform.get(row.platformId) || "",
        nextStop: stopByPlatform.get(row.platformId) ?? null,
      }));
    }
    return { sources, ...fleet };
  }));
}

module.exports = { arrivalBoard, hexId, mountMagicData };
