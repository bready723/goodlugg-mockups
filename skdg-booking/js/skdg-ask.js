/* Shop Korea Deliver Global assistant: answers only about this service.
   1) item + country questions from SKDG.rules (official sources, checked date shown)
   2) process questions from the service knowledge below (same wording as the page). */
(function () {
  var S = window.SKDG, R = S.rules;

  /* keywords for the 25 item categories, same order as SKDG.rules.cats */
  var KEYS = [
    ['cream', 'lotion', 'skincare', 'skin care', 'cosmetic', 'serum', 'toner', 'essence', 'sunscreen', 'cleanser', 'makeup', 'lipstick', 'foundation', 'shampoo'],
    ['sheet mask', 'mask pack', 'face mask', 'masks'],
    ['perfume', 'fragrance', 'cologne', 'diffuser'],
    ['nail polish', 'nail'],
    ['spray', 'aerosol', 'mousse', 'mist'],
    ['hair dye', 'dye', 'perm'],
    ['seaweed', 'gim', 'laver', 'nori'],
    ['ramen', 'ramyeon', 'ramyun', 'noodle'],
    ['kimchi'],
    ['gochujang', 'sauce', 'paste', 'doenjang', 'soy sauce'],
    ['snack', 'candy', 'chocolate', 'cookie', 'confectionery', 'jelly', 'chips'],
    ['tea', 'coffee'],
    ['ginseng'],
    ['supplement', 'vitamin', 'collagen', 'probiotic'],
    ['medicine', 'drug', 'pill', 'painkiller', 'prescription'],
    ['alcohol', 'soju', 'wine', 'beer', 'liquor', 'makgeolli', 'whisky'],
    ['tobacco', 'cigarette', 'vape', 'e-cig', 'iqos', 'heets'],
    ['cloth', 'shirt', 't-shirt', 'hoodie', 'jeans', 'dress', 'jacket', 'coat', 'socks', 'hanbok', 'pants'],
    ['shoe', 'sneaker', 'boots', 'sandal'],
    ['bag', 'wallet', 'accessor', 'belt', 'hat', 'cap', 'scarf', 'sunglasses'],
    ['album', 'k-pop', 'kpop', 'merch', 'book', 'photocard', 'lightstick', 'poster', 'plush', 'toy', 'stationery'],
    ['phone', 'laptop', 'tablet', 'ipad', 'camera', 'earbud', 'airpods', 'watch charger', 'e-reader', 'electronics', 'console', 'massager'],
    ['power bank', 'powerbank', 'battery', 'batteries'],
    ['hair straightener', 'straightener', 'hair dryer', 'curling', 'appliance', 'rice cooker'],
    ['jewelry', 'jewellery', 'watch', 'ring', 'necklace', 'gold', 'silver']
  ];
  var NAMES = ['Skincare and cosmetics', 'Sheet masks', 'Perfume', 'Nail polish', 'Aerosol sprays', 'Hair dye', 'Dried seaweed', 'Instant ramen', 'Kimchi', 'Sauces and pastes',
    'Snacks and sweets', 'Tea and coffee', 'Red ginseng', 'Health supplements', 'Medicine', 'Alcohol', 'Tobacco and e-cigarettes', 'Clothing', 'Shoes', 'Bags and accessories',
    'K-pop albums, merch and books', 'Phones, laptops and tablets', 'Power banks and batteries', 'Plug-in appliances (no battery)', 'Jewelry and watches'];

  /* service knowledge */
  var FAQ = [
    { k: ['how does', 'how do i', 'how it works', 'process', 'steps', 'how to use', 'how to book', 'what is this', 'explain'], title: 'How it works',
      text: '1) Check your price and items, then book online by midnight (Korea time) the day before. 2) Hand over your box at your hotel front desk, meet our driver at your Airbnb, or drop it at our COEX counter. 3) We weigh, measure and ship it by air and email your tracking number. 4) It arrives at your home, usually in 5 to 15 days.' },
    { k: ['price', 'cost', 'how much', 'fee', 'rate', 'cheap', 'expensive'], title: 'Price',
      text: 'The price depends on the destination country and the charged weight of your box. Use the price calculator on this page: pick a country and a box size to see it before you book. Duties and taxes in the destination country are not included, except US import duty, which is added to your final payment.' },
    { k: ['heavier', 'overweight', 'extra charge', 'extra payment', 'weigh more', 'wrong weight', 'additional payment', 'difference'], title: 'If your box is heavier than booked',
      text: 'You pay the estimated price when you book. We weigh and measure your box again before shipping. If it is heavier or larger, the difference is charged before the box ships. Please enter the weight as accurately as you can.' },
    { k: ['pickup', 'pick up', 'pick-up', 'hotel', 'airbnb', 'where can', 'collect my box', 'drop off', 'drop-off', 'coex', 'counter', 'location'], title: 'Pickup and drop-off',
      text: 'We pick up from hotels with a staffed front desk and from Airbnb or other stays anywhere in Korea. For Airbnb, choose an 8, 9 or 10 am meet-up and hand the box to our driver in person. You can also drop it at the Goodlugg Luggage Center in COEX Mall, where a scale and tape are available.' },
    { k: ['how long', 'delivery time', 'when will', 'arrive', 'days', 'how fast'], title: 'Delivery time',
      text: 'Usually 5 to 15 days after we ship, depending on the country. It can take up to 21 business days when customs is slow.' },
    { k: ['track', 'tracking', 'where is my'], title: 'Tracking',
      text: 'We email your tracking number when the box ships. You can also see it in My Page under Bookings.' },
    { k: ['tax refund', 'tax-free', 'tax free', 'vat refund', 'instant refund', 'immediate refund', 'downtown refund', 'tax back'], title: 'Tax refund items',
      text: 'Items with no tax refund, or with an instant refund at the store, can be shipped. Items you plan to claim at the airport or a downtown refund booth cannot: that refund needs you to show the items at customs when you leave Korea, and a shipped box cannot be shown. Keep those items with you. You confirm this when you check the prohibited items.' },
    { k: ['customs', 'duty', 'duties', 'tax', 'vat', 'declaration', 'declare'], title: 'Customs and duties',
      text: 'Our price does not include duties or taxes charged by the destination country, except the United States: Korea Post collects US import duty when the box is sent, so we add it to your final payment and the receiver pays nothing on delivery. List every item with its real total value and weight. A false declaration can lead to seizure and fines, and no compensation is provided. Some countries have special rules, shown when you pick the country.' },
    { k: ['return', 'returned', 'comes back', 'come back', 'refused', 'storage', 'undeliverable'], title: 'If your parcel comes back',
      text: 'A parcel can be returned if customs refuses it or the address cannot be reached. The return shipping cost is paid by the sender. Goodlugg stores a returned parcel free for up to 6 months. You, or a person you name when booking, can collect it in Korea. Shipping fees are not refunded.' },
    { k: ['cancel', 'refund', 'change my booking', 'reschedule', 'modify'], title: 'Change and cancellation',
      text: 'Free change or cancellation until midnight (Korea time) the day before pickup. After we ship your box, it cannot be cancelled.' },
    { k: ['insurance', 'insure', 'lost', 'damage', 'broken', 'compensation'], title: 'Insurance',
      text: 'You can add shipping insurance when booking, in countries where Korea Post offers it. It covers loss or damage in transit, not customs seizure or prohibited items. Without insurance, compensation follows the Korea Post EMS standard limit.' },
    { k: ['max weight', 'maximum', 'weight limit', 'how heavy', 'size limit', 'how big', 'how many boxes', 'kg'], title: 'Weight and size limits',
      text: 'Up to 30 kg per box for most countries (20 kg for Australia). A large but light box is charged by size: Length x Width x Height (cm) / 6,000 = kg. One box per booking in this version.' },
    { k: ['pack', 'packing', 'box', 'tape', 'wrap'], title: 'Packing',
      text: 'Pack your items in a sturdy box, close it with tape and write your booking number on it. Wrap fragile items well. Boxes and tape are available at the COEX counter.' },
    { k: ['pay', 'payment', 'card', 'paypal', 'alipay', 'wechat', 'unionpay'], title: 'Payment',
      text: 'You can pay by international card, PayPal, UnionPay, WeChat Pay or Alipay+ when you book.' },
    { k: ['prohibited', 'not allowed', 'cannot ship', "can't ship", 'banned', 'forbidden', 'restricted'], title: 'What you cannot ship',
      text: 'By air mail from Korea: perfume and aerosol sprays, anything with a lithium battery (phones, laptops, power banks), lighters and other flammables, and food that can spoil or leak. Type an item name to check your country.' },
    { k: ['contact', 'help', 'human', 'agent', 'kakao', 'whatsapp', 'talk to'], title: 'Contact us',
      text: 'Chat with us on KakaoTalk (ID: goodlugg) or WhatsApp, or email have@goodlugg.com.' }
  ];

  function findCat(q) {
    var best = -1, len = 0;
    KEYS.forEach(function (list, i) {
      list.forEach(function (k) { if (q.indexOf(k) >= 0 && k.length > len) { best = i; len = k.length; } });
    });
    return best;
  }
  function findFaq(q) {
    var best = null, len = 0;
    FAQ.forEach(function (f) { f.k.forEach(function (k) { if (q.indexOf(k) >= 0 && k.length > len) { best = f; len = k.length; } }); });
    return best;
  }

  /* closed = Korea Post EMS is not available to this country right now */
  S.countryStatus = function (code) {
    var c = R.countries[code];
    if (!c) return { closed: false, notes: [] };
    var closed = c.status === 'SUSPENDED' || c.status === 'NOT_OFFERED';
    /* drop lines that only say "open" or "no ID needed": they are not useful to a customer */
    var notes = [];
    c.notes.forEach(function (n) {
      /* shown: what the customer must act on. Hidden: duty amounts (de minimis) and paperwork our staff prepare (documents) */
      if (n.k !== 'service status' && n.k !== 'ID requirement' && n.k !== 'strict bans') return;
      var t = n.t.replace(/^IMPORTANT:\s*/, '');
      if (/^EMS acceptance is open/.test(t)) return;
      t = t.replace(/^No [^.]*\.\s*/, '').replace(/^(SUSPENDED|OPEN)\.\s*/, '');
      if (t) notes.push({ k: n.k, t: t, u: n.u });
    });
    return { closed: closed, status: c.status, notes: notes, all: c.notes };
  };

  S.notesHtml = function (code, first) {
    var c = S.country(code), cs = S.countryStatus(code), li = function (n) { return '<li>' + S.esc(n.t) + '</li>'; };
    if (!cs.notes.length) return '';
    var head = cs.notes.slice(0, first), rest = cs.notes.slice(first);
    return '<div class="skdg-notes-title">📍 Good to know for ' + S.esc(c.name) + '</div><ul>' + head.map(li).join('') + '</ul>' +
      (rest.length ? '<details><summary>' + rest.length + ' more</summary><ul>' + rest.map(li).join('') + '</ul></details>' : '') +
      '<div class="skdg-verdict-src">Source: Korea Post and official customs pages / checked ' + R.checked + '</div>';
  };

  S.ask = function (query, code) {
    var q = String(query || '').toLowerCase().trim(), c = S.country(code), cs = S.countryStatus(code);
    var cat = findCat(q), faq = findFaq(q);
    var askedItem = /can i (ship|send)|allowed|ok to (ship|send)/.test(q);
    if (faq && (cat < 0 || (!askedItem && faq.k.some(function (k) { return q.indexOf(k) >= 0 && k.length > 6; })))) {
      return { verdict: 'info', title: faq.title, text: faq.text, source: 'Shop Korea Deliver Global service guide' };
    }
    if (cat < 0) {
      return { verdict: 'unknown', title: 'We are not sure yet', text: 'We could not match this to our list. Please ask our team before you pack it.' };
    }
    var name = NAMES[cat] + ' to ' + c.name;
    if (cs.closed) {
      return { verdict: 'no', title: 'Shipping to ' + c.name + ' is not available now', q: name, text: cs.notes[0] ? cs.notes[0].t : 'Korea Post EMS does not currently accept parcels to this country.', source: 'Korea Post', checked: R.checked };
    }
    var o = R.origin[cat], d = R.countries[code].items[cat];
    var out = { q: name, checked: R.checked };
    if (o.v === 'no') { out.verdict = 'no'; out.title = 'Cannot be shipped'; out.text = o.t; out.source = o.s; return out; }
    if (d.v === 'no') { out.verdict = 'no'; out.title = 'Cannot be shipped to ' + c.name; out.text = d.t; out.source = d.s; return out; }
    if (d.v === 'unknown') {
      out.verdict = 'unknown'; out.title = 'Please check with us first';
      out.text = (o.v === 'unknown' ? '' : 'From Korea: ' + o.t + ' ') + 'We have not confirmed the import rule in ' + c.name + ' for this item yet.';
      out.source = o.s || ''; return out;
    }
    if (o.v === 'cond' || d.v === 'cond' || o.v === 'unknown') {
      out.verdict = 'cond'; out.title = 'Allowed with conditions';
      var parts = [];
      if (d.v === 'cond' || d.t) parts.push(c.name + ': ' + d.t);
      if (o.v === 'cond') parts.push('From Korea: ' + o.t);
      out.text = parts.join(' '); out.source = [d.s, o.v === 'cond' ? o.s : ''].filter(Boolean).join(' / '); return out;
    }
    out.verdict = 'ok'; out.title = 'You can ship this'; out.text = d.t || o.t || 'No special restriction found for this item.'; out.source = d.s || o.s; return out;
  };
})();

