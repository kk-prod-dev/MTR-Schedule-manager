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

test("track diagram messages are loaded in all seven release languages with matching variables", () => {
  const app = readFileSync("public/app.js", "utf8");
  const html = readFileSync("public/index.html", "utf8");
  const station = readFileSync("public/magicStation.js", "utf8");
  const context = vm.createContext({});
  vm.runInContext(app.slice(app.indexOf("const I18N ="), app.indexOf("const interfaceLanguages")), context);
  const scripts = [...html.matchAll(/src="(i18n-extra|magicStation)\.js"/g)].map(match => match[1]);
  assert.deepEqual(scripts, ["i18n-extra", "magicStation"]);
  vm.runInContext(readFileSync("public/i18n-extra.js", "utf8"), context);
  vm.runInContext(station.slice(0, station.indexOf("window.MagicStation")), context);
  const dictionaries = vm.runInContext("I18N", context);
  for (const [key, value] of Object.entries(dictionaries.en).filter(([key]) => key.startsWith("track"))) {
    for (const language of ["ru", "de", "fr", "pl", "pt", "cs"]) {
      const localized = dictionaries[language][key];
      assert.ok(localized, `${language}/${key}`);
      assert.deepEqual(tokens(localized, /\{\w+\}/g).sort(), tokens(value, /\{\w+\}/g).sort());
    }
  }
});

test("local schedule controls and confirmations have seven complete translations", () => {
  const app = readFileSync("public/app.js", "utf8");
  const html = readFileSync("public/index.html", "utf8");
  const context = vm.createContext({});
  vm.runInContext(app.slice(app.indexOf("const I18N ="), app.indexOf("const interfaceLanguages")), context);
  const scripts = [...html.matchAll(/src="(i18n-extra|i18n-local-schedule)\.js"/g)].map(match => match[1]);
  assert.deepEqual(scripts, ["i18n-extra", "i18n-local-schedule"]);
  for (const script of scripts) vm.runInContext(readFileSync(`public/${script}.js`, "utf8"), context);
  const dictionaries = vm.runInContext("I18N", context);
  const keys = Object.keys(dictionaries.en).filter(key => /^local(?:Source|Edits|ServerHint|Reset|EditedTrips|TripEdit|RouteEdit|PlatformEdit|Revert|Close)/.test(key));
  assert.equal(keys.length, 15);
  for (const key of keys) {
    for (const language of ["ru", "de", "fr", "pl", "pt", "cs"]) {
      const localized = dictionaries[language][key];
      assert.ok(localized, `${language}/${key}`);
      assert.deepEqual(tokens(localized, /\{\w+\}/g).sort(), tokens(dictionaries.en[key], /\{\w+\}/g).sort());
    }
  }
});

test("the built-in guides render and find the Beta instructions in the seven release languages", () => {
  const window = {};
  const context = vm.createContext({ window });
  for (const name of ["guide", "guide-de", "guide-fr", "guide-pl", "guide-pt", "guide-cs"]) {
    vm.runInContext(readFileSync(`public/${name}.js`, "utf8"), context);
  }
  const search = { ru: "пропуски записи", en: "gaps remain visible", de: "lücken bleiben sichtbar",
    fr: "les lacunes restent visibles", pl: "luki pozostają widoczne", pt: "as lacunas permanecem visíveis",
    cs: "mezery zůstávají viditelné" };
  for (const [locale, phrase] of Object.entries(search)) {
    const host = {};
    window.Guide.render({ _gdQuery: phrase, querySelectorAll: () => [], querySelector: selector =>
      selector === ".gd-list" ? host : {} }, locale);
    assert.ok(host.innerHTML.includes('data-id="magic"'), locale);
    assert.ok(host.innerHTML.toLowerCase().includes(phrase), locale);
  }
});
