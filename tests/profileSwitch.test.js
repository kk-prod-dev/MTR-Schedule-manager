const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const vm = require("node:vm");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const test = require("node:test");

test("restarting on an offline profile never loads another server's cached network", context => {
  const dir = mkdtempSync(join(tmpdir(), "mtr-cache-test-"));
  context.after(() => rmSync(dir, { recursive: true, force: true }));
  const a = "http://127.0.0.1:8888";
  const b = "http://127.0.0.1:8889";
  const topology = { stations: [{ id: "ab" }], routes: [] };
  writeFileSync(join(dir, "topology.json"), JSON.stringify(topology));
  writeFileSync(join(dir, "departures-cache.json"), JSON.stringify({ departures: [] }));
  writeFileSync(join(dir, "delay-history.jsonl"), JSON.stringify({ routeId: "ab", ts: Date.now() }) + "\n");

  function read(server, dimension = 0) {
    const output = execFileSync(process.execPath, ["-e", `
      const config = require("./config");
      config.DIMENSION = ${dimension};
      const store = require("./src/store");
      store.loadFromDisk();
      store.readDelayHistory().then(history => {
        console.log(JSON.stringify([store.getTopology(), store.getDepartures(), history.length]));
      });
    `], { encoding: "utf8", env: { ...process.env, MTR_DATA_DIR: dir, MTR_BASE_URL: server } });
    return JSON.parse(output);
  }

  // An old installation may have last connected to B while retaining A's untagged cache.
  assert.deepEqual(read(b), [null, null, 0]);
  assert.deepEqual(read(a), [null, null, 0]);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, "topology.json"), "utf8")), topology);
  const cacheProfile = JSON.stringify([a, 0]);
  writeFileSync(join(dir, "topology.json"), JSON.stringify({ ...topology, cacheProfile }));
  writeFileSync(join(dir, "departures-cache.json"), JSON.stringify({ departures: [], cacheProfile }));
  writeFileSync(join(dir, "delay-history.jsonl"), JSON.stringify({ routeId: "ab", ts: Date.now(), cacheProfile }) + "\n");
  assert.deepEqual(read(a), [{ ...topology, cacheProfile }, { departures: [], cacheProfile }, 1]);
  assert.deepEqual(read(b), [null, null, 0]);
  assert.deepEqual(read(a, 1), [null, null, 0]);
  writeFileSync(join(dir, "topology.json"), JSON.stringify({ ...topology, cacheProfile: JSON.stringify([b, 0]) }));
  assert.equal(read(a)[0], null);
  assert.deepEqual(read(b)[0].stations, topology.stations);
});

test("a delayed turnaround cannot add an override after switching away and back to the same IDs", async () => {
  const app = readFileSync("public/app.js", "utf8");
  const changes = [];
  let release;
  const response = new Promise(resolve => { release = resolve; });
  const context = vm.createContext({
    fetch: () => response, encodeURIComponent,
    setOverride: (...args) => changes.push(args),
    persistOverrides() {}, renderDashboardFromCache() {}, renderGraphFromCache() {},
    state: { lastScheduleData: { entries: [{ routeId: "a", tripOriginMs: 100, reverseRouteId: "b", reverseTripOriginMs: 200 }] } },
    serverSwitchGeneration: 0, serverSwitching: false, editRevision: 1,
  });
  const start = app.indexOf("async function applyReverseShift(");
  const end = app.indexOf("// ── Подсветка цепочки", start);
  vm.runInContext(app.slice(start, end), context);
  const pending = context.applyReverseShift("a", 100, 120000);
  context.serverSwitchGeneration = 2;
  release({ ok: true, json: async () => ({ chain: [{ routeId: "b", tripOriginMs: 200 }] }) });
  await pending;
  assert.deepEqual(changes, []);
  await context.applyReverseShift("a", 100, 60000);
  assert.deepEqual(changes, [["b", 200, 60000, true]]);
});

test("the history snapshot API aggregates only deviations from the selected profile", context => {
  const dir = mkdtempSync(join(tmpdir(), "mtr-delay-snapshot-"));
  context.after(() => rmSync(dir, { recursive: true, force: true }));
  const a = "http://127.0.0.1:9";
  const ts = Date.now() - 60000;
  const rows = [
    { ts, routeId: "ab", deviation: 60000, cacheProfile: JSON.stringify([a, 0]) },
    { ts, routeId: "ab", deviation: 900000, cacheProfile: JSON.stringify(["http://127.0.0.1:10", 0]) },
    { ts, routeId: "ab", deviation: 800000 },
  ];
  writeFileSync(join(dir, "delay-history.jsonl"), rows.map(row => JSON.stringify(row)).join("\n") + "\n");
  const output = execFileSync(process.execPath, ["-e", `
    const { server } = require("./server");
    server.once("listening", async () => {
      try {
        const response = await fetch("http://127.0.0.1:" + server.address().port + "/api/analytics/history-snapshot");
        if (!response.ok) throw new Error("HTTP " + response.status);
        console.log("SNAPSHOT " + JSON.stringify(await response.json()));
        process.exit(0);
      } catch (error) { console.error(error); process.exit(1); }
    });
  `], { encoding: "utf8", timeout: 5000,
    env: { ...process.env, PORT: "0", MTR_BIND_HOST: "127.0.0.1", MTR_DATA_DIR: dir, MTR_BASE_URL: a } });
  const actual = JSON.parse(output.match(/^SNAPSHOT (.+)$/m)[1]);
  assert.deepEqual(actual[0].routes, [{ routeId: "ab", avgMs: 60000 }]);
});

test("reverse routes are recalculated for profiles with matching IDs and snapshot clocks", context => {
  const store = require("../src/store");
  const { listRoutes } = require("../src/schedule");
  const stations = [{ id: "7", name: "West" }, { id: "8", name: "East" }, { id: "9", name: "North" }];
  const route = (id, stops) => ({ id, name: id, color: 12345, stations: stops.map(id => ({ id })) });
  const a = { stations, fetchedAt: 12345, routes: [route("a", ["7", "8"]), route("b", ["8", "7"])] };
  const b = { stations, fetchedAt: 12345, routes: [route("a", ["7", "8"]), route("b", ["8", "9"])] };
  let active;
  context.mock.method(store, "getTopology", () => active);
  context.mock.method(require("../src/drafts"), "list", () => []);
  const reverseFor = topology => { active = topology; return listRoutes().find(row => row.id === "a").reverseRouteId; };
  assert.equal(reverseFor(a), "b");
  assert.equal(reverseFor(b), null);
  assert.equal(reverseFor(a), "b");
});

test("opening a station publishes the new title and hash context before switching the view", () => {
  const app = readFileSync("public/app.js", "utf8");
  const calls = [];
  const state = { stations: [{ id: "8", name: "East" }], currentStationId: "7", _dashboardScrolled: true };
  const context = vm.createContext({ state, window: { MagicStation: { openTimetable: () => calls.push("timetable") } },
    scheduleAC: { setSelected: (id, name) => calls.push([id, name]) },
    switchToTab: tab => calls.push([tab, state.currentStationId]), renderNextFavorites() {}, updateFavoriteBtn() {},
    loadSchedule: () => state.currentStationId });
  vm.runInContext(app.slice(app.indexOf("function gotoStationSchedule("), app.indexOf("async function openRouteModal(")), context);
  assert.equal(context.gotoStationSchedule("8"), "8");
  assert.deepEqual(calls, [["8", "East"], "timetable", ["schedule", "8"]]);
  assert.equal(state._dashboardScrolled, false);
});
