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
      (opts.search
        ? '<div class="bottomsheet-search-container active"><div class="bottomsheet-search-box"><div class="bottomsheet-search-icon">🔍</div>' +
          '<input type="text" class="bottomsheet-search-input" placeholder="' + S.esc(opts.searchPlaceholder || 'Search') + '"/></div></div>'
        : '') +
      (opts.headerHtml || '') +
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
    var fab = document.querySelector('.askai-fab');
    if (fab) {
      fab.addEventListener('click', function () {
        var target = document.getElementById('skdg-itemcheck');
        if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); var i = target.querySelector('input'); if (i) i.focus({ preventScroll: true }); }
        else { location.href = 'index.html#skdg-itemcheck'; }
      });
    }
  });
})();
