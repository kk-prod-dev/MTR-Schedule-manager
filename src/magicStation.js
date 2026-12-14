const fs = require("node:fs/promises");
const path = require("node:path");
const { createHash } = require("node:crypto");

const DAY = 86400000;
const SAMPLE = 5000;
const MAX_FRAME_GAP = SAMPLE * 2;
const LIVE_SAMPLE = 1000;
const MINUTE = 60000;
const MARGIN = 256;
const point = p => [p?.x, p?.z, p?.y].every(Number.isFinite);
const xyz = p => [p.x, p.z, p.y];
const clock = value => Number.isSafeInteger(value) && value > 0;
const label = value => typeof value === "string" ? value.slice(0, 100) : "";
const bucket = at => Math.floor(at / MINUTE);
const profileKey = ({ server, dashboard, dimension }) => JSON.stringify([server, dashboard, dimension]);
const snapshotKey = profile => JSON.stringify([profileKey(profile), profile.revision]);

function stationHex(value) {
  if (!/^-?\d{1,20}$/.test(String(value))) return "";
  return BigInt.asUintN(64, BigInt(value)).toString(16);
}

function readLayout(raw) {
  // MAGIC serializes these Java long IDs as decimal JSON numbers.
  const body = JSON.parse(raw.replace(/"id"\s*:\s*(-?\d+)(?=\s*[,}])/g, '"id":"$1"'));
  if (!Array.isArray(body.stations) || !Array.isArray(body.platforms) || !Array.isArray(body.rails)) {
    throw new Error("Missing MAGIC rail geometry");
  }
  const stations = new Map(body.stations.filter(row => point(row?.position1) && point(row.position2))
    .map(row => [stationHex(row.id), [xyz(row.position1), xyz(row.position2)]]));
  const rails = body.rails.filter(row => point(row?.position1) && point(row.position2)).map(row => {
    const from = xyz(row.position1);
    const to = xyz(row.position2);
    const curve = row.curvePoints?.filter(point).map(xyz);
    return { from, to, points: curve?.length >= 2 ? curve : [from, to] };
  });
  const platforms = body.platforms.filter(row => point(row?.position1) && point(row.position2))
    .map(row => ({ id: stationHex(row.id), name: label(row.name), from: xyz(row.position1), to: xyz(row.position2) }));
  return { stations, rails, platforms, plans: new Map() };
}

function inside([x, z, y], bounds) {
  return x >= bounds[0] && z >= bounds[1] && x <= bounds[2] && z <= bounds[3]
    && (bounds.length < 6 || (y >= bounds[4] && y <= bounds[5]));
}

function clip(from, to, bounds) {
  let start = 0;
  let end = 1;
  const limits = [[bounds[0], bounds[2]], [bounds[1], bounds[3]]];
  if (bounds.length === 6) limits.push([bounds[4], bounds[5]]);
  for (const [axis, [min, max]] of limits.entries()) {
    const delta = to[axis] - from[axis];
    if (delta === 0) {
      if (from[axis] < min || from[axis] > max) return [];
      continue;
    }
    const a = (min - from[axis]) / delta;
    const b = (max - from[axis]) / delta;
    start = Math.max(start, Math.min(a, b));
    end = Math.min(end, Math.max(a, b));
    if (start >= end) return [];
  }
  return [start, end].map(t => from.map((value, axis) => value + t * (to[axis] - value)));
}

function nearSegment(point, [from, to]) {
  const delta = to.map((value, i) => value - from[i]);
  const relative = point.map((value, i) => value - from[i]);
  const lengthSquared = delta.reduce((sum, value) => sum + value * value, 0);
  const projection = delta.reduce((sum, value, i) => sum + relative[i] * value, 0);
  const t = lengthSquared ? Math.min(1, Math.max(0, projection / lengthSquared)) : 0;
  return Math.hypot(...relative.map((value, i) => value - t * delta[i])) <= 8;
}

