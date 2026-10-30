// ============================================================
// EditorUi — общая логика интерфейса редакторов (без DOM, тестируется в node)
// ============================================================
(function () {
  "use strict";

  const SAMPLE_MAX = 3;

  // Результат diffProjects (networkScheme.js) -> короткая сводка для окна «Построить из MTR».
  // Пустые группы пропускаются; порядок: lines, stations, transfers; внутри группы +, −, ≈.
  // sample — не больше трёх имён (у пересадок имён нет).
  function summarizeDiff(diff) {
    const out = [];
    if (!diff) return out;
    const names = (kind, r) => {
      if (!r) return;
      [["+", r.added], ["−", r.removed], ["≈", r.renamed]].forEach(([sign, arr]) => {
        if (arr && arr.length) out.push({ kind, sign, n: arr.length, sample: arr.slice(0, SAMPLE_MAX).map((x) => String(x == null || x === "" ? "—" : x)) });
      });
    };
    names("lines", diff.lines);
    names("stations", diff.stations);
    const tr = diff.transfers;
    if (tr) {
      if (tr.added) out.push({ kind: "transfers", sign: "+", n: tr.added, sample: [] });
      if (tr.removed) out.push({ kind: "transfers", sign: "−", n: tr.removed, sample: [] });
    }
    return out;
  }

  window.EditorUi = { summarizeDiff };
})();
