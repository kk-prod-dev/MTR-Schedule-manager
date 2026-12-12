const test = require("node:test"); const assert = require("node:assert");
const { loadBrowserScripts } = require("./load");
const { EditorUi } = loadBrowserScripts(["public/editorUi.js"]);
test("summarizeDiff: группы, знаки, не больше 3 примеров", () => {
  const d = { lines: { added: ["3"], removed: [], renamed: [] },
    stations: { added: ["A", "B", "C", "D"], removed: [], renamed: ["X → Y"] },
    transfers: { added: 0, removed: 1 }, total: 7 };
  assert.deepStrictEqual(EditorUi.summarizeDiff(d), [
    { kind: "lines", sign: "+", n: 1, sample: ["3"] },
    { kind: "stations", sign: "+", n: 4, sample: ["A", "B", "C"] },
    { kind: "stations", sign: "≈", n: 1, sample: ["X → Y"] },
    { kind: "transfers", sign: "−", n: 1, sample: [] }]);
});
test("summarizeDiff: без изменений — пустой массив", () => {
  const e = { added: [], removed: [], renamed: [] };
  assert.deepStrictEqual(EditorUi.summarizeDiff({ lines: e, stations: e, transfers: { added: 0, removed: 0 }, total: 0 }), []);
});
