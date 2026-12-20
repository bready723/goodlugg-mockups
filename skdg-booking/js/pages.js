/* Confirmation page, My Page and the airport banner page. */
(function () {
  var S = window.SKDG, $ = S.$, $$ = S.$$, esc = S.esc, won = S.won;
  var st = S.load();

  /* A finished sample booking, used when the page is opened without going through the booking flow. */
  function sample() {
    return {
      pkg: { country: 'US', kg: 7, l: 40, w: 30, h: 30 },
      from: { type: 'hotel', name: 'Lotte Hotel Seoul', addr: '30 Eulji-ro, Jung-gu, Seoul', date: 'Mon, Dec 21, 2026', time: 'By 11:00 (leave at front desk)', fname: 'Alex', lname: 'Sample', email: 'alex@example.com', dial: '+1', phone: '555 0100', social: 'WhatsApp', socialId: 'alex.sample' },
      to: { fname: 'Alex', lname: 'Sample', dial: '+1', phone: '555 0100', email: 'alex@example.com', line: '350 5th Ave', detail: 'Apt 12B', city: 'New York', state: 'NY', zip: '10118' },
      ct: { type: 'Merchandise', items: [{ name: "Women's cotton T-shirt", qty: 2, value: 30, weight: 300, origin: 'South Korea' }, { name: 'Sheet masks', qty: 10, value: 20, weight: 300, origin: 'South Korea' }] },
      ins: { on: false, value: '' },
      pay: { ab: 'A', method: 'CARD_EXIMBAY' },
      ret: { who: 'self' },
      booking: { bookingNo: 'SK261218-SAMPLE', created: '2026-12-18', paid: S.price('US', 7), ship: S.price('US', 7), ins: 0, billedKg: 7 }
    };
  }
  var bk = st.booking ? st : sample();
  var c = S.country(bk.pkg.country);
  var METHOD = { CARD_EXIMBAY: 'International Card', PAYPAL: 'PayPal', UNIONPAY: 'UnionPay', WECHAT: 'WeChat Pay', ALIPAY: 'Alipay+' };
  var cardB = bk.pay.ab === 'B' && bk.pay.method === 'CARD_EXIMBAY';

  /* ---------------- confirmation page ---------------- */
  function sumRow(l, v) { return '<div class="skdg-sum-row"><span class="l">' + l + '</span><span class="v">' + v + '</span></div>'; }
  function sumGroup(title, tone, rows) { return '<div class="skdg-sum-group ' + tone + '"><div class="skdg-sum-title">' + title + '</div>' + rows.join('') + '</div>'; }
  if ($('#complete-rows')) {
    var f0 = bk.from, t0 = bk.to, coex = f0.type === 'coex';
    $('#complete-no').textContent = bk.booking.bookingNo;
    var bb = bk.booking, extra = [];
    if (bb.pickup) extra.push('Door2Door pickup ' + won(bb.pickup));
    if (bb.ins) extra.push('insurance ' + won(bb.ins));
    $('#complete-rows').innerHTML = sumGroup('Booking summary', 'plain', [
      sumRow('Ship to', '<b>' + esc(c.flag + ' ' + c.name) + '</b><br><span class="skdg-sub">' + esc(t0.fname + ' ' + t0.lname) + ', ' + esc(c.days) + '</span>'),
      sumRow(coex ? 'Drop-off' : 'Pickup', '<b>' + esc(f0.name) + '</b><br><span class="skdg-sub">' + esc(f0.date) + ', ' + esc(f0.time) + '</span>'),
      sumRow('Box', bb.billedKg + ' kg charged, ' + bk.ct.items.length + (bk.ct.items.length > 1 ? ' items' : ' item')),
      sumRow('Paid today', '<b class="skdg-paid">' + won(bb.paid) + '</b><br><span class="skdg-sub">Shipping ' + won(bb.ship) + (extra.length ? ' + ' + extra.join(' + ') : '') + '</span>'),
      sumRow('If heavier', cardB ? '<b>Charged to your saved card</b>' : '<b>Payment link by email</b>')
    ]);
    if ($('#complete-rules')) $('#complete-rules').innerHTML = S.notesHtml(c.code, 0).replace('Good to know for', 'Customs rules for');
    $('#book-another').addEventListener('click', function () {
      var n = { pkg: { country: bk.pkg.country }, from: Object.assign({}, bk.from, { hotelConfirm: false }), to: Object.assign({}, bk.to),
        ct: { type: bk.ct.type, items: [] }, ins: { on: false, value: '' }, pay: { ab: bk.pay.ab, method: bk.pay.method }, ret: Object.assign({}, bk.ret) };
      S.save(n); location.href = 'booking.html';
    });
  }

  /* ---------------- my page ---------------- */
  if ($('#booking-rows')) {
    function row(label, value, sub) {
      return '<tr><td><div><div><div>' + label + '</div>' + (sub ? '<div>' + sub + '</div>' : '') + '</div><div>' + value + '</div></div></td></tr>';
    }
    function head(t) { return '<tr class="skdg-detail-head"><td><div><div style="max-width:none"><div>' + t + '</div></div></div></td></tr>'; }
    function col(lines) { return '<div class="skdg-detail-col">' + lines.filter(Boolean).join('') + '</div>'; }
    function arrow(t) { return '<tr><td><div><div><div class="skdg-mp-arrow">▶︎ ' + t + '</div></div><div>&nbsp;</div></div></td></tr>'; }
    function detail(b) {
      var cc = S.country(b.pkg.country), f = b.from, t = b.to, B = b.pay.ab === 'B' && b.pay.method === 'CARD_EXIMBAY', cx = f.type === 'coex', bb = b.booking;
      var h = '<div class="booking_detail_div skdg-mp"><table class="table no_line_table"><thead><tr><td><div>Booking Confirmation</div></td></tr></thead><tbody>';
      h += row('Booking Number', '<span class="booking-number">' + esc(bb.bookingNo) + '</span>');
      h += row('Country', esc(cc.code) + ' (' + esc(cc.name) + ')');
      h += row('Tracking Number', b.status === 'Delivered' ? 'EG000000000KR (sample)' : 'Sent by email after shipping');
      h += arrow('Ship From');
      h += row('Full Name', esc(f.fname + ' ' + f.lname));
      h += row('Mobile Number', esc(f.dial + ' ' + f.phone));
      h += row('E-mail', esc(f.email));
      if (f.social) h += row('Social Media', esc(f.social + ': ' + (f.socialId || '')));
      h += row(cx ? 'Drop-off' : 'Pickup', esc(f.name) + (f.detail ? ', ' + esc(f.detail) : ''));
      h += row('Date/Time', esc(f.date) + ' ' + esc(f.time));
      h += arrow('Ship To');
      h += row('Full Name', esc(t.fname + ' ' + t.lname));
      h += row('Mobile Number', esc(t.dial + ' ' + t.phone));
      if (t.email) h += row('E-mail', esc(t.email));
      h += row('Zip Code', esc(t.zip));
      h += row('Street Address', esc([t.line, t.detail].filter(Boolean).join(', ')));
      h += row('City', esc(t.city));
      h += row('State/Province', esc(t.state));
      h += row('Dimensions(cm)', b.pkg.l + ' x ' + b.pkg.w + ' x ' + b.pkg.h + ' cm');
      h += row('Package Weight(kg)', b.pkg.kg + 'kg' + (bb.billedKg !== b.pkg.kg ? ' (charged ' + bb.billedKg + 'kg)' : ''));
      h += '<tr><td>' + b.ct.items.map(function (i) {
        return '<div class="skdg-mp-item">' + [['Category', b.ct.type === 'Gift' ? 'Gift' : 'Personal use'], ['Product', esc(i.name)], ['Quantity', i.qty], ['Value(USD)', i.value], ['Net Weight(g)', i.weight], ['Country of Origin', esc(i.origin)]]
          .map(function (p) { return '<div class="r"><span class="k">' + p[0] + '</span><span>' + p[1] + '</span></div>'; }).join('') + '</div>';
      }).join('') + '</td></tr>';
      h += row('Add Insurance Amount', 'KRW ' + (b.ins.on ? Number(b.ins.value).toLocaleString('en-US') : '0'));
      h += row('Shipping Fee', won(bb.ship || 0));
      h += row(cx ? 'Drop-off Fee' : 'Pickup Fee', won(bb.pickup || 0));
      if (bb.ins) h += row('Insurance Fee', won(bb.ins));
      h += row('Total Paid', '<span><b>' + won(bb.paid) + '</b> (' + esc(METHOD[b.pay.method]) + ')</span>');
      h += row('If Heavier', B ? 'Charged to saved card' : 'Payment link by email');
      h += row('If Returned', (b.ret.who === 'other' ? 'Collected by ' + esc(b.ret.name) + ' (' + esc(b.ret.phone) + ')' : 'I will collect it myself') + ', return cost paid by sender');
      h += row('Status', esc(b.status || 'Booked'));
      h += '</tbody></table>';
      if (!b.status || b.status === 'Booked') h += '<div class="skdg-mp-btns"><button type="button" data-mp="cancel">Cancel</button><button type="button" data-mp="modify">Modify</button></div>';
      return h + '</div>';
    }
    var older = sample();
    older.booking = { bookingNo: 'SK261102-SAMPLE', created: '2026-11-02', paid: S.price('JP', 3), ship: S.price('JP', 3), ins: 0, billedKg: 3 };
    older.pkg = { country: 'JP', kg: 3, l: 30, w: 25, h: 20 };
    older.to = { fname: 'Alex', lname: 'Sample', dial: '+81', phone: '90 0000 0000', email: '', line: '1-1 Sample-cho', detail: '', city: 'Shibuya', state: 'Tokyo', zip: '150-0001' };
    older.status = 'Delivered';
    var list = [bk, older];
    $('#booking-rows').innerHTML = list.map(function (b, i) {
      var cc = S.country(b.pkg.country);
      return '<tr class="booking_head" data-i="' + i + '" role="button" tabindex="0" aria-expanded="' + (i === 0 ? 'true' : 'false') + '">' +
        '<td>' + esc(b.booking.created) + '</td><td class="booking-number">' + esc(b.booking.bookingNo) + '</td>' +
        '<td>' + esc(cc.name) + '</td><td class="status">' + esc(b.status || 'Booked') + '</td></tr>' +
        '<tr class="booking_detail"' + (i === 0 ? '' : ' style="display:none"') + '><td colspan="5">' + detail(b) + '</td></tr>';
    }).join('');
    $$('.booking_head').forEach(function (tr) {
      function toggle() {
        var d = tr.nextElementSibling, open = d.style.display === 'none';
        d.style.display = open ? '' : 'none';
        tr.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      tr.addEventListener('click', toggle);
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    $$('[data-mp]').forEach(function (bt) { bt.addEventListener('click', function (e) { e.stopPropagation(); S.toast(bt.getAttribute('data-mp') === 'cancel' ? 'Cancel works as on the live site.' : 'Modify works as on the live site.'); }); });
    $$('[data-soon]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); S.toast('Only the Bookings tab is part of this mockup.'); }); });
  }

  /* ---------------- airport banner page ---------------- */
  if ($('#ab-popup')) {
    $('#ab-price').textContent = won(S.price('US', 23)) + ' (sample)';
    var pop = $('#ab-popup');
    function close() { pop.classList.remove('show'); }
    $('#ab-open').addEventListener('click', function () { pop.classList.add('show'); $('#ab-close').focus(); });
    $('#ab-close').addEventListener('click', close);
    pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    var airports = ['Incheon Airport Terminal 1', 'Incheon Airport Terminal 2', 'Gimpo Airport'], n = 0;
    $('#ab-switch').addEventListener('click', function () { n = (n + 1) % airports.length; $('#ab-airport').textContent = airports[n]; });
  }
})();

/* Extra payment email preview */
(function () {
  var S = window.SKDG, $ = S.$, $$ = S.$$, won = S.won;
  if (!$('#mail-body')) return;
  var st = S.load(), has = st.booking && st.pkg;
  var code = has ? st.pkg.country : 'US', kg = has ? st.booking.billedKg : 7, c = S.country(code);
  var measured = Math.min(c.max, kg + 2.5), was = S.price(code, kg), now = S.price(code, measured);
  var no = has ? st.booking.bookingNo : 'SK261218-SAMPLE';
  var pk = has ? st.pkg : { l: 40, w: 30, h: 30 };
  /* US only: sample duty = 12.5% minimum of the declared value; the real amount comes from Korea Post. */
  var us = code === 'US', usd = has && st.ct && st.ct.items && st.ct.items.length ? st.ct.items.reduce(function (a, i) { return a + i.value; }, 0) : 45;
  var duty = us ? Math.round(usd * 0.125 * S.usdKrw / 100) * 100 : 0;
  var fill = { no: no, country: c.name, kg: kg + ' kg', measured: measured + ' kg', size: pk.l + ' x ' + pk.w + ' x ' + pk.h + ' cm', msize: (pk.l + 2) + ' x ' + (pk.w + 1) + ' x ' + (pk.h + 2) + ' cm', was: won(was), now: won(now), wdiff: won(now - was), duty: won(duty), diff: won(now - was + duty) };
  $$('.skdg-us-only').forEach(function (el) { el.hidden = !us; });
  $$('[data-f]').forEach(function (el) { el.textContent = fill[el.getAttribute('data-f')]; });
  $$('[data-mail]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.getAttribute('data-mail');
      $$('[data-mail]').forEach(function (x) { x.classList.toggle('active', x === b); });
      $$('[data-show]').forEach(function (el) { el.hidden = el.getAttribute('data-show') !== m; });
    });
  });
  $('#mail-back').addEventListener('click', function () { if (document.referrer && history.length > 1) history.back(); else location.href = 'booking.html#step6'; });
  $('#mail-pay').addEventListener('click', function (e) { e.preventDefault(); $('#mail-paypage').hidden = false; $('#mail-paypage').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('#mail-pay-done').addEventListener('click', function () { S.toast('Paid. The box ships and the customer gets a receipt email.'); });
})();
