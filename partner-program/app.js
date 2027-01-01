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
  HOTEL: ["호텔/사업자", "Hotel / Business"],
  STAY: ["호텔/사업자", "Hotel / Business"],
  EMPLOYEE: ["호텔 임직원", "Hotel employee"],
  CREATOR: ["크리에이터", "Creator"],
  TOUR_GUIDE: ["투어가이드", "Tour guide"],
};
function typeName(t) {
  var v = TYPE_NAME[t] || [t, t];
  return T(v[0], v[1]);
}
var TYPE_SHORT = { HOTEL: ["사업자", "Business"], STAY: ["사업자", "Business"], EMPLOYEE: ["임직원", "Employee"], CREATOR: ["크리에이터", "Creator"], TOUR_GUIDE: ["투어가이드", "Tour guide"] };
function typeShort(t) {
  var v = TYPE_SHORT[t] || [t, t];
  return T(v[0], v[1]);
}
var KIND_NAME = { HOTEL: ["호텔", "Hotel"], STAY: ["스테이, 게스트하우스", "Stay, guesthouse"], AIRBNB: ["에어비앤비 호스트", "Airbnb host"], OTHER: ["기타 사업자", "Other business"] };
function kindName(k) {
  var v = KIND_NAME[k];
  return v ? T(v[0], v[1]) : "";
}
function isBiz(t) {
  return t === "HOTEL" || t === "STAY";
}
function termsText(c) {
  var rate = Number(c.commission_rate || 0);
  var gd = Number(c.guest_discount_rate || 0);
  if (!rate && !gd) return T("조건 준비 중", "Terms being prepared");
  if (isBiz(c.type)) return T("손님 할인 " + pct(gd) + " + 파트너 현금 " + pct(rate), "Guest discount " + pct(gd) + " + your cash " + pct(rate));
  if (c.type === "EMPLOYEE") return T("손님 " + pct(gd) + " 할인, 결제 금액의 " + pct(rate) + " 포인트", "Guest " + pct(gd) + " off, " + pct(rate) + " of the amount paid in points");
  if (c.type === "TOUR_GUIDE") return T("손님 " + pct(gd) + " 할인, 결제 금액의 " + pct(rate) + " 현금", "Guest " + pct(gd) + " off, " + pct(rate) + " of the amount paid in cash");
  return T("결제 금액의 " + pct(rate), pct(rate) + " of the amount paid") + (gd ? T(", 손님 " + pct(gd) + " 할인", ", guest " + pct(gd) + " off") : "");
}
function rewardStatus(s, method) {
  var m = {
    EXPECTED: [T("배송 완료 후 확정", "Confirmed after delivery"), "gray"],
    CREATED: [method === "POINT" ? T("확정: 내일 적립", "Confirmed: points tomorrow") : T("확정: 정산 대기", "Confirmed: awaiting statement"), "wait"],
    PENDING: [T("명세서 발행", "On a statement"), "pur"],
    PAID: [method === "POINT" ? T("포인트 적립 완료", "Points added") : T("지급 완료", "Paid"), "ok"],
    HOLD: [T("보류", "On hold"), "bad"],
    CANCELLED: [T("취소", "Cancelled"), "bad"],
    NONE: [T("보상 없음", "No reward"), "gray"],
  }[s] || [s, "gray"];
  return '<span class="tag ' + m[1] + '">' + esc(m[0]) + "</span>";
}
function entryName(e) {
  return (
    {
      PAGE: T("전용 페이지", "Dedicated page"),
      LINK: T("링크", "Link"),
      QR: "QR",
      TYPED: T("코드 입력", "Typed code"),
      CODE: T("코드", "Code"),
    }[e] || e || ""
  );
}

/* Applications sent from this browser, so the mailbox and the dashboard menu can find them. */
function myTokens() {
  try {
    var v = JSON.parse(localStorage.getItem("pp_my_tokens") || "[]");
    return Array.isArray(v) ? v.slice(0, 40) : [];
  } catch (e) {
    return [];
  }
}
function addToken(t) {
  if (!t) return;
  var v = myTokens().filter(function (x) {
    return x !== t;
  });
  v.unshift(t);
  try {
    localStorage.setItem("pp_my_tokens", JSON.stringify(v.slice(0, 40)));
  } catch (e) {}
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
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 114 2c-.9.6-1.500 1.200-1.500 2.300M12 17v.100"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  arr: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  pin: '<path d="M12 21s7-6.200 7-11a7 7 0 10-14 0c0 4.800 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>',
  qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h3v3h-3zM20 14v6h-3M14 20h.100"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
  truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7.500" cy="17.500" r="1.500"/><circle cx="17.500" cy="17.500" r="1.500"/>',
  out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>',
};
function ic(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "").replace(/(\d)\.(\d)00/g, "$1.$2") + "</svg>";
}

