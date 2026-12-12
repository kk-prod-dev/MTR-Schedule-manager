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

test("end badge offsets round-trip per station and preserve legacy group offsets", () => {
  const project = SchemeCore.normalize({
    stations: [
      { id: "west", badge: { dx: 4, dy: -5, offsets: [["red", 20, -14], ["blue", 0, 0]], hiddenLineIds: ["green"] } },
      { id: "east", badge: { dx: -3, dy: 8 } },
    ],
  });
  const published = SchemeCore.toPublished(project);
  published.st[1].length = 24;
  const { stations } = SchemeCore.fromPublished(published);
  assert.deepEqual(stations[0].badge, { dx: 4, dy: -5, hide: false, offsets: [["red", 20, -14]], hiddenLineIds: ["green"] });
  assert.deepEqual(stations[1].badge, { dx: -3, dy: 8, hide: false, offsets: [], hiddenLineIds: [] });
});

test("a passing express is drawn beneath station markers", () => {
  const node = () => ({
    attrs: {}, children: [],
    setAttribute(key, value) { this.attrs[key] = value; },
    appendChild(child) { this.children.push(child); },
  });
  const root = node();
  const points = [{ x: -100, y: 0 }, { x: 100, y: 0 }];
  const p = SchemeCore.normalize({
    legend: { show: false },
    lines: [{ id: "local", points }, { id: "express", points, color: "#a2a2a2" }],
    stations: [{ id: "station", name: "Station", style: "pill", lineIds: ["local"], passLineIds: ["express"] }],
  });
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try { SchemeCore.render(root, p); } finally { globalThis.document = previousDocument; }

  const collectExpress = (n) => Number(n.attrs.stroke === "#a2a2a2")
    + n.children.reduce((sum, child) => sum + collectExpress(child), 0);
  const marks = root.children.findIndex((n) => n.attrs.class === "sc-stations");
  assert.ok(marks >= 0);
  assert.equal(collectExpress(root), 1);
  assert.ok(root.children.slice(0, marks).some((n) => collectExpress(n)));
});

test("manual approach order survives export and can differ at the other end of the same bundle", () => {
  const node = () => ({
    children: [],
    setAttribute() {},
    appendChild(child) { this.children.push(child); },
  });
  const points = [{ x: 0, y: 0 }, { x: 240, y: 0 }];
  const project = SchemeCore.normalize({
    lines: [{ id: "red", points }, { id: "blue", points: points.slice().reverse() }],
    stations: [
      { id: "west", lineIds: ["red", "blue"], trackOrder: [[0, ["l:red", "l:blue"]]] },
      { id: "east", x: 240, lineIds: ["red", "blue"], trackOrder: [[4, ["l:red", "l:blue"]]] },
    ],
    legend: { order: ["l:blue", "l:red"], rows: [["l:red", "Custom name", true]], size: 16 },
  });
  const restored = SchemeCore.fromPublished(SchemeCore.toPublished(project));
  assert.deepEqual(restored.stations.map((station) => station.trackOrder), project.stations.map((station) => station.trackOrder));
  assert.deepEqual(restored.legend, project.legend);
  assert.deepEqual(SchemeCore.legendRows(restored).map(({ key, name, hidden }) => [key, name, hidden]), [
    ["l:blue", undefined, undefined], ["l:red", "Custom name", true],
  ]);

  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try {
    const { offsetPts } = SchemeCore.render(node(), restored);
    const red = offsetPts.get("red");
    const blue = offsetPts.get("blue");
    assert.ok(red[0].y < blue.at(-1).y);
    assert.ok(red.at(-1).y > blue[0].y);
  } finally { globalThis.document = previousDocument; }
});

test("release-only map tools survive export alongside the beta map properties", () => {
  const shape = { type: "text", text: "River\nPark", italic: true, fontFamily: "Georgia", font: "serif", lineH: 1.6, letterSp: 2 };
  const station = { id: "end", endStyle: "arrow", endSize: 1.3, markerRotation: 25, ricons: { on: true, shape: "rect" } };
  const style = { fontFamily: "Arial", endStyle: "loop", endOutline: false };
  const project = SchemeCore.normalize({
    style, shapes: [shape], stations: [station],
    terrain: { cell: 24, layers: [{ kind: "water", rle: "0,0,1" }] },
  });
  const restored = SchemeCore.fromPublished(SchemeCore.toPublished(project));
  assert.equal(restored.style.fontFamily, "Arial");
  assert.equal(restored.style.endStyle, "loop");
  assert.equal(restored.style.endOutline, false);
  assert.equal(restored.shapes[0].italic, true);
  assert.equal(restored.shapes[0].fontFamily, "Georgia");
  assert.equal(restored.shapes[0].lineH, 1.6);
  assert.equal(restored.stations[0].endStyle, "arrow");
  assert.equal(restored.stations[0].markerRotation, 25);
  assert.equal(restored.stations[0].ricons.on, true);
  assert.equal(restored.terrain.layers[0].rle, "0,0,1");

  const old = SchemeCore.fromPublished({
    v: 1,
    s: [6, 12, "#ffffff", "#111827", 18, 1.5, 1, "#ffffff", "#111827", 1, 1, "bar", "loop", 1.5, 0],
    st: [["end", "End", "", 0, 0, "auto", "auto", 0, [], [], "", "", null, 1, null, "", 0, 0, 0, 0, 0, "", "arrow", 1.3, 1, "rect", 1, "e"]],
    sh: [["text", 0, 0, 100, 60, "#111827", "none", 2, 1, "solid", 0, 0, "back", "Old", 16, 0, "start", "", 0, "none", "", "", 1, "serif", 1.6, 2]],
  });
  assert.equal(old.style.endStyle, "loop");
  assert.equal(old.stations[0].endStyle, "arrow");
  assert.equal(old.stations[0].ricons.on, true);
  assert.equal(old.shapes[0].italic, true);
  assert.equal(old.shapes[0].font, "serif");
});
