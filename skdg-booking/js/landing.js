/* Details page: item checker + price calculator. */
(function () {
  var S = window.SKDG, $ = S.$, $$ = S.$$, esc = S.esc, won = S.won;
  var st = S.load();
  st.pkg = st.pkg || {};
  st.from = S.defaultPlace(st.from || {});
  
  /* ---------- item check: opens the assistant window ---------- */
  function check(q) {
    q = (q || $('#ai-item').value).trim();
    if (!q) { S.toast('Type an item first.'); $('#ai-item').focus(); return; }
    S.askPanel({ country: st.pkg.country || 'US', q: q });
    $('#ai-item').value = '';
  }
  $('#ai-chips').innerHTML = ['Face cream', 'Ramen', 'Power bank', 'Kimchi', 'Soju'].map(function (t) {
    return '<button type="button" class="skdg-chip">' + t + '</button>';
  }).join('');
  $$('#ai-chips .skdg-chip').forEach(function (b) { b.addEventListener('click', function () { check(b.textContent); }); });
  $('#ai-check').addEventListener('click', function () { check(); });
  $('#ai-item').addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
  $('#btnListAvailableCountries').addEventListener('click', function () {
    S.countrySheet(st.pkg.country, function (code) { st.pkg.country = code; render(); $('#d2d-calculator').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  });

  /* ---------- price calculator ---------- */
  function preset() { return S.presets.filter(function (p) { return p.id === st.pkg.preset; })[0]; }
  $('#calc-presets').innerHTML = S.presets.map(function (p) {
    return '<button type="button" data-id="' + p.id + '"><span>' + esc(p.name) + '</span>' + (p.kg ? '<small>about ' + p.kg + ' kg</small>' : '<small>kg and cm</small>') + '</button>';
  }).join('');
  function render() {
    var c = S.country(st.pkg.country), p = preset();
    $('#calc-country-value').textContent = c ? c.flag + ' ' + c.name : 'Select a country';
    $('#calc-country-value').classList.toggle('skdg-picked', !!c);
    $('#calc-country-addr').textContent = c ? 'Delivery in ' + c.days + ' (Korea Post time for documents, customs can add time) / up to ' + c.max + ' kg per box' : '';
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
    var fr = st.from, coex = fr.type === 'coex', pick = S.pickupFee(st.pkg, fr), ship = ready && !over ? S.price(c.code, b.billed) : 0;
    $('#calc-from-value').textContent = coex ? 'Goodlugg COEX' : fr.name;
    $('#calc-from-addr').textContent = coex ? 'Drop off at COEX Mall: no extra delivery fee in Korea' : 'Door2Door pickup to COEX' + (fr.d2dEstimate ? ' (estimate)' : '');
    $('#calc-lines').innerHTML = ready && !over
      ? '<div class="d2d-price-line"><span>Air shipping to ' + esc(c.name) + '<br><small>Charged weight ' + b.billed + ' kg' + (b.byVolume ? ' (size based)' : '') + '</small></span><span class="price">' + won(ship) + '</span></div>' +
        '<div class="d2d-price-line"><span>' + (coex ? 'COEX drop-off<br><small>No extra delivery fee in Korea</small>' : 'Door2Door pickup to COEX<br><small>' + esc(fr.name) + ', ' + S.d2dSizes[S.d2dSize(st.pkg)] + (fr.d2dEstimate ? ' (estimate)' : '') + '</small>') + '</span><span class="price">' + won(pick) + '</span></div>'
      : '';
    $('#calc-total').textContent = ready && !over ? won(ship + pick) : won(0);
    $('#calc-note').textContent = over ? '* The limit for ' + c.name + ' is ' + c.max + ' kg per box. Please split it into two boxes.'
      : ready ? (coex ? '* Drop-off at COEX: no extra delivery fee in Korea.' : '* Includes the Door2Door fare from your place to the COEX Luggage Center.') + ' Final price is set after we weigh your box. Duties and taxes are not included.'
        : '* Select a country and a package size to see the price.';
    if (cs.closed) $('#calc-note').textContent = '* Shipping to ' + c.name + ' is not available right now.';
    $('#calc-country-notes').hidden = !cs.notes.length;
    $('#calc-country-notes').innerHTML = c ? S.notesHtml(c.code, 0) : '';
    $('#calc-book').disabled = !ready || over;
    $('#calc-rates-table').innerHTML = c
      ? '<table class="skdg-rates"><caption>' + esc(c.name) + ' (Korea Post EMS rate + service fee, checked ' + S.ratesChecked + ')</caption><thead><tr><th scope="col">Weight</th><th scope="col">Price</th></tr></thead><tbody>' +
        S.rateKg.filter(function (w) { return w <= c.max; }).map(function (w) {
          return '<tr' + (ready && b.billed === w ? ' class="on"' : '') + '><td>' + w + ' kg</td><td>' + won(S.price(c.code, w)) + '</td></tr>';
        }).join('') + '</tbody></table>'
      : '<p class="d2d-luggage-note">Select a country to see its rates.</p>';
    S.save(st);
  }
  $('#calc-from-row').addEventListener('click', function () {
    S.placeSheet(st.from.type, function (p, cur) { S.setPlace(st.from, p, cur); render(); });
  });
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
    if (st.pkg.preset === 'custom') ['kg', 'l', 'w', 'h'].forEach(function (k) { $('#calc-' + k).value = st.pkg[k] || ''; });
  render();
})();
