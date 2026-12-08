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
