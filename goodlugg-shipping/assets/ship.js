/* Goodlugg Shipping mockups: shared helpers (screen router, sheets, toast, copy) */
(function () {
  var S = (window.Ship = {});
  S.$ = function (s, r) { return (r || document).querySelector(s); };
  S.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  S.first = "home";
  S.onShow = {};

  S.go = function (id) {
    if (("#" + id) === location.hash) show(); else location.hash = id;
  };
  function show() {
    var id = (location.hash || "").slice(1) || S.first;
    var el = document.getElementById(id);
    if (!el || !el.classList.contains("scr")) { id = S.first; el = document.getElementById(id); }
    S.$$(".scr").forEach(function (x) { x.classList.toggle("on", x === el); });
    S.cur = id;
    /* depth of this screen in the page's own history, so Back never leaves a visitor stranded */
    var st = history.state;
    if (st && typeof st.d === "number") S._d = st.d;
    else { S._d = S._rep ? (S._last || 0) : (S._last == null ? 0 : S._last + 1); try { history.replaceState({ d: S._d }, ""); } catch (e) {} }
    S._last = S._d; S._rep = false;
    var prog = S.$("#prog"), lbl = S.$("#progLbl");
    if (prog) {
      var n = +el.getAttribute("data-step") || 0, of = +el.getAttribute("data-of") || 0, h = "";
      for (var i = 1; i <= of; i++) h += '<i class="' + (i <= n ? "on" : "") + '"></i>';
      prog.innerHTML = h; prog.hidden = !of;
      if (lbl) { lbl.textContent = of ? (el.getAttribute("data-flow") || "Step") + " " + n + " of " + of : ""; lbl.hidden = !of; }
    }
    var back = S.$("#hdrBack");
    if (back) back.style.visibility = id === S.first && !back.getAttribute("data-home") ? "hidden" : "visible";
    window.scrollTo(0, 0);
    if (S.onShow[id]) S.onShow[id](el);
    if (S.afterShow) S.afterShow(id, el);
  }
  window.addEventListener("hashchange", show);
  /* send a visitor on without leaving the skipped screen in the Back history */
  S.redirect = function (id) { S._rep = true; location.replace("#" + id); };
  S.back = function () { if (S._d > 0) history.back(); else S.go(S.first); };
  S.sync = function (group, val) {
    S.$$('[data-g="' + group + '"]').forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === val); });
  };

  S.toast = function (msg) {
    var t = S.$("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on");
    clearTimeout(S._tt); S._tt = setTimeout(function () { t.classList.remove("on"); }, 1800);
  };
  S.copy = function (text, label) {
    try { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {}); } catch (e) {}
    S.toast((label || "Text") + " copied");
  };
  S.sheet = function (id, open) {
    var sh = document.getElementById(id), ov = S.$("#ov");
    if (!sh) return;
    sh.classList.toggle("on", open !== false);
    if (ov) ov.classList.toggle("on", open !== false);
    sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
    document.documentElement.classList.toggle("sheet-open", open !== false);
    if (open !== false) { S._opener = document.activeElement; var x = S.$(".x", sh); if (x) x.focus(); }
  };
  S.closeSheets = function () {
    S.$$(".sheet.on").forEach(function (x) { x.classList.remove("on"); });
    var ov = S.$("#ov"); if (ov) ov.classList.remove("on");
    document.documentElement.classList.remove("sheet-open");
    if (S._opener && S._opener.focus) { S._opener.focus(); S._opener = null; }
  };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && S.$(".sheet.on")) S.closeSheets(); });
  S.pick = function (group, btn) {
    S.$$('[data-g="' + group + '"]').forEach(function (b) { b.classList.toggle("on", b === btn); });
    return btn.getAttribute("data-v");
  };
  S.val = function (group) {
    var b = S.$('[data-g="' + group + '"].on'); return b ? b.getAttribute("data-v") : null;
  };
  S.need = function (ids) {
    var ok = true, firstBad = null;
    ids.forEach(function (id) {
      var el = document.getElementById(id); if (!el) return;
      var bad = !String(el.value || "").trim() || (el.type === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
      el.classList.toggle("bad", bad);
      if (bad) { ok = false; firstBad = firstBad || el; }
    });
    if (firstBad) { firstBad.scrollIntoView({ block: "center" }); S.toast("Please fill in the highlighted fields"); }
    return ok;
  };
  S.save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  S.load = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  S.money = function (n) { return "$" + n.toFixed(2); };
  S.won = function (n) { return "\u20A9" + Math.round(n).toLocaleString("en-US"); };
  S.dateAdd = function (days) {
    var d = new Date(); d.setDate(d.getDate() + days);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  /* sample QR: drawn pattern, not a real code */
  S.qr = function (el, seed) {
    var n = 25, r = seed || 7, cells = "";
    function rnd() { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }
    function finder(x, y) { return x >= 0 && x < 7 && y >= 0 && y < 7 ? ((x === 0 || x === 6 || y === 0 || y === 6) || (x >= 2 && x <= 4 && y >= 2 && y <= 4)) : null; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var f = finder(x, y); if (f === null) f = finder(n - 1 - x, y); if (f === null) f = finder(x, n - 1 - y);
      var inQuiet = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      var on = f !== null ? f : (inQuiet ? false : rnd() > 0.52);
      if (on) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    el.innerHTML = '<svg viewBox="0 0 ' + n + " " + n + '" width="100%" height="100%" fill="#2d1745" shape-rendering="crispEdges" role="img" aria-label="Sample QR code">' + cells + "</svg>";
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-go],[data-sheet],[data-close],[data-copy],[data-g],#hdrBack,#toTop,#ov");
    if (!t) return;
    if (t.id === "ov" || t.hasAttribute("data-close")) return S.closeSheets();
    if (t.id === "toTop") return window.scrollTo({ top: 0, behavior: "smooth" });
    if (t.id === "hdrBack") {
      var home = t.getAttribute("data-home");
      if (S.cur === S.first && home) location.href = home; else S.back();
      return;
    }
    if (t.hasAttribute("data-copy")) return S.copy(t.getAttribute("data-copy"), t.getAttribute("data-copy-label"));
    if (t.hasAttribute("data-sheet")) return S.sheet(t.getAttribute("data-sheet"));
    if (t.hasAttribute("data-g")) { S.pick(t.getAttribute("data-g"), t); if (S.onPick) S.onPick(t.getAttribute("data-g"), t.getAttribute("data-v"), t); return; }
    if (t.hasAttribute("data-go")) { S.closeSheets(); return S.go(t.getAttribute("data-go")); }
  });
  document.addEventListener("input", function (e) { if (e.target.classList) e.target.classList.remove("bad"); });
  window.addEventListener("scroll", function () {
    var b = S.$("#toTop"); if (b) b.classList.toggle("on", window.scrollY > 500);
  });
  S.start = function () {
    show();
    /* a link straight to a later step: the browser would scroll to that section and hide the progress bar */
    window.addEventListener("load", function () { if (location.hash && S.cur !== S.first) setTimeout(function () { window.scrollTo(0, 0); }, 0); });
  };
})();