/* One email, drawn like the live Mailgun templates: logo box, purple slogan line, text, company footer.
   lang picks the saved language or the other one when both were kept. */
function mailView(m, lang) {
  var useAlt = lang && m.lang && lang !== m.lang && m.body_alt;
  var subject = useAlt ? m.subject_alt : m.subject;
  var text = useAlt ? m.body_alt : m.body;
  var ko = /[가-힣]/.test(text || "");
  var to = m.to || (m.to_role === "STAFF" ? T("굿럭 운영팀", "Goodlugg team") : T("파트너", "Partner"));
  /* The slogan and the company lines are drawn by the template, so drop the copies inside the saved text. Section titles in [brackets] are bold, as in the live emails. */
  var body = String(text || "")
    .replace(/^\s*(당신의 여행마다 Have a Goodlugg!|Have a Goodlugg on every trip!)\s*\n+/, "")
    .replace(/\n(\(주\)굿럭컴퍼니\n문의: have@goodlugg\.com|Goodlugg Company Inc\.\nhave@goodlugg\.com)\nwww\.goodlugg\.com\s*$/, "");
  body = linkify(body).replace(/^(\[[^\]\n]{2,40}\])$/gm, "<b>$1</b>");
  return (
    '<div class="emlwrap"><div class="mailmeta"><div><span>From</span>Goodlugg</div><div><span>To</span>' + esc(to) + "</div><div><span>Subject</span>" + esc(subject) + "</div></div>" +
    '<div class="eml"><div class="eml-logo"><img src="assets/logo.svg" alt="Goodlugg" /></div><div class="eml-band">' + (ko ? "당신의 여행마다 Have a Goodlugg!" : "Have a Goodlugg on every trip!") + "</div>" +
    "<pre>" + body + "</pre>" +
    '<div class="eml-foot">' + (ko ? "(주)굿럭컴퍼니<br />문의: have@goodlugg.com" : "Goodlugg Company<br />Contact: have@goodlugg.com") + '<br /><a href="https://www.goodlugg.com" target="_blank" rel="noopener">www.goodlugg.com</a></div></div></div>'
  );
}
function mailCard(m, o) {
  o = o || {};
  var to = o.to || m.to || (m.to_role === "STAFF" ? T("굿럭 운영팀", "Goodlugg team") : T("파트너", "Partner"));
  return (
    '<details class="mail"' + (o.open ? " open" : "") + "><summary><b>" + esc(m.subject) + "</b><span>" + esc(to) + " / " + dayTime(m.created_at) + (o.tag ? " " + o.tag : "") + "</span></summary>" +
    mailView(Object.assign({}, m, { to: to }), o.lang) + "</details>"
  );
}

