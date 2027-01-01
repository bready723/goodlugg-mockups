// Site chrome helpers. Demo controls: open beside the page on a wide screen, fold away after a tap on a phone.
(function () {
  var root = document.documentElement;
  /* keep the demo pill and the toast clear of the sticky button bar, whatever its height */
  function bar() {
    var b = document.querySelector(".scr.on > .bar");
    root.style.setProperty("--bar-h", (b ? b.offsetHeight : 0) + "px");
  }
  function later() { setTimeout(bar, 0); }
  window.addEventListener("hashchange", later);
  window.addEventListener("resize", bar);
  window.addEventListener("load", bar);
  later();
  /* the desktop Back link lives under the header: hide it once the page scrolls so it never sits on content */
  window.addEventListener("scroll", function () { document.body.classList.toggle("scrolled", window.scrollY > 24); }, { passive: true });

  var t = document.querySelector("details.tools");
  if (!t) return;
  var wide = window.matchMedia("(min-width: 1100px)");
  if (wide.matches) t.open = true;
  t.addEventListener("click", function (e) {
    if (wide.matches || !e.target.closest(".demo button, .demo a")) return;
    setTimeout(function () { t.open = false; }, 160);
  });
})();
