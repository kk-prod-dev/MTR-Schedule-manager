const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

test("saving while Fabric restores a canvas retains the supplied layout", () => {
  const source = readFileSync("public/boardEditor.js", "utf8");
  const extract = name => {
    const start = source.indexOf(`  function ${name}(`);
    return source.slice(start, source.indexOf("\n  }", start) + 4);
  };
  const stored = { width: 900, height: 600, objects: [{ type: "image", src: "fixture" }] };
  const rendered = { objects: [] };
  let finish;
  const state = {
    restoring: false, loadingCanvas: null, pendingLastCanvas: stored, presets: [],
    pendingLastSchedule: null, lastSchedule: null, tableEdits: {}, colConfig: {}, el: {},
    sectionsMode: "", tableFontSize: 10, tableFontFamily: "", hourGapEnabled: false,
    hourGapPct: 0, favoriteFonts: [], canvasLang: "en",
    canvas: { loadFromJSON(_data, done) { finish = done; }, requestRenderAll() {}, getObjects: () => [] },
    serializeCanvas: () => rendered, setPageSize() {}, syncPageControlsToDims() {}, updateContextToolbar() {}, resetHistory() {},
  };
  vm.createContext(state);
  vm.runInContext(extract("loadSerializedCanvas") + "\n" + extract("getPersistedState"), state);
  state.loadSerializedCanvas(stored);
  assert.equal(state.getPersistedState().lastCanvas, stored);
  finish();
  assert.equal(state.getPersistedState().lastCanvas, rendered);
});
