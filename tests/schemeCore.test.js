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

test("line layers keep their paint order across export without reordering route geometry", () => {
  const node = () => ({
    attrs: {}, children: [],
    setAttribute(key, value) { this.attrs[key] = value; },
    appendChild(child) { this.children.push(child); },
  });
  const p = SchemeCore.normalize({
    legend: { show: false },
    lines: [
      { id: "red", points: [{ x: -100, y: 0 }, { x: 100, y: 0 }] },
      { id: "blue", points: [{ x: 0, y: -100 }, { x: 0, y: 100 }] },
    ],
  });
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  const renderLayers = (project) => {
    const root = node();
    const { offsetPts } = SchemeCore.render(root, project);
    const layers = root.children.find((n) => n.attrs.class === "sc-lines");
    return { order: layers.children.map((n) => n.attrs["data-id"]), offsetPts };
  };
  try {
    const original = renderLayers(p);
    assert.deepEqual(original.order, ["red", "blue"]);
    p.lines[0].zOrder = -1;
    p.lines[1].zOrder = -2;
    const restored = SchemeCore.fromPublished(JSON.parse(JSON.stringify(SchemeCore.toPublished(p))));
    const updated = renderLayers(restored);
    assert.deepEqual(updated.order, ["blue", "red"]);
    assert.deepEqual(updated.offsetPts, original.offsetPts);
    assert.deepEqual(restored.lines.map((l) => l.id), ["red", "blue"]);
  } finally { globalThis.document = previousDocument; }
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
    const east = restored.stations[1];
    const [[direction, rows]] = SchemeCore.stationApproaches(restored, east);
    assert.equal(direction, 4);
    assert.deepEqual(rows.map(({ key }) => key), ["l:blue", "l:red"]);
    SchemeCore.setStationApproachOrder(east, direction, rows.map(({ key }) => key).reverse());
    const { offsetPts: edited } = SchemeCore.render(node(), restored);
    assert.ok(edited.get("red").at(-1).y < edited.get("blue")[0].y);
    assert.deepEqual(SchemeCore.stationApproaches(restored, east)[0][1].map(({ key }) => key), ["l:red", "l:blue"]);
  } finally { globalThis.document = previousDocument; }
});

test("the left station side can reorder a straight line and a diagonal branch together", () => {
  const node = () => ({ setAttribute() {}, appendChild() {} });
  const center = { x: 0, y: 0 };
  const east = { x: 144, y: 0 };
  const project = SchemeCore.normalize({
    style: { lineWidth: 10, laneGap: 2, cornerRadius: 0 },
    lines: [
      { id: "red", points: [east, center, { x: -120, y: 120 }], lanes: [1, 0] },
      { id: "green", points: [{ x: -144, y: 0 }, center, east], lanes: [0, 1] },
      { id: "blue", points: [center, east], lanes: [0] },
    ],
    stations: [{ id: "junction", lineIds: ["red", "green", "blue"] }],
  });
  const order = (p) => SchemeCore.stationApproaches(p, p.stations[0])
    .map(([dir, rows]) => [dir, rows.map(({ key }) => key)]);
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try {
    SchemeCore.render(node(), project);
    assert.deepEqual(order(project), [
      [0, ["l:green", "l:blue", "l:red"]],
      [4, ["l:green", "l:red"]],
    ]);

    SchemeCore.setStationApproachOrder(project.stations[0], 4, ["l:red", "l:green"]);
    const saved = SchemeCore.fromPublished(SchemeCore.toPublished(project));
    const { offsetPts } = SchemeCore.render(node(), saved);
    assert.deepEqual(order(saved), [
      [0, ["l:green", "l:blue", "l:red"]],
      [4, ["l:red", "l:green"]],
    ]);
    const yAt = (points, x) => {
      const end = points.findIndex((point, i) => i && (point.x - x) * (points[i - 1].x - x) < 0);
      const [a, b] = points.slice(end - 1, end + 1);
      return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x);
    };
    assert.ok(yAt(offsetPts.get("red"), -12) < yAt(offsetPts.get("green"), -12));
  } finally { globalThis.document = previousDocument; }
});

