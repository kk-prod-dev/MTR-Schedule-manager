const test = require("node:test");
const assert = require("node:assert/strict");
const { loadBrowserScripts } = require("./load");

const { NetworkScheme } = loadBrowserScripts(["public/schemeCore.js", "public/networkScheme.js"]);
const type = "train_metro";
const grid = 24;
const route = (id, stationIds) => ({ id, stationIds, type, number: id, name: id, color: "#000080" });
const placedStation = (id, x, y) => ({
  id: "mtr-st-" + id, mtrStationId: id, name: id, x: x * grid, y: y * grid,
});
const build = (stations, routes, placed = []) => NetworkScheme.buildFromMtr(
  { stations, routes }, new Set([type]), { v: 1, grid, stations: placed },
  { alignTol: 15, compress: 5, minGap: 0 },
).project;

test("a shared approach to Uferpark avoids drawing a line back over itself", () => {
  const stations = [
    { id: "nord", name: "Nordbahnhof", x: -45859, z: 27659 },
    { id: "stein", name: "Steinstrasse", x: -45593, z: 27946 },
    { id: "ufer", name: "Uferpark", x: -45392, z: 28176 },
    { id: "rat", name: "Rathaus", x: -45377, z: 28662 },
  ];
  const placed = [
    placedStation("nord", 0, 0), placedStation("stein", 3, 3),
    placedStation("ufer", 7, 4), placedStation("rat", 0, 7),
  ];
  const p = build(stations, [route("U1", ["nord", "stein", "ufer", "rat"]), route("X", ["ufer", "stein"])], placed);
  const u1 = p.lines.find((l) => l.number === "U1");
  const shared = p.lines.find((l) => l.number === "X");
  const i = u1.points.findIndex((q) => q.x === 7 * grid && q.y === 4 * grid);
  assert.ok(i > 1 && i < u1.points.length - 1);
  const [a, b, c] = u1.points.slice(i - 1, i + 2);
  const dx = b.x - a.x, dy = b.y - a.y, ex = c.x - b.x, ey = c.y - b.y;
  assert.ok(dx * ey !== dy * ex || dx * ex + dy * ey >= 0);
  const start = u1.points.findIndex((q) => q.x === 3 * grid && q.y === 3 * grid);
  assert.deepEqual(shared.points, u1.points.slice(start, i + 1).reverse());
});

test("a route that actually returns to the preceding station retains its return leg", () => {
  const stations = [
    { id: "a", name: "A", x: 0, z: 0 },
    { id: "b", name: "B", x: 200, z: 100 },
  ];
  const [line] = build(stations, [route("R", ["a", "b", "a"])]).lines;
  const middle = Math.floor(line.points.length / 2);
  assert.deepEqual(line.mtrStationIds, ["a", "b", "a"]);
  assert.deepEqual(line.points.slice(0, middle + 1), line.points.slice(middle).reverse());
});

test("the lines in a shared diagonal follow the actual branches at both ends", () => {
  const coordinates = {
    west: [6, 18], elbow: [0, 12], junction: [4, 8], central: [10, 2],
    north: [10, -4], east: [16, -4], interchange: [4, 11], south: [4, 14], branch: [8, 11],
  };
  const point = (id) => {
    const [x, y] = coordinates[id];
    return { x: x * grid, y: y * grid };
  };
  const placed = Object.keys(coordinates).filter((id) => id !== "elbow" && id !== "junction")
    .map((id) => placedStation(id, ...coordinates[id]));
  const stations = placed.map((s) => ({ id: s.mtrStationId, name: s.name, x: s.x, z: s.y }));
  for (const reverseCyan of [false, true]) {
    const routes = [], lines = [];
    for (const [id, path] of [
      ["green", ["west", "elbow", "junction", "central", "north"]],
      ["yellow", ["branch", "interchange", "junction", "central", "east"]],
      ["cyan", ["west", "elbow", "junction", "central", "north"]],
      ["navy", ["south", "interchange", "junction", "central", "east"]],
    ]) {
      if (id === "cyan" && reverseCyan) path.reverse();
      const mtrStationIds = path.filter((key) => key !== "elbow" && key !== "junction");
      routes.push(route(id, mtrStationIds));
      lines.push({ id: "mtr-line-" + id, mtrStationIds, points: path.map(point) });
    }
    const { project } = NetworkScheme.buildFromMtr(
      { stations, routes }, new Set([type]), { v: 1, grid, stations: placed, lines }, {},
    );
    const onDiagonal = new Map(project.lines.map((line) => {
      const start = line.points.findIndex((q) => q.x === point("junction").x && q.y === point("junction").y);
      const end = line.points.findIndex((q) => q.x === point("central").x && q.y === point("central").y);
      assert.equal(Math.abs(end - start), 1);
      return [line.id.slice("mtr-line-".length), line.lanes[Math.min(start, end)] * Math.sign(end - start)];
    }));
    assert.ok(Math.min(onDiagonal.get("green"), onDiagonal.get("cyan"))
      > Math.max(onDiagonal.get("yellow"), onDiagonal.get("navy")));
    // The yellow line arrives from the east at the lower interchange.
    assert.ok(onDiagonal.get("navy") > onDiagonal.get("yellow"));
  }
});

