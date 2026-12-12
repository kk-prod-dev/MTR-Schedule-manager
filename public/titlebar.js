// Цвета панели Electron берутся из CSS, статус MTR — из #statusBadge.
// В браузере (без electronAPI) ничего не делает.
(function () {
  "use strict";
  var api = window.electronAPI;
  if (!api || typeof api.setTitlebarTheme !== "function") return;
  var root = document.documentElement;
  root.classList.add("has-titlebar");
  var last = "";
  function send() {
    var cs = getComputedStyle(root);
    var v = function (name) { return cs.getPropertyValue(name).trim(); };
    var badge = document.getElementById("statusBadge");
    var status = null;
    if (badge) {
      var st = ["ok", "warn", "error"].filter(function (c) { return badge.classList.contains(c); })[0] || "";
      status = { text: (badge.dataset.next || badge.textContent || "").trim(), state: st };
    }
    var theme = { bg: v("--bg"), fg: v("--text"), muted: v("--muted"), accent: v("--accent"), status: status, lang: root.lang };
    var key = JSON.stringify(theme);
    if (key === last) return;
    last = key;
    api.setTitlebarTheme(theme);
  }
  send();
  new MutationObserver(send).observe(root, { attributes: true, attributeFilter: ["lang"] });
  function watchBadge() {
    var badge = document.getElementById("statusBadge");
    if (!badge) return;
    new MutationObserver(send).observe(badge, { attributes: true, childList: true, characterData: true, subtree: true });
    send();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchBadge);
  else watchBadge();
})();
