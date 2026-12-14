const assert = require("node:assert/strict");
const test = require("node:test");
const LocalSchedule = require("../public/localSchedule");
const schedule = require("../src/schedule");
const store = require("../src/store");
const drafts = require("../src/drafts");

const DAY = 86400000;
const e = (routeId, arrivalMs, values = {}) => ({
  routeId, tripOriginMs: arrivalMs, arrivalMs, departureMs: null, platformName: "1", ...values,
});

test("individual edits set the total shift once, preserving both the route layer and the API deviation", () => {
  const edits = LocalSchedule.empty();
  edits.routes.a = 120000;
  const entry = e("a", DAY - 20000, { departureMs: 20000, deviationMs: 70000 });
  LocalSchedule.setTripShift(edits, "a", entry.tripOriginMs, 180000);
  const current = LocalSchedule.project(entry, "7", edits);
  assert.equal(current.delta, 180000);
  assert.equal(current.effArrival, 160000);
  assert.equal(current.effDeparture, 200000);
  assert.equal(current.effArrival - current.deviationMs, 90000);
  assert.equal(entry.arrivalMs, DAY - 20000);
  LocalSchedule.setTripShift(edits, "a", entry.tripOriginMs, 0);
  assert.equal(LocalSchedule.effectiveShift(edits, "a", entry.tripOriginMs), 0);
  assert.equal(LocalSchedule.routeShift(edits, "a"), 120000);
});

test("station-specific platform moves change conflicts across midnight while exact turnarounds are excluded", () => {
  const edits = LocalSchedule.empty();
  const a = e("a", DAY - 30000, { departureMs: 30000, hiddenByReverse: true, reverseRouteId: "b", reverseTripOriginMs: 10000 });
  const b = e("b", 10000);
  const c = e("b", 20000);
  const project = station => [a, b, c].map(row => LocalSchedule.project(row, station, edits, ["1", "2"]));
  const representative = ([first, ...others]) => LocalSchedule.displayTrip(first, new Map(others.map(row => [row.entryKey, row])));
  const pairs = rows => [...LocalSchedule.conflictPairs(rows, 0)].map(({ a, b }) => [a.tripOriginMs, b.tripOriginMs]);
  assert.deepEqual(pairs(project("7")), [[DAY - 30000, 20000]]);
  assert.equal(representative(project("7")).routeId, "b");
  LocalSchedule.setPlatform(edits, "7", "a", a.tripOriginMs, "1", "2");
  assert.equal(project("7")[0].effPlatform, "2");
  assert.equal(project("8")[0].effPlatform, "1");
  assert.deepEqual(pairs(project("7")), []);
  assert.equal(representative(project("7")).routeId, "a");
  assert.deepEqual(pairs(project("8")), [[DAY - 30000, 20000]]);
  assert.equal(LocalSchedule.project(a, "7", edits, ["1"]).effPlatform, "1");
});

test("a drifting anchor belongs to one trip when departures of the same route are close", () => {
  const rows = [e("a", 60000), e("a", 120000)];
  const edits = LocalSchedule.bindTrips(LocalSchedule.empty(), rows);
  LocalSchedule.setTripShift(edits, "a", 60000, 30000);
  assert.equal(LocalSchedule.effectiveShift(edits, "a", 120000), 0);
  LocalSchedule.setTripShift(edits, "a", 120000, 90000);
  assert.equal(LocalSchedule.effectiveShift(edits, "a", 60000), 30000);
  assert.equal(LocalSchedule.effectiveShift(edits, "a", 120000), 90000);
  const drift = LocalSchedule.bindTrips(edits, [e("a", 62000), e("a", 122000)]);
  assert.equal(LocalSchedule.effectiveShift(drift, "a", 62000), 30000);
  assert.equal(LocalSchedule.effectiveShift(drift, "a", 122000), 90000);
});