test("parallel diagonal approaches keep their own order next to a straight approach", () => {
  const node = () => ({ setAttribute() {}, appendChild() {} });
  const center = { x: 0, y: 0 };
  const diagonal = { x: -120, y: 120 };
  const project = SchemeCore.normalize({
    lines: [
      { id: "red", points: [center, diagonal], lanes: [-0.5] },
      { id: "blue", points: [center, diagonal], lanes: [0.5] },
      { id: "green", points: [center, { x: -120, y: 0 }] },
    ],
    stations: [{ id: "junction", lineIds: ["red", "blue", "green"] }],
  });
  const groups = () => new Map(SchemeCore.stationApproaches(project, project.stations[0])
    .map(([dir, rows]) => [dir, rows.map(({ key }) => key)]));
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try {
    const { offsetPts: before } = SchemeCore.render(node(), project);
    const first = groups();
    assert.deepEqual(first.get(4), ["l:green"]);
    assert.equal(first.get(3)?.length, 2);
    const order = first.get(3).slice().reverse();
    SchemeCore.setStationApproachOrder(project.stations[0], 3, order);
    const { offsetPts: after } = SchemeCore.render(node(), project);
    assert.deepEqual(groups().get(3), order);
    assert.deepEqual(after.get("green"), before.get("green"));
  } finally { globalThis.document = previousDocument; }
});

test("opposite three-line bundles stay aligned when only one side has a manual station order", () => {
  const node = () => ({ setAttribute() {}, appendChild() {} });
  const west = { x: -120, y: 0 }, center = { x: 0, y: 0 }, east = { x: 120, y: 0 };
  const north = { x: 0, y: -96 }, bend = { x: 168, y: -48 };
  const project = SchemeCore.normalize({
    lines: [
      { id: "s1", points: [west, center, east, bend], lanes: [0, 1, 1] },
      { id: "s2", points: [west, center, east, bend], lanes: [-1, 0, 0] },
      { id: "u1", points: [center, east, bend], lanes: [-1, -1] },
      { id: "u2", points: [west, center, north], lanes: [1, 1] },
    ],
    stations: [{ id: "stadion", lineIds: ["s1", "s2", "u1", "u2"] }],
  });
  SchemeCore.setStationApproachOrder(project.stations[0], 4, ["l:s1", "l:s2", "l:u2"]);
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try {
    const { offsetPts } = SchemeCore.render(node(), project);
    const yAt = (id, x) => {
      const points = offsetPts.get(id);
      const i = points.findIndex((point, index) => index > 0 && points[index - 1].x < x && point.x >= x);
      const [a, b] = points.slice(i - 1, i + 1);
      return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x);
    };
    const westSide = ["s1", "s2", "u2"].map((id) => yAt(id, -36));
    const eastSide = ["s1", "s2", "u1"].map((id) => yAt(id, 36));
    assert.ok(westSide[0] < westSide[1] && westSide[1] < westSide[2]);
    westSide.forEach((y, i) => assert.ok(Math.abs(y - eastSide[i]) < 1e-8));
  } finally { globalThis.document = previousDocument; }
});

