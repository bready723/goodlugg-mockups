/* Booking flow for the Shop Korea Deliver Global mockup (6 steps, D2D layout). */
(function () {
  var S = window.SKDG, $ = S.$, $$ = S.$$, esc = S.esc, won = S.won;
  var STEPS = [
    null,
    { title: 'Package', sub: 'Where is it going, and how big is it?' },
    { title: 'Ship From', sub: 'Where do we pick up your box, and who is sending it?' },
    { title: 'Ship To', sub: 'Who receives it, and where?' },
    { title: 'Contents', sub: 'Tell customs what is inside the box.' },
    { title: 'Insurance', sub: 'Protect your box against loss or damage.' },
    { title: 'Review & Pay', sub: 'Check your details before payment.' }
  ];
  var st = S.load();
  st.pkg = st.pkg || {};
  st.from = st.from || {};
  st.to = st.to || {};
  st.ct = st.ct || { type: '', items: [] };
  st.ins = st.ins || { on: false, value: '' };
  st.pay = st.pay || { ab: 'A', method: 'CARD_EXIMBAY', consent: false };
  st.ret = st.ret || { who: 'self', name: '', phone: '' };
  var step = 1, editing = -1, qty = 1;

  function persist() { S.save(st); }
  function country() { return S.country(st.pkg.country); }
  function billed() { return S.chargeable(st.pkg.kg, st.pkg.l, st.pkg.w, st.pkg.h); }
  function shipPrice() { return country() && st.pkg.kg ? S.price(st.pkg.country, billed().billed) : 0; }
  function insFee() { return st.ins.on ? S.insuranceFee(st.ins.value) : 0; }
  function total() { return shipPrice() + insFee(); }
  function press(el, fn) {
    el.addEventListener('click', fn);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  }
  function mark(el, bad) { if (el) el.classList.toggle('skdg-error', !!bad); }
  function fail(msg, el) {
    S.toast(msg);
    if (el) { mark(el, true); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (el.focus && !el.readOnly) el.focus({ preventScroll: true }); }
    return false;
  }
  document.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('skdg-error'); });

  /* ---------------- price box ---------------- */
  function renderPrice() {
    var box = $('#d2dPriceBreakdown'), c = country(), b = billed();
    if (!c || !st.pkg.kg) {
      box.innerHTML = '<div class="d2d-price-empty">Please enter your booking details</div>';
    } else {
      var h = '<div class="d2d-price-breakdown-section">';
      h += '<div class="d2d-price-breakdown-section-item"><span>Air shipping to ' + esc(c.name) + ' (' + b.billed + ' kg)</span><span>' + won(shipPrice()) + '</span></div>';
      if (st.from.type) h += '<div class="d2d-price-breakdown-section-item"><span>' + (st.from.type === 'coex' ? 'COEX counter drop-off' : 'Pickup in Korea') + '</span><span>' + won(0) + '</span></div>';
      if (st.ins.on) h += '<div class="d2d-price-breakdown-section-item"><span>Insurance</span><span>' + won(insFee()) + '</span></div>';
      h += '</div>';
      box.innerHTML = h;
    }
    $('#d2dFinalPrice').textContent = won(total());
  }
  press($('.d2d-price-container-handle'), function () {
    var on = $('.d2d-price-details').classList.toggle('active');
    $('.d2d-expand-price-details').style.display = on ? 'none' : 'block';
    $('.d2d-collapse-price-details').style.display = on ? 'block' : 'none';
    $('.d2d-price-container-handle').setAttribute('aria-expanded', on ? 'true' : 'false');
  });

  /* ---------------- step navigation ---------------- */
  function show(n) {
    step = n;
    $$('.d2d-step').forEach(function (el) { el.classList.toggle('active', el.id === 'step-' + n); });
    for (var i = 1; i <= 6; i++) {
      $('#actions-' + i).style.display = i === n ? '' : 'none';
      var p = $('#prog-' + i);
      p.classList.toggle('active', i === n);
      p.classList.toggle('done', i < n);
    }
    $('.d2d-progress').setAttribute('aria-valuenow', n);
    $('#step-title').textContent = STEPS[n].title;
    $('#step-subtitle').textContent = STEPS[n].sub;
    if (n === 3) syncTo();
    if (n === 4) renderItems();
    if (n === 5) syncIns();
    if (n === 6) renderSummary();
    renderPrice();
    window.scrollTo(0, 0);
    history.replaceState(null, '', '#step' + n);
  }
  var validators = {
    1: function () {
      if (!country()) return fail('Please select a destination country.', $('#pkg-country'));
      if (S.countryStatus(st.pkg.country).closed) return fail('Shipping to ' + country().name + ' is not available right now.', $('#pkg-country'));
      if (!(st.pkg.kg > 0)) return fail('Please enter the weight of your box.', $('#pkg-kg'));
      if (st.pkg.kg > country().max) return fail('The limit for ' + country().name + ' is ' + country().max + ' kg per box.', $('#pkg-kg'));
      if (!(st.pkg.l > 0 && st.pkg.w > 0 && st.pkg.h > 0)) return fail('Please enter the length, width and height.', !st.pkg.l ? $('#pkg-l') : !st.pkg.w ? $('#pkg-w') : $('#pkg-h'));
      if (!st.pkg.prohibited) return fail('Please check the items you cannot ship.', $('#pkg-prohibited'));
      return true;
    },
    2: function () {
      var f = st.from;
      if (!f.type) return fail('Please select a pickup location.', $('#fromSelectButton'));
      if (f.type === 'hotel' && !f.hotelConfirm) return fail('Please confirm the hotel front desk.', $('#from-hotel-confirm'));
      if (!f.date) return fail('Please select a date.', $('#from-date'));
      if (!f.time) return fail('Please select a time slot.', $('#from-time'));
      if (!f.fname) return fail('Please enter your first name.', $('#from-fname'));
      if (!f.lname) return fail('Please enter your last name.', $('#from-lname'));
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email || '')) return fail('Please enter a valid email address.', $('#from-email'));
      if (!f.dial) return fail('Please select a country code.', $('#from-dial'));
      if (!/^[0-9\s-]{6,15}$/.test(f.phone || '')) return fail('Please enter a valid phone number.', $('#from-phone'));
      return true;
    },
    3: function () {
      var t = st.to;
      if (!t.fname) return fail("Please enter the receiver's first name.", $('#to-fname'));
      if (!t.lname) return fail("Please enter the receiver's last name.", $('#to-lname'));
      if (!t.dial) return fail('Please select a country code.', $('#to-dial'));
      if (!/^[0-9\s-]{6,15}$/.test(t.phone || '')) return fail('Please enter a valid phone number.', $('#to-phone'));
      if (t.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.email)) return fail('Please enter a valid email address.', $('#to-email'));
      if ($('#to-addr-fields').style.display === 'none') return fail('Please search for the delivery address.', $('#toAddrButton'));
      if (!t.line) return fail('Please enter the street address.', $('#to-line'));
      if (!t.city) return fail('Please enter the city.', $('#to-city'));
      if (!t.state) return fail('Please enter the state or province.', $('#to-state'));
      if (!t.zip) return fail('Please enter the postal code.', $('#to-zip'));
      return true;
    },
    4: function () {
      if (!st.ct.type) return fail('Please choose Gift or My shopping.', $('#ct-type'));
      if (!st.ct.items.length) return fail('Please add at least one item.', $('#ct-name'));
      var g = st.ct.items.reduce(function (a, i) { return a + i.weight; }, 0);
      if (g > st.pkg.kg * 1000) return fail('The items weigh more than the box (' + st.pkg.kg + ' kg). Please check the weights.', $('#ct-totals'));
      return true;
    },
    5: function () {
      if (st.ins.on && !(Number(st.ins.value) > 0)) return fail('Please enter the insured value.', $('#ins-value'));
      return true;
    }
  };
  $$('[data-next]').forEach(function (b) { b.addEventListener('click', function () { if (validators[step]()) { persist(); show(step + 1); } }); });
  $$('[data-prev]').forEach(function (b) { b.addEventListener('click', function () { show(step - 1); }); });

  /* ---------------- step 1: package ---------------- */
  function syncPkg() {
    var c = country();
    $('#pkg-country').value = c ? c.flag + ' ' + c.name : '';
    var cs = c ? S.countryStatus(c.code) : { closed: false, notes: [] };
    $('#pkg-country-note').textContent = c ? (cs.closed ? 'Shipping to ' + c.name + ' is not available right now.' : 'Delivery in ' + c.days + ' after shipping') : '';
    $('#pkg-country-notes').hidden = !cs.notes.length;
    $('#pkg-country-notes').innerHTML = c ? S.notesHtml(c.code, 2) : '';
    $('#pkg-max-note').textContent = '* Up to ' + (c ? c.max : 30) + ' kg per box.';
    $$('#pkg-presets .d2d-sub-tab').forEach(function (t) {
      var on = t.getAttribute('data-id') === st.pkg.preset;
      t.classList.toggle('selected', on); t.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    ['kg', 'l', 'w', 'h'].forEach(function (k) { var el = $('#pkg-' + k); if (document.activeElement !== el) el.value = st.pkg[k] || ''; });
    var b = billed();
    $('#pkg-billed').textContent = st.pkg.kg && st.pkg.l && st.pkg.w && st.pkg.h
      ? (b.byVolume ? 'This box is light for its size, so it is charged as ' + b.billed + ' kg (size based).' : 'Charged weight: ' + b.billed + ' kg')
      : '';
    $('#pkg-prohibited-main').textContent = st.pkg.prohibited ? 'Checked. My box has none of these items' : 'Check what cannot go in the box';
    $('#pkg-prohibited').classList.toggle('done', !!st.pkg.prohibited);
    $('#pkg-prohibited-hint').style.display = st.pkg.prohibited ? 'none' : '';
    renderPrice();
  }
  $('#pkg-presets').innerHTML = S.presets.filter(function (p) { return p.kg; }).map(function (p) {
    return '<div class="d2d-sub-tab" data-id="' + p.id + '" role="radio" tabindex="0" aria-checked="false"><span>' + esc(p.name) + '</span>' +
      '<div class="d2d-sub-tab-desc">About ' + p.kg + ' kg</div></div>';
  }).join('');
  $$('#pkg-presets .d2d-sub-tab').forEach(function (t) {
    press(t, function () {
      var p = S.presets.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0];
      st.pkg.preset = p.id; st.pkg.kg = p.kg; st.pkg.l = p.l; st.pkg.w = p.w; st.pkg.h = p.h;
      ['kg', 'l', 'w', 'h'].forEach(function (k) { mark($('#pkg-' + k), false); });
      syncPkg();
    });
  });
  press($('#pkg-country'), function () {
    S.countrySheet(st.pkg.country, function (code) {
      st.pkg.country = code; mark($('#pkg-country'), false);
      st.to.addrSet = false;
      syncPkg();
    });
  });
  ['kg', 'l', 'w', 'h'].forEach(function (k) {
    $('#pkg-' + k).addEventListener('input', function (e) {
      st.pkg[k] = parseFloat(e.target.value) || 0; st.pkg.preset = '';
      syncPkg();
    });
  });
  press($('#pkg-prohibited'), function () {
    var groups = [
      ['🥫', 'Food that can spoil or leak', 'Kimchi, gochujang, fish sauce, fresh food, raw meat'],
      ['🔋', 'Lithium batteries', 'Power banks, phone batteries, Bluetooth devices, massagers'],
      ['🧴', 'Sprays and perfume', 'Perfume, diffusers, sun and hair sprays, hair mousse'],
      ['💻', 'Electronics', 'Laptops, tablets, phones, cameras'],
      ['💅', 'Personal care', 'Nail polish and remover, hair dye, perm solution'],
      ['🔥', 'Fire hazards', 'Lighters, e-cigarettes, camping stoves, matches']
    ];
    S.sheet({
      id: 'prohibited', title: 'Items You Cannot Ship', subtitle: 'Your box travels by air. These items are not accepted.',
      renderCustom: function (list, close) {
        list.innerHTML = groups.map(function (g) {
          return '<div class="bottomsheet-list-item skdg-static"><div class="bottomsheet-item-icon">' + g[0] + '</div><div class="bottomsheet-item-content">' +
            '<div class="bottomsheet-item-name">' + g[1] + '</div><div class="bottomsheet-item-desc">' + g[2] + '</div></div></div>';
        }).join('') +
          '<div class="skdg-sheet-note">If a prohibited item is found at the International Post Office, the parcel is returned to Goodlugg and a return fee applies.</div>' +
          '<div class="datetime-actions"><button type="button" class="datetime-confirm-btn enabled" id="prohibited-ok">My box has none of these</button></div>';
        $('#prohibited-ok', list).addEventListener('click', function () { st.pkg.prohibited = true; mark($('#pkg-prohibited'), false); close(); syncPkg(); });
      }
    });
  });

  /* ---------------- step 2: ship from ---------------- */
  var TYPES = [['hotel', 'Hotel'], ['stay', 'Airbnb'], ['other', 'Other'], ['coex', 'COEX Counter']];
  function typeLabel(t) { return TYPES.filter(function (x) { return x[0] === t; })[0][1]; }
  function syncFrom() {
    var f = st.from, has = !!f.type;
    $('#fromSelectButton').style.display = has ? 'none' : '';
    var card = $('#selectedFrom');
    card.classList.toggle('active', has);
    if (has) {
      card.innerHTML = '<div class="selected-location-label">' + (f.type === 'coex' ? 'Drop-off location' : 'Pickup location') + ' (' + esc(typeLabel(f.type)) + ')</div>' +
        '<div class="selected-location-value"><div class="selected-location-icon">📍</div><div class="selected-location-info">' +
        '<div class="selected-location-name-wrapper"><div class="selected-location-name">' + esc(f.name) + '</div></div>' +
        '<div class="selected-location-address">' + esc(f.addr) + '</div></div>' +
        '<button type="button" class="selected-location-change-btn" id="from-change">Change</button></div>';
      $('#from-change').addEventListener('click', openFromSheet);
    }
    $('#from-hotel-panel').classList.toggle('visible', f.type === 'hotel');
    $('#from-stay-panel').classList.toggle('visible', f.type === 'stay' || f.type === 'other');
    $('#from-coex-panel').classList.toggle('visible', f.type === 'coex');
    $('#from-hotel-confirm .d2d-agree-box').classList.toggle('checked', !!f.hotelConfirm);
    $('#from-hotel-confirm').setAttribute('aria-checked', f.hotelConfirm ? 'true' : 'false');
    $('#from-schedule').style.display = has ? '' : 'none';
    $('#from-schedule-label').textContent = f.type === 'coex' ? 'Drop-off schedule' : 'Pickup schedule';
    var slots = f.type === 'coex' ? ['10:00 to 13:00', '13:00 to 16:00', '16:00 to 20:00']
      : f.type === 'hotel' ? ['Before 10:00 (leave at front desk)', 'Before 13:00 (leave at front desk)']
        : ['8:00 am meet-up', '9:00 am meet-up', '10:00 am meet-up'];
    var sel = $('#from-time');
    if (sel.getAttribute('data-type') !== f.type) {
      sel.innerHTML = '<option value="">Select</option>' + slots.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('');
      sel.setAttribute('data-type', f.type || '');
      if (slots.indexOf(f.time) < 0) f.time = '';
    }
    sel.value = f.time || '';
    $('#from-date').value = f.date || '';
    [['fname', 'fname'], ['lname', 'lname'], ['email', 'email'], ['phone', 'phone'], ['stay-detail', 'detail'], ['social-id', 'socialId']].forEach(function (p) {
      var el = $('#from-' + p[0]); if (document.activeElement !== el) el.value = f[p[1]] || '';
    });
    $('#from-social').value = f.social || '';
    $('#from-social-id').disabled = !f.social;
    dialLabel($('#from-dial'), f.dial, f.dialFlag);
    renderPrice();
  }
  function dialLabel(el, dial, flag) {
    el.classList.toggle('is-empty', !dial);
    el.innerHTML = '<span>' + (dial ? esc((flag || '') + ' ' + dial) : 'Country code') + '</span>';
  }
  function openFromSheet() {
    var cur = st.from.type && st.from.type !== 'coex' ? st.from.type : 'hotel';
    var sheet = S.sheet({
      id: 'from-location', title: 'Pickup Location', subtitle: 'Where should we pick up your box?', search: true, searchPlaceholder: 'Search hotel name or address',
      headerHtml: '<div class="skdg-sheet-toggle" id="from-type-toggle" role="group" aria-label="Place type">' +
        TYPES.map(function (t) { return '<button type="button" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>',
      renderCustom: function (list, close, q) {
        $$('#from-type-toggle button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-t') === cur); });
        var rows = cur === 'coex' ? [S.coex] : (S.places[cur] || []).filter(function (p) {
          return !q || (p.name + ' ' + p.addr).toLowerCase().indexOf(q.toLowerCase()) >= 0;
        });
        if (q && cur !== 'coex' && !rows.length) rows = [{ name: q, addr: 'Use this address', typed: true }];
        list.innerHTML = '<div class="autocomplete-results">' + rows.map(function (p, i) {
          return '<div class="autocomplete-item" data-i="' + i + '" role="button" tabindex="0"><div class="autocomplete-icon">' + (cur === 'coex' ? '🏬' : cur === 'hotel' ? '🏨' : '📍') + '</div>' +
            '<div class="autocomplete-content"><div class="autocomplete-name">' + esc(p.name) + '</div><div class="autocomplete-address">' + esc(p.addr) + '</div></div></div>';
        }).join('') + '</div>' +
          (cur === 'coex' ? '<div class="skdg-sheet-note">Bring your box to our counter in COEX Mall. No pickup needed.</div>' : '');
        $$('.autocomplete-item', list).forEach(function (el) {
          press(el, function () {
            var p = rows[Number(el.getAttribute('data-i'))];
            st.from.type = cur; st.from.name = p.name; st.from.addr = p.typed ? 'Korea' : p.addr; st.from.hotelConfirm = false;
            mark($('#fromSelectButton'), false);
            close(); syncFrom();
          });
        });
      }
    });
    $$('#from-type-toggle button').forEach(function (b) {
      b.addEventListener('click', function () {
        cur = b.getAttribute('data-t');
        var inp = document.querySelector('.bottomsheet-component[data-id="from-location"] .bottomsheet-search-input');
        inp.value = ''; inp.parentNode.parentNode.style.display = cur === 'coex' ? 'none' : '';
        sheet.rerender('');
      });
    });
  }
  press($('#fromSelectButton'), openFromSheet);
  press($('#from-hotel-confirm'), function () { st.from.hotelConfirm = !st.from.hotelConfirm; mark($('#from-hotel-confirm'), false); syncFrom(); });
  $('#from-time').addEventListener('change', function (e) { st.from.time = e.target.value; mark(e.target, false); });
  [['fname', 'fname'], ['lname', 'lname'], ['email', 'email'], ['phone', 'phone'], ['stay-detail', 'detail'], ['social-id', 'socialId']].forEach(function (p) {
    $('#from-' + p[0]).addEventListener('input', function (e) { st.from[p[1]] = e.target.value.trim(); });
  });
  $('#from-social').addEventListener('change', function (e) { st.from.social = e.target.value; if (!e.target.value) st.from.socialId = ''; syncFrom(); });
  press($('#from-dial'), function () { S.dialSheet(function (it) { st.from.dial = it.dial; st.from.dialFlag = it.flag; mark($('#from-dial'), false); syncFrom(); }); });

  /* date sheet: same calendar markup as the real bottom sheet */
  function fmtDate(d) { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
  press($('#from-date'), function () {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var min = new Date(today); min.setDate(min.getDate() + 1);
    var max = new Date(today); max.setDate(max.getDate() + 30);
    var view = new Date(min.getFullYear(), min.getMonth(), 1);
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    S.sheet({
      id: 'from-date', title: 'Select Date', subtitle: 'Book by midnight (Korea time) the day before',
      renderCustom: function (list, close) {
        function draw() {
          var y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
          var h = '<div class="datetime-picker"><div class="calendar"><div class="calendar-header">' +
            '<button type="button" class="calendar-nav-btn" data-nav="prev" aria-label="Previous month">◀</button>' +
            '<span class="calendar-month">' + months[m] + ' ' + y + '</span>' +
            '<button type="button" class="calendar-nav-btn" data-nav="next" aria-label="Next month">▶</button></div>' +
            '<div class="calendar-grid"><div class="calendar-days">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) { return '<div class="calendar-day-header">' + d + '</div>'; }).join('') + '</div><div class="calendar-dates">';
          for (var i = 0; i < first; i++) h += '<div class="calendar-date empty"></div>';
          for (var d = 1; d <= days; d++) {
            var dt = new Date(y, m, d), off = dt < min || dt > max, sel = st.from.date === fmtDate(dt);
            h += '<div class="calendar-date' + (off ? ' disabled' : '') + (sel ? ' selected' : '') + '" data-d="' + d + '"' + (off ? ' aria-disabled="true"' : ' role="button" tabindex="0"') + '>' + d + '</div>';
          }
          h += '</div></div></div></div>';
          list.innerHTML = h;
          $$('.calendar-nav-btn', list).forEach(function (b) {
            b.addEventListener('click', function () { view.setMonth(view.getMonth() + (b.getAttribute('data-nav') === 'next' ? 1 : -1)); draw(); });
          });
          $$('.calendar-date:not(.disabled):not(.empty)', list).forEach(function (c) {
            press(c, function () {
              st.from.date = fmtDate(new Date(y, m, Number(c.getAttribute('data-d'))));
              mark($('#from-date'), false); close(); syncFrom();
            });
          });
        }
        draw();
      }
    });
  });

  /* ---------------- step 3: ship to ---------------- */
  function syncTo() {
    var t = st.to, c = country();
    $('#to-country-name').textContent = c ? c.name : 'the destination country';
    ['fname', 'lname', 'phone', 'email', 'line', 'detail', 'city', 'state', 'zip'].forEach(function (k) {
      var el = $('#to-' + k); if (document.activeElement !== el) el.value = t[k] || '';
    });
    dialLabel($('#to-dial'), t.dial, t.dialFlag);
    $('#to-addr-fields').style.display = t.addrSet ? '' : 'none';
    $('#to-manual').style.display = t.addrSet ? 'none' : '';
    $$('#toAddrButton .location-select-title')[0].textContent = t.addrSet ? 'Search again' : 'Search address';
    var partial = t.addrSet && t.auto && c && c.auto === 'partial';
    $('#to-partial-note').style.display = partial ? '' : 'none';
    ['city', 'state', 'zip'].forEach(function (k) { $('#to-' + k).classList.toggle('skdg-need', !!partial && !t[k]); });
  }
  ['fname', 'lname', 'phone', 'email', 'line', 'detail', 'city', 'state', 'zip'].forEach(function (k) {
    $('#to-' + k).addEventListener('input', function (e) { st.to[k] = e.target.value.trim(); e.target.classList.remove('skdg-need'); });
  });
  press($('#to-dial'), function () { S.dialSheet(function (it) { st.to.dial = it.dial; st.to.dialFlag = it.flag; mark($('#to-dial'), false); syncTo(); }); });
  $('#to-same').addEventListener('click', function () {
    var f = st.from;
    if (!f.fname && !f.lname) return S.toast('Sender information is empty.');
    st.to.fname = f.fname; st.to.lname = f.lname; st.to.email = f.email; st.to.phone = f.phone; st.to.dial = f.dial; st.to.dialFlag = f.dialFlag;
    ['fname', 'lname', 'phone', 'email'].forEach(function (k) { mark($('#to-' + k), false); });
    mark($('#to-dial'), false);
    syncTo(); S.toast("Sender's information applied. You can edit any field.");
  });
  press($('#toAddrButton'), function () {
    var c = country();
    S.sheet({
      id: 'to-address', title: 'Delivery Address', subtitle: c ? 'Searching in ' + c.name : 'Search address', search: true, searchPlaceholder: 'Start typing a street address',
      renderCustom: function (list, close, q) {
        var all = (c && S.addresses[c.code]) || [];
        var rows = all.filter(function (a) { return !q || (a.line + ' ' + a.city + ' ' + a.zip).toLowerCase().indexOf(q.toLowerCase()) >= 0; });
        list.innerHTML = '<div class="autocomplete-results">' + rows.map(function (a, i) {
          return '<div class="autocomplete-item" data-i="' + i + '" role="button" tabindex="0"><div class="autocomplete-icon">📍</div><div class="autocomplete-content">' +
            '<div class="autocomplete-name">' + esc(a.line) + '</div><div class="autocomplete-address">' + esc([a.city, a.state, a.zip].filter(Boolean).join(', ')) + '</div></div></div>';
        }).join('') + '</div>' + (rows.length ? '' : '<div class="skdg-sheet-note">No match. Close this and choose "Enter address manually".</div>');
        $$('.autocomplete-item', list).forEach(function (el) {
          press(el, function () {
            var a = rows[Number(el.getAttribute('data-i'))];
            st.to.line = a.line; st.to.city = a.city; st.to.state = a.state; st.to.zip = a.zip; st.to.addrSet = true; st.to.auto = true;
            mark($('#toAddrButton'), false);
            close(); syncTo();
          });
        });
      }
    });
  });
  $('#to-manual').addEventListener('click', function () { st.to.addrSet = true; st.to.auto = false; mark($('#toAddrButton'), false); syncTo(); $('#to-line').focus(); });

  /* ---------------- step 4: contents ---------------- */
  function setType(t) {
    st.ct.type = t;
    $$('#ct-type .d2d-sub-tab').forEach(function (el) {
      var on = el.getAttribute('data-type') === t;
      el.classList.toggle('selected', on); el.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    mark($('#ct-type'), false);
  }
  $$('#ct-type .d2d-sub-tab').forEach(function (el) { press(el, function () { setType(el.getAttribute('data-type')); }); });
  function typical() {
    var name = $('#ct-name').value;
    return S.customsItems.filter(function (i) { return i.name === name; })[0];
  }
  function syncForm() {
    $('#ct-qty').textContent = qty;
    var t = typical(), name = $('#ct-name').value;
    $('#ct-qty-name').textContent = name ? name : 'How many of this item?';
    $('#ct-example').textContent = t
      ? 'Enter the total for all ' + qty + ' on this line, not for one piece. Typical for this item: about $' + (t.unitUsd * qty).toFixed(t.unitUsd * qty % 1 ? 2 : 0) + ' and ' + (t.unitG * qty).toLocaleString('en-US') + ' g in total.'
      : 'Enter the total for all pieces on this line, not the price of one. Example: 2 T-shirts at $15 and 150 g each = $30 and 300 g.';
    $('#ct-add').textContent = editing >= 0 ? 'Save changes' : '+ Add this item';
    $('#ct-cancel').style.display = editing >= 0 ? '' : 'none';
  }
  function resetForm() {
    editing = -1; qty = 1;
    $('#ct-name').value = ''; $('#ct-value').value = ''; $('#ct-weight').value = ''; $('#ct-origin').value = 'South Korea';
    ['name', 'value', 'weight'].forEach(function (k) { mark($('#ct-' + k), false); });
    syncForm();
  }
  press($('#ct-name'), function () {
    S.sheet({
      id: 'ct-item', title: 'Select Item', subtitle: 'Pick the closest match, or type your own description', search: true, searchPlaceholder: 'e.g. T-shirt, face cream, album',
      items: function (q) {
        var ql = q.toLowerCase();
        var rows = S.customsItems.filter(function (i) { return !ql || (i.name + ' ' + i.group).toLowerCase().indexOf(ql) >= 0; })
          .map(function (i) { return { icon: { Clothing: '👕', Shoes: '👟', Cosmetics: '🧴', Food: '🍪', Merch: '💿', Home: '🍽️' }[i.group], name: i.name, desc: i.group }; });
        if (q.trim().length >= 3 && !rows.some(function (r) { return r.name.toLowerCase() === ql; })) rows.push({ icon: '✏️', name: q.trim(), desc: 'Use my own description' });
        return rows;
      },
      onSelect: function (it) { $('#ct-name').value = it.name; mark($('#ct-name'), false); syncForm(); }
    });
  });
  $('#ct-minus').addEventListener('click', function () { qty = Math.max(1, qty - 1); syncForm(); });
  $('#ct-plus').addEventListener('click', function () { qty = Math.min(99, qty + 1); syncForm(); });
  $('#ct-cancel').addEventListener('click', function () { resetForm(); renderItems(); });
  $('#ct-add').addEventListener('click', function () {
    var name = $('#ct-name').value.trim(), value = parseFloat($('#ct-value').value), weight = parseFloat($('#ct-weight').value);
    if (!name) return fail('Please pick an item.', $('#ct-name'));
    if (!(value > 0)) return fail('Please enter the total value in USD.', $('#ct-value'));
    if (!(weight > 0)) return fail('Please enter the total weight in grams.', $('#ct-weight'));
    var row = { name: name, qty: qty, value: Math.round(value * 100) / 100, weight: Math.round(weight), origin: $('#ct-origin').value };
    if (editing >= 0) st.ct.items[editing] = row; else st.ct.items.push(row);
    var was = editing >= 0;
    resetForm(); renderItems(); persist();
    S.toast(was ? 'Item updated.' : 'Item added. Add another, or tap Next.');
  });
  function renderItems() {
    setType(st.ct.type || '');
    var items = st.ct.items;
    $('#ct-list').innerHTML = items.map(function (it, i) {
      return '<div class="skdg-item-card' + (i === editing ? ' editing' : '') + '"><div class="skdg-item-main"><div class="skdg-item-name">' + esc(it.name) + '</div>' +
        '<div class="skdg-item-meta">Qty ' + it.qty + ' / $' + it.value.toLocaleString('en-US') + ' total / ' + it.weight.toLocaleString('en-US') + ' g total / Made in ' + esc(it.origin) + '</div></div>' +
        '<div class="skdg-item-actions"><button type="button" class="skdg-text-btn" data-edit="' + i + '">Edit</button>' +
        '<button type="button" class="skdg-text-btn danger" data-del="' + i + '" aria-label="Delete ' + esc(it.name) + '">Delete</button></div></div>';
    }).join('');
    $$('[data-edit]', $('#ct-list')).forEach(function (b) {
      b.addEventListener('click', function () {
        editing = Number(b.getAttribute('data-edit'));
        var it = items[editing];
        $('#ct-name').value = it.name; qty = it.qty; $('#ct-value').value = it.value; $('#ct-weight').value = it.weight; $('#ct-origin').value = it.origin;
        syncForm(); renderItems(); $('#ct-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    $$('[data-del]', $('#ct-list')).forEach(function (b) {
      b.addEventListener('click', function () { items.splice(Number(b.getAttribute('data-del')), 1); resetForm(); renderItems(); persist(); });
    });
    var usd = items.reduce(function (a, i) { return a + i.value; }, 0), g = items.reduce(function (a, i) { return a + i.weight; }, 0);
    var over = st.pkg.kg && g > st.pkg.kg * 1000;
    $('#ct-totals').innerHTML = items.length
      ? '<div class="d2d-summary-section"><div class="d2d-summary-section-title">Declared totals</div>' +
        '<div class="d2d-summary-item"><span class="d2d-summary-item-label">Lines</span><span class="d2d-summary-item-value">' + items.length + '</span></div>' +
        '<div class="d2d-summary-item"><span class="d2d-summary-item-label">Total value</span><span class="d2d-summary-item-value">$' + usd.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</span></div>' +
        '<div class="d2d-summary-item"><span class="d2d-summary-item-label">Items weight</span><span class="d2d-summary-item-value' + (over ? ' skdg-over' : '') + '">' + (g / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' kg of ' + st.pkg.kg + ' kg box</span></div>' +
        (over ? '<div class="d2d-note-red">* The items weigh more than the box weight you entered in step 1.</div>' : '') + '</div>'
      : '';
    $('#ct-totals').style.display = items.length ? '' : 'none';
  }

  /* ---------------- step 5: insurance ---------------- */
  function syncIns() {
    var c = country(), ok = !c || c.insure;
    if (!ok) st.ins.on = false;
    $('#ins-unavailable').style.display = ok ? 'none' : '';
    $$('#ins-opts .d2d-pay-opt').forEach(function (o) {
      var yes = o.getAttribute('data-ins') === 'yes', on = yes === !!st.ins.on;
      o.classList.toggle('selected', on); o.setAttribute('aria-checked', on ? 'true' : 'false');
      if (yes) { o.style.opacity = ok ? '' : '0.45'; o.style.pointerEvents = ok ? '' : 'none'; o.setAttribute('aria-disabled', ok ? 'false' : 'true'); }
    });
    $('#ins-panel').classList.toggle('visible', !!st.ins.on);
    if (document.activeElement !== $('#ins-value')) $('#ins-value').value = st.ins.value || '';
    var usd = st.ct.items.reduce(function (a, i) { return a + i.value; }, 0);
    $('#ins-suggest').textContent = usd ? 'Your declared value is $' + usd.toLocaleString('en-US') + ' (about ' + won(usd * 1400) + ').' : '';
    $('#ins-fee-note').textContent = st.ins.on && Number(st.ins.value) > 0
      ? 'Insurance fee: ' + won(insFee())
      : 'Fee: ₩2,800 for the first ₩114,300, then ₩550 for each additional ₩114,300.';
    renderPrice();
  }
  $$('#ins-opts .d2d-pay-opt').forEach(function (o) { press(o, function () { st.ins.on = o.getAttribute('data-ins') === 'yes'; syncIns(); }); });
  $('#ins-value').addEventListener('input', function (e) { st.ins.value = e.target.value; syncIns(); });

  /* ---------------- step 6: review and pay ---------------- */
  function item(label, value) {
    return '<div class="d2d-summary-item"><span class="d2d-summary-item-label">' + esc(label) + '</span><span class="d2d-summary-item-value">' + value + '</span></div>';
  }
  function section(title, n, rows) {
    return '<div class="d2d-summary-section"><div class="d2d-summary-section-title">' + esc(title) +
      '<button type="button" class="skdg-text-btn skdg-sum-edit" data-go="' + n + '">Edit</button></div>' + rows.join('') + '</div>';
  }
  function renderSummary() {
    var c = country(), f = st.from, t = st.to, b = billed();
    var usd = st.ct.items.reduce(function (a, i) { return a + i.value; }, 0);
    var h = section('Package', 1, [
      item('Ship to', esc(c.flag + ' ' + c.name)),
      item('Box', st.pkg.kg + ' kg, ' + st.pkg.l + ' x ' + st.pkg.w + ' x ' + st.pkg.h + ' cm'),
      item('Charged weight', b.billed + ' kg'),
      item('Delivery', esc(c.days))
    ]);
    h += section('Ship From', 2, [
      item(f.type === 'coex' ? 'Drop-off' : 'Pickup', esc(f.name) + '<br><span class="skdg-sub">' + esc(f.addr) + '</span>'),
      item('Schedule', esc(f.date) + '<br><span class="skdg-sub">' + esc(f.time) + '</span>'),
      item('Sender', esc(f.fname + ' ' + f.lname)),
      item('Contact', esc(f.dial + ' ' + f.phone) + '<br><span class="skdg-sub">' + esc(f.email) + '</span>')
    ]);
    h += section('Ship To', 3, [
      item('Receiver', esc(t.fname + ' ' + t.lname)),
      item('Contact', esc(t.dial + ' ' + t.phone)),
      item('Address', esc([t.detail, t.line].filter(Boolean).join(', ')) + '<br><span class="skdg-sub">' + esc([t.city, t.state, t.zip].filter(Boolean).join(', ')) + '<br>' + esc(c.name) + '</span>')
    ]);
    h += section('Contents (' + (st.ct.type === 'Gift' ? 'Gift' : 'My shopping') + ')', 4, st.ct.items.map(function (i) {
      return item(i.name, 'Qty ' + i.qty + '<br><span class="skdg-sub">$' + i.value.toLocaleString('en-US') + ' / ' + i.weight.toLocaleString('en-US') + ' g</span>');
    }).concat([item('Declared value', '$' + usd.toLocaleString('en-US', { maximumFractionDigits: 2 }))]));
    h += section('Insurance', 5, [item('Insurance', st.ins.on ? 'Insured for ' + won(st.ins.value) : 'Not added')]);
    $('#booking-summary').innerHTML = h;
    $$('[data-go]', $('#booking-summary')).forEach(function (b2) { b2.addEventListener('click', function () { show(Number(b2.getAttribute('data-go'))); }); });
    syncPay();
  }
  function syncPay() {
    var ab = st.pay.ab;
    $$('#pay-ab [data-ab]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-ab') === ab); b.setAttribute('aria-pressed', b.getAttribute('data-ab') === ab ? 'true' : 'false'); });
    $('#extra-A').hidden = ab !== 'A';
    $('#extra-B').hidden = ab !== 'B';
    var cardOnly = ab === 'B' && st.pay.method === 'CARD_EXIMBAY';
    $('#extra-B-agree-row').style.display = cardOnly ? '' : 'none';
    $('#rules-extra-line').textContent = cardOnly
      ? 'If the measured weight is higher, the difference is charged to my saved card.'
      : 'If the measured weight is higher, I will pay the difference by the emailed link before it ships.';
    $$('#pay-methods .d2d-pay-opt').forEach(function (o) {
      var on = o.getAttribute('data-method') === st.pay.method;
      o.classList.toggle('selected', on); o.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    $('#extra-B-check').classList.toggle('checked', !!st.pay.consent);
    $('#extra-B-check').setAttribute('aria-checked', st.pay.consent ? 'true' : 'false');
    $$('#ret-opts .d2d-pay-opt').forEach(function (o) {
      var on = o.getAttribute('data-ret') === st.ret.who;
      o.classList.toggle('selected', on); o.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    $('#ret-panel').classList.toggle('visible', st.ret.who === 'other');
    $('#btn-pay').textContent = 'Pay ' + won(total());
  }
  $$('#pay-ab [data-ab]').forEach(function (b) { b.addEventListener('click', function () { st.pay.ab = b.getAttribute('data-ab'); syncPay(); }); });
  $$('#pay-methods .d2d-pay-opt').forEach(function (o) { press(o, function () { st.pay.method = o.getAttribute('data-method'); syncPay(); }); });
  press($('#extra-B-check'), function () { st.pay.consent = !st.pay.consent; mark($('#extra-B-check'), false); syncPay(); });
  $$('#ret-opts .d2d-pay-opt').forEach(function (o) { press(o, function () { st.ret.who = o.getAttribute('data-ret'); syncPay(); }); });
  $('#ret-name').addEventListener('input', function (e) { st.ret.name = e.target.value.trim(); });
  $('#ret-phone').addEventListener('input', function (e) { st.ret.phone = e.target.value.trim(); });

  var REQ = ['service-check', 'privacy-check', 'third-party-check', 'rules-check'];
  function setCheck(id, on) { var el = $('#' + id); el.classList.toggle('checked', on); el.setAttribute('aria-checked', on ? 'true' : 'false'); mark(el, false); }
  function isOn(id) { return $('#' + id).classList.contains('checked'); }
  REQ.forEach(function (id) { press($('#' + id), function () { setCheck(id, !isOn(id)); setCheck('all-terms-check', REQ.every(isOn)); }); });
  press($('#all-terms-check'), function () { var on = !isOn('all-terms-check'); setCheck('all-terms-check', on); REQ.forEach(function (id) { setCheck(id, on); }); });
  $$('.d2d-agree-link').forEach(function (l) { l.addEventListener('click', function () { S.toast('Opens the full terms in the live service.'); }); });

  $('#btn-pay').addEventListener('click', function () {
    if (st.pay.ab === 'B' && st.pay.method === 'CARD_EXIMBAY' && !st.pay.consent) return fail('Please allow the saved card charge to continue.', $('#extra-B-check'));
    if (st.ret.who === 'other' && !st.ret.name) return fail('Please enter who will collect a returned parcel.', $('#ret-name'));
    if (st.ret.who === 'other' && !/^[0-9\s-]{8,15}$/.test(st.ret.phone || '')) return fail('Please enter a phone number in Korea.', $('#ret-phone'));
    var missing = REQ.filter(function (id) { return !isOn(id); })[0];
    if (missing) return fail('Please agree to the required terms.', $('#' + missing));
    var now = new Date();
    st.booking = {
      bookingNo: 'SK' + String(now.getFullYear()).slice(2) + ('0' + (now.getMonth() + 1)).slice(-2) + ('0' + now.getDate()).slice(-2) + '-SAMPLE',
      created: now.toLocaleDateString('en-CA'),
      paid: total(), ship: shipPrice(), ins: insFee(), billedKg: billed().billed
    };
    persist();
    $('#btn-pay').disabled = true; $('#btn-pay').textContent = 'Processing...';
    setTimeout(function () { location.href = 'complete.html'; }, 700);
  });

  /* ---------------- start ---------------- */
  syncPkg(); syncFrom(); syncTo(); resetForm(); renderItems(); syncIns();
  var m = /step([1-6])/.exec(location.hash || '');
  var want = m ? Number(m[1]) : 1;
  /* only allow deep link to a step whose earlier steps are valid */
  var reach = 1;
  var silent = S.toast; S.toast = function () {};
  var realFail = fail; fail = function () { return false; };
  while (reach < want && validators[reach] && validators[reach]()) reach++;
  fail = realFail; S.toast = silent;
  $$('.skdg-error').forEach(function (el) { el.classList.remove('skdg-error'); });
  show(reach);
})();
