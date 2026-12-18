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
  if ($('#complete-rows')) {
    var rows = [
      ['Booking number', esc(bk.booking.bookingNo)],
      ['Ship to', esc(c.flag + ' ' + c.name)],
      [bk.from.type === 'coex' ? 'Drop-off' : 'Pickup', esc(bk.from.name) + '<br><span class="skdg-sub">' + esc(bk.from.date + ', ' + bk.from.time) + '</span>'],
      ['Box', bk.pkg.kg + ' kg (charged ' + bk.booking.billedKg + ' kg)'],
      ['Paid', '<strong>' + won(bk.booking.paid) + '</strong><br><span class="skdg-sub">' + esc(METHOD[bk.pay.method]) + '</span>'],
      ['Status', '<span class="skdg-status-pill">Booked</span>']
    ];
    $('#complete-rows').innerHTML = rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('');
    var next = [
      bk.from.type === 'coex' ? 'Bring your box to the Goodlugg counter in COEX Mall at your chosen time.' : 'Hand over your box at ' + bk.from.name + ' at your chosen time.',
      'We weigh and measure it. ' + (cardB ? 'If the price goes up, the difference is charged to your saved card and we email the receipt.' : 'If the price goes up, we email you a payment link for the difference.'),
      'We ship it by air and email your tracking number. Delivery in ' + c.days + '.'
    ];
    $('#complete-next').innerHTML = next.map(function (t, i) { return '<li><span class="num">' + (i + 1) + '</span><span>' + esc(t) + '</span></li>'; }).join('');
  }

  /* ---------------- my page ---------------- */
  if ($('#booking-rows')) {
    function row(label, value, sub) {
      return '<tr><td><div><div><div>' + label + '</div>' + (sub ? '<div>' + sub + '</div>' : '') + '</div><div>' + value + '</div></div></td></tr>';
    }
    function head(t) { return '<tr><td><div><div style="max-width:none"><div style="color:#512771;font-weight:600">▶︎ ' + t + '</div></div></div></td></tr>'; }
    function detail(b) {
      var cc = S.country(b.pkg.country), f = b.from, t = b.to, B = b.pay.ab === 'B' && b.pay.method === 'CARD_EXIMBAY';
      var h = '<div class="booking_detail_div"><table class="table no_line_table"><thead><tr><td>booking confirmation</td></tr></thead><tbody>';
      h += row('booking number', esc(b.booking.bookingNo));
      h += row('ship-to country', esc(cc.name));
      h += row('tracking number', 'Issued after we ship your box');
      h += head('Ship from');
      h += row(f.type === 'coex' ? 'drop-off place' : 'pickup place', esc(f.name) + '<br>' + esc(f.addr));
      h += row(f.type === 'coex' ? 'drop-off time' : 'pickup time', esc(f.date) + '<br>' + esc(f.time));
      h += row('name', esc(f.fname + ' ' + f.lname));
      h += row('mobile', esc(f.dial + ' ' + f.phone));
      h += row('email', esc(f.email));
      if (f.social) h += row('social media', esc(f.social + ': ' + (f.socialId || '')));
      h += head('Ship to');
      h += row('name', esc(t.fname + ' ' + t.lname));
      h += row('mobile', esc(t.dial + ' ' + t.phone));
      if (t.email) h += row('email', esc(t.email));
      h += row('zip code', esc(t.zip));
      h += row('street', esc([t.detail, t.line].filter(Boolean).join(', ')));
      h += row('city', esc(t.city));
      h += row('state', esc(t.state));
      h += head('Package');
      h += row('package dimensions', b.pkg.l + ' x ' + b.pkg.w + ' x ' + b.pkg.h + ' cm');
      h += row('package weight', b.pkg.kg + ' kg', 'charged ' + b.booking.billedKg + ' kg');
      h += row('contents', b.ct.type === 'Gift' ? 'Gift' : 'Merchandise');
      b.ct.items.forEach(function (i, n) {
        h += row('item ' + (n + 1), '<div class="hsCodeWrapper">' +
          '<div class="hsCodeWrapperRow"><div class="hsCodeTitle">product</div><div>' + esc(i.name) + '</div></div>' +
          '<div class="hsCodeWrapperRow"><div class="hsCodeTitle">quantity</div><div>' + i.qty + '</div></div>' +
          '<div class="hsCodeWrapperRow"><div class="hsCodeTitle">total value</div><div>$' + i.value.toLocaleString('en-US') + '</div></div>' +
          '<div class="hsCodeWrapperRow"><div class="hsCodeTitle">total weight</div><div>' + i.weight.toLocaleString('en-US') + ' g</div></div>' +
          '<div class="hsCodeWrapperRow"><div class="hsCodeTitle">origin</div><div>' + esc(i.origin) + '</div></div></div>');
      });
      h += row('insurance amount (KRW)', b.ins.on ? won(b.ins.value) : 'Not added');
      h += head('Payment');
      h += row('paid', won(b.booking.paid), esc(METHOD[b.pay.method]));
      h += row('if weight is higher', B ? 'Charged to saved card' : 'Payment link by email');
      h += row('if parcel is returned', b.ret.who === 'other' ? 'Collected by ' + esc(b.ret.name) + '<br>' + esc(b.ret.phone) : 'I will collect it myself', 'free storage 6 months');
      h += row('status', esc(b.status || 'Booked'));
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
