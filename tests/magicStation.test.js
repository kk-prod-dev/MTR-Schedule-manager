const assert = require("node:assert/strict");
const { mkdtemp, mkdir, readFile, readdir, writeFile, rm } = require("node:fs/promises");
const { createHash } = require("node:crypto");
const { tmpdir } = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createStationView, forecasts, forecastTimetable, stationApproaches, stationTimetable } = require("../src/magicStation");

test("the station view uses exact MAGIC ids and replays only the selected profile and tracks", async context => {
  const dataDir = await mkdtemp(path.join(tmpdir(), "mtr-magic-history-"));
  context.after(() => rm(dataDir, { recursive: true, force: true }));
  const profile = { server: "https://mtr.example", dashboard: "https://magic.example", dimension: "minecraft/overworld" };
  const position = (x, y = 55) => ({ x, y, z: 0 });
  const rails = [
    { position1: position(-10), position2: position(10) },
    { position1: position(10), position2: position(400) },
    { position1: position(40, 85), position2: position(100, 85) },
  ];
  const station = { id: "9223372036854775807", position1: { x: -20, y: 50, z: -30 }, position2: { x: 20, y: 60, z: 30 } };
  const layout = JSON.stringify({ stations: [station], platforms: [], rails })
    .replace('"9223372036854775807"', "9223372036854775807");
  const view = createStationView(async (_, url) => url.includes("mode=rails") ? new Response(layout) :
    Response.json({ cachedResponseTime: Date.now(), vehicles: [] }), { dataDir });
  assert.equal(await view.supports(profile), true);
  assert.equal(await view.plan(profile, "8000000000000000"), null);
  const plan = await view.plan(profile, "7fffffffffffffff");
  assert.equal(plan.tracks.length, 2);
  assert.deepEqual(plan.tracks[1][1], [276, 0, 55]);
  assert.deepEqual((await view.frame(profile, plan)).trains, []);

  const at = Date.now() - 15000;
  const directory = path.join(dataDir, "magic-train-history");
  await mkdir(directory);
  const hash = createHash("sha256").update(JSON.stringify(Object.values(profile))).digest("hex");
  const trains = [["10", 50, 0, 55], ["11", 55, 0, 85]];
  await writeFile(path.join(directory, `${hash}-${Math.floor(at / 60000)}.jsonl`),
    JSON.stringify({ at, trains }) + "\n");
  assert.deepEqual(await view.frame(profile, plan, at + 1500), { at, trains: [trains[0]] });
  assert.deepEqual(await view.trail(profile, plan, at + 1500, "10"), [[at, [50, 0, 55]]]);
  assert.equal(await view.frame(profile, plan, at + 12000), null);
  assert.equal(await view.frame({ ...profile, dimension: "minecraft/the_nether" }, plan, at + 1500), null);
});

test("forecast distinguishes platform occupation overlap from short arrival intervals across midnight", () => {
  const start = Date.parse("2026-12-12T23:59:30Z");
  const first = { platformName: "1", arrival: start, departure: start + 45000 };
  const second = { platformName: "1", arrival: start + 40000, departure: start + 45000 };
  const third = { platformName: "1", arrival: start + 95000, departure: null };
  const fourth = { platformName: "2", arrival: start + 40000, departure: start + 80000 };
  const result = forecasts([fourth, third, second, first], 60000);
  assert.deepEqual(result.map(row => [row.platform, row.kind, row.first, row.second]),
    [["1", "overlap", first, second], ["1", "interval", second, third]]);
});

test("replay finds a recent frame across midnight, skips damaged rows and enforces the rolling cutoff", async context => {
  const now = Date.parse("2026-12-14T00:01:00Z");
  context.mock.method(Date, "now", () => now);
  const dataDir = await mkdtemp(path.join(tmpdir(), "mtr-magic-history-"));
  context.after(() => rm(dataDir, { recursive: true, force: true }));
  const profile = { server: "mtr", dashboard: "magic", dimension: "world" };
  const plan = { bounds: [0, 0, 10, 10], tracks: [[[0, 0, 60], [10, 0, 60]]] };
  const trains = [["10", 2, 0, 60]];
  const at = Date.parse("2026-12-13T23:59:58Z");
  const cutoff = now - 86400000;
  const directory = path.join(dataDir, "magic-train-history");
  const hash = createHash("sha256").update(JSON.stringify(Object.values(profile))).digest("hex");
  await mkdir(directory);
  const archive = (at, content) => writeFile(path.join(directory, `${hash}-${Math.floor(at / 60000)}.jsonl`), content);
  await archive(at, JSON.stringify({ at, trains }) + "\nnull\n{\"at\":");
  await archive(cutoff - 1000, JSON.stringify({ at: cutoff - 1000, trains }));
  const view = createStationView(null, { dataDir });
  assert.deepEqual(await view.frame(profile, plan, at + 8000), { at, trains });
  assert.equal(await view.frame(profile, plan, at + 11000), null);
  assert.equal(await view.frame(profile, plan, cutoff + 1000), null);
});

