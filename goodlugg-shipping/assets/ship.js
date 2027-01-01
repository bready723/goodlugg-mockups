/* Goodlugg Shipping mockups: shared helpers (screen router, sheets, toast, copy) */
(function () {
  var S = (window.Ship = {});
  S.$ = function (s, r) { return (r || document).querySelector(s); };
  S.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  S.first = "home";
  S.onShow = {};

  S._trail = [];
  S._navAt = 0;
  S.go = function (id) {
    S._navAt = Date.now();
    if (("#" + id) === location.hash) show(); else location.hash = id;
  };
  /* text typed by a visitor is always shown as text, never as markup */
  S.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function show() {
    var id = (location.hash || "").slice(1) || S.first;
    var el = document.getElementById(id);
    if (!el || !el.classList.contains("scr")) { id = S.first; el = document.getElementById(id); }
    S.$$(".scr").forEach(function (x) { x.classList.toggle("on", x === el); });
    S.cur = id;
    /* depth of this screen in the page's own history, so Back never leaves a visitor stranded */
    var st = history.state, prev = S._last;
    if (st && typeof st.d === "number") S._d = st.d;
    else { S._d = S._rep ? (S._last || 0) : (S._last == null ? 0 : S._last + 1); try { history.replaceState({ d: S._d }, ""); } catch (e) {} }
    S._dir = prev == null ? 0 : S._d < prev ? -1 : S._d > prev ? 1 : 0;
    S._last = S._d; S._rep = false; S._trail[S._d] = id;
    S.closeSheets();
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
  S.redirect = function (id) { S._rep = true; S._navAt = Date.now(); location.replace("#" + id); };
  S.back = function () { S._navAt = Date.now(); if (S._d > 0) history.back(); else S.go(S.first); };
  /* leave a screen the request has moved past: a visitor who came with Back keeps going back to the
     last screen that is still open, anyone else is sent to `to` */
  S.skip = function (to, locked) {
    if (S._dir < 0 && S._d > 0) {
      var j = S._d - 1;
      while (j > 0 && S._trail[j] && locked(S._trail[j])) j--;
      S._navAt = Date.now();
      return history.go(j - S._d);
    }
    S.redirect(to);
  };
  S.sync = function (group, val) {
    S.$$('[data-g="' + group + '"]').forEach(function (b) { var on = b.getAttribute("data-v") === val; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
  };
  /* a second tap that lands while the screen is changing must not act on the next screen */
  document.addEventListener("click", function (e) {
    if (!window.ShipFastTaps && Date.now() - S._navAt < 250 && e.target.closest && e.target.closest("button, a, summary")) { e.stopPropagation(); e.preventDefault(); }
  }, true);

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
    var h = S.$("h3", sh); if (h) sh.setAttribute("aria-label", h.textContent);
    document.documentElement.classList.toggle("sheet-open", open !== false);
    if (open !== false) { S._opener = document.activeElement; var x = S.$(".x", sh); if (x) x.focus(); }
  };
  S.closeSheets = function () {
    S.$$(".sheet.on").forEach(function (x) { x.classList.remove("on"); });
    var ov = S.$("#ov"); if (ov) ov.classList.remove("on");
    document.documentElement.classList.remove("sheet-open");
    if (S._opener && S._opener.focus) { S._opener.focus(); S._opener = null; }
  };
  document.addEventListener("keydown", function (e) {
    var sh = S.$(".sheet.on"); if (!sh) return;
    if (e.key === "Escape") return S.closeSheets();
    if (e.key !== "Tab") return;
    /* keep the keyboard inside the open sheet */
    var f = S.$$("button, a[href], input, select, textarea", sh).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
    if (!f.length) return e.preventDefault();
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!sh.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  });
  S.pick = function (group, btn) {
    S.$$('[data-g="' + group + '"]').forEach(function (b) { b.classList.toggle("on", b === btn); b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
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
    if (t.hasAttribute("data-go")) {
      S.closeSheets();
      var to = t.getAttribute("data-go");
      /* a bar "Back" button steps back in history when the previous screen is its target, so header Back stays in order */
      if (t.classList.contains("back") && S._d > 0 && S._trail[S._d - 1] === to) return S.back();
      return S.go(to);
    }
  });
  document.addEventListener("input", function (e) { if (e.target.classList) e.target.classList.remove("bad"); });
  window.addEventListener("scroll", function () {
    var b = S.$("#toTop"); if (b) b.classList.toggle("on", window.scrollY > 500);
  });
  S.start = function () {
    S.$$("[data-g]").forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("on") ? "true" : "false"); });
    show();
    /* a link straight to a later step: the browser would scroll to that section and hide the progress bar */
    window.addEventListener("load", function () { if (location.hash && S.cur !== S.first) setTimeout(function () { window.scrollTo(0, 0); }, 0); });
  };
})();