function stationPlan(layout, stationId, platformIds) {
  const area = layout.stations.get(stationId);
  if (!area) return null;
  const [a, b] = area;
  const zone = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  if (Math.max(Math.abs(a[2]), Math.abs(b[2])) < 30000000) zone.push(Math.min(a[2], b[2]), Math.max(a[2], b[2]));
  const bounds = [zone[0] - MARGIN, zone[1] - MARGIN, zone[2] + MARGIN, zone[3] + MARGIN];
  const platformRows = layout.platforms.filter(({ id, from, to }) => platformIds?.size
    ? platformIds.has(id) : inside(from.map((v, i) => (v + to[i]) / 2), zone));
  const segments = [];
  const connected = new Map();
  for (const rail of layout.rails) {
    const parts = rail.points.slice(1).map((to, i) => clip(rail.points[i], to, bounds)).filter(pair => pair.length);
    if (!parts.length) continue;
    const keys = [rail.from, rail.to].filter(p => inside(p, bounds)).map(p => p.join(","));
    const startsInZone = rail.points.some(p => inside(p, zone)) ||
      rail.points.some((p, i) => i > 0 && clip(rail.points[i - 1], p, zone).length);
    const item = { parts, keys, startsInZone };
    segments.push(item);
    for (const key of keys) {
      if (!connected.has(key)) connected.set(key, []);
      connected.get(key).push(item);
    }
  }
  const visible = new Set(segments.filter(item => item.startsInZone));
  for (const item of visible) {
    for (const key of item.keys) for (const next of connected.get(key)) visible.add(next);
  }
  return { bounds, platforms: platformRows, tracks: [...visible].flatMap(item => item.parts) };
}

function readVehicles(body) {
  if (!Array.isArray(body?.vehicles) || !clock(body.cachedResponseTime)) throw new Error("Missing MAGIC train positions");
  const vehicles = body.vehicles.filter(row => point(row?.position) && /^[a-f\d]{1,16}$/i.test(row.id));
  if (body.vehicles.length && !vehicles.length) throw new Error("Incompatible MAGIC train positions");
  const trains = vehicles.map(row => [
    row.id, ...xyz(row.position).map(v => Math.round(v * 10) / 10),
    Number.isFinite(row.speed) ? Math.round(Math.abs(row.speed) * 3600) : null,
    Number.isFinite(row.bearing) ? Math.round(row.bearing) : null,
    label(row.lineNumber), label(row.lineName), label(row.destination),
  ]);
  const motion = Object.fromEntries(vehicles.flatMap(row => {
    if (!Array.isArray(row.motion?.points) || row.motion.points.length < 2 || !Number.isFinite(row.speed) || row.speed <= 0 ||
      !row.motion.points.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite))) return [];
    const stop = [row.motion.stopAt, ...(Array.isArray(row.motion.stops) ? row.motion.stops.map(p => p?.[0]) : [])]
      .filter(x => Number.isFinite(x) && x >= 0);
    return [[row.id, { points: row.motion.points, speed: row.speed, stop: stop.length ? Math.min(...stop) : null }]];
  }));
  return { trains, motion };
}

function approach(paths, platform, center) {
  const limit = 320;
  const [x, z] = center;
  let best;
  for (const points of paths) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const length = dx * dx + dz * dz;
      if (!length) continue;
      const fraction = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / length));
      const at = [a[0] + dx * fraction, a[1] + dz * fraction];
      const distance = Math.hypot(x - at[0], z - at[1]);
      if (distance <= 12 && (!best || distance < best.distance)) best = { points, i, at, distance };
    }
  }
  if (!best) return null;
  const walk = step => {
    let remaining = limit;
    let from = best.at;
    const result = [from];
    for (let i = step < 0 ? best.i - 1 : best.i; best.points[i] && remaining > 0; i += step) {
      const to = best.points[i];
      const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (distance > remaining) {
        result.push(from.map((v, axis) => v + (to[axis] - v) * remaining / distance));
        break;
      }
      remaining -= distance;
      result.push(to);
      from = to;
    }
    return result;
  };
  return { platform, before: walk(-1), after: walk(1) };
}