/* ---------- readable country notes + assistant panel (opens over any page) ---------- */
(function () {
  var S = window.SKDG, R = S.rules, esc = function (s) { return S.esc(s); };
  var RED = /not accept|does not accept|suspend|prohibit|cannot|refus|barred|only when|returns? |destroy|not sendable|not offered|mandatory|must /i;
  var LABEL = { 'de minimis': 'Duty and tax', 'ID requirement': 'Address and ID' };
  function emph(t) {
    /* bold the figures a customer must not miss: money, percent, weight, dates */
    return esc(t).replace(/(\d[\d,.]*\s?(?:USD|EUR|GBP|AUD|CAD|JPY|CNY|SGD|THB|kg|%|days?|months?|weeks?)|\b20\d\d-\d\d-\d\d\b)/g, '<b>$1</b>');
  }
  function split(t) {
    var m = /^(.*?[.!?])\s+(.*)$/.exec(t);
    return m ? [m[1], m[2]] : [t, ''];
  }
  S.notesHtml = function (code, first) {
    var c = S.country(code), cs = S.countryStatus(code);
    if (!cs.notes.length) return '';
    var notes = cs.notes.map(function (n) {
      var red = n.k === 'strict bans' || (n.k === 'service status' && RED.test(n.t));
      return { red: red, label: red ? 'Restriction' : (LABEL[n.k] || 'Service'), t: n.t };
    }).sort(function (a, b) { return (b.red ? 1 : 0) - (a.red ? 1 : 0); });
    function li(n, full) {
      var p = split(n.t);
      return '<li class="' + (n.red ? 'red' : '') + '"><span class="skdg-note-tag">' + n.label + '</span>' +
        '<span class="skdg-note-main">' + emph(p[0]) + '</span>' + (full && p[1] ? ' <span class="skdg-note-rest">' + emph(p[1]) + '</span>' : '') + '</li>';
    }
    if (first === 0) {
      /* collapsed: one line, tap to open */
      var reds = notes.filter(function (x) { return x.red; }).length;
      return '<details class="skdg-notes-fold"><summary><span>📍 Good to know for ' + esc(c.name) + '</span>' +
        (reds ? '<span class="skdg-notes-count">' + reds + (reds > 1 ? ' restrictions' : ' restriction') + '</span>' : '') +
        '<span class="skdg-notes-view">View</span><span class="skdg-notes-x" aria-label="Close">&#10005;</span></summary>' +
        '<ul class="skdg-notes-list">' + notes.map(function (x) { return li(x, true); }).join('') + '</ul>' +
        '<div class="skdg-verdict-src">Source: Korea Post and official customs pages / checked ' + R.checked + '</div></details>';
    }
    var n = first || 3;
    return '<div class="skdg-notes-title">📍 Good to know for ' + esc(c.name) + '</div>' +
      '<ul class="skdg-notes-list">' + notes.slice(0, n).map(function (x) { return li(x, false); }).join('') + '</ul>' +
      '<details><summary>Read the full details (' + notes.length + ')</summary><ul class="skdg-notes-list">' + notes.map(function (x) { return li(x, true); }).join('') + '</ul>' +
      '<div class="skdg-verdict-src">Source: Korea Post and official customs pages / checked ' + R.checked + '</div></details>';
  };

  var MARK = { ok: '○', cond: '△', no: '✕', unknown: '?', info: 'i' };
  S.verdictHtml = function (r) {
    return '<div class="skdg-verdict ' + r.verdict + '"><div class="skdg-verdict-head"><span class="skdg-verdict-mark" aria-hidden="true">' + MARK[r.verdict] + '</span>' +
      '<span>' + esc(r.title) + '</span></div>' +
      (r.q ? '<div class="skdg-verdict-q">' + esc(r.q) + '</div>' : '') +
      '<div class="skdg-verdict-text">' + emph(r.text) + '</div>' +
      (r.source ? '<div class="skdg-verdict-src">Source: ' + esc(r.source) + (r.checked ? ' / checked ' + r.checked : '') + '</div>' : '') +
      (r.verdict === 'unknown' ? '<a class="skdg-verdict-link" href="#customer">Ask our team on chat</a>' : '') + '</div>';
  };

  var panel = null, code = 'US';
  function build() {
    var el = document.createElement('div');
    el.className = 'skdg-askp-overlay';
    el.innerHTML =
      '<div class="skdg-askp" role="dialog" aria-modal="true" aria-label="Ask Goodlugg AI">' +
      '<div class="skdg-askp-head"><div class="sparkle-icon"></div><div class="skdg-askp-title"><div class="brand-text">Ask <span class="brand-bold">Goodlugg AI</span><span class="beta-badge">BETA</span></div></div>' +
      '<button type="button" class="skdg-askp-x" aria-label="Close">&#10005;</button></div>' +
      '<div class="skdg-askp-body">' +
      '<div class="skdg-askp-country"><label for="skdg-askp-sel">Shipping to</label><select id="skdg-askp-sel"></select></div>' +
      '<div class="skdg-askp-log" aria-live="polite"><div class="skdg-askp-hello">Hi! I\'m Ask Goodlugg AI for <b>Shop Korea Deliver Global</b>.<br>Ask how it works, what it costs, or whether an item can go to your country.</div>' +
      '<div class="skdg-askp-chips"></div></div></div>' +
      '<div class="skdg-askp-foot"><div class="skdg-askp-input"><input type="text" placeholder="Ask a question or type an item" aria-label="Question or item" autocomplete="off" /><button type="button" aria-label="Send">&#8593;</button></div>' +
      '<p class="skdg-ai-disclaimer">For guidance only. Final decisions are made by Korea Post and destination customs.</p></div></div>';
    document.body.appendChild(el);
    var sel = el.querySelector('select'), input = el.querySelector('.skdg-askp-input input'), log = el.querySelector('.skdg-askp-log');
    sel.innerHTML = S.countries.map(function (c) { return '<option value="' + c.code + '">' + c.flag + ' ' + esc(c.name) + '</option>'; }).join('');
    el.querySelector('.skdg-askp-chips').innerHTML = ['How does it work?', 'What if my box is heavier?', 'Can I cancel?', 'Face cream', 'Power bank', 'Kimchi'].map(function (t) {
      return '<button type="button" class="skdg-chip askai-suggest-btn">' + t + '</button>';
    }).join('');
    function ask(q) {
      q = (q || input.value).trim();
      if (!q) { input.focus(); return; }
      var r = S.ask(q, sel.value);
      log.insertAdjacentHTML('beforeend', '<div class="skdg-askp-me">' + esc(q) + '</div>' + S.verdictHtml(r));
      input.value = '';
      var body = el.querySelector('.skdg-askp-body'); body.scrollTop = body.scrollHeight;
    }
    function close() { el.classList.remove('open'); document.body.style.overflow = ''; document.body.classList.remove('skdg-ask-open'); }
    el.querySelector('.skdg-askp-x').addEventListener('click', close);
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && el.classList.contains('open')) close(); });
    el.querySelector('.skdg-askp-input button').addEventListener('click', function () { ask(); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(); });
    Array.prototype.forEach.call(el.querySelectorAll('.skdg-chip'), function (b) { b.addEventListener('click', function () { ask(b.textContent); }); });
    return { el: el, sel: sel, input: input, ask: ask };
  }
  /* S.askPanel({ country: 'US', q: 'face cream' }) */
  S.askPanel = function (o) {
    o = o || {};
    if (!panel) panel = build();
    var st = S.load();
    code = o.country || (st.pkg && st.pkg.country) || code;
    panel.sel.value = code;
    panel.el.classList.add('open'); document.body.classList.add('skdg-ask-open');
    if (window.innerWidth < 768) document.body.style.overflow = 'hidden';
    if (o.q) panel.ask(o.q); else setTimeout(function () { panel.input.focus(); }, 50);
  };
})();
