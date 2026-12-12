// Runs inside the embedded MAGIC map. Keep dependencies in the arguments.
function applyMagicMapLanguage(requested, german) {
  const select = document.getElementById("langSelect");
  if (!(select instanceof HTMLSelectElement) || typeof select.onchange !== "function") return;

  const map = window.MagicMapI18n;
  const supported = new Map(map?.LANGS || []);
  for (const option of select.options) supported.set(option.value, option.textContent);
  for (const code of Object.keys(map?.I18N || {})) {
    if (!supported.has(code)) supported.set(code, code);
  }
  const codes = [...supported.keys()];
  const normalized = code => code.toLowerCase().replaceAll("_", "-");
  let language = codes.find(code => normalized(code) === requested) ||
    codes.find(code => normalized(code).startsWith(requested + "-"));

  // Older map builds expose a locale registry but do not ship German in it.
  if (!language && requested === "de" && map?.I18N && Array.isArray(map.LANGS) && map.Texts) {
    map.I18N.de = german.messages;
    map.LANGS.push(["de", "Deutsch"]);
    const category = map.Texts.prototype.cat;
    if (typeof category === "function") {
      map.Texts.prototype.cat = function (key) {
        return (this.lang === "de" && german.categories[key]) || category.call(this, key);
      };
    }
    supported.set("de", "Deutsch");
    language = "de";
  }

  language ||= "en";
  if (normalized(document.documentElement.lang) !== normalized(language)) {
    // MAGIC populates the select only when the configuration dialog opens.
    if (!Array.from(select.options).some(option => option.value === language)) {
      select.add(new Option(supported.get(language) || language, language));
    }
    select.value = language;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }
  select.disabled = true;
}

module.exports = { applyMagicMapLanguage };