function stationApproaches(lines, stationId, plan) {
  const platforms = new Map(plan.platforms.map(platform => [platform.id, platform]));
  return Object.fromEntries(lines.flatMap(line => {
    const routes = line.stops.filter(stop => stop.stationId === stationId && platforms.has(stop.platformId));
    const approaches = routes.flatMap(stop => {
      const platform = platforms.get(stop.platformId);
      const track = approach(line.paths, platform.name, [stop.x, stop.z]);
      return track ? [track] : [];
    });
    return approaches.length ? [[line.id, approaches]] : [];
  }));
}

function stationTimetable(entries, referenceTime, now) {
  const today = Math.floor(now / DAY) * DAY;
  const rows = new Map();
  for (const entry of entries) {
    if (entry.isDraft || !Number.isFinite(entry.arrivalMs)) continue;
    const planned = ((entry.arrivalMs - (entry.deviationMs || 0)) % DAY + DAY) % DAY;
    const actual = Number.isFinite(entry.relArrivalMs) && referenceTime ? referenceTime + entry.relArrivalMs : null;
    const duration = entry.departureMs == null ? null : ((entry.departureMs - entry.arrivalMs) % DAY + DAY) % DAY;
    for (const start of [today - DAY, today, today + DAY]) {
      const occurrence = start + planned;
      const arrival = actual !== null && Math.abs(actual - occurrence) < DAY / 2 ? actual : occurrence;
      if (arrival < now - DAY || arrival > now + DAY) continue;
      const routeId = entry.routeId.toLowerCase().split("-").map(part => part.replace(/^0+(?=.)/, "")).join("-");
      rows.set(routeId + ":" + entry.platformName + ":" + arrival, { arrival,
        departure: duration == null ? null : arrival + duration, routeId,
        platformName: entry.platformName.replace(/\/[A-Z]$/, ""), routeName: entry.routeName, routeNumber: entry.routeNumber,
        origin: entry.isOrigin, terminating: entry.isTerminus, source: "mtr" });
    }
  }
  return [...rows.values()].sort((a, b) => a.arrival - b.arrival);
}

function forecastTimetable(arrivals, schedule, now) {
  const start = row => row.arrival ?? row.departure;
  const coveredRoutes = new Set(arrivals.map(row => row.routeId));
  const platforms = new Map();
  for (const row of arrivals) {
    const coverage = platforms.get(row.platformName) ?? { count: 0, last: 0 };
    coverage.count++;
    coverage.last = Math.max(coverage.last, start(row));
    platforms.set(row.platformName, coverage);
  }
  // MAGIC caps its 24-hour board at 300 rows overall and 120 per platform.
  const cutoff = arrivals.length >= 300 ? Math.max(...arrivals.map(start)) : Infinity;
  const extra = schedule.filter(row => {
    if (row.arrival < now) return false;
    const coverage = platforms.get(row.platformName);
    const platformCutoff = coverage?.count >= 120 ? coverage.last : Infinity;
    return !coveredRoutes.has(row.routeId) || row.arrival > Math.min(cutoff, platformCutoff);
  });
  return [...arrivals, ...extra].sort((a, b) => start(a) - start(b));
}

function forecasts(arrivals, minIntervalMs) {
  const byPlatform = new Map();
  for (const row of arrivals) {
    if (!row.platformName) continue;
    if (!byPlatform.has(row.platformName)) byPlatform.set(row.platformName, []);
    byPlatform.get(row.platformName).push(row);
  }
  const conflicts = [];
  for (const [platform, items] of byPlatform) {
    const ordered = items.sort((a, b) => (a.arrival ?? a.departure) - (b.arrival ?? b.departure));
    for (const [index, first] of ordered.entries()) {
      const start = first.arrival ?? first.departure;
      const end = Math.max(start, first.departure ?? start);
      for (let i = index + 1; i < ordered.length; i++) {
        const second = ordered[i];
        const at = second.arrival ?? second.departure;
        if (at >= Math.max(end, start + minIntervalMs)) break;
        conflicts.push({ at, platform, kind: at < end ? "overlap" : "interval", first, second });
      }
    }
  }
  return conflicts.sort((a, b) => a.at - b.at);
}

