// Site chrome helpers. Demo controls: open beside the page on a wide screen, fold away after a tap on a phone.
(function () {
  var root = document.documentElement;
  /* how much of the window's bottom the step's button bar takes up right now, so the toast and
     the Back-to-top button sit above it whether the bar is stuck to the bottom or sits mid-page */
  function bar() {
    var b = document.querySelector(".scr.on > .bar"), h = 0;
    if (b && b.offsetParent !== null) {
      var r = b.getBoundingClientRect();
      /* bar stuck to the bottom, or lifted only a little: float above it.
         bar scrolled well up the page (footer below it): there is room underneath, so stay at the bottom */
      var under = window.innerHeight - r.bottom;
      if (r.top < window.innerHeight && r.bottom > 0 && under < 120) h = Math.min(Math.max(0, window.innerHeight - r.top), Math.round(window.innerHeight * 0.6));
    }
    root.style.setProperty("--bar-h", Math.round(h) + "px");
  }
  var tick = 0;
  function soon() { if (tick) return; tick = requestAnimationFrame(function () { tick = 0; bar(); }); }
  function later() { setTimeout(bar, 0); }
  window.addEventListener("hashchange", later);
  window.addEventListener("resize", soon);
  window.addEventListener("load", bar);
  later();
  /* the desktop Back link lives under the header: hide it once the page scrolls so it never sits on content */
  window.addEventListener("scroll", function () { document.body.classList.toggle("scrolled", window.scrollY > 24); soon(); }, { passive: true });
  /* typed text cannot run on without limit */
  Array.prototype.forEach.call(document.querySelectorAll("input.inp:not([type=date]):not([maxlength]), textarea.inp:not([maxlength])"), function (i) { i.maxLength = i.tagName === "TEXTAREA" ? 300 : 80; });

  var t = document.querySelector("details.tools");
  if (!t) return;
  var wide = window.matchMedia("(min-width: 1100px)");
  t.open = wide.matches;
  var onWide = function () { t.open = wide.matches; };
  if (wide.addEventListener) wide.addEventListener("change", onWide); else wide.addListener(onWide);
  t.addEventListener("click", function (e) {
    if (wide.matches || !e.target.closest(".demo button, .demo a")) return;
    setTimeout(function () { t.open = false; }, 160);
  });
  /* on a phone the panel also closes with a tap outside it or the Esc key */
  document.addEventListener("click", function (e) { if (!wide.matches && t.open && !t.contains(e.target)) t.open = false; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !wide.matches && t.open) t.open = false; });
})();
