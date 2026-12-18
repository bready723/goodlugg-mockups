/* Details page: item checker + price calculator. */
(function () {
  var S = window.SKDG, $ = S.$, $$ = S.$$, esc = S.esc, won = S.won;
  var st = S.load();
  st.pkg = st.pkg || {};
  var ai = { country: st.pkg.country || 'US' };

  /* ---------- item checker ---------- */
  var MARK = { ok: '○', cond: '△', no: '✕', unknown: '?', info: 'i' };
  function aiLabel() { var c = S.country(ai.country); $('#ai-country-label').textContent = c.flag + ' ' + c.name; }
  function check() {
    var q = $('#ai-item').value.trim();
    if (!q) { S.toast('Type a question or an item.'); $('#ai-item').focus(); return; }
    var r = S.ask(q, ai.country), box = $('#ai-result');
    box.className = 'skdg-verdict ' + r.verdict;
    box.innerHTML = '<div class="skdg-verdict-head"><span class="skdg-verdict-mark" aria-hidden="true">' + MARK[r.verdict] + '</span>' +
      '<span>' + esc(r.title) + '</span></div>' +
      (r.q ? '<div class="skdg-verdict-q">' + esc(r.q) + '</div>' : '') +
      '<div class="skdg-verdict-text">' + esc(r.text) + '</div>' +
      (r.source ? '<div class="skdg-verdict-src">Source: ' + esc(r.source) + (r.checked ? ' / checked ' + r.checked : '') + '</div>' : '') +
      (r.verdict === 'unknown' ? '<a class="skdg-verdict-link" href="#customer">Ask our team on chat</a>' : '');
    box.hidden = false;
  }
  $('#ai-chips').innerHTML = ['How does it work?', 'Face cream', 'Power bank', 'What if my box is heavier?', 'Kimchi', 'Can I cancel?'].map(function (t) {
    return '<button type="button" class="skdg-chip">' + t + '</button>';
  }).join('');
  $$('#ai-chips .skdg-chip').forEach(function (b) { b.addEventListener('click', function () { $('#ai-item').value = b.textContent; check(); }); });
  $('#ai-check').addEventListener('click', check);
  $('#ai-item').addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
  $('#ai-country-btn').addEventListener('click', function () {
    S.countrySheet(ai.country, function (code) { ai.country = code; aiLabel(); if (!$('#ai-result').hidden) check(); });
  });
  aiLabel();

  /* ---------- price calculator ---------- */
  function preset() { return S.presets.filter(function (p) { return p.id === st.pkg.preset; })[0]; }
  $('#calc-presets').innerHTML = S.presets.map(function (p) {
    return '<button type="button" data-id="' + p.id + '">' + esc(p.name) + (p.kg ? '<small>about ' + p.kg + ' kg</small>' : '<small>kg and cm</small>') + '</button>';
  }).join('');
  function render() {
    var c = S.country(st.pkg.country), p = preset();
    $('#calc-country-value').textContent = c ? c.flag + ' ' + c.name : 'Select a country';
    $('#calc-country-addr').textContent = c ? 'Delivery in ' + c.days + ' / up to ' + c.max + ' kg per box' : '';
    $$('#calc-country-row .go')[0].textContent = c ? 'Change' : 'Select';
    $$('#calc-presets button').forEach(function (b) {
      var on = b.getAttribute('data-id') === st.pkg.preset;
      b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var custom = st.pkg.preset === 'custom';
    $('#calc-exact').hidden = !custom;
    $('#calc-preset-hint').textContent = p && p.kg ? p.name + ': ' + p.l + ' x ' + p.w + ' x ' + p.h + ' cm, good for ' + p.desc.toLowerCase() + '.'
      : custom ? 'Size is optional here. You will confirm it when booking.' : 'Not sure? Pick the closest size. We weigh it again at pickup.';
    var kg = st.pkg.kg, b = S.chargeable(kg, st.pkg.l, st.pkg.w, st.pkg.h), ready = c && kg > 0;
    var over = ready && kg > c.max;
    var cs = c ? S.countryStatus(c.code) : { closed: false, notes: [] };
    if (cs.closed) ready = false;
    $('#calc-lines').innerHTML = ready && !over
      ? '<div class="d2d-price-line"><span>Air shipping to ' + esc(c.name) + '<br><small>Charged weight ' + b.billed + ' kg' + (b.byVolume ? ' (size based)' : '') + '</small></span><span class="price">' + won(S.price(c.code, b.billed)) + '</span></div>' +
        '<div class="d2d-price-line"><span>Pickup in Korea or COEX drop-off</span><span class="price">' + won(0) + '</span></div>'
      : '';
    $('#calc-total').textContent = ready && !over ? won(S.price(c.code, b.billed)) : won(0);
    $('#calc-note').textContent = over ? '* The limit for ' + c.name + ' is ' + c.max + ' kg per box. Please split it into two boxes.'
      : ready ? '* Estimate only. The final price is set after we weigh and measure your box. Duties and taxes are not included.'
        : '* Select a country and a package size to see the price.';
    if (cs.closed) $('#calc-note').textContent = '* Shipping to ' + c.name + ' is not available right now.';
    $('#calc-country-notes').hidden = !cs.notes.length;
    $('#calc-country-notes').innerHTML = c ? S.notesHtml(c.code, 2) : '';
    $('#calc-book').disabled = !ready || over;
    $('#calc-rates-table').innerHTML = c
      ? '<table class="skdg-rates"><caption>' + esc(c.name) + ' (sample rates)</caption><thead><tr><th scope="col">Weight</th><th scope="col">Price</th></tr></thead><tbody>' +
        S.weightBands.filter(function (w) { return w <= c.max; }).map(function (w) {
          return '<tr' + (ready && b.billed === w ? ' class="on"' : '') + '><td>Up to ' + w + ' kg</td><td>' + won(S.price(c.code, w)) + '</td></tr>';
        }).join('') + '</tbody></table>'
      : '<p class="d2d-luggage-note">Select a country to see its rates.</p>';
    S.save(st);
  }
  $('#calc-country-row').addEventListener('click', function () { S.countrySheet(st.pkg.country, function (code) { st.pkg.country = code; render(); }); });
  $$('#calc-presets button').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = S.presets.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
      st.pkg.preset = p.id;
      if (p.kg) { st.pkg.kg = p.kg; st.pkg.l = p.l; st.pkg.w = p.w; st.pkg.h = p.h; }
      else { st.pkg.kg = parseFloat($('#calc-kg').value) || 0; ['l', 'w', 'h'].forEach(function (k) { st.pkg[k] = parseFloat($('#calc-' + k).value) || 0; }); }
      render();
    });
  });
  ['kg', 'l', 'w', 'h'].forEach(function (k) {
    $('#calc-' + k).addEventListener('input', function (e) { st.pkg[k] = parseFloat(e.target.value) || 0; render(); });
  });
  $('#calc-rates-toggle').addEventListener('click', function () {
    var panel = $('#calc-rates-panel'), open = panel.hidden;
    panel.hidden = !open;
    $('#calc-rates-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
    $('#calc-rates-state').textContent = open ? 'Hide' : 'View';
  });
  $('#calc-book').addEventListener('click', function () { S.save(st); location.href = 'booking.html'; });
  $('#book-now').addEventListener('click', function () { S.save(st); location.href = 'booking.html'; });
  $$('[data-scroll]').forEach(function (b) {
    b.addEventListener('click', function () { $(b.getAttribute('data-scroll')).scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  });
  if (st.pkg.preset === 'custom') ['kg', 'l', 'w', 'h'].forEach(function (k) { $('#calc-' + k).value = st.pkg[k] || ''; });
  render();
  if (location.hash === '#skdg-itemcheck') setTimeout(function () { $('#skdg-itemcheck').scrollIntoView({ block: 'center' }); }, 200);
})();
