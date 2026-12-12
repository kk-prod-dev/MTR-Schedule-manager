const assert = require("node:assert/strict");
const test = require("node:test");
const vm = require("node:vm");
const { applyMagicMapLanguage } = require("../electron/magicMapLanguage");
const german = require("../electron/magic-map-de.json");

function mapFixture(languages, options = []) {
  const root = { lang: "en" };
  class Select {
    constructor() {
      this.options = [...options];
      this.onchange = () => { root.lang = this.value; };
    }

    add(option) { this.options.push(option); }
    dispatchEvent() { this.onchange(); }
  }
  class Texts {
    cat() { return "original"; }
  }
  const select = new Select();
  const map = { LANGS: [...languages], I18N: { en: {} }, Texts };
  const sandbox = vm.createContext({
    document: { documentElement: root, getElementById: () => select },
    window: { MagicMapI18n: map },
    HTMLSelectElement: Select,
    Option: class { constructor(textContent, value) { Object.assign(this, { textContent, value }); } },
    Event: class {},
    german,
  });
  const apply = () => vm.runInContext(`(${applyMagicMapLanguage})("de", german)`, sandbox);
  return { apply, map, root, select };
}

test("the embedded map prefers its own German locale", () => {
  const { apply, map, root } = mapFixture([["en", "English"]], [{ value: "de_DE", textContent: "Deutsch" }]);
  apply();
  assert.equal(root.lang, "de_DE");
  assert.equal(map.I18N.de, undefined);
  assert.equal(map.LANGS.length, 1);
});

test("German still works in MAGIC builds that lack a German locale", () => {
  const { apply, map, root, select } = mapFixture([["en", "English"]]);
  apply();
  apply();
  assert.equal(root.lang, "de");
  assert.equal(map.I18N.de.tabStations, "Stationen");
  assert.equal(map.LANGS.filter(([code]) => code === "de").length, 1);
  assert.equal(select.options[0].textContent, "Deutsch");
  assert.equal(select.disabled, true);
});
