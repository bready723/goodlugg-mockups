/* Shared helpers. The key below is the publishable (public) key: every table is locked,
   and pages can only call the server functions listed in backend.html. */
var SB_URL = "https://crdnptprscoksbkvwvsp.supabase.co";
var SB_KEY = "sb_publishable_POTnVZISHznEdrH6Opr_HA_S-eetmJN";
var FX = 1444;

async function rpc(fn, args) {
  var r = await fetch(SB_URL + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: { apikey: SB_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args || {}),
  });
  if (!r.ok) {
    throw new Error("Server error " + r.status);
  }
  return r.json();
}
function esc(v) {
  return String(v === null || v === undefined ? "" : v).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function usd(n) {
  return "$" + Number(n || 0).toFixed(2);
}
function krw(n) {
  return "₩" + Math.round(Number(n || 0)).toLocaleString("en-US");
}
function day(s) {
  return s ? String(s).slice(0, 10) : "";
}
function $(id) {
  return document.getElementById(id);
}
function baseUrl() {
  return location.href.replace(/[^/]*(\?.*)?(#.*)?$/, "");
}
(function () {
  var pages = [
    ["index.html", "홈"],
    ["model.html", "수익 모델"],
    ["apply.html", "파트너 신청"],
    ["partner.html", "파트너 화면"],
    ["admin.html", "어드민"],
    ["backend.html", "백엔드"],
  ];
  var here = location.pathname.split("/").pop() || "index.html";
  var nav = document.createElement("nav");
  nav.className = "nav";
  nav.innerHTML =
    '<div class="nav-in">' +
    pages
      .map(function (p) {
        return '<a href="' + p[0] + '"' + (p[0] === here ? ' class="on"' : "") + ">" + p[1] + "</a>";
      })
      .join("") +
    "</div>";
  document.body.insertBefore(nav, document.body.firstChild);
  var b = document.createElement("button");
  b.id = "top";
  b.type = "button";
  b.textContent = "↑ Back to top";
  b.onclick = function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  document.body.appendChild(b);
  window.addEventListener("scroll", function () {
    b.style.display = window.scrollY > 500 ? "block" : "none";
  });
})();