test("timetable estimates retain the date of known departures and follow the route through the platform", () => {
  const now = Date.parse("2026-12-13T00:01:00Z");
  const entry = { routeId: "000AA", routeName: "Night train", platformName: "2",
    arrivalMs: 86400000 - 20000, departureMs: 20000, relArrivalMs: -80000 };
  const schedule = stationTimetable([entry, { ...entry, isDraft: true, routeId: "BB" }], now, now);
  assert.deepEqual(schedule.map(row => [row.routeId, row.arrival, row.departure - row.arrival]),
    [["aa", now - 80000, 40000], ["aa", now - 80000 + 86400000, 40000]]);
  const approaches = stationApproaches([{
    id: "aa", stops: [{ stationId: "7", platformId: "f", x: 25, z: 0 }],
    paths: [[[-25, 0], [25, 0], [25, 20], [450, 20]]],
  }], "7", { platforms: [{ id: "f", name: "2" }] });
  assert.deepEqual(approaches.aa[0].before.at(-1), [-25, 0]);
  assert.deepEqual(approaches.aa[0].after.at(-1), [325, 20]);
});

test("the MTR fallback extends a capped MAGIC board without duplicating arrivals it covers", () => {
  const first = 100000;
  const arrivals = Array.from({ length: 120 }, (_, i) => ({ routeId: "a", platformName: "1", arrival: first + i }));
  const duplicate = { routeId: "a", platformName: "1", arrival: first + 50 };
  const later = { routeId: "a", platformName: "1", arrival: first + 140 };
  const uncovered = { routeId: "b", platformName: "2", arrival: first + 150 };
  const result = forecastTimetable(arrivals, [duplicate, later, uncovered], first);
  assert.equal(result.length, 122);
  assert.deepEqual(result.slice(-2), [later, uncovered]);
  assert.equal(result.includes(duplicate), false);
});

test("live frames retain separate vehicles, recover to a fresh empty frame and isolate pending profile revisions", async context => {
  let now = Date.parse("2026-12-14T00:01:00Z");
  context.mock.method(Date, "now", () => now);
  const profile = { server: "mtr", dashboard: "magic", dimension: "world", revision: 1 };
  const plan = { bounds: [0, 0, 10, 10], tracks: [[[0, 0, 60], [10, 0, 60]]] };
  const vehicles = ["10", "20"].map((id, x) => ({ id, position: { x, y: 60, z: 0 }, lineNumber: "A" }));
  let source = now;
  let body = vehicles;
  let failure = false;
  let hold;
  const view = createStationView(async () => {
    if (hold) return hold;
    return failure ? new Response("", { status: 503 }) : Response.json({ cachedResponseTime: source, vehicles: body });
  }, {});
  const frame = await view.frame(profile, plan);
  assert.deepEqual(frame.trains.map(row => row[0]), ["10", "20"]);
  assert.equal(frame.stale, false);

  now += 1000;
  failure = true;
  assert.equal((await view.frame(profile, plan)).stale, true);
  now += 1000;
  failure = false;
  body = [];
  assert.deepEqual((await view.frame(profile, plan)).trains, frame.trains);
  now += 1000;
  source = now;
  assert.deepEqual(await view.frame(profile, plan), { at: now, stale: false, trains: [], motion: {} });

  now += 1000;
  let release;
  hold = new Promise(resolve => { release = resolve; });
  const old = view.frame(profile, plan);
  hold = null;
  source = now;
  body = vehicles.slice(1);
  assert.deepEqual((await view.frame({ ...profile, revision: 3 }, plan)).trains.map(row => row[0]), ["20"]);
  release(Response.json({ cachedResponseTime: source, vehicles: vehicles.slice(0, 1) }));
  assert.deepEqual((await old).trains.map(row => row[0]), ["10"]);
  assert.deepEqual((await view.frame({ ...profile, revision: 3 }, plan)).trains.map(row => row[0]), ["20"]);
});

test("returning to a profile refreshes its live cache without recording the same source frame again", async context => {
  const source = Date.parse("2026-12-14T00:01:00Z");
  let now = source;
  context.mock.method(Date, "now", () => now);
  const dataDir = await mkdtemp(path.join(tmpdir(), "mtr-magic-history-"));
  context.after(() => rm(dataDir, { recursive: true, force: true }));
  let profile = { server: "mtr", dashboard: "magic", dimension: "world", revision: 1 };
  const plan = { bounds: [0, 0, 10, 10], tracks: [[[0, 0, 60], [10, 0, 60]]] };
  const view = createStationView(async () => Response.json({ cachedResponseTime: source, vehicles: [] }),
    { dataDir, recordingProfile: () => profile });
  assert.equal((await view.frame(profile, plan)).at, now);
  now += 6000;
  profile = { ...profile, revision: 3 };
  assert.equal((await view.frame(profile, plan)).at, now);
  const directory = path.join(dataDir, "magic-train-history");
  const files = await readdir(directory);
  assert.equal(files.length, 1);
  const rows = (await readFile(path.join(directory, files[0]), "utf8")).trim().split("\n").map(line => JSON.parse(line));
  assert.deepEqual(rows, [{ at: source, source, trains: [] }]);
});
