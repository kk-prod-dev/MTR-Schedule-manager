const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const languages = ["nl", "zh", "ko", "ja", "es"];
const tokens = (value, pattern) => [...value.matchAll(pattern)].map(([match]) => match);

test("the additional MAGIC languages cover the interface and editor without changing message variables", () => {
  const app = readFileSync("public/app.js", "utf8");
  const html = readFileSync("public/index.html", "utf8");
  const source = app.slice(app.indexOf("const I18N ="), app.indexOf("const interfaceLanguages"));
  const context = vm.createContext({});
  const base = vm.runInContext(source + "\nI18N.en;", context);
  vm.runInContext(readFileSync("public/i18n-magic.js", "utf8"), context);
  for (const language of languages) {
    const dict = vm.runInContext(`I18N["${language}"]`, context);
    for (const [key, value] of Object.entries(base)) {
      assert.ok(dict[key], `${language}/${key}`);
      assert.deepEqual(tokens(dict[key], /\{\w+\}/g).sort(), tokens(value, /\{\w+\}/g).sort(), `${language}/${key}`);
    }
    for (const selectId of ["languageSelect", "boardCanvasLang"]) {
      const options = html.match(new RegExp(`<select id="${selectId}">([\\s\\S]*?)</select>`))[1];
      assert.ok(options.includes(`value="${language}"`), `${selectId}/${language}`);
    }
  }
});

test("new help packs cover every guide and retain the original step markup", () => {
  const window = {};
  const context = vm.createContext({ window });
  vm.runInContext(readFileSync("public/guide.js", "utf8"), context);
  const guides = window.Guide.GUIDES;
  const packs = {};
  window.Guide.addLang = (language, pack) => { packs[language] = pack; };
  vm.runInContext(readFileSync("public/guide-magic.js", "utf8"), context);
  for (const language of languages) {
    for (const { id, steps } of guides) {
      const localized = packs[language].g[id];
      assert.equal(localized.steps.length, steps.length, `${language}/${id}`);
      steps.forEach((step, index) => {
        assert.deepEqual(tokens(localized.steps[index].t, /<[^>]+>/g), tokens(step.en, /<[^>]+>/g));
        if (step.note) assert.deepEqual(tokens(localized.steps[index].n, /<[^>]+>/g), tokens(step.note.en, /<[^>]+>/g));
      });
    }
  }
});