test("moving a branch above shared through lines keeps the through lanes straight", () => {
  const node = () => ({ setAttribute() {}, appendChild() {} });
  const left = { x: -72, y: 0 }, center = { x: 0, y: 0 };
  const right = { x: 96, y: 0 }, farRight = { x: 168, y: 0 };
  const ids = ["green", "blue", "branch"];
  const project = SchemeCore.normalize({
    style: { lineWidth: 6, laneGap: 0 },
    lines: [
      { id: "green", points: [left, center, right, farRight], lanes: [0, 1, 1] },
      { id: "blue", points: [farRight, right, center, left], lanes: [0, 0, 1] },
      { id: "branch", points: [{ x: 0, y: -96 }, center, left], lanes: [-1, -1] },
      { id: "terminus", points: [farRight, right, center], lanes: [1, 1] },
    ],
    stations: [
      { id: "left", ...left, lineIds: ids, trackOrder: [[0, ids.map((id) => "l:" + id)]] },
      { id: "center", ...center, lineIds: [...ids, "terminus"] },
      { id: "right", ...right, lineIds: ["green", "blue", "terminus"] },
    ],
  });
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try {
    const render = (map) => SchemeCore.render(node(), map).offsetPts;
    const before = render(project);
    const order = ["l:branch", "l:green", "l:blue"];
    const yAt = (pts, x) => {
      const end = pts.findIndex((b, i) => i && (pts[i - 1].x - x) * (b.x - x) < 0);
      const [a, b] = pts.slice(end - 1, end + 1);
      return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x);
    };
    for (const moved of [undefined, "l:branch"]) {
      SchemeCore.setStationApproachOrder(project.stations[1], 4, order, moved);
      const restored = SchemeCore.fromPublished(SchemeCore.toPublished(project));
      const after = render(restored);
      assert.deepEqual(restored.stations[1].trackOrder, [moved ? [12, order, moved] : [12, order]]);
      for (const id of ["green", "blue"]) {
        const lane = yAt(before.get(id), 36);
        for (const x of [-36, -12, 12, 36]) assert.ok(Math.abs(yAt(after.get(id), x) - lane) < 1e-8);
      }
      assert.ok(yAt(after.get("branch"), -12) < yAt(after.get("green"), -12));
      assert.deepEqual(after.get("terminus"), before.get("terminus"));
    }
    const firstEdit = render(project);
    SchemeCore.setStationApproachOrder(project.stations[1], 4, ["l:branch", "l:blue", "l:green"], "l:green", project);
    const saved = SchemeCore.fromPublished(SchemeCore.toPublished(project));
    const secondEdit = render(saved);
    for (const id of ["branch", "blue"]) {
      assert.ok(Math.abs(yAt(secondEdit.get(id), -12) - yAt(firstEdit.get(id), -12)) < 1e-8);
    }
    assert.ok(yAt(secondEdit.get("green"), -12) > yAt(secondEdit.get("blue"), -12));

    // Older maps could accumulate offsets every time the outer line changed.
    const station = saved.stations[1];
    station.trackOrder = [[12, ["l:blue", "l:green", "l:branch"], "l:blue",
      [["l:green", -9], ["l:branch", 17]]]];
    const pitch = SchemeCore.computePitch(saved);
    for (let i = 0; i < 48; i++) {
      render(saved);
      const rows = new Map(SchemeCore.stationApproaches(saved, station)).get(4);
      const keys = rows.map(({ key }) => key);
      assert.deepEqual(keys, station.trackOrder[0][1]);
      for (const { segments: [arm] } of rows) {
        const offset = saved._manualOffsets.get(arm.line.id).get(arm.i).offsets[arm.end];
        assert.ok(Math.abs(offset) <= 2 * pitch + 1e-8, "lane escaped the station bundle");
      }
      const index = [0, 1, 1, 0][i % 4];
      const moved = keys[i % 4 < 2 ? index + 1 : index];
      [keys[index], keys[index + 1]] = [keys[index + 1], keys[index]];
      SchemeCore.setStationApproachOrder(station, 4, keys, moved, saved);
    }
  } finally { globalThis.document = previousDocument; }
});

test("a railway stump keeps the nominal width while covering both rails", () => {
  const node = (ns, tag) => ({
    tag, attrs: {}, children: [],
    setAttribute(key, value) { this.attrs[key] = value; },
    appendChild(child) { this.children.push(child); },
  });
  const points = [{ x: -100, y: 0 }, { x: 0, y: 0 }, { x: 100, y: 0 }];
  const project = SchemeCore.normalize({
    lines: [{ id: "rail", color: "#11aa22", dash: "rail", width: 10, points }],
    stations: [{ id: "station", name: "Station", style: "stump", lineIds: ["rail"] }],
  });
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try {
    const root = node();
    SchemeCore.render(root, project);
    const layer = (name) => root.children.find((n) => n.attrs.class === name);
    const stroke = layer("sc-lines").children[0].children.find((n) => n.attrs.stroke === "#11aa22");
    const stump = layer("sc-stations").children[0].children.find((n) => n.attrs.fill === "#11aa22");
    assert.equal(Number(stroke.attrs["stroke-width"]), 14);
    assert.equal(Number(stump.attrs.height), 10);
    assert.equal(Number(stump.attrs.y), -5);
    assert.equal(Number(stump.attrs.x), -7);
  } finally { globalThis.document = previousDocument; }
});

