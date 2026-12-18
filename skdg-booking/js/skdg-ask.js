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
      text: 'The price depends on the destination country and the charged weight of your box. Use the price calculator on this page: pick a country and a box size to see it before you book. Duties and taxes in the destination country are not included.' },
    { k: ['heavier', 'overweight', 'extra charge', 'extra payment', 'weigh more', 'wrong weight', 'additional payment', 'difference'], title: 'If your box is heavier than booked',
      text: 'You pay the estimated price when you book. We weigh and measure your box again before shipping. If it is heavier or larger, the difference is charged before the box ships. Please enter the weight as accurately as you can.' },
    { k: ['pickup', 'pick up', 'pick-up', 'hotel', 'airbnb', 'where can', 'collect my box', 'drop off', 'drop-off', 'coex', 'counter', 'location'], title: 'Pickup and drop-off',
      text: 'We pick up from hotels with a staffed front desk and from Airbnb or other stays anywhere in Korea. For Airbnb, choose an 8, 9 or 10 am meet-up and hand the box to our driver in person. You can also drop it at the Goodlugg Luggage Center in COEX Mall, where a scale and tape are available.' },
    { k: ['how long', 'delivery time', 'when will', 'arrive', 'days', 'how fast'], title: 'Delivery time',
      text: 'Usually 5 to 15 days after we ship, depending on the country. It can take up to 21 business days when customs is slow.' },
    { k: ['track', 'tracking', 'where is my'], title: 'Tracking',
      text: 'We email your tracking number when the box ships. You can also see it in My Page under Bookings.' },
    { k: ['customs', 'duty', 'duties', 'tax', 'vat', 'declaration', 'declare'], title: 'Customs and duties',
      text: 'Our price does not include duties or taxes charged by the destination country. List every item with its real total value and weight. A false declaration can lead to seizure and fines, and no compensation is provided. Some countries have special rules, shown when you pick the country.' },
    { k: ['return', 'returned', 'comes back', 'come back', 'refused', 'storage', 'undeliverable'], title: 'If your parcel comes back',
      text: 'A parcel can be returned if customs refuses it or the address cannot be reached. Goodlugg stores a returned parcel free for up to 6 months. You, or a person you name when booking, can collect it in Korea. Shipping fees are not refunded.' },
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
      if (n.k !== 'service status' && n.k !== 'ID requirement') return;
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
