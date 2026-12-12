const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const app = fs.readFileSync("public/app.js", "utf8");
const source = app.slice(app.indexOf("function buildFormulaLines("), app.indexOf("/** Есть ли хоть одна"));
const minute = 60000;

function formulaBuilders(edits = new Map(), routeShift = 0) {
  const context = {
    getRouteOverride: () => routeShift,
    getOverride: (_, t0) => routeShift + (edits.get(t0) ?? 0),
    normalizeMs: (ms) => (ms + 86400000) % 86400000,
  };
  return vm.compileFunction(source + "\nreturn { buildFormulaLinesFromTimes, buildFormulaLines };",
    Object.keys(context))(...Object.values(context));
}

test("an isolated departure leaves the whole regular run in the same formula", () => {
  const { buildFormulaLinesFromTimes: build } = formulaBuilders();
  const lines = build([0, ...[50, 60, 70, 80].map((n) => n * minute)], "R");
  assert.deepEqual(lines, [
    { type: "single", timeMs: 0, edited: false },
    { type: "formula", dMs: 50 * minute, x: 3, iMs: 10 * minute, count: 4 },
  ]);
});

test("a draft combines explicit departures with adjacent regular groups and preserves trip edits", () => {
  const { buildFormulaLines: build } = formulaBuilders(new Map([[35 * minute, minute]]), 2 * minute);
  assert.deepEqual(build({
    departureTimesOfDayMs: [5 * minute, 35 * minute],
    departureGroups: [{ firstTimeMs: 15 * minute, additionalCount: 1, intervalMs: 10 * minute }],
  }, "R"), [
    { type: "formula", dMs: 7 * minute, x: 2, iMs: 10 * minute, count: 3 },
    { type: "single", timeMs: 38 * minute, edited: true },
  ]);
});

test("a regular cadence with subsecond timestamp noise stays in one formula", () => {
  const { buildFormulaLinesFromTimes: build } = formulaBuilders();
  assert.deepEqual(build([100, 600900, 1200100, 1800400, 2400200], "R"), [
    { type: "formula", dMs: 100, x: 4, iMs: 600000, count: 5 },
  ]);
});

test("interleaved draft formulas retain their separate departure intervals", () => {
  const { buildFormulaLines: build } = formulaBuilders();
  const lines = build({ departureGroups: [
    { firstTimeMs: 0, intervalMs: 10 * minute, additionalCount: 3 },
    { firstTimeMs: 2 * minute, intervalMs: 7 * minute, additionalCount: 3 },
  ] }, "R");
  assert.deepEqual(lines, [
    { type: "formula", dMs: 0, x: 3, iMs: 10 * minute, count: 4 },
    { type: "formula", dMs: 2 * minute, x: 3, iMs: 7 * minute, count: 4 },
  ]);
});