test("legend samples use the same strokes as the map, including railway and double lines", () => {
  const node = (ns, tag) => ({
    tag, attrs: {}, children: [],
    setAttribute(key, value) { this.attrs[key] = value; },
    appendChild(child) { this.children.push(child); },
  });
  const project = SchemeCore.normalize({
    style: { bg: "#101010" },
    legend: { bg: "#eeeeee" },
    lines: SchemeCore.DASHES.map((dash, i) => ({
      id: dash, name: dash, color: "#0668ee", width: 7, dash,
      points: [{ x: 0, y: i * 40 }, { x: 100, y: i * 40 }],
    })),
  });
  const root = node();
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try { SchemeCore.render(root, SchemeCore.fromPublished(SchemeCore.toPublished(project))); }
  finally { globalThis.document = previousDocument; }

  const layer = (name) => root.children.find((n) => n.attrs.class === name);
  const strokes = (nodes, bg) => nodes.map(({ attrs: { d, stroke, ...attrs } }) =>
    ({ ...attrs, stroke: stroke === bg ? project.legend.bg : stroke }));
  const legend = layer("sc-legend-layer").children[0];
  const samples = legend.children.filter((n) => n.tag === "path");
  const lineStrokes = layer("sc-lines").children.flatMap((line) => line.children.slice(1));
  assert.deepEqual(strokes(samples, project.legend.bg), strokes(lineStrokes, project.style.bg));
});

test("release-only map tools survive export alongside the beta map properties", () => {
  const shape = { type: "text", text: "River\nPark", italic: true, fontFamily: "Georgia", font: "serif", lineH: 1.6, letterSp: 2 };
  const station = { id: "end", endStyle: "arrow", endSize: 1.3, markerRotation: 25, ricons: { on: true, shape: "rect", pos: "nw", angle: -45 } };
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
  assert.deepEqual(restored.stations[0].ricons, { on: true, shape: "rect", size: 1, pos: "nw", angle: -45 });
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
  assert.equal(old.stations[0].ricons.angle, 0);
  assert.equal(old.shapes[0].italic, true);
  assert.equal(old.shapes[0].font, "serif");
});

test("route icon angle is independent of the label angle and placement follows the label", () => {
  const node = () => ({ setAttribute() {}, appendChild() {} });
  const previousDocument = globalThis.document;
  globalThis.document = { createElementNS: node };
  try {
    const points = [{ x: -100, y: 0 }, { x: 0, y: 0 }, { x: 100, y: 0 }];
    const project = SchemeCore.normalize({
      lines: [
        { id: "red", number: "1", points },
        { id: "blue", number: "LONG22", points },
        { id: "green", number: "3", points },
      ],
      stations: [{
        id: "station", name: "Central", sub: "Main Street", lineIds: ["red", "blue", "green"],
        label: { pos: "s", angle: 45 },
        ricons: { on: true, shape: "rect", pos: "ne" },
      }],
    });
    const station = project.stations[0];
    assert.equal(station.ricons.angle, 0);
    for (const angle of [0, -45, 45, -90, 90]) {
      station.ricons.angle = angle;
      const { box, icons } = SchemeCore.render(node(), project).labels.get(station.id);
      const radians = angle * Math.PI / 180;
      for (const [i, icon] of icons.items.entries()) {
        const dx = icon.x - box.cx, dy = icon.y - box.cy;
        const x = dx * box.ca + dy * box.sa, y = -dx * box.sa + dy * box.ca;
        const hw = (icon.w * Math.abs(box.ca) + icon.h * Math.abs(box.sa)) / 2;
        const hh = (icon.w * Math.abs(box.sa) + icon.h * Math.abs(box.ca)) / 2;
        assert.ok(x - hw > box.hw && y + hh < -box.hh, "icon stays above and right of the rotated label");
        if (!i) continue;
        const prev = icons.items[i - 1];
        const stepX = icon.x - prev.x, stepY = icon.y - prev.y;
        assert.ok(Math.abs(Math.atan2(stepY, stepX) - radians) < 1e-8, "row follows the selected angle");
        assert.ok(Math.abs(stepX) > (prev.w + icon.w) / 2 || Math.abs(stepY) > (prev.h + icon.h) / 2,
          "adjacent icons have a gap");
      }
    }
  } finally { globalThis.document = previousDocument; }
});
