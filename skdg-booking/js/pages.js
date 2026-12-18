/* Confirmation page, My Page and the airport banner page. */
(function () {
  var S = window.SKDG, $ = S.$, $$ = S.$$, esc = S.esc, won = S.won;
  var st = S.load();

  /* A finished sample booking, used when the page is opened without going through the booking flow. */
  function sample() {
    return {
      pkg: { country: 'US', kg: 7, l: 40, w: 30, h: 30 },
      from: { type: 'hotel', name: 'Lotte Hotel Seoul', addr: '30 Eulji-ro, Jung-gu, Seoul', date: 'Mon, Dec 21, 2026', time: 'Before 10:00 (leave at front desk)', fname: 'Alex', lname: 'Sample', email: 'alex@example.com', dial: '+1', phone: '555 0100', social: 'WhatsApp', socialId: 'alex.sample' },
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
    $('#complete-rows').innerHTML =
      sumGroup(coex ? 'Drop-off' : 'Pickup', 'dep', [
        sumRow('Place', '<b>' + esc(f0.name) + '</b><br><span class="skdg-sub">' + esc(f0.addr) + '</span>'),
        sumRow('Date and time', '<b>' + esc(f0.date) + '</b><br><span class="skdg-sub">' + esc(f0.time) + '</span>'),
        sumRow('Sender', esc(f0.fname + ' ' + f0.lname))
      ]) +
      sumGroup('Ship to', 'arr', [
        sumRow('Country', '<b>' + esc(c.flag + ' ' + c.name) + '</b>'),
        sumRow('Receiver', esc(t0.fname + ' ' + t0.lname)),
        sumRow('Address', esc([t0.detail, t0.line].filter(Boolean).join(', ')) + '<br><span class="skdg-sub">' + esc([t0.city, t0.state, t0.zip].filter(Boolean).join(', ')) + '</span>'),
        sumRow('Delivery', esc(c.days) + ' after shipping')
      ]) +
      sumGroup('Package', 'plain', [
        sumRow('Box', bk.pkg.kg + ' kg, ' + bk.pkg.l + ' x ' + bk.pkg.w + ' x ' + bk.pkg.h + ' cm'),
        sumRow('Charged weight', '<b>' + bk.booking.billedKg + ' kg</b>'),
        sumRow('Contents', bk.ct.items.length + (bk.ct.items.length > 1 ? ' items' : ' item') + ' declared'),
        sumRow('Insurance', bk.ins.on ? 'Insured for ' + won(bk.ins.value) : 'Not added')
      ]) +
      sumGroup('Payment', 'plain', [
        sumRow('International shipping', won(bk.booking.ship)),
        sumRow(coex ? 'COEX drop-off' : 'Door2Door pickup', won(bk.booking.pickup || 0)),
        (bk.booking.ins ? sumRow('Insurance fee', won(bk.booking.ins)) : ''),
        sumRow('Paid today', '<b class="skdg-paid">' + won(bk.booking.paid) + '</b><br><span class="skdg-sub">' + esc(METHOD[bk.pay.method]) + '</span>'),
        sumRow('If the box is heavier', cardB ? '<b>Charged to your saved card</b><br><span class="skdg-sub">up to ₩100,000, receipt by email</span>' : '<b>Payment link by email</b><br><span class="skdg-sub">nothing is charged automatically</span>')
      ]);
    var next = [
      coex ? 'Bring your box to the <b>Goodlugg counter in COEX Mall</b> on <b>' + esc(f0.date) + '</b>.' : 'Hand over your box at <b>' + esc(f0.name) + '</b> on <b>' + esc(f0.date) + '</b>.',
      'We <b>weigh and measure</b> it. ' + (cardB ? 'If the price goes up, the difference is <b>charged to your saved card</b> and we email the receipt.' : 'If the price goes up, we <b>email you a payment link</b> for the difference. <a href="email-extra-payment.html">See the email</a>'),
      'We ship it by air and <b>email your tracking number</b>. Delivery in ' + esc(c.days) + '.'
    ];
    $('#complete-next').innerHTML = next.map(function (t, i) { return '<li><span class="num">' + (i + 1) + '</span><span>' + t + '</span></li>'; }).join('');
  }

  /* ---------------- my page ---------------- */
  if ($('#booking-rows')) {
    function row(label, value, sub) {
      return '<tr><td><div><div><div>' + label + '</div>' + (sub ? '<div>' + sub + '</div>' : '') + '</div><div>' + value + '</div></div></td></tr>';
    }
    function head(t) { return '<tr class="skdg-detail-head"><td><div><div style="max-width:none"><div>' + t + '</div></div></div></td></tr>'; }
    function col(lines) { return '<div class="skdg-detail-col">' + lines.filter(Boolean).join('') + '</div>'; }
    function detail(b) {
      var cc = S.country(b.pkg.country), f = b.from, t = b.to, B = b.pay.ab === 'B' && b.pay.method === 'CARD_EXIMBAY', cx = f.type === 'coex';
      var h = '<div class="booking_detail_div"><table class="table no_line_table"><thead><tr><td><div>Booking Confirmation</div></td></tr></thead><tbody>';
      h += row('Booking Number', '<span class="booking-number">' + esc(b.booking.bookingNo) + '</span>');
      h += row('Status', '<b>' + esc(b.status || 'Booked') + '</b>');
      h += row('Tracking Number', b.status === 'Delivered' ? 'EG000000000KR (sample)' : 'Sent by email after we ship your box');
      h += row('Customer Name', esc(f.fname + ' ' + f.lname));
      h += row('Mobile Number', esc(f.dial + ' ' + f.phone));
      h += row('Email', esc(f.email));
      if (f.social) h += row('Social Media', esc(f.social + ': ' + (f.socialId || '')));
      h += row('From', col(['<div><b>' + esc(f.name) + '</b></div>', '<div>' + esc(f.addr) + '</div>',
        '<div class="kd-booking-datetime">' + (cx ? 'Drop-off' : 'Pickup') + ' Date/Time: ' + esc(f.date) + ' ' + esc(f.time) + '</div>']));
      h += row('To', col(['<div><b>' + esc(t.fname + ' ' + t.lname) + '</b></div>',
        '<div>' + esc([t.detail, t.line].filter(Boolean).join(', ')) + '</div>',
        '<div>' + esc([t.city, t.state, t.zip].filter(Boolean).join(', ')) + '</div>', '<div>' + esc(cc.name) + '</div>',
        '<div class="kd-booking-datetime">Phone: ' + esc(t.dial + ' ' + t.phone) + (t.email ? ' / ' + esc(t.email) : '') + '</div>']));
      h += head('Package');
      h += row('Size', b.pkg.l + ' x ' + b.pkg.w + ' x ' + b.pkg.h + ' cm');
      h += row('Weight', b.pkg.kg + ' kg', 'charged ' + b.booking.billedKg + ' kg');
      h += row('Contents', b.ct.type === 'Gift' ? 'Gift' : 'Merchandise');
      h += row('Items', '<div class="skdg-detail-items"><table><thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Value</th><th scope="col">Weight</th></tr></thead><tbody>' +
        b.ct.items.map(function (i) {
          return '<tr><td>' + esc(i.name) + '<br><span class="skdg-sub">Made in ' + esc(i.origin) + '</span></td><td>' + i.qty + '</td><td>$' + i.value.toLocaleString('en-US') + '</td><td>' + i.weight.toLocaleString('en-US') + ' g</td></tr>';
        }).join('') + '</tbody></table></div>');
      h += row('Insurance', b.ins.on ? 'Insured for ' + won(b.ins.value) : 'Not added');
      h += head('Payment');
      h += row('Shipping', won(b.booking.ship || 0), 'international');
      h += row(cx ? 'Drop-off' : 'Pickup', won(b.booking.pickup || 0), cx ? 'at COEX' : 'Door2Door fare');
      if (b.booking.ins) h += row('Insurance Fee', won(b.booking.ins));
      h += row('Total Paid', '<b>' + won(b.booking.paid) + '</b>', esc(METHOD[b.pay.method]));
      h += row('If Heavier', B ? 'Charged to saved card' : 'Payment link by email');
      h += row('If Returned', b.ret.who === 'other' ? col(['<div>Collected by ' + esc(b.ret.name) + '</div>', '<div>' + esc(b.ret.phone) + '</div>']) : 'I will collect it myself', 'return cost paid by sender');
      return h + '</tbody></table></div>';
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
  var fill = { no: no, country: c.name, kg: kg + ' kg', measured: measured + ' kg', was: won(was), now: won(now), diff: won(now - was) };
  $$('[data-f]').forEach(function (el) { el.textContent = fill[el.getAttribute('data-f')]; });
  $$('[data-mail]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.getAttribute('data-mail');
      $$('[data-mail]').forEach(function (x) { x.classList.toggle('active', x === b); });
      $$('[data-show]').forEach(function (el) { el.hidden = el.getAttribute('data-show') !== m; });
    });
  });
  $('#mail-pay').addEventListener('click', function (e) { e.preventDefault(); $('#mail-paypage').hidden = false; $('#mail-paypage').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('#mail-pay-done').addEventListener('click', function () { S.toast('Paid. The box ships and the customer gets a receipt email.'); });
})();
