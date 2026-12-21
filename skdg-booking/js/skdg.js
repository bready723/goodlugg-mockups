/* Shared helpers for the Shop Korea Deliver Global mockup. */
(function () {
  var S = (window.SKDG = window.SKDG || {});
  var KEY = 'skdg-mockup-state-v2';

  S.load = function () {
    try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  };
  S.save = function (state) {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  };
  S.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  S.$ = function (sel, root) { return (root || document).querySelector(sel); };
  S.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- bottom sheet (same markup as koreaDelivery/bottomsheet) ---------- */
  S.sheet = function (opts) {
    var id = opts.id;
    var old = document.querySelector('.bottomsheet-component[data-id="' + id + '"]');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.className = 'bottomsheet-component';
    wrap.setAttribute('data-id', id);
    wrap.innerHTML =
      '<div class="bottomsheet-overlay" id="overlay-' + id + '"></div>' +
      '<div class="bottomsheet" id="bottomsheet-' + id + '" role="dialog" aria-modal="true" aria-label="' + S.esc(opts.title) + '">' +
      '<div class="bottomsheet-header"><div class="bottonsheet-header-top"><div style="width: 32px;"></div>' +
      '<div class="bottomsheet-title">' + S.esc(opts.title) + '</div>' +
      '<button type="button" class="bottomsheet-close-btn" aria-label="Close">×</button></div>' +
      (opts.subtitle ? '<div class="bottomsheet-subtitle">' + S.esc(opts.subtitle) + '</div>' : '') +
      (opts.headerFirst ? (opts.headerHtml || '') : '') +
      (opts.search
        ? '<div class="bottomsheet-search-container active"><div class="bottomsheet-search-box"><div class="bottomsheet-search-icon">🔍</div>' +
          '<input type="text" class="bottomsheet-search-input" placeholder="' + S.esc(opts.searchPlaceholder || 'Search') + '"/></div></div>'
        : '') +
      (opts.headerFirst ? '' : (opts.headerHtml || '')) +
      '</div>' +
      '<div class="bottomsheet-content"><div class="bottomsheet-list-container active"></div>' +
      '<div class="bottomsheet-empty-state"><div class="bottomsheet-empty-icon">🔍</div>' +
      '<div class="bottomsheet-empty-text">No results found</div><div class="bottomsheet-empty-desc">Try different keywords</div></div></div></div>';
    document.body.appendChild(wrap);
    var overlay = wrap.querySelector('.bottomsheet-overlay');
    var panel = wrap.querySelector('.bottomsheet');
    var list = wrap.querySelector('.bottomsheet-list-container');
    var empty = wrap.querySelector('.bottomsheet-empty-state');
    var input = wrap.querySelector('.bottomsheet-search-input');

    function close() {
      overlay.classList.remove('show', 'active');
      panel.classList.remove('show', 'active');
      document.body.style.overflow = '';
      setTimeout(function () { wrap.remove(); }, 250);
    }
    function render(q) {
      if (opts.renderCustom) { opts.renderCustom(list, close, q || ''); empty.style.display = 'none'; return; }
      var items = opts.items(q || '');
      list.innerHTML = items
        .map(function (it, i) {
          return (
            '<div class="bottomsheet-list-item' + (it.selected ? ' selected' : '') + '" data-i="' + i + '" role="button" tabindex="0">' +
            '<div class="bottomsheet-item-icon">' + (it.icon || '📄') + '</div>' +
            '<div class="bottomsheet-item-content"><div class="bottomsheet-item-name">' + S.esc(it.name) + '</div>' +
            '<div class="bottomsheet-item-desc">' + S.esc(it.desc || '') + '</div></div></div>'
          );
        })
        .join('');
      empty.style.display = items.length ? 'none' : 'block';
      S.$$('.bottomsheet-list-item', list).forEach(function (el) {
        el.addEventListener('click', function () {
          var it = items[Number(el.getAttribute('data-i'))];
          close();
          opts.onSelect(it);
        });
      });
    }
    overlay.addEventListener('click', close);
    wrap.querySelector('.bottomsheet-close-btn').addEventListener('click', close);
    if (input) input.addEventListener('input', function () { render(input.value); });
    render('');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () {
      overlay.classList.add('show', 'active');
      panel.classList.add('show', 'active');
    });
    return { close: close, list: list, rerender: render };
  };

  S.countrySheet = function (selected, onSelect) {
    S.sheet({
      id: 'country',
      title: 'Ship to',
      subtitle: 'Choose the destination country',
      search: true,
      searchPlaceholder: 'Search country',
      items: function (q) {
        q = q.toLowerCase();
        return S.countries
          .filter(function (c) { return !q || c.name.toLowerCase().indexOf(q) >= 0 || c.code.toLowerCase() === q; })
          .map(function (c) { var closed = S.countryStatus && S.countryStatus(c.code).closed; return { icon: c.flag, name: c.name, desc: closed ? 'Not available right now' : 'Delivery in ' + c.days, code: c.code, selected: c.code === selected }; });
      },
      onSelect: function (it) { onSelect(it.code); }
    });
  };

  S.dialSheet = function (onSelect) {
    S.sheet({
      id: 'calling-code',
      title: 'Country Code',
      subtitle: 'Search by country name or code',
      search: true,
      searchPlaceholder: 'Search country or code',
      items: function (q) {
        q = q.toLowerCase().replace('+', '');
        return S.dialCodes
          .filter(function (c) { return !q || c.name.toLowerCase().indexOf(q) >= 0 || c.dial.replace('+', '').indexOf(q) === 0; })
          .map(function (c) { return { icon: c.flag, name: c.name, desc: c.dial, dial: c.dial, flag: c.flag }; });
      },
      onSelect: onSelect
    });
  };

  /* ---------- pickup place sheet: type tabs on top, COEX first and default ---------- */
  S.PLACE_TYPES = [['coex', 'Goodlugg COEX'], ['hotel', 'Hotel'], ['stay', 'Airbnb'], ['other', 'Other']];
  S.placeSheet = function (curType, onPick) {
    var cur = curType || 'coex';
    function searchBox() { return document.querySelector('.bottomsheet-component[data-id="from-location"] .bottomsheet-search-container'); }
    var sheet = S.sheet({
      id: 'from-location', title: 'Pickup Location', subtitle: 'Where should we pick up your box?', search: true, searchPlaceholder: 'Search hotel name or address', headerFirst: true,
      headerHtml: '<div class="skdg-sheet-toggle" id="from-type-toggle" role="group" aria-label="Place type">' +
        S.PLACE_TYPES.map(function (t) { return '<button type="button" data-t="' + t[0] + '">' + t[1].replace('Goodlugg ', 'Goodlugg<br>') + '</button>'; }).join('') + '</div>',
      renderCustom: function (list, close, q) {
        S.$$('#from-type-toggle button').forEach(function (b) { var on = b.getAttribute('data-t') === cur; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        var rows = cur === 'coex' ? [S.coex] : (S.places[cur] || []).filter(function (p) {
          return !q || (p.name + ' ' + p.addr).toLowerCase().indexOf(q.toLowerCase()) >= 0;
        });
        if (q && cur !== 'coex' && !rows.length) rows = [{ name: q, addr: 'Use this address', typed: true }];
        list.innerHTML = '<div class="autocomplete-results">' + rows.map(function (p, i) {
          return '<div class="autocomplete-item" data-i="' + i + '" role="button" tabindex="0"><div class="autocomplete-icon">' + (cur === 'coex' ? '🏬' : cur === 'hotel' ? '🏨' : '📍') + '</div>' +
            '<div class="autocomplete-content"><div class="autocomplete-name">' + S.esc(p.name) + '</div><div class="autocomplete-address">' + S.esc(p.addr) + '</div></div></div>';
        }).join('') + '</div>' +
          (cur === 'coex'
            ? '<div class="skdg-sheet-note">Bring your box to our counter in COEX Mall. No pickup needed.<span class="skdg-nofee">✅ No extra delivery fee in Korea</span>You pay international shipping only.</div>'
            : '<div class="skdg-sheet-note">We pick up your box and bring it to the COEX Luggage Center. <b>The Door2Door fare is added</b> to the shipping price.</div>');
        S.$$('.autocomplete-item', list).forEach(function (el) {
          function pick() { var p = rows[Number(el.getAttribute('data-i'))]; close(); onPick(p, cur); }
          el.addEventListener('click', pick);
          el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        });
      }
    });
    function syncSearch() { var box = searchBox(); if (box) box.style.display = cur === 'coex' ? 'none' : ''; }
    S.$$('#from-type-toggle button').forEach(function (b) {
      b.addEventListener('click', function () {
        cur = b.getAttribute('data-t');
        var inp = document.querySelector('.bottomsheet-component[data-id="from-location"] .bottomsheet-search-input');
        if (inp) inp.value = '';
        syncSearch(); sheet.rerender('');
      });
    });
    syncSearch();
  };
  S.setPlace = function (from, p, cur) {
    from.type = cur; from.name = p.name; from.addr = p.typed ? 'Korea' : p.addr; from.hotelConfirm = false;
    from.d2d = cur === 'coex' ? null : (p.d2d || null); from.d2dEstimate = cur !== 'coex' && !p.d2d;
    return from;
  };
  S.defaultPlace = function (from) { if (!from.type) S.setPlace(from, S.coex, 'coex'); return from; };

  /* ---------- toast ---------- */
  S.toast = function (msg) {
    var t = document.getElementById('skdg-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'skdg-toast';
      t.className = 'skdg-toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(S._toastTimer);
    S._toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  };

  /* ---------- header: mobile menu, language sheet stays closed, back to top ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.getElementById('mMenuNav');
    var btn = document.getElementById('dMenu');
    if (nav && btn) {
      btn.addEventListener('click', function () {
        var open = nav.classList.toggle('skdg-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    var top = document.getElementById('skdg-top');
    if (top) {
      window.addEventListener('scroll', function () { top.classList.toggle('show', window.scrollY > 500); }, { passive: true });
      top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }
    /* every sparkle button (mobile and desktop copies) opens the SKDG assistant, not the general one */
    Array.prototype.forEach.call(document.querySelectorAll('.askai-fab, .askai-fab-wrap'), function (fab) {
      fab.addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); S.askPanel(); }, true);
    });
  });
  /* Who pays duties. Korea Post US page: duties and fees are paid when the parcel is sent and are not refunded. */
  S.duty = function (code) {
    if (code === 'US') return {
      us: true,
      short: 'US import duty is paid when we send your box and is added to your final payment.',
      red: '* For the United States, Korea Post collects the import duty and fee when the box is sent. We pay it for you and add it to your final payment after we check your items.',
      gray: '<b>The receiver pays nothing on delivery.</b> Gifts of 100 USD or less are duty free. Duty and fees paid to Korea Post are not refunded after the box is sent.',
      agree: 'For the United States, the import duty and fee are added to my final payment and are not refunded after the box is sent.'
    };
    return {
      us: false,
      short: 'Duties and taxes are not included.',
      red: '* Duties and taxes charged by the destination country are not included in our price.',
      gray: '<b>Duties and taxes are paid by the receiver.</b> If the destination country charges them, the local post office or customs may contact the receiver by text, email or a notice card to pay before delivery.',
      agree: 'Duties and taxes in the destination country are not included in the price I pay today.'
    };
  };
  /* Korea Post customs value limit per box (country pages, checked 2026-12-19). Above it a formal customs entry is needed. */
  S.valueLimit = function (code) {
    if (code === 'US') return { usd: 2500, label: '$2,500' };
    if (code === 'ID') return { usd: 2000, label: '$2,000' };
    if (code === 'DE') return { usd: Math.round(1000 * S.eurUsd), label: '\u20ac1,000 (about $' + Math.round(1000 * S.eurUsd).toLocaleString('en-US') + ' at our sample rate)' };
    return null;
  };
})();
