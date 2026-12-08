const test = require("node:test");
const assert = require("node:assert/strict");
const { loadBrowserScripts } = require("./load");

const { SchemeCore } = loadBrowserScripts(["public/schemeCore.js"]);

test("parallel lanes share a centre even when a route traverses the bend backwards", () => {
  const points = [{ x: 0, y: 0 }, { x: 180, y: 0 }, { x: 180, y: 100 }];
  const forward = SchemeCore.offsetPolylineVar(points, [6, 6], 70);
  const reverse = SchemeCore.offsetPolylineVar(points.slice().reverse(), [6, 6], 70);
  SchemeCore.shareCornerRadii([forward, reverse], 70, 8);

  assert.ok(reverse.radii[1] > 0);
  assert.ok(Math.abs(forward.radii[1] - reverse.radii[1] - 12) < 1e-8);
});

test("published maps preserve multiline names, fonts and station marker angles", () => {
  const map = SchemeCore.normalize({
    style: { fontFamily: "Georgia" },
    stations: [{ id: "station", name: "First\nSecond", fontFamily: "Arial", markerRotation: 32.5 }],
    shapes: [{ type: "text", fontFamily: "Verdana" }],
  });
  const restored = SchemeCore.fromPublished(SchemeCore.toPublished(map));
  assert.equal(restored.style.fontFamily, "Georgia");
  assert.equal(restored.stations[0].name, "First\nSecond");
  assert.equal(restored.stations[0].fontFamily, "Arial");
  assert.equal(restored.stations[0].markerRotation, 32.5);
  assert.equal(restored.shapes[0].fontFamily, "Verdana");

  const legacy = SchemeCore.fromPublished({ v: 1, st: [["old", "Old station"]] });
  assert.equal(legacy.stations[0].markerRotation, 0);
  assert.equal(legacy.stations[0].fontFamily, "");
});
