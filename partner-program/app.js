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

(function () {
  var pages = [
    ["index.html", "홈", "Home"],
    ["how.html", "무엇이 달라지나", "What changes"],
    ["join.html", "파트너 신청", "Join"],
    ["book.html", "예약 테스트", "Booking test"],
    ["partner.html", "파트너 화면", "Partner"],
    ["admin.html", "어드민", "Admin"],
    ["compare.html", "타사 비교", "Benchmark"],
  ];
  var here = location.pathname.split("/").pop() || "index.html";
  var nav = document.createElement("nav");
  nav.className = "nav";
  var html = pages
    .map(function (p) {
      return '<a href="' + p[0] + '"' + (p[0] === here ? ' class="on"' : "") + ">" + T(p[1], p[2]) + "</a>";
    })
    .join("");
  html = '<div class="nav-links">' + html + "</div>";
  if (!window.PP_KO_ONLY) {
    html +=
      '<span class="lang"><button type="button" data-l="ko"' +
      (LANG === "ko" ? ' class="on"' : "") +
      '>한국어</button><button type="button" data-l="en"' +
      (LANG === "en" ? ' class="on"' : "") +
      ">EN</button></span>";
  }
  nav.innerHTML = '<div class="nav-in">' + html + "</div>";
  document.body.insertBefore(nav, document.body.firstChild);
  nav.querySelectorAll(".lang button").forEach(function (b) {
    b.onclick = function () {
      localStorage.setItem("pp_lang", b.getAttribute("data-l"));
      var u = new URL(location.href);
      u.searchParams.delete("lang");
      location.replace(u.toString());
    };
  });
  var on = nav.querySelector("a.on");
  if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest", inline: "center" });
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
