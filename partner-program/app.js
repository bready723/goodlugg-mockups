/* Shared helpers for the Partner Program model.
   The key below is the publishable (public) key: every table is locked and pages can only
   call the server functions whose names start with pp_. */
var SB_URL = "https://crdnptprscoksbkvwvsp.supabase.co";
var SB_KEY = "sb_publishable_POTnVZISHznEdrH6Opr_HA_S-eetmJN";

var LANG = (function () {
  if (window.PP_KO_ONLY) return "ko";
  var q = new URLSearchParams(location.search).get("lang");
  if (q === "ko" || q === "en") {
    try {
      localStorage.setItem("pp_lang", q);
    } catch (e) {}
  }
  // Order: the address, then the last choice, then the phone or browser language.
  var v = q || localStorage.getItem("pp_lang") || (/^ko/i.test(navigator.language || "") ? "ko" : "en");
  return v === "en" ? "en" : "ko";
})();
document.documentElement.setAttribute("data-lang", LANG);
document.documentElement.setAttribute("lang", LANG);

function T(ko, en) {
  return LANG === "en" ? en : ko;
}
async function rpc(fn, args) {
  var r = await fetch(SB_URL + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: { apikey: SB_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args || {}),
  });
  if (!r.ok) {
    throw new Error(T("서버 오류 ", "Server error ") + r.status);
  }
  return r.json();
}
function esc(v) {
  return String(v === null || v === undefined ? "" : v).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function won(n) {
  var v = Math.round(Number(n || 0));
  return (v < 0 ? "-" : "") + Math.abs(v).toLocaleString("en-US") + T("원", " KRW");
}
function num(n) {
  return Math.round(Number(n || 0)).toLocaleString("en-US");
}
function pct(n) {
  return String(Number(n || 0)).replace(/\.0+$/, "") + "%";
}
function day(s) {
  if (!s) return "";
  var d = new Date(s);
  if (isNaN(d)) return String(s).slice(0, 10);
  var k = new Date(d.getTime() + 9 * 3600 * 1000);
  return k.toISOString().slice(0, 10);
}
function dayTime(s) {
  if (!s) return "";
  var d = new Date(s);
  if (isNaN(d)) return String(s);
  var k = new Date(d.getTime() + 9 * 3600 * 1000);
  return k.toISOString().slice(0, 16).replace("T", " ") + " KST";
}
function $(id) {
  return document.getElementById(id);
}
function baseUrl() {
  return location.href.replace(/[^/]*(\?.*)?(#.*)?$/, "");
}
function linkify(text) {
  return esc(text).replace(/(https?:\/\/[^\s<]+)/g, function (u) {
    return '<a href="' + u + '" target="_blank" rel="noopener">' + u + "</a>";
  });
}
function show(id, on) {
  var el = $(id);
  if (el) el.classList.toggle("hide", !on);
}
function msg(id, text, isErr) {
  var el = $(id);
  if (!el) return;
  el.className = "msg" + (isErr ? " err" : "");
  el.textContent = text;
  el.classList.toggle("hide", !text);
}

var TYPE_NAME = {
  HOTEL: ["호텔/비즈니스", "Hotel / Business"],
  STAY: ["스테이 (게스트하우스, 단기 숙소)", "Stay (guesthouse, short stay)"],
  EMPLOYEE: ["호텔 임직원", "Hotel employee"],
  CREATOR: ["크리에이터", "Creator"],
};
function typeName(t) {
  var v = TYPE_NAME[t] || [t, t];
  return T(v[0], v[1]);
}
var TYPE_SHORT = { HOTEL: ["호텔", "Hotel"], STAY: ["스테이", "Stay"], EMPLOYEE: ["임직원", "Employee"], CREATOR: ["크리에이터", "Creator"] };
function typeShort(t) {
  var v = TYPE_SHORT[t] || [t, t];
  return T(v[0], v[1]);
}
function termsText(c) {
  var rate = Number(c.commission_rate || 0);
  var fee = Number(c.commission_fee || 0);
  var base = c.commission_base === "PAID" ? T("고객 결제 금액", "amount the guest pays") : T("예약 원래 금액", "original booking price");
  var parts = [];
  if (fee > 0) parts.push(T("배송 완료 1건당 " + num(fee) + "원", num(fee) + " KRW per completed booking"));
  if (rate > 0) parts.push(T(base + "의 " + pct(rate), pct(rate) + " of the " + base));
  if (!parts.length) return T("보상 없음", "No reward");
  return parts.join(" + ");
}
function rewardStatus(s, method) {
  var m = {
    EXPECTED: [T("배송 완료 후 확정", "Confirmed after delivery"), "gray"],
    CREATED: [method === "POINT" ? T("확정: 내일 적립", "Confirmed: points tomorrow") : T("확정: 정산 대기", "Confirmed: awaiting statement"), "wait"],
    PENDING: [T("명세서 발행", "On a statement"), "pur"],
    PAID: [method === "POINT" ? T("포인트 적립 완료", "Points added") : T("지급 완료", "Paid"), "ok"],
    CANCELLED: [T("취소", "Cancelled"), "bad"],
    NONE: [T("보상 없음", "No reward"), "gray"],
  }[s] || [s, "gray"];
  return '<span class="tag ' + m[1] + '">' + esc(m[0]) + "</span>";
}
function entryName(e) {
  return (
    {
      LINK: T("링크", "Link"),
      QR: "QR",
      TYPED: T("코드 입력", "Typed code"),
      LOCATION: T("장소 일치", "Place match"),
      CODE: T("코드", "Code"),
    }[e] || e || ""
  );
}

/* Referral kept in this browser after a link or QR visit. */
function getRef() {
  try {
    var r = JSON.parse(localStorage.getItem("pp_ref") || "null");
    return r && r.code ? r : null;
  } catch (e) {
    return null;
  }
}
function setRef(r) {
  if (r) localStorage.setItem("pp_ref", JSON.stringify(r));
  else localStorage.removeItem("pp_ref");
}

/* QR drawing. Needs the qrcode-generator script on the page. */
function qrSvg(text) {
  if (typeof qrcode !== "function") return '<p class="muted">' + T("QR을 불러오지 못했습니다. 새로고침해 주세요. 링크는 그대로 쓸 수 있습니다.", "The QR could not be loaded. Please refresh. Your link still works.") + "</p>";
  var q = qrcode(0, "M");
  q.addData(text);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}
function qrDownload(text, filename) {
  var q = qrcode(0, "M");
  q.addData(text);
  q.make();
  var n = q.getModuleCount();
  var cell = 16;
  var pad = cell * 3;
  var c = document.createElement("canvas");
  c.width = c.height = n * cell + pad * 2;
  var g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#000";
  for (var y = 0; y < n; y++) {
    for (var x = 0; x < n; x++) {
      if (q.isDark(y, x)) g.fillRect(pad + x * cell, pad + y * cell, cell, cell);
    }
  }
  var a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
function copyText(text, btn) {
  var done = function () {
    if (!btn) return;
    var old = btn.textContent;
    btn.textContent = T("복사됨", "Copied");
    setTimeout(function () {
      btn.textContent = old;
    }, 1400);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () {});
  } else {
    var t = document.createElement("textarea");
    t.value = text;
    document.body.appendChild(t);
    t.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {}
    t.remove();
  }
}
function csvDownload(filename, rows) {
  var text = rows
    .map(function (r) {
      return r
        .map(function (v) {
          var s = String(v === null || v === undefined ? "" : v);
          if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
          return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        })
        .join(",");
    })
    .join("\n");
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* Small line icons, drawn inline so no icon font is needed. */
var ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  hotel: '<path d="M5 21V4h14v17M3 21h18M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4"/>',
  home: '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>',
  badge: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M9 6V4h6v2"/><circle cx="9" cy="12" r="2"/><path d="M6 17c.6-1.6 5.4-1.6 6 0M15 11h3M15 14h3"/>',
  play: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10.5 9.5v5l4-2.5z"/>',
  grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  table: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 10h18M3 14.5h18M9 5v14"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.5-4 11.500-4 12 0M16 5.500a3 3 0 010 5.500M18 20c0-2-.6-3.400-1.700-4.300"/>',
  user: '<circle cx="12" cy="8" r="3.500"/><path d="M5 20c.8-5 13.200-5 14 0"/>',
  won: '<circle cx="12" cy="12" r="9"/><path d="M7.500 9l2 6 2.500-6 2.500 6 2-6M7 11.500h10"/>',
  file: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
  gift: '<rect x="4" y="9" width="16" height="11"/><path d="M3 9h18V6H3zM12 6v14M12 6c-1-3-5-3-4 0M12 6c1-3 5-3 4 0"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bag: '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5M15 11v5"/>',
  link: '<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>',
  out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>',
};
function ic(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "").replace(/(\d)\.(\d)00/g, "$1.$2") + "</svg>";
}

/* One email, drawn like the live Mailgun templates: logo box, purple slogan line, text, company footer. */
function mailCard(m, o) {
  o = o || {};
  var ko = /[가-힣]/.test(m.body || "");
  var to = o.to || T("파트너", "Partner");
  /* The slogan and the company lines are drawn by the template, so drop the copies inside the saved text. Section titles in [brackets] are bold, as in the live emails. */
  var body = String(m.body || "")
    .replace(/^\s*(당신의 여행마다 Have a Goodlugg!|Have a Goodlugg on every trip!)\s*\n+/, "")
    .replace(/\n(\(주\)굿럭컴퍼니\n문의: have@goodlugg\.com|Goodlugg Company Inc\.\nhave@goodlugg\.com)\nwww\.goodlugg\.com\s*$/, "");
  body = linkify(body).replace(/^(\[[^\]\n]{2,40}\])$/gm, "<b>$1</b>");
  return (
    '<details class="mail"' + (o.open ? " open" : "") + "><summary><b>" + esc(m.subject) + "</b><span>" + esc(to) + " / " + dayTime(m.created_at) + (o.tag ? " " + o.tag : "") + "</span></summary>" +
    '<div class="emlwrap"><div class="mailmeta"><div><span>From</span>Goodlugg</div><div><span>To</span>' + esc(to) + "</div><div><span>Subject</span>" + esc(m.subject) + "</div></div>" +
    '<div class="eml"><div class="eml-logo"><img src="assets/logo.svg" alt="Goodlugg" /></div><div class="eml-band">' + (ko ? "당신의 여행마다 Have a Goodlugg!" : "Have a Goodlugg on every trip!") + "</div>" +
    "<pre>" + body + "</pre>" +
    '<div class="eml-foot">' + (ko ? "(주)굿럭컴퍼니<br />문의: have@goodlugg.com" : "Goodlugg Company<br />Contact: have@goodlugg.com") + '<br /><a href="https://www.goodlugg.com" target="_blank" rel="noopener">www.goodlugg.com</a></div></div></div></details>'
  );
}

/* Left menu of the admin and partner portal. */
function setSide(html) {
  var el = $("sidemenu");
  if (!el) return;
  el.innerHTML = html;
  document.body.classList.toggle("has-side", !!html);
}

(function () {
  var SKIN = window.PP_SKIN || "site";
  document.body.classList.add(SKIN === "site" ? "skin-site" : "skin-app");
  /* The public header only carries what the real partner site would show.
     Everything that exists only for this model sits behind the demo guide page. */
  var real = [
    ["index.html", "프로그램 소개", "Program"],
    ["join.html", "파트너 신청", "Apply"],
    ["partner.html", "파트너 로그인", "Partner login"],
  ];
  var demo = [
    ["demo.html", "데모 안내", "Demo guide"],
    ["book.html", "고객 예약", "Guest booking"],
    ["admin.html", "관리자", "Admin"],
    ["compare.html", "벤치마크", "Benchmark"],
    ["how.html", "달라지는 점", "What changes"],
  ];
  var here = location.pathname.split("/").pop() || "index.html";
  function mk(list) {
    return list
      .map(function (p) {
        return '<a href="' + p[0] + '"' + (p[0] === here ? ' class="on"' : "") + ">" + T(p[1], p[2]) + "</a>";
      })
      .join("");
  }
  var links = mk(real);
  var inDemo = demo.some(function (p) {
    return p[0] === here;
  });
  var lang = window.PP_KO_ONLY
    ? ""
    : '<div class="langwrap" id="langwrap"><button type="button" class="langbtn" id="langbtn" aria-haspopup="true" aria-label="' + T("언어", "Language") + '">' + ic("globe") + (LANG === "ko" ? "KOR" : "ENG") + '</button><div class="langmenu"><button type="button" data-l="ko"' + (LANG === "ko" ? ' class="on"' : "") + '>한국어</button><button type="button" data-l="en"' + (LANG === "en" ? ' class="on"' : "") + ">English</button></div></div>";
  var burger = '<button type="button" class="burger" id="burger" aria-label="' + T("메뉴", "Menu") + '">' + ic("menu") + "</button>";
  var top = document.createElement("div");
  var foot = document.createElement("footer");
  foot.className = "gf";
  if (SKIN === "site") {
    top.innerHTML =
      '<header class="gh" id="gh"><div class="gh-in"><a class="brand" href="index.html"><img src="assets/logo.svg" alt="Goodlugg" width="105" height="24" /><span>Partners</span></a>' +
      '<nav class="gh-nav">' + links + '</nav><div class="gh-right">' + lang + '<a class="demo" href="demo.html">DEMO</a>' + burger + "</div></div>" +
      '<div class="gh-drop">' + links + '<a class="dm" href="demo.html"><b>DEMO</b>' + T("데모 안내", "Demo guide") + "</a></div></header>" +
      (inDemo ? '<div class="demobar"><div class="demobar-in"><b>DEMO</b>' + mk(demo) + "</div></div>" : "");
    foot.innerHTML =
      '<div class="gf-in"><div><img src="assets/logo-white.png" alt="Goodlugg" /><p>' + T("당신의 여행마다 Have a Goodlugg!", "Have a Goodlugg on every trip!") + "</p></div>" +
      "<div><h4>" + T("파트너 문의", "Partner inquiries") + '</h4><p>have@goodlugg.com</p><p><a href="https://www.goodlugg.com" target="_blank" rel="noopener">www.goodlugg.com</a></p></div>' +
      "<div><h4>" + T("작동 모델 안내", "About this model") + "</h4><p>" + T("예시 데이터로 움직이는 모델입니다. 실제 굿럭 사이트, 데이터베이스와 연결되어 있지 않고 메일은 발송되지 않습니다.", "A working model on sample data. It is not connected to the live Goodlugg site or database, and no email is sent.") + "</p></div></div>";
  } else {
    top.innerHTML =
      '<nav class="navbar"><div class="navbar-in">' + burger + '<a class="navbar-brand" href="' + (SKIN === "admin" ? "admin.html" : "partner.html") + '">' + (SKIN === "admin" ? "Goodlugg Admin" : "Goodlugg Partner") + "</a>" +
      '<div class="navbar-right">' + lang + '<a class="demo" href="demo.html">DEMO</a></div></div></nav>' +
      '<aside class="side" id="side"><div id="sidemenu"></div><div class="side-demo"><h6>' + T("데모 화면 이동", "Demo screens") + "</h6><ul>" +
      [demo[0], ["index.html", "파트너 사이트", "Partner site"], ["partner.html", "파트너 화면", "Partner portal"]].concat(demo.slice(1)).map(function (p) { return '<li><a href="' + p[0] + '"' + (p[0] === here ? ' class="on"' : "") + ">" + T(p[1], p[2]) + "</a></li>"; }).join("") + "</ul></div></aside>";
    foot.innerHTML = "<p>" + T("작동 모델: 예시 데이터이며 실제 굿럭 시스템과 연결되어 있지 않습니다.", "Working model on sample data. Not connected to the live Goodlugg system.") + "</p>";
  }
  while (top.lastChild) document.body.insertBefore(top.lastChild, document.body.firstChild);
  document.body.appendChild(foot);

  document.querySelectorAll(".langmenu button").forEach(function (b) {
    b.onclick = function () {
      localStorage.setItem("pp_lang", b.getAttribute("data-l"));
      var u = new URL(location.href);
      u.searchParams.delete("lang");
      location.replace(u.toString());
    };
  });
  document.addEventListener("click", function (e) {
    var lw = $("langwrap");
    if (lw) lw.classList.toggle("open", !!e.target.closest("#langbtn") && !lw.classList.contains("open"));
    var gh = $("gh");
    if (e.target.closest("#burger")) {
      if (gh) gh.classList.toggle("open");
      else document.body.classList.toggle("menu-open");
    } else if (!e.target.closest(".langwrap")) {
      if (gh && !e.target.closest(".gh-drop")) gh.classList.remove("open");
      if (!gh && (!e.target.closest("#side") || e.target.closest("#side a, #side button"))) document.body.classList.remove("menu-open");
    }
  });

  var b = document.createElement("button");
  b.id = "top";
  b.type = "button";
  b.textContent = T("↑ 맨 위로", "↑ Back to top");
  b.onclick = function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  document.body.appendChild(b);
  window.addEventListener("scroll", function () {
    b.style.display = window.scrollY > 500 ? "block" : "none";
  });
})();

/* Phones: turn every table inside root into stacked rows, each value labelled with its column name. */
function stackTables(root) {
  (root || document).querySelectorAll("table:not(.keep)").forEach(function (t) {
    var heads = Array.prototype.map.call(t.querySelectorAll("thead th"), function (th) {
      return th.textContent.trim();
    });
    if (!heads.length) return;
    t.classList.add("stack");
    t.querySelectorAll("tbody tr").forEach(function (tr) {
      Array.prototype.forEach.call(tr.children, function (td, i) {
        if (!td.hasAttribute("colspan")) td.setAttribute("data-label", heads[i] || "");
      });
    });
  });
}
