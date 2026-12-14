const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const express = require("express");
const { createMagicAuthRouter } = require("../src/magicAuth");
const { arrivalBoard, hexId } = require("../src/magicData");

async function listen(app, context) {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  context.after(() => new Promise(resolve => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test("MAGIC times use the server's 24-hour window and preserve delayed epochs across midnight", () => {
  const now = Date.parse("2026-12-08T23:57:00Z");
  const arrival = Date.parse("2026-12-09T00:02:00Z");
  const board = arrivalBoard({ now, arrivals: [
    { arrival: now + 86400001, departure: now + 86400001 },
    { arrival: now + 86400000, departure: now + 86400001 },
    { arrival: now - 60000, departure: now - 1 },
    { arrival, departure: arrival + 60000, deviation: 180000, routeId: "00000000000000AB",
      platformName: "4B", realtime: true, cars: 5 },
  ] });
  assert.equal(board.arrivals.length, 1);
  assert.deepEqual(board.arrivals[0], {
    arrival, departure: arrival + 60000, deviation: 180000, routeId: "ab",
    destination: "", routeName: "", routeNumber: "", routeColor: null, platformName: "4B", realtime: true, cars: 5,
  });
  assert.equal(hexId("00000000000000AB-000000000000002C", 2), "ab-2c");
  assert.notEqual(hexId("AB-2C", 2), hexId("AB2C", 2));
  assert.equal(hexId(0xab), null);
});

test("public MAGIC snapshots survive separate endpoint failures and are isolated by profile", async context => {
  let now = Date.parse("2026-12-08T23:57:00Z");
  context.mock.method(Date, "now", () => now);
  let arrivalsMode = "ok";
  let trainsMode = "ok";
  let layoutDown = false;
  let holdNextArrival;
  const mock = express();
  mock.use((req, res, next) => {
    assert.equal(req.get("cookie"), undefined);
    next();
  });
  mock.get("/api/station-arrivals", async (req, res) => {
    assert.equal(req.query.station, "f123456789abcde0");
    if (holdNextArrival) await holdNextArrival();
    if (arrivalsMode === "unsupported") return res.sendStatus(404);
    if (arrivalsMode === "broken") return res.json({ now, arrivals: null });
    const arrivals = arrivalsMode === "empty" ? [] : [{ arrival: now + 60000, realtime: false }];
    res.json({ now, arrivals });
  });
  mock.get("/api/depots", (req, res) => res.json({ depots: [
    { id: "000D1", name: "North", routes: ["000AB"], sidings: ["01-02-00-04-00-06"], trainCount: 2,
      position: { x: -120, y: 0, z: 345 } },
    { id: "000D2", name: "South", routes: ["ab"], sidings: [] },
    { id: "000D3", name: "Different route", routes: ["ab-00"], sidings: [] },
  ] }));
  mock.get("/api/sidings", (req, res) => res.json({ sidings: [
    { id: "1-2-0-4-0-6", name: "A", trainLength: 4, depotId: "D1", vehicles: [
      { id: "F00000000000000A", routeId: "AB", isOnRoute: true, speed: 0.02, platformId: "4C" },
      { id: "C0", routeId: "AB", isOnRoute: false },
    ] },
  ] }));
  mock.get("/api/trains", (req, res) => {
    assert.equal(req.query.dimension, "minecraft/the_nether");
    if (trainsMode === "broken") return res.sendStatus(503);
    res.json({ trains: trainsMode === "empty" ? [] : [
      { id: "f00000000000000a", routeId: "00000000000000ab", isOnRoute: true, speed: 0.02, platformId: "0004c" },
      { id: "f00000000000000b", routeId: "ab", isOnRoute: true, platformId: "4d" },
    ] });
  });
  mock.get("/api/livemap/lines", (req, res) => {
    assert.equal(req.query.paths, "0");
    if (layoutDown) return res.sendStatus(503);
    res.json({
      stations: [
        { id: "F123456789ABCDE0", name: "Central", x: 100, z: 200 },
        { id: "F123456789ABCDE1", name: "Other", x: 900, z: 900 },
      ],
      lines: [
        { id: "AB", stops: [{ platformId: "0004C", stationId: "F123456789ABCDE0", x: 105, z: 202 }] },
        { id: "BC", stops: [{ platformId: "0004D", stationId: "F123456789ABCDE1", x: 900, z: 900 }] },
      ],
    });
  });
  const dashboard = await listen(mock, context);

  const app = express();
  const firstServer = "http://127.0.0.1:8888";
  let server = firstServer;
  let revision = 0;
  let dimension = 1;
  const topology = { stations: [{ id: "F123456789ABCDE0" }], routes: [
    { id: "AB", stations: [{ id: "F123456789ABCDE0", x: 105, y: 65, z: 202 }] },
    { id: "AB-00", stations: [{ id: "F123456789ABCDE0", x: 107, y: 80, z: 202 }] },
  ] };
  app.use("/api/magic", createMagicAuthRouter(() => server, {
    getProfile: () => ({ revision, dimension }),
    getTopology: () => topology,
    lookupPlatform: (profile, id) => {
      assert.equal(profile.dimensionIndex, 1);
      return id === "4c" ? "4B" : "5";
    },
  }));
  const origin = await listen(app, context);
  const send = (path, target = server) => fetch(
    `${origin}/api/magic/${path}?` + new URLSearchParams({ server: target, address: dashboard }),
    { headers: { Cookie: "MTR_MAGIC_CLIENT=" + "a".repeat(64) } },
  );
  const stationPath = "stations/F123456789ABCDE0/arrivals";
  const fleetPath = "routes/000ab/fleet";
  assert.equal((await (await send("session")).json()).available, false);
  assert.deepEqual(await (await send("capabilities")).json(), { status: "supported" });
  const first = await (await send(stationPath)).json();
  assert.equal(first.status, "ok");
  assert.equal(first.data.arrivals[0].realtime, false);
  const fleet = await (await send(fleetPath)).json();
  assert.deepEqual(fleet.depots.map(row => row.name), ["North", "South"]);
  assert.deepEqual(fleet.depots[0].position, { x: -120, y: 0, z: 345 });
  assert.equal(fleet.depots[1].position, null);
  assert.equal(fleet.depots[0].sidings[0].trainLength, 4);
  assert.equal(fleet.activeCount, 2);
  assert.deepEqual(fleet.active.map(row => row.platformName), ["4B", "5"]);
  assert.equal(fleet.active[0].speedKmh, 72);
  assert.equal(fleet.active[0].platformName, "4B");
  assert.deepEqual(fleet.active[0].nextStop, { name: "Central", position: { x: 105, y: 65, z: 202 } });

  now += 61000;
  arrivalsMode = "broken";
  trainsMode = "broken";
  layoutDown = true;
  const stale = await (await send(stationPath)).json();
  assert.equal(stale.status, "stale");
  assert.equal(stale.lastUpdated, first.lastUpdated);
  const partial = await (await send(fleetPath)).json();
  assert.equal(partial.sources.trains.status, "stale");
  assert.equal(partial.sources.depots.status, "ok");
  assert.equal(partial.activeCount, 1);
  assert.equal(partial.sources.layout.status, "stale");
  assert.deepEqual(partial.active[0].nextStop, fleet.active[0].nextStop);

  now += 6000;
  arrivalsMode = "unsupported";
  trainsMode = "empty";
  assert.equal((await (await send(stationPath)).json()).status, "unsupported");
  assert.equal((await (await send(fleetPath)).json()).activeCount, 0);

  now += 6000;
  arrivalsMode = "empty";
  assert.deepEqual((await (await send(stationPath)).json()).data.arrivals, []);

  now += 6000;
  let entered;
  let release;
  const started = new Promise(resolve => { entered = resolve; });
  holdNextArrival = () => {
    entered();
    return new Promise(resolve => { release = resolve; });
  };
  const pending = send(stationPath);
  await started;
  server = "http://127.0.0.1:8889";
  revision++;
  assert.equal((await send(stationPath, firstServer)).status, 409);
  server = firstServer;
  revision++;
  holdNextArrival = null;
  release();
  assert.equal((await pending).status, 409);
  const fresh = await (await send(stationPath)).json();
  assert.equal(fresh.status, "ok");
  assert.equal(fresh.lastUpdated, now);

  now += 6000;
  const enteredDimension = new Promise(resolve => { entered = resolve; });
  holdNextArrival = () => {
    entered();
    return new Promise(resolve => { release = resolve; });
  };
  const oldDimension = send(stationPath);
  await enteredDimension;
  arrivalsMode = "broken";
  dimension = 2;
  holdNextArrival = null;
  release();
  assert.equal((await oldDimension).status, 409);
  assert.equal((await (await send(stationPath)).json()).status, "unavailable");

  const withoutMagic = express();
  let upstreamStatus = 404;
  withoutMagic.use((req, res) => res.sendStatus(upstreamStatus));
  const plainAddress = await listen(withoutMagic, context);
  const capabilities = origin + "/api/magic/capabilities?" + new URLSearchParams({ server, address: plainAddress });
  assert.deepEqual(await (await fetch(capabilities)).json(), { status: "unsupported" });
  now += 6000;
  upstreamStatus = 503;
  assert.deepEqual(await (await fetch(capabilities)).json(), { status: "unavailable" });

  const closed = express().listen(0, "127.0.0.1");
  await once(closed, "listening");
  const closedAddress = `http://127.0.0.1:${closed.address().port}`;
  await new Promise(resolve => closed.close(resolve));
  const closedQuery = new URLSearchParams({ server, address: closedAddress });
  assert.deepEqual(await (await fetch(`${origin}/api/magic/capabilities?${closedQuery}`)).json(),
    { status: "unavailable" });
});

test("track requests discard a delayed A snapshot after switching A → B → A", async context => {
  const first = "http://127.0.0.1:8888";
  let server = first;
  let revision = 0;
  let enter, release;
  const started = new Promise(resolve => { enter = resolve; });
  const pending = new Promise(resolve => { release = resolve; });
  let old = true;
  const point = x => ({ x, y: 55, z: 0 });
  const dashboardApp = express();
  dashboardApp.get("/api/rails", async (req, res) => {
    if (req.query.mode === "rails") return res.json({
      stations: [{ id: 7, position1: { x: -20, y: 50, z: -30 }, position2: { x: 20, y: 60, z: 30 } }],
      platforms: [], rails: [{ position1: point(-10), position2: point(10) }],
    });
    const delayed = old;
    old = false;
    if (delayed) {
      enter();
      await pending;
    }
    return res.json({ cachedResponseTime: Date.now(), vehicles: [
      { id: delayed ? "11" : "22", position: point(0) },
    ] });
  });
  dashboardApp.get("/api/trains", (_req, res) =>
    res.json({ trains: [{ id: "00022", routeId: "000AB-00C", isOnRoute: true }] }));
  const dashboard = await listen(dashboardApp, context);
  const app = express();
  app.use("/api/magic", createMagicAuthRouter(() => server, {
    getProfile: () => ({ revision, dimension: 0 }),
    getTopology: () => ({ stations: [{ id: "7" }], routes: [{ id: "AB-0C" }, { id: "AB" }] }),
  }));
  const origin = await listen(app, context);
  const read = train => fetch(`${origin}/api/magic/stations/7/track-time?` + new URLSearchParams({ server, address: dashboard, train }));
  const previous = read("11");
  await started;
  try {
    server = "http://127.0.0.1:8889";
    revision++;
    assert.deepEqual((await (await read("22")).json()).frame.trains.map(row => row[0]), ["22"]);
    server = first;
    revision++;
    const current = await (await read("22")).json();
    assert.deepEqual(current.frame.trains.map(row => row[0]), ["22"]);
    assert.equal(current.routeId, "AB-0C");
  } finally {
    release();
  }
  assert.equal((await previous).status, 409);
  assert.deepEqual((await (await read("11")).json()).routeId, null);
});
