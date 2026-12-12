// Загрузчик браузерных скриптов для node:test: исполняет файлы public/*.js в одном
// общем «окне» (window === возвращаемый объект); то, что скрипты кладут в window.X,
// читается из результата. Код компилируется через vm.compileFunction в ТЕКУЩЕМ
// контексте: в отдельном vm-контексте массивы и объекты имели бы чужие прототипы, и
// assert.deepStrictEqual падал бы на «одинаковых по структуре» значениях.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function loadBrowserScripts(files) {
  const win = {};
  win.window = win;
  win.self = win;
  for (const f of files) {
    const file = path.resolve(__dirname, "..", f);
    const fn = vm.compileFunction(fs.readFileSync(file, "utf8"), ["window", "self"], { filename: file });
    fn.call(win, win, win);
  }
  return win;
}

module.exports = { loadBrowserScripts };