test("branches that rejoin near Rheinburg Hbf keep their lane order at the first split", () => {
  const coordinates = {
    west: [-14, 6], westMid: [-10, 6], westEnd: [-7, 6], bend: [-6, 6],
    southFork: [-1, 1], central: [0, 0], northBend: [-1, -1],
    north: [-1, -3], northMid: [-1, -7], topBend: [-2, -8], top: [-4, -8],
    eastBend: [2, -2], east: [2, -3], eastMid: [2, -6], upperEast: [-1, -10],
    upperBend: [-2, -10], eastTopBend: [2, -7],
    south: [-1, 3], southBend: [-3, 5], southwest: [-4, 5], westBend: [-5, 6],
    southeast: [2, 6], spurBend: [-2, -2], spur: [-5, -2], spurEnd: [-8, -5],
  };
  const northBranch = ["northBend", "north", "northMid", "topBend", "top"];
  const westBranch = ["west", "westMid", "westEnd", "bend", "southFork", "central"];
  const eastBranch = ["central", "eastBend", "east", "eastMid", "eastTopBend", "upperEast", "upperBend", "top"];
  const routes = [], lines = [];
  for (const [id, path] of [
    ["S1", [...westBranch, ...northBranch]],
    ["U1", [...eastBranch].reverse().concat(["southFork", "south", "southBend", "southwest", "westBend", "bend", "westEnd", "westMid", "west"])],
    ["S2", [...westBranch, ...northBranch].reverse()],
    ["U3", ["southeast", "south", "southFork", ...eastBranch.slice(0, 3), "north", "spurBend", "spur", "spurEnd"]],
  ]) {
    const mtrStationIds = path.filter((key) => !/bend|fork/i.test(key));
    routes.push(route(id, mtrStationIds));
    lines.push({ id: "mtr-line-" + id, mtrStationIds, points: path.map((key) => {
      const [x, y] = coordinates[key];
      return { x: x * grid, y: y * grid };
    }) });
  }
  const stationIds = new Set(routes.flatMap((r) => r.stationIds));
  const placed = [...stationIds].map((id) => placedStation(id, ...coordinates[id]));
  // Keep the southern detour distinct from the direct route in world coordinates.
  const stations = placed.map((s) => ({
    id: s.mtrStationId, name: s.name, x: s.x,
    z: s.name === "south" || s.name === "southwest" ? 20 * grid : s.y,
  }));
  const { project } = NetworkScheme.buildFromMtr(
    { stations, routes }, new Set([type]), { v: 1, grid, stations: placed, lines }, {},
  );
  const actual = project.lines.map((l) => {
    const fork = l.points.findIndex((q) => q.x === -grid && q.y === grid);
    const central = l.points.findIndex((q) => q.x === 0 && q.y === 0);
    assert.equal(Math.abs(fork - central), 1);
    const lane = l.lanes[Math.min(fork, central)] * Math.sign(central - fork);
    return [l.id.slice("mtr-line-".length), lane];
  }).sort((a, b) => b[1] - a[1]);
  assert.deepEqual(actual.map(([id]) => id), ["S1", "S2", "U3", "U1"]);
});

test("stopping routes stay adjacent on both sides of a station skipped by an express", () => {
  const placed = ["west", "local", "east", "terminal"].map((id, i) => placedStation(id, i * 4, 0));
  const stations = placed.map((s) => ({ id: s.mtrStationId, name: s.name, x: s.x, z: s.y }));
  const project = build(stations, [
    route("A", ["west", "local", "east"]),
    route("B", ["west", "east", "terminal"]),
    route("C", ["east", "local", "west"]),
  ], placed);
  const station = project.stations.find((s) => s.mtrStationId === "local");
  assert.deepEqual(station.passLineIds, ["mtr-line-B"]);
  const lanes = new Map(project.lines.map((l) => {
    const i = l.points.findIndex((q) => q.x === station.x && q.y === station.y);
    assert.ok(i > 0 && i < l.points.length - 1);
    const [left, right] = l.lanes.slice(i - 1, i + 1);
    assert.equal(left, right);
    return [l.id, left * Math.sign(l.points[i + 1].x - l.points[i - 1].x)];
  }));
  assert.equal(Math.abs(lanes.get("mtr-line-A") - lanes.get("mtr-line-C")), 1);
});