test("draft UTC times share the display axis and local conflict scan with server clock times across midnight", context => {
  const utc = DAY - 120000;
  const serverOffsetMin = 180, displayOffsetMin = -120;
  const alignment = (displayOffsetMin - serverOffsetMin) * 60000;
  const draft = LocalSchedule.normalize(utc + LocalSchedule.draftClockOffset(true, serverOffsetMin) + alignment);
  const live = LocalSchedule.normalize(utc + serverOffsetMin * 60000 +
    LocalSchedule.draftClockOffset(false, serverOffsetMin) + alignment);
  assert.equal(draft, live);
  assert.equal(draft, LocalSchedule.normalize(utc + displayOffsetMin * 60000));
  const stations = [{ id: "7", name: "West", x: 0 }, { id: "8", name: "East", x: 100 }];
  const topology = { stations, routes: [{ id: "a", name: "Server route", color: 12345, type: "train",
    stations: stations.map(st => ({ ...st, name: "1", dwellTime: 30000 })), durations: [120000] }] };
  const departure = LocalSchedule.normalize(utc + serverOffsetMin * 60000) + 180000;
  context.mock.method(store, "getTopology", () => topology);
  context.mock.method(store, "getDepartures", () => ({ currentTime: Date.parse("2026-12-14T00:00:00Z"),
    departures: [{ id: "a", departures: [{ deviation: 0, departures: [departure] }] }] }));
  context.mock.method(drafts, "list", () => [{ id: "draft-1", name: "Draft", color: 45678, type: "train",
    stops: stations.map(st => ({ stationId: st.id, platformName: "1", dwellTimeMs: 30000 })),
    durationsMs: [120000], departureTimesOfDayMs: [utc] }]);
  assert.equal(schedule.buildStationSchedule("7").entries.find(row => row.isDraft).tripOriginMs, utc);
  assert.deepEqual(schedule.scanStationsForConflicts(["7"], 60000), []);
  const result = schedule.scanStationsForConflicts(["7"], 60000, { includeDrafts: true, serverOffsetMin });
  assert.deepEqual(new Set(result[0].routeIds), new Set(["a", "draft-1"]));
});

test("server station scan and graph retain the source schedule while the local scan projects edits", context => {
  const vertices = [
    { id: "7", name: "Central", x: 0, y: 55, z: 0 },
    { id: "8", name: "East", x: 100, y: 55, z: 0 },
  ];
  const route = id => ({ id, name: id, type: "train", color: 12345,
    stations: vertices.map(row => ({ ...row, name: id === "c" ? "2" : "1", dwellTime: 30000 })),
    durations: [120000] });
  const topology = { stations: vertices, routes: ["a", "b", "c"].map(route) };
  const now = Date.parse("2026-12-14T00:00:00Z");
  const departures = { currentTime: now, departures: [
    { id: "a", departures: [{ deviation: 20000, departures: [170000] }] },
    { id: "b", departures: [{ deviation: 0, departures: [230000] }] },
    { id: "c", departures: [{ deviation: 0, departures: [940000] }] },
  ] };
  context.mock.method(store, "getTopology", () => topology);
  context.mock.method(store, "getDepartures", () => departures);
  context.mock.method(drafts, "list", () => []);
  const source = schedule.buildStationSchedule("7");
  const graph = schedule.buildRouteGraph("7", "8");
  const train = source.entries.find(row => row.routeId === "a");
  const point = graph.routes.find(row => row.routeId === "a").trips[0].points.find(row => row.stationId === "7");
  assert.equal(LocalSchedule.normalize(point.arrivalMs), train.arrivalMs);
  assert.equal(point.platformName, train.platformName);
  assert.equal(schedule.scanStationsForConflicts(["7"], 60000)[0].conflictCount, 2);
  assert.equal(schedule.getRouteConflictedTrips("a", 60000).find(row => row.stationId === "7")?.conflictingRoutes[0].routeId, "b");
  const edits = LocalSchedule.empty();
  LocalSchedule.setPlatform(edits, "7", "a", train.tripOriginMs, train.platformName, "2");
  assert.deepEqual(schedule.scanStationsForConflicts(["7"], 60000, { edits }), []);
  assert.equal(schedule.buildStationSchedule("7").entries.find(row => row.routeId === "a").platformName, train.platformName);
});