function createStationView(request, { dataDir, recordingProfile }) {
  const directory = dataDir && path.join(dataDir, "magic-train-history");
  const layouts = new Map();
  const live = new Map();
  const recordings = new Map();
  let currentSample;
  let lastCleanup;
  const historyFile = (key, minute) => path.join(directory, `${createHash("sha256").update(key).digest("hex")}-${minute}.jsonl`);

  function getLayout(profile) {
    const key = snapshotKey(profile);
    const cached = layouts.get(key);
    if (cached && Date.now() < cached.expires) return cached.promise;
    const query = new URLSearchParams({ mode: "rails", dimension: profile.dimension });
    const cachedLayout = { expires: Infinity, layout: cached?.layout };
    cachedLayout.promise = (async () => {
      const response = await request(profile.dashboard, "/api/rails?" + query, { timeout: 30000 });
      if (!response.ok) {
        await response.body?.cancel();
        return null;
      }
      return readLayout(await response.text());
    })().catch(() => null).then(result => {
      cachedLayout.expires = Date.now() + (result ? 15 * MINUTE : MINUTE);
      if (result) cachedLayout.layout = result;
      return cachedLayout.layout;
    });
    layouts.set(key, cachedLayout);
    if (layouts.size > 2) layouts.delete(layouts.keys().next().value);
    return cachedLayout.promise;
  }

  async function sample(profile, persist = false, refresh = SAMPLE) {
    const key = snapshotKey(profile);
    let entry = live.get(key);
    if (!entry) {
      entry = {};
      live.set(key, entry);
      if (live.size > 4) live.delete(live.keys().next().value);
    }
    if (!entry.pending && !(Date.now() < entry.retryAt || Date.now() - entry.checkedAt < refresh - 150)) {
      entry.pending = (async () => {
        const query = new URLSearchParams({ mode: "core-vehicles", dimension: profile.dimension });
        const response = await request(profile.dashboard, "/api/rails?" + query);
        if (!response.ok) {
          await response.body?.cancel();
          throw new Error("MAGIC locations unavailable");
        }
        const body = await response.json();
        const { trains, motion } = readVehicles(body);
        const at = Date.now();
        if (!entry.frame || body.cachedResponseTime > entry.frame.source) {
          entry.frame = { at, source: body.cachedResponseTime, trains };
          entry.motion = motion;
          entry.failed = false;
        }
        entry.checkedAt = at;
      })().catch(() => {
        entry.failed = true;
        entry.retryAt = Date.now() + (entry.frame ? LIVE_SAMPLE : MINUTE);
      }).finally(() => { entry.pending = null; });
    }
    await entry.pending;
    const frame = entry.frame;
    if (!frame || !persist || !directory || entry.failed || Date.now() - frame.at >= MAX_FRAME_GAP ||
      snapshotKey(recordingProfile?.() ?? {}) !== key) return frame;
    const archiveKey = profileKey(profile);
    const record = recordings.get(archiveKey) ?? { at: 0, source: 0 };
    if (!record.writing && frame.at - record.at >= SAMPLE - 250 && frame.source > record.source) {
      recordings.set(archiveKey, record);
      record.writing = true;
      try {
        await fs.mkdir(directory, { recursive: true });
        if (snapshotKey(recordingProfile?.() ?? {}) !== key) return frame;
        await fs.appendFile(historyFile(archiveKey, bucket(frame.at)), JSON.stringify(frame) + "\n");
        record.at = frame.at;
        record.source = frame.source;
      } catch { /* Live positions remain available after a failed archive write. */ }
      finally { record.writing = false; }
    }
    return frame;
  }

  async function cleanup() {
    const cutoff = bucket(Date.now() - DAY);
    if (!directory || cutoff === lastCleanup) return;
    lastCleanup = cutoff;
    const names = await fs.readdir(directory).catch(() => []);
    const expired = names.filter(name => /^[a-f\d]{64}-\d+\.jsonl$/.test(name) && Number(name.slice(65, -6)) < cutoff);
    for (const name of expired) await fs.unlink(path.join(directory, name)).catch(() => {});
  }

  if (recordingProfile) {
    const timer = setInterval(() => {
      if (currentSample) return;
      const profile = recordingProfile();
      currentSample = Promise.all([profile && sample(profile, true), cleanup()])
        .finally(() => { currentSample = null; });
    }, SAMPLE);
    timer.unref();
  }

  async function history(profile, at) {
    if (!directory) return null;
    const earliest = Math.max(at - MAX_FRAME_GAP, Date.now() - DAY);
    const nearest = await Promise.all([...new Set([bucket(at), bucket(earliest)])].map(async minute => {
      const frames = await readHistory(profile, minute);
      return frames.reverse().find(value => value.at <= at && value.at >= earliest);
    }));
    return nearest.find(Boolean);
  }

  async function readHistory(profile, minute) {
    const source = await fs.readFile(historyFile(profileKey(profile), minute), "utf8").catch(() => "");
    const frames = [];
    for (const line of source.trim().split("\n")) {
      try {
        const frame = JSON.parse(line);
        if (clock(frame?.at) && Array.isArray(frame.trains)) {
          frame.trains = frame.trains.filter(row => Array.isArray(row) && typeof row[0] === "string" &&
            row.length >= 4 && row.slice(1, 4).every(Number.isFinite));
          frames.push(frame);
        }
      }
      catch { /* An interrupted write may leave an incomplete last row. */ }
    }
    return frames;
  }

  function onPlan(location, plan) {
    return inside(location, plan.bounds) && plan.tracks.some(segment => nearSegment(location, segment));
  }

  function crop(frame, plan) {
    if (!frame) return null;
    const trains = frame.trains.filter(row => onPlan(row.slice(1, 4), plan));
    return { at: frame.at, trains };
  }

  return {
    async supports(profile) {
      const layout = await getLayout(profile);
      return Boolean(layout?.stations.size && layout.rails.length);
    },
    async plan(profile, stationId, platformIds) {
      const layout = await getLayout(profile);
      if (!layout) return null;
      if (platformIds || !layout.plans.has(stationId)) {
        layout.plans.set(stationId, stationPlan(layout, stationId, platformIds));
      }
      const plan = layout.plans.get(stationId);
      return plan?.tracks.length ? plan : null;
    },
    async frame(profile, plan, at) {
      const result = crop(at ? await history(profile, at) : await sample(profile, true, LIVE_SAMPLE), plan);
      if (at || !result) return result;
      const entry = live.get(snapshotKey(profile));
      const stale = entry.failed || Date.now() - result.at > 15000;
      const motion = stale ? {} : entry.motion;
      return { ...result, stale, motion: Object.fromEntries(result.trains.flatMap(train => motion[train[0]] ? [[train[0], motion[train[0]]]] : [])) };
    },
    async trail(profile, plan, at, id) {
      if (!directory || !/^[a-f\d]{1,16}$/i.test(id)) return [];
      const cutoff = Math.max(at - MINUTE, Date.now() - DAY);
      const groups = await Promise.all([...new Set([bucket(cutoff), bucket(at)])].map(minute => readHistory(profile, minute)));
      return groups.flat().filter(frame => frame.at >= cutoff && frame.at <= at).map(frame => {
        const row = frame.trains.find(train => train[0] === id);
        const location = row?.slice(1, 4);
        return location && onPlan(location, plan) ? [frame.at, location] : [frame.at, null];
      });
    },
  };
}

module.exports = { createStationView, forecasts, forecastTimetable, stationApproaches, stationTimetable };