/* Popups and short notices. */
function closeModal() {
  var el = $("pnModal");
  if (el) el.remove();
  document.body.style.overflow = "";
}
function modal(title, bodyHtml, footHtml, wide) {
  closeModal();
  var el = document.createElement("div");
  el.className = "pn-back";
  el.id = "pnModal";
  el.innerHTML =
    '<div class="pn-dialog' + (wide ? " wide" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="pn-dhead"><h2>' + esc(title) + '</h2><button type="button" class="pn-x" data-close aria-label="' + T("닫기", "Close") + '">×</button></div>' +
    '<div class="pn-dbody">' + bodyHtml + "</div>" + (footHtml ? '<div class="pn-dfoot">' + footHtml + "</div>" : "") + "</div>";
  el.addEventListener("click", function (e) {
    if (e.target === el || e.target.closest("[data-close]")) closeModal();
  });
  document.body.appendChild(el);
  document.body.style.overflow = "hidden";
  return el;
}
function toast(text) {
  var old = document.querySelector(".pn-toast");
  if (old) old.remove();
  var el = document.createElement("div");
  el.className = "pn-toast";
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(function () {
    el.remove();
  }, 2600);
}
function demoGuide() {
  var steps = [
    ["join.html", "파트너 신청", "Apply", "유형을 고르고 [예시 정보 채우기]를 누른 뒤 신청합니다.", "Pick a type, press Fill with sample details, then apply."],
    ["mail.html", "메일함", "Inbox", "굿럭 운영팀과 파트너가 받는 메일을 확인합니다.", "See the emails the Goodlugg team and the partner receive."],
    ["admin.html", "관리자: 신청 승인", "Admin: approve", "신청서를 승인하면 파트너 코드가 발급되고 승인 메일이 나갑니다.", "Approving issues the partner code and sends the approval email."],
    ["partner.html", "파트너 대시보드", "Partner dashboard", "전용 페이지, QR, 코드, 혜택 나누기, 실적을 확인합니다.", "Dedicated page, QR, code, the 10% split and results."],
    ["book.html", "고객 예약", "Guest booking", "실제 결제 화면과 같은 화면에서 파트너코드를 넣고 결제합니다.", "Pay on a screen like the real checkout, with the partner code box."],
    ["admin.html", "관리자: 배송 완료", "Admin: delivered", "배송 완료 처리하면 보상이 확정되고 대시보드에 반영됩니다.", "Marking delivery complete confirms the reward on the dashboard."],
  ];
  modal(
    T("데모 사용 안내", "Demo guide"),
    '<ol class="pn-steps">' +
      steps
        .map(function (s) {
          return '<li><div><b><a href="' + s[0] + '">' + T(s[1], s[2]) + "</a></b><span>" + T(s[3], s[4]) + "</span></div></li>";
        })
        .join("") +
      '</ol><p class="pn-note">' +
      T(
        "예시 데이터로 움직이는 작동 모델입니다. 실제 굿럭 사이트, 데이터베이스와 연결되어 있지 않고 메일은 발송되지 않습니다. 중복 알림을 보려면 상호를 라임호텔 명동으로 신청해 보세요. 단체 견적 문의는 투어가이드 신청에서 [제가 한 번에 결제해요]를 고르면 볼 수 있습니다. 관리자 화면은 비밀번호가 필요합니다.",
        "A working model on sample data. It is not connected to the live Goodlugg site or database, and no email is sent. To see the duplicate alert, apply with the name Lime Hotel Myeongdong. To see the group quote request, choose [I pay for the whole group] on the tour guide form. The admin screen needs a passcode."
      ) +
      "</p>",
    '<a class="pn-btn line" href="how.html">' + T("달라지는 점", "What changes") + '</a><a class="pn-btn" href="join.html">' + T("시작하기", "Start") + "</a>"
  );
}

(function () {
  document.body.classList.add((window.PP_SKIN || "site") === "site" ? "skin-site" : "skin-app");
  var nav = [
    ["index.html", "프로그램 소개", "Program"],
    ["join.html", "파트너 신청", "Apply"],
    ["partner.html", "대시보드", "Dashboard"],
    ["book.html", "고객 예약", "Guest booking"],
    ["admin.html", "관리자", "Admin"],
    ["compare.html", "벤치마크", "Benchmark"],
  ];
  var here = location.pathname.split("/").pop() || "index.html";
  var on = { "r.html": "book.html", "how.html": "", "demo.html": "" }[here];
  if (on === undefined) on = here;
  var brand = function () {
    return '<a class="pn-brand" href="index.html"><img src="assets/logo.svg" alt="Goodlugg" width="117" height="27" /><span>Partners</span></a>';
  };
  var head = document.createElement("header");
  head.className = "pn-head";
  if (window.PP_GUEST) {
    // guest pages: the real site's phone header (back, centred logo, language, menu)
    head.className = "gl-head";
    head.innerHTML =
      '<div class="gl-head-in"><button type="button" class="gl-hbtn" id="glBack" aria-label="' + T("뒤로", "Back") + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg></button>' +
      '<a class="gl-logo" href="index.html"><img src="assets/logo.svg" alt="Goodlugg" width="117" height="27" /></a>' +
      '<div class="gl-right"><button type="button" class="gl-hbtn" id="pnLang" aria-label="' + T("언어 선택", "Language") + '"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"></circle><line x1="4" y1="12" x2="20" y2="12"></line><path d="M12 4a12 12 0 0 1 0 16 12 12 0 0 1 0-16z"></path></svg></button>' +
      '<button type="button" class="gl-hbtn" id="glMenu" aria-label="' + T("메뉴", "Menu") + '" aria-expanded="false"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="17" x2="20" y2="17"></line></svg></button></div></div>' +
      '<nav class="gl-menu" id="glMenuBox" hidden>' +
      nav.map(function (p) { return '<a href="' + p[0] + '">' + T(p[1], p[2]) + "</a>"; }).join("") +
      '<a href="mail.html">' + T("메일함", "Inbox") + '</a><button type="button" id="pnDemo">DEMO ' + T("안내", "guide") + "</button></nav>";
  } else
  head.innerHTML =
    '<div class="pn-in">' + brand() + '<nav class="pn-links">' +
    nav
      .map(function (p) {
        return '<a href="' + p[0] + '"' + (p[0] === on ? ' class="on"' : "") + ">" + T(p[1], p[2]) + "</a>";
      })
      .join("") +
    '</nav><div class="pn-util">' +
    (window.PP_KO_ONLY ? "" : '<button type="button" id="pnLang" title="' + T("영어로 전환", "Switch to Korean") + '">' + ic("globe") + T("KOR", "ENG") + "</button>") +
    '<a href="mail.html" id="pnMail"' + (here === "mail.html" ? ' class="on"' : "") + ">" + ic("mail") + '<span class="pn-hidemob">' + T("메일함", "Inbox") + "</span></a>" +
    '<button type="button" class="pn-demo" id="pnDemo">' + ic("help") + " DEMO</button></div></div>";
  document.body.insertBefore(head, document.body.firstChild);
  if (window.PP_GUEST) {
    $("glBack").onclick = function () {
      if (history.length > 1) history.back();
      else location.href = "index.html";
    };
    $("glMenu").onclick = function () {
      var box = $("glMenuBox");
      box.hidden = !box.hidden;
      this.setAttribute("aria-expanded", String(!box.hidden));
    };
  }
  // phones: the menu scrolls sideways, so bring the current page's item into view
  var pnLinks = head.querySelector(".pn-links"), pnOn = head.querySelector(".pn-links a.on");
  if (pnLinks && pnOn && pnLinks.scrollWidth > pnLinks.clientWidth + 1) {
    var lr = pnLinks.getBoundingClientRect(), ar = pnOn.getBoundingClientRect();
    pnLinks.scrollLeft = Math.max(0, ar.left - lr.left - (lr.width - ar.width) / 2);
  }

  var foot = document.createElement("footer");
  foot.className = "pn-foot";
  foot.innerHTML =
    '<div class="pn-foot-in">' + brand() + "<p>" + T("(주)굿럭컴퍼니", "Goodlugg") + " &nbsp; have@goodlugg.com</p><nav>" +
    '<a href="how.html">' + T("달라지는 점", "What changes") + '</a><button type="button" id="pnDemo2">' + T("데모 사용 안내", "Demo guide") + "</button></nav></div>";
  document.body.appendChild(foot);

  $("pnDemo").onclick = demoGuide;
  $("pnDemo2").onclick = demoGuide;
  if (/[?&]guide=1/.test(location.search)) demoGuide();
  var lb = $("pnLang");
  if (lb)
    lb.onclick = function () {
      localStorage.setItem("pp_lang", LANG === "ko" ? "en" : "ko");
      var u = new URL(location.href);
      u.searchParams.delete("lang");
      location.replace(u.toString());
    };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  /* Red dot on the inbox when an application from this browser has a newer email than the last one opened. */
  var mine = myTokens();
  if (mine.length && here !== "mail.html") {
    rpc("pp_mailbox", { p_tokens: mine })
      .then(function (list) {
        var seen = Number(localStorage.getItem("pp_mail_seen") || 0);
        var fresh = (list || []).some(function (m) {
          return m.mine && m.id > seen;
        });
        if (fresh) $("pnMail").insertAdjacentHTML("beforeend", '<i class="pn-dot"></i>');
      })
      .catch(function () {});
  }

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
