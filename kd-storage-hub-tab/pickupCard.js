(function () {
  'use strict';

  var PURPLE = '#512a72';
  var NAVY = '#14233f';
  var YEL = '#ffd400';
  var FONT = 'Pretendard, -apple-system, "Noto Sans KR", sans-serif';
  var PRESETS = [
    '프론트 데스크 보관', '컨시어지 보관', '벨데스크 보관', '골프장 클럽하우스 보관',
    '골프백 포함', '유모차 포함', '박스 포함', '파손주의', '태그 확인 후 수거'
  ];
  var ROUTES = [['T1', '도심'], ['T2', '도심'], ['도심', 'T1'], ['도심', 'T2']];
  var INFO = ['name', 'no', 'car', 'time', 'date', 'etc'];
  var FIELDS = ['from', 'to', 'qty', 'name', 'no', 'car', 'time', 'date', 'etc'];

  var INFO_SDD = ['name', 'hotel', 'no', 'date', 'drop', 'pick', 'etc'];
  var FIELDS_SDD = ['from', 'to', 'qty'].concat(INFO_SDD);
  var SDD_LABEL = { hotel: 'Hotel guest name', drop: 'Drop-off', pick: 'Pickup' };
  var PRESETS_SDD = [
    'At front desk', 'At concierge', 'At bell desk', 'At golf clubhouse',
    'Golf bag included', 'Stroller included', 'Box included', 'Fragile', 'Check tag before pickup'
  ];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MAX_MEMOS = 6;
  var MIN_MEMOS = 3;

  var cur = null;
  var state = null;
  var imgs = {};
  var lastBlob = null;
  var blobTimer = null;
  var blobGen = 0;
  var saving = false;
  var openSeq = 0;

  function byId(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function drawer() { return byId('dw'); }
  function svcOf(v) { return v === 'D2D' || v === 'SDD' ? v : 'KD'; }
  function isSdd() { return !!cur && cur.serviceType === 'SDD'; }

  function eng(s) { s = s || state; return isSdd() || !!(s && s.en); }
  function fieldKeys() { return isSdd() ? FIELDS_SDD : FIELDS; }

  function memoMax(s) { return eng(s) ? 40 : 20; }
  function labelMax(s) { return eng(s) ? 30 : 14; }
  var MEMO_KEEP = 40;
  var LABEL_KEEP = 30;

  var useShare = (function () {
    try {
      if (!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return false;
      if (!navigator.canShare || !window.File) return false;
      return navigator.canShare({ files: [new File([new Blob([''], { type: 'image/png' })], 't.png', { type: 'image/png' })] });
    } catch (e) { return false; }
  })();
  function copyLabel() { return useShare ? '공유' : '이미지 복사'; }

  var toastT;
  function toast(t) {
    var el = byId('pcToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pcToast';
      el.className = 'pc-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = t;
    el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }

  function headButtonHtml(photoCount, saved) {
    var n = photoCount || 0;
    var label = n ? (saved ? '픽업카드 수정' : '픽업카드 만들기') : '사진 없음';
    return '<button type="button" class="pc-mk" data-pc="make"' + (n ? '' : ' disabled') + '>' + label + '</button>';
  }
  function boxHtml(saved) {
    if (!saved || !saved.imgUrl) return '';
    var by = [saved.updatedAt, saved.updatedBy].filter(Boolean).join(' · ');
    return '<div class="pc-box" id="pcDrawerBox">' +
      '<div class="pc-box-t">픽업카드 <span class="pc-tag">v' + esc(saved.version) + '</span>' +
      (by ? '<span class="pc-by">' + esc(by) + '</span>' : '') + '</div>' +
      '<div class="pc-cb">' +
      '<div class="td-photo-cell" data-act="openImage" data-id="" data-kind="PICKUP_CARD" data-url="' + esc(saved.imgUrl) + '">' +
      '<img src="' + esc(saved.imgUrl) + '" alt="저장된 픽업카드"/></div>' +
      '<div class="pc-cb-a">' +
      '<button type="button" class="pc-btn" data-pc="edit">수정</button>' +
      '<button type="button" class="pc-btn" data-pc="down-saved">다운로드</button>' +
      '<button type="button" class="pc-btn" data-pc="copy-saved">' + copyLabel() + '</button>' +
      '</div></div></div>';
  }
  function shownTarget() {
    var no = byId('tdBookingNo') ? byId('tdBookingNo').value : '';
    var st = byId('tdServiceTypeValue') ? byId('tdServiceTypeValue').value : 'KD';
    return { bookingNo: no, serviceType: svcOf(st) };
  }
  function sameTarget(a, b) { return !!(a && b && a.bookingNo === b.bookingNo && a.serviceType === b.serviceType); }

  function applySaved(target, info) {
    var b = (window.__bookingByBookingNo || {})[target.bookingNo];
    if (b) b.pickupCard = info;
    if (!sameTarget(shownTarget(), target) || !sameTarget(cur, target)) return false;
    cur.saved = info;
    var btn = drawer().querySelector('.pc-mk');
    if (btn) btn.outerHTML = headButtonHtml(cur.photoCount, cur.saved);
    var box = byId('pcDrawerBox');
    var html = boxHtml(cur.saved);
    if (box) box.outerHTML = html;
    else {
      var photos = drawer().querySelector('.cust-v1-photos, .pc-host');
      if (photos && html) photos.insertAdjacentHTML('beforeend', html);
    }
    prefetchSavedBlob();
    return true;
  }

  function loadImg(url) {
    var mock = window.__pcPhoto ? window.__pcPhoto(url) : null;
    if (mock) { imgs[url] = mock; return Promise.resolve(mock); }
    return new Promise(function (res) {
      if (Object.prototype.hasOwnProperty.call(imgs, url)) return res(imgs[url]);
      var im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = function () { imgs[url] = im; res(im); };
      im.onerror = function () { imgs[url] = null; res(null); };
      im.src = url + (url.indexOf('?') < 0 ? '?' : '&') + 'pc=1';
    });
  }

  var FONT_CSS = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css';
  var fontCssP = null;
  function fontCss() {
    if (fontCssP) return fontCssP;
    fontCssP = new Promise(function (res) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = FONT_CSS;
      l.onload = function () { res(); };
      l.onerror = function () { res(); };
      document.head.appendChild(l);
      setTimeout(res, 5000);
    });
    return fontCssP;
  }
  function fontReady() {
    return fontCss().then(function () {
      if (!(document.fonts && document.fonts.load)) return;
      return Promise.all([
        document.fonts.load('800 40px Pretendard'),
        document.fonts.load('600 40px Pretendard'),
        document.fonts.load('700 40px Pretendard')
      ]).then(function () { return document.fonts.ready; });
    }).catch(function () {});
  }

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function drawPhoto(c, x, y, w, h, p) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.fillStyle = '#e9ecef';
    c.fillRect(x, y, w, h);
    var im = imgs[p.url];
    if (im && im.naturalWidth) {
      var s = Math.min(w / im.naturalWidth, h / im.naturalHeight);
      var dw = im.naturalWidth * s;
      var dh = im.naturalHeight * s;
      c.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    } else {
      c.fillStyle = '#adb5bd';
      c.font = '600 26px ' + FONT;
      c.textAlign = 'center';
      c.fillText(im === null ? '사진을 불러오지 못했습니다' : '불러오는 중', x + w / 2, y + h / 2);
      c.textAlign = 'left';
    }
    c.restore();
  }
  function fit(c, text, weight, size, maxW) {
    do {
      c.font = weight + ' ' + size + 'px ' + FONT;
      size -= 2;
    } while (c.measureText(text).width > maxW && size > 20);
  }
  function splitRows(n) {
    var r = Math.ceil(n / 3);
    var out = [];
    for (var i = 0; i < r; i++) out.push(Math.floor(n / r) + (i < n % r ? 1 : 0));
    return out;
  }

  function aspectOf(p) {
    var im = imgs[p.url];
    return im && im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 0.75;
  }

  function rowLayout(list, w, gap, maxH) {
    var rows = [];
    var at = 0;
    var y = 0;
    splitRows(list.length).forEach(function (cnt) {
      var row = list.slice(at, at + cnt);
      at += cnt;
      var sumA = row.reduce(function (s, p) { return s + aspectOf(p); }, 0);
      var h = Math.min(maxH, (w - gap * (cnt - 1)) / sumA);
      var x = (w - (h * sumA + gap * (cnt - 1))) / 2;
      var cells = row.map(function (p) {
        var cell = { p: p, x: x, w: h * aspectOf(p) };
        x += cell.w + gap;
        return cell;
      });
      rows.push({ y: y, h: h, cells: cells });
      y += h + gap;
    });
    return { rows: rows, h: rows.length ? y - gap : 0 };
  }
  var MAX_ROW_H = 1400;
  var CAP_FONT = '700 30px ';
  var CAP_LINE = 38;

  function capLines(c, text, maxW) {
    var t = String(text || '').trim();
    if (!t) return [];
    c.font = CAP_FONT + FONT;
    var lines = [];
    var line = '';
    Array.from(t).forEach(function (ch) {
      if (line && c.measureText(line + ch).width > Math.max(maxW, 1)) {
        lines.push(line.trim());
        line = ch === ' ' ? '' : ch;
      } else {
        line += ch;
      }
    });
    if (line.trim()) lines.push(line.trim());
    return lines;
  }
  function onList() { return state.photos.filter(function (q) { return q.on; }); }
  function numOf(p) {
    var all = onList();
    return all.indexOf(p) + 1 + '/' + all.length;
  }
  function repList() { return state.photos.filter(function (p) { return p.inRep; }); }
  function gridList() { return state.photos.filter(function (p) { return p.inGrid; }); }
  function repTag(r) {
    if (eng()) {
      if (r.length === 1) return 'Main photo';
      return r.length === onList().length ? 'All ' + r.length + ' photos' : 'Main photos (' + r.length + ')';
    }
    if (r.length === 1) return '대표 사진';
    return r.length === onList().length ? '전체 ' + r.length + '개' : '대표 사진 ' + r.length + '장';
  }

  function qtyText(q) { return eng() ? q + (q === '1' ? ' bag' : ' bags') : '총 ' + q + '개'; }
  function line1() {
    var s = state.show;
    return {
      a: s.from ? String(state.from).trim() : '',
      b: s.to ? String(state.to).trim() : '',
      q: s.qty && String(state.qty).trim() ? qtyText(String(state.qty).trim()) : ''
    };
  }
  function line2() {
    return INFO.filter(function (k) { return state.show[k] && String(state[k]).trim(); })
      .map(function (k) {
        var v = String(state[k]).trim();
        if (k === 'date') {
          var dm = /^(?:\d{2,4}[-/.]\s*)?(\d{1,2})\s*[-/.월]\s*(\d{1,2})\s*일?$/.exec(v) || /^(\d{2})(\d{2})$/.exec(v);
          if (!dm) return v;
          if (eng()) return MONTHS[dm[1] - 1] ? MONTHS[dm[1] - 1] + ' ' + Number(dm[2]) : v;
          return Number(dm[1]) + '월' + Number(dm[2]) + '일';
        }
        return k === 'name' ? v.toUpperCase() : v;
      })
      .join(' / ');
  }

  function wrapParts(c, parts, sep, widthOf) {
    var lines = [];
    parts.forEach(function (part) {
      var last = lines.length - 1;
      if (last > -1 && c.measureText(lines[last] + sep + part).width <= widthOf(last)) {
        lines[last] += sep + part;
        return;
      }
      var line = '';
      Array.from(part).forEach(function (ch) {
        if (line && c.measureText(line + ch).width > widthOf(lines.length)) {
          lines.push(line);
          line = ch;
        } else {
          line += ch;
        }
      });
      if (line) lines.push(line);
    });
    return lines;
  }
  function shown(k) { return state.show[k] ? String(state[k]).trim() : ''; }

  function sddInfo(c, maxW) {
    var plain = [];
    var labeled = [];
    INFO_SDD.forEach(function (k) {
      var v = shown(k);
      if (!v) return;
      if (SDD_LABEL[k]) {
        if (k === 'hotel') v = v.toUpperCase();
        labeled.push(v.toLowerCase().indexOf(SDD_LABEL[k].toLowerCase()) === 0 ? v : SDD_LABEL[k] + ': ' + v);
        return;
      }
      if (k === 'name') v = v.toUpperCase();
      if (k === 'date') {
        var dm = /^(?:\d{4}[-/.])?(\d{1,2})[-/.](\d{1,2})$/.exec(v);
        if (dm && MONTHS[dm[1] - 1]) v = MONTHS[dm[1] - 1] + ' ' + Number(dm[2]);
      }
      plain.push(v);
    });
    var width = function () { return maxW; };
    return labeled.reduce(function (rows, t) { return rows.concat(wrapParts(c, t.split(/\s+/), ' ', width)); },
      wrapParts(c, plain, ' / ', width));
  }

  function sddHead(c, W) {
    var qty = shown('qty');
    var badge = qty ? qty + (qty === '1' ? ' bag' : ' bags') : '';
    c.font = '800 60px ' + FONT;
    var badgeW = badge ? c.measureText(badge).width + 44 : 0;
    var full = W - 96;
    var names = [shown('from'), shown('to')].filter(Boolean);
    var size = 64;
    var rows;
    var one = null;
    if (names.length === 2) {
      for (var s1 = 64; s1 >= 52 && !one; s1 -= 2) {
        c.font = '800 ' + s1 + 'px ' + FONT;
        var wa = c.measureText(names[0]).width;
        if (wa + s1 * 1.2 + c.measureText(names[1]).width <= full - (badgeW ? badgeW + 30 : 0)) one = { size: s1, end: 48 + wa };
      }
    }
    if (one) {
      size = one.size;
      rows = [{ t: names[0], x: 48, inline: one.end, to: names[1], toX: one.end + size * 1.2 }];
    } else for (;;) {
      c.font = '800 ' + size + 'px ' + FONT;
      rows = [];
      var most = 0;
      names.forEach(function (name, i) {
        var indent = i === 1 ? size * 0.95 : 0;
        var first = rows.length;
        var lines = wrapParts(c, name.split(/\s+/), ' ', function (n) {
          var top = 30 + size * 0.25 + (first + n) * size * 1.14;
          return full - indent - (badgeW && top < 118 ? badgeW + 30 : 0);
        });
        most = Math.max(most, lines.length);
        lines.forEach(function (t, n) { rows.push({ t: t, x: 48 + indent, arrowAt: i === 1 && n === 0 ? 48 : null, gap: i === 1 && n === 0 }); });
      });
      if (most <= 2 || size <= 52) break;
      size -= 2;
    }
    var y = rows.length ? 30 + size : 0;
    rows.forEach(function (row, i) {
      if (i) y += size * (row.gap ? 1.3 : 1.14);
      row.y = y;
    });
    if (badge) y = Math.max(y, 102);
    c.font = '600 44px ' + FONT;
    var info = sddInfo(c, full).map(function (t, i) {
      y += i ? 56 : (y ? 70 : 74);
      return { t: t, y: y };
    });
    return { badge: badge, badgeW: badgeW, size: size, rows: rows, info: info, bottom: Math.max(y, 20) };
  }
  function drawSddHead(c, h, W) {
    if (h.badge) {
      c.font = '800 60px ' + FONT;
      c.fillStyle = YEL;
      rr(c, W - 48 - h.badgeW, 24, h.badgeW, 84, 18);
      c.fill();
      c.fillStyle = PURPLE;
      c.fillText(h.badge, W - 48 - h.badgeW + 22, 87);
    }
    h.rows.forEach(function (row) {
      c.font = '800 ' + h.size + 'px ' + FONT;
      c.fillStyle = '#fff';
      c.fillText(row.t, row.x, row.y);
      if (row.to) c.fillText(row.to, row.toX, row.y);
      if (row.arrowAt == null && row.inline == null) return;
      var ay = row.y - h.size * 0.33;
      var ax = row.inline != null ? row.inline + h.size * 0.3 : row.arrowAt + 2;
      var bx = ax + h.size * 0.6;
      var d = h.size * 0.2;
      c.strokeStyle = '#fff';
      c.lineWidth = Math.max(3, h.size * 0.07);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(bx, ay);
      c.moveTo(bx - d, ay - d);
      c.lineTo(bx, ay);
      c.lineTo(bx - d, ay + d);
      c.stroke();
    });
    c.font = '600 44px ' + FONT;
    c.fillStyle = '#e9def3';
    h.info.forEach(function (row) { c.fillText(row.t, 48, row.y); });
  }
  function drawMosaic(c, x, y, w, lay) {
    c.fillStyle = '#fff';
    c.fillRect(x, y, w, lay.h);
    lay.rows.forEach(function (row) {
      row.cells.forEach(function (cell) {
        var p = cell.p;
        var tx = x + cell.x;
        var ty = y + row.y;
        var cw = cell.w;
        drawPhoto(c, tx, ty, cw, row.h, p);
        var num = numOf(p);
        c.font = '800 22px ' + FONT;
        var nw = c.measureText(num).width + 20;
        c.fillStyle = YEL;
        rr(c, tx + cw - nw - 6, ty + 6, nw, 34, 17);
        c.fill();
        c.fillStyle = NAVY;
        c.fillText(num, tx + cw - nw + 4, ty + 31);
      });
    });
  }
  var renderTarget = null;
  function drawCard() {
    var cv = renderTarget || byId('pcCard');
    if (!cv || !state) return;
    var W = 1080;
    var P = 40;
    var reps = repList();
    var singles = gridList();
    var memos = state.memos.filter(function (m) { return String(m).trim(); });
    var mctx = cv.getContext('2d');
    var head = isSdd() ? sddHead(mctx, W) : null;
    var L1 = head ? {} : line1();
    var L2 = head ? '' : line2();
    var has1 = L1.a || L1.b || L1.q;
    mctx.font = '600 34px ' + FONT;
    var mlines = [];
    memos.forEach(function (t) {
      var last = mlines.length - 1;
      var tryLine = last > -1 ? mlines[last] + ' / ' + String(t).trim() : '';
      if (last > -1 && mctx.measureText(tryLine).width <= W - 136) mlines[last] = tryLine;
      else mlines.push(String(t).trim());
    });
    var memoH = mlines.length ? 22 + mlines.length * 44 : 0;
    var y1 = has1 ? 30 + 72 : 0;
    var y2 = L2 ? (has1 ? y1 + 88 : 44 + 52) : 0;
    var textEnd = head ? head.bottom : Math.max(y1, y2, 20);
    var memoY = textEnd + 28;
    var bandH = memoH ? memoY + memoH + 30 : textEnd + 40;
    var hero = reps.length > 0;
    var heroLay = rowLayout(reps, W - P * 2, 6, MAX_ROW_H);
    var heroH = heroLay.h;
    var anyCap = singles.some(function (p) { return String(p.label || '').trim(); });
    var gridLay = rowLayout(singles, W - P * 2, 20, MAX_ROW_H);
    gridLay.rows.forEach(function (row) {
      var most = 1;
      row.cells.forEach(function (cell) {
        cell.lines = capLines(mctx, cell.p.label, cell.w - 28);
        most = Math.max(most, cell.lines.length);
      });
      row.capH = anyCap ? 28 + most * CAP_LINE : 0;
    });
    var gridH = gridLay.rows.reduce(function (s, row) { return s + row.h + row.capH + 20; }, 0) + (gridLay.rows.length ? 10 : 0);
    var H = bandH + 30 + (hero ? heroH + 30 : 0) + gridH + 96;
    cv.width = W;
    cv.height = H;
    var c = cv.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, W, H);

    c.fillStyle = PURPLE;
    c.fillRect(0, 0, W, bandH);
    c.textBaseline = 'alphabetic';
    if (head) drawSddHead(c, head, W);
    if (has1) {
      var sz = 78;
      c.font = '800 68px ' + FONT;
      var qw = L1.q ? c.measureText(L1.q).width + 44 : 0;
      if (L1.q) {
        c.fillStyle = YEL;
        rr(c, W - 48 - qw, y1 - 78, qw, 88, 18);
        c.fill();
        c.fillStyle = PURPLE;
        c.fillText(L1.q, W - 48 - qw + 22, y1 - 10);
      }
      var maxW = W - 96 - (qw ? qw + 30 : 0);
      var m;
      do {
        c.font = '800 ' + sz + 'px ' + FONT;
        m = {
          a: L1.a ? c.measureText(L1.a).width : 0,
          b: L1.b ? c.measureText(L1.b).width : 0,
          ar: L1.a && L1.b ? sz * 0.72 : 0
        };
        m.t = m.a + m.b + m.ar;
        sz -= 2;
      } while (m.t > maxW && sz > 30);
      sz += 2;
      var x = 48;
      c.fillStyle = '#fff';
      if (L1.a) { c.fillText(L1.a, x, y1); x += m.a; }
      if (m.ar) {
        var ay = y1 - sz * 0.33;
        var ax = x + sz * 0.22;
        var bx = x + sz * 0.5;
        c.strokeStyle = '#fff';
        c.lineWidth = Math.max(3, sz * 0.045);
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(ax, ay);
        c.lineTo(bx, ay);
        c.moveTo(bx - sz * 0.15, ay - sz * 0.15);
        c.lineTo(bx, ay);
        c.lineTo(bx - sz * 0.15, ay + sz * 0.15);
        c.stroke();
        x += m.ar;
      }
      if (L1.b) c.fillText(L1.b, x, y1);
    }
    if (L2) {
      c.fillStyle = '#e9def3';
      fit(c, L2, 600, 56, W - 96);
      c.fillText(L2, 48, y2);
    }
    if (memoH) {
      c.fillStyle = '#fff6d6';
      rr(c, 40, memoY, W - 80, memoH, 16);
      c.fill();
      c.fillStyle = '#3d3200';
      mlines.forEach(function (mm, i) {
        fit(c, mm, 600, 36, W - 136);
        c.fillText(mm, 68, memoY + 45 + i * 44);
      });
    }

    var y = bandH + 30;
    if (hero) {
      drawMosaic(c, P, y, W - P * 2, heroLay);
      var tag = repTag(reps);
      var tx0 = P + heroLay.rows[0].cells[0].x;
      c.font = '700 22px ' + FONT;
      var tw = c.measureText(tag).width + 24;
      c.fillStyle = 'rgba(20,35,63,0.86)';
      rr(c, tx0 + 6, y + 6, tw, 34, 17);
      c.fill();
      c.fillStyle = '#fff';
      c.fillText(tag, tx0 + 18, y + 31);
      y += heroH + 30;
    }

    var gy = y;
    gridLay.rows.forEach(function (row) {
      var photoH = row.h;
      var capH = row.capH;
      var cellH = photoH + capH;
      row.cells.forEach(function (cell) {
        var p = cell.p;
        var gx = P + cell.x;
        var cellW = cell.w;
        drawPhoto(c, gx, gy, cellW, photoH, p);
        if (capH) {
          c.fillStyle = '#f1f3f5';
          c.fillRect(gx, gy + photoH, cellW, capH);
          c.fillStyle = '#212529';
          c.font = CAP_FONT + FONT;
          cell.lines.forEach(function (ln, i) {
            c.fillText(ln, gx + 14, gy + photoH + 44 + i * CAP_LINE);
          });
        }
        var num = numOf(p);
        c.font = '800 22px ' + FONT;
        var nw = c.measureText(num).width + 20;
        c.fillStyle = YEL;
        rr(c, gx + 6, gy + 6, nw, 34, 17);
        c.fill();
        c.fillStyle = NAVY;
        c.fillText(num, gx + 16, gy + 31);
        c.strokeStyle = '#dee2e6';
        c.lineWidth = 2;
        c.strokeRect(gx, gy, cellW, cellH);
      });
      gy += cellH + 20;
    });

    var fy = H - 96;
    c.fillStyle = '#dee2e6';
    c.fillRect(P, fy, W - P * 2, 2);
    c.textAlign = 'right';
    c.fillStyle = PURPLE;
    c.font = '800 38px ' + FONT;
    c.fillText('goodlugg', W - P, fy + 60);
    c.textAlign = 'left';

    scheduleBlob();
  }

  function scheduleBlob() {
    var g = ++blobGen;
    lastBlob = null;
    clearTimeout(blobTimer);
    blobTimer = setTimeout(function () {
      var cv = byId('pcCard');
      if (!cv || g !== blobGen || photoProblem()) return;
      try { cv.toBlob(function (b) { if (g === blobGen) lastBlob = b; }, 'image/png'); } catch (e) { lastBlob = null; }
    }, 250);
  }

  function photoProblem() {
    if (!state) return '편집 화면이 닫혔습니다';
    var on = onList();
    if (!on.length) return '카드에 넣을 사진을 1장 이상 골라 주세요';
    var loading = on.filter(function (p) { return !Object.prototype.hasOwnProperty.call(imgs, p.url); }).length;
    if (loading) return '사진을 불러오는 중입니다. 잠시 뒤 다시 눌러 주세요';
    var failed = on.filter(function (p) { return imgs[p.url] === null; }).length;
    if (failed) return '사진 ' + failed + '장을 불러오지 못했습니다. 그 사진의 대표·개별 체크를 빼고 다시 눌러 주세요';
    return null;
  }
  function cardBlob() {
    return new Promise(function (res, rej) {
      var cv = byId('pcCard');
      try { cv.toBlob(function (b) { b ? res(b) : rej(new Error('blob')); }, 'image/png'); } catch (e) { rej(e); }
    });
  }

  function initialSdd(sum) {
    function val(k) { return String((sum && sum[k]) || '').trim(); }
    return {
      hotel: val('hotelBookingName'),
      date: val('date'),
      drop: val('dropoffTime'),
      pick: val('pickupTime'),
      show: { qty: true }
    };
  }
  function initialState(summary, saved) {
    var photos = (summary && Array.isArray(summary.luggagePhotos) ? summary.luggagePhotos : [])
      .map(function (p, i) { return { id: i, url: p.url, on: true, inRep: i === 0, inGrid: i !== 0, label: '' }; });
    var s = {
      from: (summary && summary.departureName) || '',
      to: (summary && summary.arrivalName) || '',
      qty: String((summary && summary.luggagesQuantity) || photos.length || 1),
      name: ((summary && summary.customerName) || '').trim(),
      no: String(cur.bookingNo).slice(-4),
      car: '', time: '', date: '', etc: '',
      show: { from: false, to: false, qty: true, name: false, no: false, car: false, time: false, date: false, etc: false },
      en: false,
      memos: [],
      photos: photos
    };
    if (isSdd()) Object.assign(s, initialSdd(summary));
    var st = null;
    try { st = saved && saved.state ? JSON.parse(saved.state) : null; } catch (e) { st = null; }
    if (st && typeof st === 'object') {
      if (!isSdd()) s.en = st.en === true;
      fieldKeys().forEach(function (k) { if (st[k] != null) s[k] = String(st[k]); });
      if (st.show && typeof st.show === 'object') fieldKeys().forEach(function (k) { if (k in st.show) s.show[k] = !!st.show[k]; });
      if (Array.isArray(st.memos)) s.memos = st.memos.slice(0, MAX_MEMOS).map(function (m) { return String(m || '').slice(0, MEMO_KEEP); });
      var byUrl = {};
      (Array.isArray(st.photos) ? st.photos : []).forEach(function (q) { if (q && q.url) byUrl[q.url] = q; });
      s.photos.forEach(function (p) {
        var q = byUrl[p.url];
        if (q) {
          p.inRep = !!q.inRep;
          p.inGrid = !!q.inGrid;
          p.label = String(q.label || '').slice(0, LABEL_KEEP);
        } else {
          p.inRep = false;
          p.inGrid = true;
        }
        p.on = p.inRep || p.inGrid;
      });
    }
    while (s.memos.length < MIN_MEMOS) s.memos.push('');
    return s;
  }
  function serialize() {
    var o = { v: 1, show: {}, memos: state.memos.slice(0, MAX_MEMOS) };
    if (!isSdd()) o.en = !!state.en;
    fieldKeys().forEach(function (k) { o[k] = state[k]; o.show[k] = !!state.show[k]; });
    o.photos = state.photos.map(function (p) { return { url: p.url, inRep: p.inRep, inGrid: p.inGrid, label: p.label }; });
    return JSON.stringify(o);
  }

  function editorHtml() {
    var svc = cur.serviceType;
    var sdd = isSdd();
    var seg = [cur.summary && cur.summary.departureName, cur.summary && cur.summary.arrivalName].filter(Boolean).join(' → ');
    function fld(k, label, attrs) {
      return '<div class="pc-fld"><label class="pc-pick"><input type="checkbox" id="pc-c-' + k + '"/>' + label + '</label>' +
        '<input type="text" class="pc-inp" id="pc-f-' + k + '" aria-label="' + label + '" ' + (attrs || '') + '/></div>';
    }
    return '' +
      '<div class="pc-edh">' +
      '<button type="button" class="pc-btn back" data-pc="back">← 예약 상세</button>' +
      '<span class="pc-svc' + (svc === 'D2D' ? ' d2d' : '') + '">' + svc + '</span>' +
      '<strong>' + esc(cur.bookingNo) + '</strong>' +
      '<span class="pc-tag">픽업카드</span>' +
      (seg ? '<span class="pc-pill">' + esc(seg) + '</span>' : '') +
      '</div>' +
      '<div class="pc-cols"><div>' +
      '<div class="pc-panel"><h2>사진 <span class="pc-hint">대표 / 개별 영역에 넣을 사진 선택, 짐 특징 입력</span></h2>' +
      '<div class="pc-warn" id="pcWarn"></div><div class="pc-ok" id="pcOk"></div><div class="pc-tray" id="pcTray"></div></div>' +
      '<div class="pc-panel"><h2>출도착 정보 <span class="pc-hint">카드 첫 줄, 선택한 항목만 표시</span></h2>' +
      (sdd ? '' : '<div class="pc-chips" id="pcRoutes"></div>') +
      '<div class="pc-grid2" style="margin-top:12px">' +
      fld('from', '출발지', sdd ? 'maxlength="100"' : 'maxlength="40"') + fld('to', '도착지', sdd ? 'maxlength="100"' : 'maxlength="40"') +
      '<div class="pc-fld"><label class="pc-pick"><input type="checkbox" id="pc-c-qty"/>총 짐 수량</label>' +
      '<input class="pc-inp" id="pc-f-qty" type="number" min="1" max="99" aria-label="총 짐 수량"/></div>' +
      '</div></div>' +
      '<div class="pc-panel"><h2>기본 정보 <span class="pc-hint">카드 둘째 줄, 선택한 항목을 / 로 연결</span></h2><div class="pc-grid2">' +
      fld('name', '고객 영문명', 'maxlength="40"') +
      (sdd ? fld('hotel', '호텔 예약자명', 'maxlength="60"') : '') +
      fld('no', '예약번호 끝 4자리', 'maxlength="4"') +
      (sdd
        ? fld('date', '날짜', 'maxlength="16"') +
          fld('drop', '맡기는 시간', 'maxlength="40"') +
          fld('pick', '받는 시간', 'maxlength="40"') +
          fld('etc', '기타', 'maxlength="40"')
        : fld('car', '차량번호', 'maxlength="12"') +
          fld('time', '차량시간', 'maxlength="16" placeholder="13:50"') +
          fld('date', '날짜', 'maxlength="16" placeholder="12/11"') +
          fld('etc', '기타', 'maxlength="20" placeholder="하루보관, 2개 / 3개 나눠서 픽업"')) +
      '</div></div>' +
      '<div class="pc-panel"><h2>픽업 메모 <span class="pc-hint">최대 6개, 개당 <span id="pcMemoMax">' + memoMax() + '</span>자' + (sdd ? ', 영어로 입력' : '') + '</span></h2>' +
      '<div id="pcMemos"></div><div class="pc-chip-cap">보관 / 짐 특징</div><div class="pc-chips" id="pcChips"></div></div>' +
      '</div>' +
      '<aside class="pc-preview">' +
      (sdd ? '' : '<label class="pc-pick pc-lang"><input type="checkbox" id="pc-c-en"/>영어로 변경</label>') +
      '<canvas id="pcCard" class="pc-card" width="1080" height="1600"></canvas>' +
      '<div class="pc-acts">' +
      '<button type="button" class="pc-btn save" data-pc="save">저장</button>' +
      '<button type="button" class="pc-btn" data-pc="down">다운로드</button>' +
      '<button type="button" class="pc-btn" data-pc="copy">' + copyLabel() + '</button>' +
      '</div><div class="pc-ver" id="pcVer"></div>' +
      '</aside></div>';
  }
  function verText() {
    var s = cur.saved;
    if (!s) return '저장 전';
    var by = [s.updatedAt, s.updatedBy].filter(Boolean).join(' ');
    return '저장됨 v' + s.version + ' / 예약에 연결' + (by ? ' · ' + by : '');
  }
  function buildTray() {
    var tray = byId('pcTray');
    tray.innerHTML = '';
    state.photos.forEach(function (p) {
      var d = document.createElement('div');
      d.className = 'pc-ph';
      d.id = 'pc-ph-' + p.id;
      d.innerHTML =
        '<div class="pc-img"><img alt="맡긴 짐 사진 ' + (p.id + 1) + '"/><span class="pc-kind"></span></div>' +
        '<div class="pc-ctl">' +
        '<label><input type="checkbox" class="pc-c-rep"/> 대표에 포함</label>' +
        '<label><input type="checkbox" class="pc-c-grid"/> 개별에 포함</label>' +
        '<input type="text" class="pc-inp pc-c-lb" maxlength="' + labelMax() + '" placeholder="짐 특징" aria-label="짐 특징"/>' +
        '</div>';
      d.querySelector('img').src = window.__pcPhotoSrc ? window.__pcPhotoSrc(p.url) : p.url;
      tray.appendChild(d);
      var rep = d.querySelector('.pc-c-rep');
      var gr = d.querySelector('.pc-c-grid');
      var lb = d.querySelector('.pc-c-lb');
      lb.value = p.label;
      rep.addEventListener('change', function () { p.inRep = rep.checked; p.on = p.inRep || p.inGrid; sync(); });
      gr.addEventListener('change', function () { p.inGrid = gr.checked; p.on = p.inRep || p.inGrid; sync(); });
      lb.addEventListener('input', function () { p.label = lb.value; sync(); });
    });
  }
  function buildMemos() {
    var box = byId('pcMemos');
    box.innerHTML = '';
    state.memos.forEach(function (m, i) {
      var d = document.createElement('div');
      d.className = 'pc-memo-line';
      d.innerHTML = '<input type="text" class="pc-inp" maxlength="' + memoMax() + '" aria-label="메모 ' + (i + 1) + '줄" placeholder="메모 ' + (i + 1) + '줄"/>' +
        '<span class="pc-n"></span><button type="button" class="pc-x" aria-label="메모 ' + (i + 1) + '줄 삭제">×</button>';
      box.appendChild(d);
      var inp = d.querySelector('input');
      var n = d.querySelector('.pc-n');
      inp.value = m;
      n.textContent = String(m).length + '/' + memoMax();
      inp.addEventListener('input', function () { state.memos[i] = inp.value; n.textContent = inp.value.length + '/' + memoMax(); sync(); });
      d.querySelector('button').addEventListener('click', function () {
        state.memos.splice(i, 1);
        while (state.memos.length < MIN_MEMOS) state.memos.push('');
        buildMemos();
        sync();
      });
    });
    if (state.memos.length < MAX_MEMOS) {
      var add = document.createElement('button');
      add.type = 'button';
      add.className = 'pc-chip';
      add.textContent = '+ 메모 추가';
      add.addEventListener('click', function () { state.memos.push(''); buildMemos(); });
      box.appendChild(add);
    }
    var chips = byId('pcChips');
    chips.innerHTML = '';
    (eng() ? PRESETS_SDD : PRESETS).forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pc-chip';
      b.textContent = '+ ' + t;
      b.addEventListener('click', function () {
        if (state.memos.indexOf(t) > -1) return toast('이미 들어 있는 메모');
        var k = state.memos.findIndex(function (mm) { return !String(mm).trim(); });
        if (k < 0) {
          if (state.memos.length >= MAX_MEMOS) return toast('메모는 6개까지');
          k = state.memos.length;
        }
        state.memos[k] = t;
        buildMemos();
        sync();
      });
      chips.appendChild(b);
    });
  }
  function buildRoutes() {
    var box = byId('pcRoutes');
    if (!box) return;
    box.innerHTML = '';
    ROUTES.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button';
      var on = state.show.from && state.show.to && state.from === r[0] && state.to === r[1];
      b.className = 'pc-chip route' + (on ? ' on' : '');
      b.textContent = r[0] + ' → ' + r[1];
      b.addEventListener('click', function () {
        if (on) {
          state.show.from = false;
          state.show.to = false;
        } else {
          state.from = r[0];
          state.to = r[1];
          state.show.from = true;
          state.show.to = true;
        }
        loadFields();
        sync();
      });
      box.appendChild(b);
    });
  }
  function loadFields() {
    fieldKeys().forEach(function (k) {
      byId('pc-f-' + k).value = state[k];
      byId('pc-c-' + k).checked = !!state.show[k];
    });
    buildRoutes();
  }

  function bindLang() {
    var ck = byId('pc-c-en');
    if (!ck) return;
    ck.checked = !!state.en;
    ck.addEventListener('change', function () {
      var from = state.en ? PRESETS_SDD : PRESETS;
      var to = state.en ? PRESETS : PRESETS_SDD;
      state.en = ck.checked;
      state.memos = state.memos.map(function (m) { var i = from.indexOf(m); return i > -1 ? to[i] : m; });
      document.querySelectorAll('#pcTray .pc-c-lb').forEach(function (el) { el.maxLength = labelMax(); });
      byId('pcMemoMax').textContent = memoMax();
      buildMemos();
      sync();
    });
  }
  function bindFields() {
    fieldKeys().forEach(function (k) {
      var el = byId('pc-f-' + k);
      var ck = byId('pc-c-' + k);
      el.addEventListener('input', function () {
        state[k] = el.value;
        if (el.value.trim() && k !== 'qty') {
          state.show[k] = true;
          ck.checked = true;
        }
        if (k === 'from' || k === 'to') buildRoutes();
        sync();
      });
      ck.addEventListener('change', function () {
        state.show[k] = ck.checked;
        buildRoutes();
        sync();
      });
    });
  }
  function sync() {
    state.photos.forEach(function (p) {
      var d = byId('pc-ph-' + p.id);
      if (!d) return;
      d.classList.toggle('off', !p.on);
      d.classList.toggle('rep', p.inRep);
      d.querySelector('.pc-c-rep').checked = p.inRep;
      d.querySelector('.pc-c-grid').checked = p.inGrid;
      var k = d.querySelector('.pc-kind');
      k.textContent = imgs[p.url] === null ? '불러오기 실패' : p.inRep ? '대표' : p.inGrid ? '개별' : '빼기';
      k.classList.toggle('rep', p.inRep);
      d.querySelector('.pc-c-lb').disabled = !p.inGrid;
    });
    var picked = onList().length;
    var qty = String(state.qty).trim();
    var bad = String(picked) !== qty;
    var w = byId('pcWarn');
    var ok = byId('pcOk');
    w.classList.toggle('on', bad);
    ok.classList.toggle('on', !bad);
    w.textContent = '사진 ' + picked + '장, 총 수량 ' + (qty || '-') + '개: 수량 확인 필요 (카드에는 표시 안 됨)';
    ok.textContent = '사진 ' + picked + '장 = 총 수량 ' + qty + '개';
    drawCard();
  }

  function fileName(bookingNo, ver) {
    return 'PickupCard_' + bookingNo + '_v' + Math.max(1, ver || 1) + '.png';
  }
  function downloadBlob(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('다운로드: ' + name);
  }
  function copyOrShare(blobPromise, blobNow, name) {
    if (useShare) {
      if (!blobNow) return toast('카드를 준비하는 중입니다. 잠시 뒤 다시 눌러 주세요.');
      var file = new File([blobNow], name, { type: 'image/png' });
      navigator.share({ files: [file] }).catch(function (e) {
        if (e && e.name === 'AbortError') return;
        toast('공유하지 못했습니다: 다운로드를 사용해 주세요');
      });
      return;
    }
    try {
      var item = new ClipboardItem({ 'image/png': blobPromise });
      navigator.clipboard.write([item]).then(
        function () { toast('이미지 복사 완료: 메신저에 붙여넣기'); },
        function () { toast('복사 불가한 브라우저: 다운로드 사용'); }
      );
    } catch (e) {
      toast('복사 불가한 브라우저: 다운로드 사용');
    }
  }
  function save() {
    if (saving) return toast('저장 중입니다. 잠시 뒤 다시 눌러 주세요');
    var problem = photoProblem();
    if (problem) return toast(problem);
    var btn = document.querySelector('#pcEditor [data-pc="save"]');
    var target = { bookingNo: cur.bookingNo, serviceType: cur.serviceType };
    var stateJson = serialize();
    drawCard();
    var blobP;
    try { blobP = cardBlob(); } catch (e) { blobP = Promise.reject(e); }
    saving = true;
    if (btn) btn.disabled = true;
    blobP.then(function (blob) {
      return window.__pcStore.save(target, stateJson, blob);
    }).then(function (res) {
      if (!res || res.result !== 'success') {
        toast((res && (res.errmsg || res.msg)) || '저장하지 못했습니다');
        return;
      }
      var info = { version: res.version, imgUrl: res.imgUrl, updatedBy: res.updatedBy, updatedAt: res.updatedAt };
      if (applySaved(target, info) && state && byId('pcVer')) byId('pcVer').textContent = verText();
      if (window.__pcOnSaved) window.__pcOnSaved(target, info);
      toast(target.bookingNo + ' 카드 저장 완료 (v' + res.version + ')');
    }).catch(function (e) {
      var tainted = e && (e.name === 'SecurityError');
      toast(tainted ? '사진을 불러오지 못해 저장할 수 없습니다' : '저장하지 못했습니다');
    }).then(function () {
      saving = false;
      if (btn) btn.disabled = false;
    });
  }

  function open(bookingNo, serviceType) {
    var summary = (window.__bookingByBookingNo || {})[bookingNo];
    var photos = summary && Array.isArray(summary.luggagePhotos) ? summary.luggagePhotos : [];
    if (!photos.length) return toast('맡긴 짐 사진이 없습니다');
    cur = {
      bookingNo: bookingNo,
      serviceType: svcOf(serviceType),
      summary: summary,
      photoCount: photos.length,
      saved: summary.pickupCard || null
    };
    var FAILED = {};
    var seq = ++openSeq;
    var getSaved = Promise.resolve(window.__pcStore.get(cur) || {});
    getSaved.then(function (full) {
      if (seq !== openSeq || !cur || cur.bookingNo !== bookingNo) return;
      if (full === FAILED) {
        toast('저장된 카드를 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요');
        return;
      }
      cur.saved = full && full.version
        ? { version: full.version, imgUrl: full.imgUrl, updatedBy: full.updatedBy, updatedAt: full.updatedAt }
        : null;
      state = initialState(summary, full && full.version ? full : null);
      var ed = byId('pcEditor');
      if (!ed) return;
      ed.innerHTML = editorHtml();
      ed.hidden = false;
      drawer().classList.add('pc-editing');
      var body = drawer().querySelector('.dw-body');
      if (body) body.scrollTop = 0;
      else window.scrollTo(0, 0);
      byId('pcVer').textContent = verText();
      buildTray();
      buildMemos();
      bindFields();
      bindLang();
      loadFields();
      state.photos.forEach(function (p) { if (imgs[p.url] === null) delete imgs[p.url]; });
      sync();
      var mine = state;
      var redraw = function () { if (state === mine && byId('pcCard')) sync(); };
      fontReady().then(redraw);
      state.photos.forEach(function (p) { loadImg(p.url).then(redraw); });
    });
  }
  function close() {
    openSeq++;
    var d = drawer();
    if (d) d.classList.remove('pc-editing');
    var ed = byId('pcEditor');
    if (ed) { ed.hidden = true; ed.innerHTML = ''; }
    state = null;
    blobGen++;
    lastBlob = null;
  }

  var savedBlob = null;
  function savedBlobPromise(u) {
    if (!u) return Promise.reject(new Error('none'));
    return fetch(u)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
      .then(function (b) { return b.type === 'image/png' ? b : new Blob([b], { type: 'image/png' }); });
  }
  function prefetchSavedBlob() {
    savedBlob = null;
    if (!useShare || !cur || !cur.saved || !cur.saved.imgUrl) return;
    var u = cur.saved.imgUrl;
    savedBlobPromise(u).then(function (b) {
      if (cur && cur.saved && cur.saved.imgUrl === u) savedBlob = { url: u, blob: b };
    }).catch(function () {});
  }
  function bindDrawerCur() {
    var bookingNo = byId('tdBookingNo') ? byId('tdBookingNo').value : '';
    var st = byId('tdServiceTypeValue') ? byId('tdServiceTypeValue').value : 'KD';
    var b = (window.__bookingByBookingNo || {})[bookingNo];
    if (!cur || cur.bookingNo !== bookingNo) {
      cur = {
        bookingNo: bookingNo,
        serviceType: svcOf(st),
        summary: b,
        photoCount: b && Array.isArray(b.luggagePhotos) ? b.luggagePhotos.length : 0,
        saved: (b && b.pickupCard) || null
      };
    }
    return cur;
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('#dw [data-pc]');
    if (!el) return;
    e.preventDefault();
    var act = el.getAttribute('data-pc');
    switch (act) {
      case 'make':
      case 'edit': {
        var c = bindDrawerCur();
        open(c.bookingNo, c.serviceType);
        break;
      }
      case 'back':
        close();
        break;
      case 'save':
        save();
        break;
      case 'down': {
        var pd = photoProblem();
        if (pd) { toast(pd); break; }
        var dn = fileName(cur.bookingNo, cur.saved ? cur.saved.version : 1);
        drawCard();
        cardBlob().then(function (b) { downloadBlob(b, dn); })
          .catch(function () { toast('사진을 불러오지 못해 내려받을 수 없습니다'); });
        break;
      }
      case 'copy': {
        var pc2 = photoProblem();
        if (pc2) { toast(pc2); break; }
        var cn = fileName(cur.bookingNo, cur.saved ? cur.saved.version : 1);
        if (!useShare) drawCard();
        copyOrShare(cardBlob(), lastBlob, cn);
        break;
      }
      case 'down-saved': {
        var c2 = bindDrawerCur();
        var dn2 = fileName(c2.bookingNo, c2.saved ? c2.saved.version : 1);
        savedBlobPromise(c2.saved && c2.saved.imgUrl).then(function (b) { downloadBlob(b, dn2); })
          .catch(function () { toast('카드를 내려받지 못했습니다'); });
        break;
      }
      case 'copy-saved': {
        var c3 = bindDrawerCur();
        var u3 = c3.saved && c3.saved.imgUrl;
        var now3 = savedBlob && savedBlob.url === u3 ? savedBlob.blob : null;
        if (useShare && !now3) prefetchSavedBlob();
        copyOrShare(savedBlobPromise(u3), now3, fileName(c3.bookingNo, c3.saved ? c3.saved.version : 1));
        break;
      }
    }
  });

  function renderSaved(bookingNo, serviceType) {
    var summary = (window.__bookingByBookingNo || {})[bookingNo];
    var target = { bookingNo: bookingNo, serviceType: svcOf(serviceType) };
    var full = window.__pcStore.get(target);
    if (!summary || !full || !full.version) return null;
    var keepCur = cur, keepState = state, keepBlob = lastBlob, cv = document.createElement('canvas');
    cur = { bookingNo: bookingNo, serviceType: target.serviceType, summary: summary, saved: full };
    state = initialState(summary, full);
    state.photos.forEach(function (p) { loadImg(p.url); });
    renderTarget = cv;
    try { drawCard(); } finally { renderTarget = null; cur = keepCur; state = keepState; }
    clearTimeout(blobTimer);
    if (state && byId('pcCard')) { lastBlob = keepBlob; scheduleBlob(); }
    return cv;
  }
  window.PickupCard = {
    render: renderSaved,
    editing: function () { return !!state; },
    headButtonHtml: headButtonHtml,
    boxHtml: boxHtml,
    open: open,
    close: function () { close(); cur = null; },

    afterDrawerRender: function () { cur = null; bindDrawerCur(); prefetchSavedBlob(); fontCss(); }
  };
})();
