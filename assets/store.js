/* ==========================================================================
   EliteHooper — Storefront Engine
   Renders home / shop / product pages from EliteData, plus cart, drawers,
   and the psychology widgets (countdown, sales proof, live viewers).
   ========================================================================== */
(function () {
  'use strict';

  var D = window.EliteData;
  var store = D.load();
  var S = store.settings;
  var CART_KEY = 'elitehooper_cart_v1';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------- helpers ----------------------------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return S.currency + Number(n).toLocaleString('he-IL'); }
  function product(id) { return store.products.filter(function (p) { return p.id === id; })[0]; }
  function category(id) { return store.categories.filter(function (c) { return c.id === id; })[0]; }
  function qs(name) { return new URLSearchParams(location.search).get(name); }

  var ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    arrowDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
    arrowL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    arrowR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.27a8.17 8.17 0 004.79 1.53V7.37a4.85 4.85 0 01-1.02-.68z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>'
  };

  function stars(n) {
    n = Math.round(n || 5);
    var out = '';
    for (var i = 0; i < 5; i++) out += '<svg class="t-star" style="width:14px;height:14px;fill:' + (i < n ? '#F59E0B' : '#D8D5CF') + '" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    return out;
  }

  /* --------------------------- theme vars ---------------------------- */
  function applyTheme() {
    var r = document.documentElement.style;
    r.setProperty('--accent', S.accent);
    r.setProperty('--accent-dark', S.accentDark || S.accent);
    r.setProperty('--fg', S.ink);
    r.setProperty('--bg', S.paper);
    if (S.metaTitle) document.title = S.metaTitle;
  }

  function logoHTML() {
    return '<span class="logo">' + esc(S.brandFirst) + '<span>' + esc(S.brandSecond) + '</span><sup>' + esc(S.brandTm || '') + '</sup></span>';
  }

  /* --------------------------- shared chrome ------------------------- */
  function renderChrome() {
    // Announcement bar
    var ann = $('#ann-bar');
    if (ann) {
      ann.innerHTML = store.announcements.map(function (t, i) {
        return '<div class="ann-slide' + (i === 0 ? ' active' : '') + '"><span class="ann-dot"></span>' + esc(t) + '<span class="ann-dot"></span></div>';
      }).join('');
    }

    // Urgency timer
    var urg = $('#urgency-bar');
    if (urg) {
      if (!store.urgency.enabled) { urg.remove(); }
      else {
        urg.innerHTML =
          '<div class="urgency-inner"><span class="urgency-label">' + esc(store.urgency.label) + '</span>' +
          '<div class="timer-wrap">' +
          unitHTML('d', 'ימים') + '<span class="t-sep">:</span>' +
          unitHTML('h', 'שעות') + '<span class="t-sep">:</span>' +
          unitHTML('m', 'דקות') + '<span class="t-sep">:</span>' +
          unitHTML('s', 'שניות') +
          '</div></div>';
      }
    }

    // Header
    var hdr = $('#site-header');
    if (hdr) {
      var nav = '<a href="shop.html?sort=new" class="nav-a">חדש</a>' +
        store.categories.map(function (c) {
          return '<a href="shop.html?cat=' + encodeURIComponent(c.id) + '" class="nav-a">' + esc(c.name) + '</a>';
        }).join('') +
        '<a href="shop.html?filter=sale" class="nav-a sale">מבצע</a>';
      hdr.innerHTML =
        '<div class="hdr">' +
          '<nav class="hdr-nav" aria-label="ניווט ראשי">' + nav + '</nav>' +
          '<a href="index.html" class="hdr-logo" style="display:flex;justify-content:center" aria-label="דף בית">' + logoHTML() + '</a>' +
          '<div class="hdr-right">' +
            '<button class="burger icon-btn" id="burger-btn" aria-label="תפריט">' + ICON.menu + '</button>' +
            '<button class="icon-btn" aria-label="חיפוש">' + ICON.search + '</button>' +
            '<button class="icon-btn" aria-label="חשבון">' + ICON.user + '</button>' +
            '<button class="icon-btn" id="cart-open-btn" aria-label="עגלת קניות">' + ICON.cart +
              '<span class="cbadge" id="cart-badge">0</span></button>' +
          '</div>' +
        '</div>';
    }

    // Footer
    var ft = $('#site-footer');
    if (ft) {
      var quick = '<a href="shop.html?sort=new" class="f-link">חדש בחנות</a>' +
        store.categories.map(function (c) { return '<a href="shop.html?cat=' + encodeURIComponent(c.id) + '" class="f-link">' + esc(c.name) + '</a>'; }).join('') +
        '<a href="shop.html?filter=sale" class="f-link red">מבצע 🔥</a>';
      var service = store.footer.service.map(function (l) { return '<a href="' + esc(l.url) + '" class="f-link">' + esc(l.text) + '</a>'; }).join('');
      ft.innerHTML =
        '<div class="footer-grid">' +
          '<div><div class="f-logo">' + esc(S.brandFirst) + '<span>' + esc(S.brandSecond) + '</span>' + esc(S.brandTm || '') + '</div>' +
            '<p class="f-tagline">' + esc(store.footer.tagline) + '</p>' +
            '<div class="socials">' +
              soc('instagram', store.social.instagram) + soc('tiktok', store.social.tiktok) + soc('facebook', store.social.facebook) +
            '</div></div>' +
          '<div><p class="f-col-title">ניווט מהיר</p><div class="f-links">' + quick + '</div></div>' +
          '<div><p class="f-col-title">שירות לקוחות</p><div class="f-links">' + service + '</div></div>' +
          '<div><p class="f-col-title">הישאר מעודכן</p>' +
            '<p style="font-size:.88rem;color:rgba(245,245,240,.4);margin-bottom:14px;line-height:1.65">קבל גישה ראשונה למבצעים ולמוצרים החדשים.</p>' +
            '<div class="nl-form" style="max-width:none"><input type="email" class="nl-input" placeholder="האימייל שלך" style="padding:11px 14px"><button class="btn btn-primary btn-sm" onclick="EliteStore.subscribe(this)">הצטרף</button></div>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom"><p class="f-copy">' + esc(store.footer.copyright) + '</p>' +
          '<div class="f-legal"><a href="#">מדיניות פרטיות</a><a href="#">תנאי שימוש</a></div></div>';
    }

    buildDrawers();
    wireChrome();
    renderCart();
  }

  function unitHTML(k, lbl) {
    return '<div class="t-unit"><div class="t-digits"><span class="t-dig" id="' + k + '0">0</span><span class="t-dig" id="' + k + '1">0</span></div><span class="t-lbl">' + lbl + '</span></div>';
  }
  function soc(net, url) { return '<a href="' + esc(url || '#') + '" class="soc-a" aria-label="' + net + '" target="_blank" rel="noopener">' + ICON[net] + '</a>'; }

  function buildDrawers() {
    if ($('#cart-dr')) return;
    var frag = el(
      '<div>' +
      '<div class="cart-ov" id="cart-ov"></div>' +
      '<aside class="cart-dr" id="cart-dr" role="dialog" aria-modal="true" aria-label="עגלת קניות">' +
        '<div class="cart-hdr"><div style="display:flex;align-items:center;gap:8px"><span class="cart-ttl">עגלת קניות</span><span id="cart-count-lbl" style="font-family:var(--head);font-size:.8rem;font-weight:700;color:var(--gray)"></span></div>' +
          '<button class="icon-btn" id="cart-close" style="color:var(--fg)" aria-label="סגור">' + ICON.close + '</button></div>' +
        '<div class="ship-bar" id="ship-bar"></div>' +
        '<div class="cart-items" id="cart-items"></div>' +
        '<div class="cart-ftr" id="cart-ftr"></div>' +
      '</aside>' +
      '<div class="qb-ov" id="qb-ov"></div>' +
      '<aside class="qb-dr" id="qb-dr" role="dialog" aria-modal="true"><div class="qb-hdr"><span class="qb-ttl">קנייה מהירה</span>' +
        '<button class="icon-btn" id="qb-close" style="color:var(--fg)" aria-label="סגור">' + ICON.close + '</button></div>' +
        '<div class="qb-body" id="qb-body"></div>' +
        '<div class="qb-ftr"><button class="btn btn-primary btn-full btn-lg" id="qb-add">הוסף לעגלה</button><a href="#" class="qb-view" id="qb-view">לדף המוצר המלא</a></div>' +
      '</aside>' +
      '<div class="mmenu" id="mmenu"></div>' +
      '</div>'
    );
    document.body.appendChild(frag);

    // Mobile menu content
    $('#mmenu').innerHTML =
      '<div class="mmenu-top">' + logoHTML() + '<button class="icon-btn" id="mmenu-close" style="color:var(--bg)">' + ICON.close + '</button></div>' +
      '<a href="shop.html?sort=new" class="m-nav">חדש</a>' +
      store.categories.map(function (c) { return '<a href="shop.html?cat=' + encodeURIComponent(c.id) + '" class="m-nav">' + esc(c.name) + '</a>'; }).join('') +
      '<a href="shop.html?filter=sale" class="m-nav sale">מבצע</a>';
  }

  /* ------------------------------ cart ------------------------------- */
  function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } }
  function setCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} renderCart(); }
  function cartCount() { return getCart().reduce(function (s, i) { return s + i.qty; }, 0); }
  function cartTotal() { return getCart().reduce(function (s, i) { var p = product(i.id); return s + (p ? p.price * i.qty : 0); }, 0); }

  function addToCart(id, size, color, qty) {
    var c = getCart();
    var key = id + '|' + (size || '') + '|' + (color || '');
    var found = c.filter(function (i) { return i.key === key; })[0];
    if (found) found.qty += (qty || 1);
    else c.push({ key: key, id: id, size: size || '', color: color || '', qty: qty || 1 });
    setCart(c);
    var badge = $('#cart-badge');
    if (badge) { badge.classList.add('bounce'); setTimeout(function () { badge.classList.remove('bounce'); }, 400); }
  }
  function changeQty(key, delta) {
    var c = getCart();
    c.forEach(function (i) { if (i.key === key) i.qty += delta; });
    c = c.filter(function (i) { return i.qty > 0; });
    setCart(c);
  }
  function removeItem(key) { setCart(getCart().filter(function (i) { return i.key !== key; })); }

  function renderCart() {
    var badge = $('#cart-badge'); if (badge) badge.textContent = cartCount();
    var items = $('#cart-items'); if (!items) return;
    var c = getCart();
    $('#cart-count-lbl').textContent = '(' + cartCount() + ' פריטים)';

    if (!c.length) {
      items.innerHTML = '<div class="cart-empty">' + ICON.bag + '<p style="font-family:var(--head);font-weight:700;margin-bottom:6px">העגלה ריקה</p><p style="font-size:.86rem">הוסף מוצרים כדי להתחיל</p></div>';
      $('#ship-bar').style.display = 'none';
      $('#cart-ftr').innerHTML = '<a href="shop.html" class="btn btn-primary btn-full btn-lg" style="display:flex">לחנות</a>';
      return;
    }
    $('#ship-bar').style.display = '';
    items.innerHTML = c.map(function (i) {
      var p = product(i.id); if (!p) return '';
      var meta = [i.size ? 'מידה: ' + i.size : '', i.color].filter(Boolean).join(' | ');
      return '<div class="citem"><img class="citem-img" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy">' +
        '<div><p class="citem-name">' + esc(p.name) + '</p><p class="citem-meta">' + esc(meta) + '</p>' +
        '<div class="citem-row"><div class="qty-ctrl">' +
          '<button class="qty-btn" data-dec="' + i.key + '">−</button><span class="qty-v">' + i.qty + '</span><button class="qty-btn" data-inc="' + i.key + '">+</button></div>' +
        '<span class="citem-price">' + money(p.price * i.qty) + '</span>' +
        '<button class="crem" data-rem="' + i.key + '">הסר</button></div></div></div>';
    }).join('');

    // Free shipping progress
    var thr = S.freeShipThreshold, tot = cartTotal();
    var remain = Math.max(0, thr - tot);
    $('#ship-bar').innerHTML = remain > 0
      ? '<p class="ship-text">עוד <strong>' + money(remain) + '</strong> למשלוח חינם</p><div class="ship-track"><div class="ship-fill" style="width:' + Math.min(100, tot / thr * 100) + '%"></div></div>'
      : '<p class="ship-text">🎉 יש לך <strong>משלוח חינם!</strong></p><div class="ship-track"><div class="ship-fill" style="width:100%"></div></div>';

    $('#cart-ftr').innerHTML =
      '<div class="cart-tot-row"><span class="cart-tot-lbl">סיכום ביניים</span><span class="cart-tot-val">' + money(tot) + '</span></div>' +
      '<p class="cart-note">מחירי משלוח ומסים מחושבים בקופה</p>' +
      '<button class="btn btn-primary btn-full btn-lg" id="checkout-btn" style="margin-bottom:8px">לתשלום</button>' +
      '<button class="btn btn-outline btn-full" id="cart-continue">המשך בקניות</button>';

    // wire cart item buttons
    $all('[data-inc]', items).forEach(function (b) { b.onclick = function () { changeQty(b.getAttribute('data-inc'), 1); }; });
    $all('[data-dec]', items).forEach(function (b) { b.onclick = function () { changeQty(b.getAttribute('data-dec'), -1); }; });
    $all('[data-rem]', items).forEach(function (b) { b.onclick = function () { removeItem(b.getAttribute('data-rem')); }; });
    $('#checkout-btn').onclick = checkout;
    $('#cart-continue').onclick = closeCart;
  }

  function checkout() {
    var c = getCart(); if (!c.length) return;
    if (S.whatsapp) {
      var lines = c.map(function (i) {
        var p = product(i.id);
        return '• ' + p.name + (i.size ? ' | מידה ' + i.size : '') + (i.color ? ' | ' + i.color : '') + ' × ' + i.qty + ' — ' + money(p.price * i.qty);
      });
      var msg = 'שלום! אני רוצה להזמין:\n' + lines.join('\n') + '\n\nסה"כ: ' + money(cartTotal());
      window.open('https://wa.me/' + S.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg), '_blank');
    } else {
      toast('הקופה תחובר לספק תשלומים / וואטסאפ מתוך האדמין', true);
    }
  }

  /* ------------------------------ drawers open/close ------------------ */
  function openCart() { $('#cart-dr').classList.add('open'); $('#cart-ov').classList.add('open'); lock(true); }
  function closeCart() { $('#cart-dr').classList.remove('open'); $('#cart-ov').classList.remove('open'); lock(false); }
  function closeQB() { $('#qb-dr').classList.remove('open'); $('#qb-ov').classList.remove('open'); lock(false); }
  function lock(on) { document.body.style.overflow = on ? 'hidden' : ''; }

  var qbState = { id: null, size: '', color: '' };
  function openQB(id) {
    var p = product(id); if (!p) return;
    qbState = { id: id, size: p.sizes[0] || '', color: (p.colors[0] || {}).name || '' };
    var priceHTML = p.compareAt
      ? '<span class="p-sale">' + money(p.price) + '</span><span class="p-was">' + money(p.compareAt) + '</span>'
      : money(p.price);
    $('#qb-body').innerHTML =
      '<div class="qb-prod-row"><div class="qb-thumb"><img src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '"></div>' +
        '<div><div class="qb-pname">' + esc(p.name) + '</div><div class="qb-price">' + priceHTML + '</div>' +
        '<div class="pcard-rating" style="margin-top:8px"><span class="stars">' + stars(p.rating) + '</span> ' + p.reviews + ' ביקורות</div></div></div>' +
      (p.colors.length ? '<p class="opt-lbl">צבע</p><div class="swatches" id="qb-sw" style="margin-bottom:18px">' +
        p.colors.map(function (col, i) { return '<div class="sw' + (i === 0 ? ' on' : '') + '" data-color="' + esc(col.name) + '" title="' + esc(col.name) + '" style="width:26px;height:26px;background:' + esc(col.hex) + (col.hex.toLowerCase() === '#ffffff' ? ';border:1px solid #ccc' : '') + '"></div>'; }).join('') + '</div>' : '') +
      '<p class="opt-lbl">בחר מידה</p><div class="size-grid" id="qb-sizes">' +
        p.sizes.map(function (s, i) { return '<button class="sz-btn' + (i === 0 ? ' on' : '') + '" data-size="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>' +
      (p.stock <= 10 ? '<p class="stock-lbl" style="margin-top:4px">⚡ נותרו רק ' + p.stock + ' במלאי!</p>' : '');

    $all('#qb-sizes .sz-btn').forEach(function (b) { b.onclick = function () {
      $all('#qb-sizes .sz-btn').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); qbState.size = b.getAttribute('data-size'); }; });
    $all('#qb-sw .sw').forEach(function (b) { b.onclick = function () {
      $all('#qb-sw .sw').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); qbState.color = b.getAttribute('data-color'); }; });
    $('#qb-view').href = 'product.html?id=' + encodeURIComponent(id);
    $('#qb-add').onclick = function () { addToCart(qbState.id, qbState.size, qbState.color, 1); closeQB(); setTimeout(openCart, 220); };

    $('#qb-dr').classList.add('open'); $('#qb-ov').classList.add('open'); lock(true);
  }

  function wireChrome() {
    on('#cart-open-btn', openCart); on('#cart-close', closeCart); on('#cart-ov', closeCart);
    on('#qb-close', closeQB); on('#qb-ov', closeQB);
    on('#burger-btn', function () { $('#mmenu').classList.add('open'); lock(true); });
    on('#mmenu-close', function () { $('#mmenu').classList.remove('open'); lock(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeCart(); closeQB(); closePopup(); $('#mmenu').classList.remove('open'); lock(false); } });
    // header scroll state
    var hdr = $('#site-header');
    if (hdr) {
      var transparent = hdr.classList.contains('transparent');
      window.addEventListener('scroll', function () { hdr.classList.toggle('scrolled', window.scrollY > 55); }, { passive: true });
      if (!transparent) hdr.classList.add('scrolled');
    }
  }
  function on(sel, fn) { var e = $(sel); if (e) e.addEventListener('click', fn); }

  /* --------------------------- product card -------------------------- */
  function productCard(p) {
    var badge = p.badge === 'sale' ? '<span class="badge b-sale">-' + Math.round((1 - p.price / p.compareAt) * 100) + '%</span>'
      : p.badge === 'new' ? '<span class="badge b-new">חדש</span>'
      : p.badge === 'hot' ? '<span class="badge b-hot">🔥 חם</span>' : '';
    var priceHTML = p.compareAt
      ? '<span class="price p-sale">' + money(p.price) + '</span><span class="p-was">' + money(p.compareAt) + '</span>'
      : '<span class="price">' + money(p.price) + '</span>';
    var sw = p.colors.slice(0, 4).map(function (c, i) { return '<div class="sw' + (i === 0 ? ' on' : '') + '" style="background:' + esc(c.hex) + (c.hex.toLowerCase() === '#ffffff' ? ';border:1px solid #ccc' : '') + '" title="' + esc(c.name) + '"></div>'; }).join('');
    var stock = p.stock <= 10 ? '<div class="pcard-stock"><div class="stock-track"><div class="stock-fill" style="width:' + Math.max(12, p.stock * 8) + '%"></div></div><p class="stock-lbl">נותרו ' + p.stock + ' במלאי</p></div>' : '';
    var card = el(
      '<article class="pcard" data-id="' + esc(p.id) + '">' +
        '<div class="pcard-media">' +
          (badge ? '<div class="pcard-badges">' + badge + '</div>' : '') +
          '<img class="pcard-img pcard-img-main" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy">' +
          (p.images[1] ? '<img class="pcard-img pcard-img-alt" src="' + esc(p.images[1]) + '" alt="" loading="lazy">' : '') +
          '<div class="pcard-qb"><button class="qb-btn" data-qb="' + esc(p.id) + '">קנייה מהירה</button></div>' +
        '</div>' +
        '<div class="pcard-info">' +
          (sw ? '<div class="swatches">' + sw + '</div>' : '') +
          '<div class="pcard-rating"><span class="stars">' + stars(p.rating) + '</span><span>' + p.rating.toFixed(1) + ' (' + p.reviews + ')</span></div>' +
          '<h3 class="pcard-name">' + esc(p.name) + '</h3>' +
          '<div class="pcard-price">' + priceHTML + '</div>' + stock +
        '</div>' +
      '</article>'
    );
    card.addEventListener('click', function (e) {
      if (e.target.closest('[data-qb]')) { e.stopPropagation(); openQB(p.id); return; }
      location.href = 'product.html?id=' + encodeURIComponent(p.id);
    });
    return card;
  }

  /* ----------------------------- HOME -------------------------------- */
  function renderHome() {
    var main = $('#page');
    var h = store.hero;
    var frag = document.createDocumentFragment();

    // Hero
    frag.appendChild(el(
      '<section class="hero"><img class="hero-bg-img" src="' + esc(h.image) + '" alt="" fetchpriority="high">' +
      '<div class="hero-overlay"></div><div class="hero-accent-line"></div>' +
      '<div class="hero-content"><div class="hero-inner">' +
        '<p class="hero-eyebrow">' + esc(h.eyebrow) + '</p>' +
        '<h1 class="hero-h1">' + esc(h.titleLine1) + '<br>' + h.titleLine2 + '</h1>' +
        '<p class="hero-sub">' + esc(h.subtitle) + '</p>' +
        '<div class="hero-actions"><a href="' + esc(h.ctaPrimaryUrl) + '" class="btn btn-primary btn-lg">' + esc(h.ctaPrimaryText) + '</a>' +
          '<a href="' + esc(h.ctaSecondaryUrl) + '" class="btn btn-ghost btn-lg">' + esc(h.ctaSecondaryText) + '</a></div>' +
      '</div></div>' +
      '<div class="hero-stats">' + h.stats.map(function (s, i) { return (i ? '<div class="hero-stat-div"></div>' : '') + '<div class="hero-stat"><div class="hero-stat-num">' + esc(s.num) + '</div><div class="hero-stat-lbl">' + esc(s.label) + '</div></div>'; }).join('') + '</div>' +
      '<div class="scroll-hint"><span>גלול</span>' + ICON.arrowDown + '</div>' +
      '</section>'
    ));

    // Trust bar
    frag.appendChild(el('<div class="trust-bar"><div class="trust-row">' +
      store.trustBar.map(function (t, i) { return (i ? '<div class="trust-sep"></div>' : '') + '<div class="trust-item"><span class="trust-icon">' + (ICON[t.icon] || ICON.shield) + '</span><span class="trust-text">' + t.text + '</span></div>'; }).join('') +
      '</div></div>'));

    // First category row
    frag.appendChild(categoryRow(store.categories[0], 's1'));

    // Story banner
    var st = store.story;
    frag.appendChild(el('<div class="story"><div class="story-img-wrap"><img class="story-img" src="' + esc(st.image) + '" alt="" loading="lazy"></div>' +
      '<div class="story-content"><p class="story-eyebrow">' + esc(st.eyebrow) + '</p>' +
      '<h2 class="story-h2">' + esc(st.titleLine1) + '<br>' + esc(st.titleLine2) + '</h2>' +
      '<p class="story-body">' + st.body + '</p><a href="' + esc(st.ctaUrl) + '" class="btn btn-ghost">' + esc(st.ctaText) + '</a></div></div>'));

    // Second category row
    if (store.categories[1]) frag.appendChild(categoryRow(store.categories[1], 's2'));

    // Category tiles
    frag.appendChild(el('<section class="section"><div class="container"><div class="sec-hdr"><h2 class="sec-title reveal">קנה לפי קטגוריה</h2></div>' +
      '<div class="cat-tiles">' + store.categories.map(function (c) {
        return '<a href="shop.html?cat=' + encodeURIComponent(c.id) + '" class="cat-tile"><img src="' + esc(c.image) + '" alt="' + esc(c.name) + '" loading="lazy"><div class="cat-tile-name">' + esc(c.name) + ' ' + ICON.arrowL + '</div></a>';
      }).join('') + '</div></div></section>'));

    // Testimonials
    frag.appendChild(el('<section class="section t-section"><div class="container">' +
      '<div class="sec-hdr" style="flex-direction:column;align-items:center;text-align:center;gap:6px;margin-bottom:36px">' +
        '<p class="label reveal">ביקורות לקוחות</p><h2 class="sec-title reveal r-d1">מה אומרים עלינו</h2>' +
        '<p class="reveal r-d2" style="color:var(--gray)">ספורטאים אמיתיים. תוצאות אמיתיות.</p></div>' +
      '<div class="t-grid">' + store.testimonials.map(function (t) {
        return '<article class="tcard"><div class="t-stars">' + stars(t.stars) + '</div>' +
          '<p class="t-quote">"' + esc(t.quote) + '"</p><div class="t-auth"><div class="t-av" style="background:' + esc(t.color) + '">' + esc(t.initial) + '</div>' +
          '<div><p class="t-name">' + esc(t.name) + '</p>' + (t.verified ? '<p class="t-check"><span class="check-icon">' + ICON.check + '</span>רכישה מאומתת</p>' : '') + '</div></div></article>';
      }).join('') + '</div></div></section>'));

    // UGC
    frag.appendChild(el('<div class="ugc-section"><div class="ugc-top container"><p class="label" style="color:rgba(245,245,240,.35);margin-bottom:8px">' + esc(store.ugc.handle) + '</p><h2 class="ugc-title">' + esc(store.ugc.title) + '</h2></div>' +
      '<div class="ugc-grid">' + store.ugc.images.map(function (src) { return '<div class="ugc-item"><img class="ugc-img" src="' + esc(src) + '" alt="" loading="lazy"><div class="ugc-ov">' + ICON.instagram + '</div></div>'; }).join('') + '</div>' +
      '<div class="ugc-cta-wrap"><a href="' + esc(store.social.instagram) + '" target="_blank" rel="noopener" class="btn btn-ghost">עקוב ' + esc(store.ugc.handle) + '</a></div></div>'));

    // Newsletter
    var nl = store.newsletter;
    frag.appendChild(el('<section class="nl-section"><div class="nl-inner"><p class="label reveal" style="color:rgba(245,245,240,.35);margin-bottom:12px">' + esc(nl.eyebrow) + '</p>' +
      '<h2 class="nl-h2 reveal r-d1">' + esc(nl.title) + '</h2><p class="nl-sub reveal r-d2">' + esc(nl.subtitle) + '</p>' +
      '<div class="nl-form"><input type="email" class="nl-input" placeholder="כתובת האימייל שלך"><button class="btn btn-primary" onclick="EliteStore.subscribe(this)">הצטרף</button></div>' +
      '<p class="nl-privacy">ללא ספאם. בטל מנוי בכל עת.</p></div></section>'));

    main.appendChild(frag);
    buildPopup();
    initReveal(); initSliders(); initCountdown(); initAnnRotate(); initSalesProof();
  }

  function categoryRow(cat, id) {
    if (!cat) return document.createComment('');
    var prods = store.products.filter(function (p) { return p.category === cat.id; }).slice(0, 8);
    var sec = el('<section class="section"><div class="container"><div class="sec-hdr">' +
      '<h2 class="sec-title reveal">' + esc(cat.name) + '</h2>' +
      '<a href="shop.html?cat=' + encodeURIComponent(cat.id) + '" class="sec-link reveal r-d1">צפה בכל הקולקציה</a></div>' +
      '<div class="slider-wrap"><button class="sl-btn sl-prev" data-scroll="' + id + '" data-dir="-1" aria-label="הקודם">' + ICON.arrowL + '</button>' +
      '<div class="prod-slider" id="' + id + '"></div>' +
      '<button class="sl-btn sl-next" data-scroll="' + id + '" data-dir="1" aria-label="הבא">' + ICON.arrowR + '</button></div></div></section>');
    var slider = sec.querySelector('.prod-slider');
    prods.forEach(function (p) { slider.appendChild(productCard(p)); });
    return sec;
  }

  /* ----------------------------- SHOP -------------------------------- */
  function renderShop() {
    var main = $('#page');
    var curCat = qs('cat') || 'all';
    var curFilter = qs('filter') || '';
    var curSort = qs('sort') || '';

    main.appendChild(el('<section class="shop-hero"><h1>החנות</h1><p>כל הציוד שאלוף צריך — במקום אחד</p></section>'));

    var wrap = el('<section class="section"><div class="container">' +
      '<div class="shop-toolbar"><div class="filter-tabs" id="filter-tabs"></div>' +
      '<select class="sort-select" id="sort-select">' +
        '<option value="">מיון: מומלץ</option><option value="new">חדש ביותר</option>' +
        '<option value="price-asc">מחיר: מהנמוך לגבוה</option><option value="price-desc">מחיר: מהגבוה לנמוך</option>' +
        '<option value="rating">דירוג</option></select></div>' +
      '<p class="shop-count" id="shop-count"></p>' +
      '<div class="prod-slider grid" id="shop-grid"></div>' +
      '<div id="shop-empty" style="display:none;text-align:center;padding:60px 0;color:var(--gray)">לא נמצאו מוצרים בקטגוריה זו.</div>' +
      '</div></section>');
    main.appendChild(wrap);

    var tabs = $('#filter-tabs');
    var cats = [{ id: 'all', name: 'הכל' }].concat(store.categories);
    tabs.innerHTML = cats.map(function (c) { return '<button class="filter-tab' + (c.id === curCat && !curFilter ? ' on' : '') + '" data-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>'; }).join('') +
      '<button class="filter-tab' + (curFilter === 'sale' ? ' on' : '') + '" data-filter="sale" style="color:var(--accent)">מבצע 🔥</button>';
    if (curSort) $('#sort-select').value = curSort;

    function draw() {
      var list = store.products.slice();
      if (curFilter === 'sale') list = list.filter(function (p) { return p.compareAt; });
      else if (curCat !== 'all') list = list.filter(function (p) { return p.category === curCat; });
      if (curSort === 'new') list.sort(function (a, b) { return (b.badge === 'new') - (a.badge === 'new'); });
      else if (curSort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
      else if (curSort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
      else if (curSort === 'rating') list.sort(function (a, b) { return b.rating - a.rating; });

      var grid = $('#shop-grid'); grid.innerHTML = '';
      list.forEach(function (p) { grid.appendChild(productCard(p)); });
      $('#shop-count').textContent = list.length + ' מוצרים';
      $('#shop-empty').style.display = list.length ? 'none' : 'block';
      initReveal();
    }

    $all('[data-cat]', tabs).forEach(function (b) { b.onclick = function () {
      curCat = b.getAttribute('data-cat'); curFilter = '';
      $all('.filter-tab', tabs).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); draw(); }; });
    $all('[data-filter]', tabs).forEach(function (b) { b.onclick = function () {
      curFilter = b.getAttribute('data-filter'); curCat = 'all';
      $all('.filter-tab', tabs).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); draw(); }; });
    $('#sort-select').onchange = function () { curSort = this.value; draw(); };

    draw();
    initCountdown(); initAnnRotate(); initSalesProof(); buildPopup();
  }

  /* ---------------------------- PRODUCT ------------------------------ */
  function renderProduct() {
    var main = $('#page');
    var p = product(qs('id')) || store.products[0];
    if (!p) { main.innerHTML = '<div class="container section">מוצר לא נמצא</div>'; return; }
    var cat = category(p.category) || {};
    var priceHTML = p.compareAt
      ? '<span class="price p-sale">' + money(p.price) + '</span><span class="p-was">' + money(p.compareAt) + '</span>'
      : '<span class="price">' + money(p.price) + '</span>';
    var save = p.compareAt ? '<p class="pdp-save">חוסך ' + money(p.compareAt - p.price) + ' (' + Math.round((1 - p.price / p.compareAt) * 100) + '%-)</p>' : '';

    var sec = el('<section class="section"><div class="container"><div class="pdp">' +
      '<div class="pdp-gallery"><div class="pdp-main-img"><img id="pdp-main" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '"></div>' +
        '<div class="pdp-thumbs" id="pdp-thumbs">' + p.images.map(function (src, i) { return '<div class="pdp-thumb' + (i === 0 ? ' on' : '') + '" data-src="' + esc(src) + '"><img src="' + esc(src) + '" alt=""></div>'; }).join('') + '</div></div>' +
      '<div class="pdp-info">' +
        '<p class="pdp-cat">' + esc(cat.name || '') + '</p>' +
        '<h1 class="pdp-name">' + esc(p.name) + '</h1>' +
        '<div class="pdp-rating"><span class="stars">' + stars(p.rating) + '</span><span>' + p.rating.toFixed(1) + ' · ' + p.reviews + ' ביקורות</span>' +
          '<span class="viewing-pill"><span class="pulse"></span><span id="live-view">12</span> צופים כעת</span></div>' +
        '<div class="pdp-price">' + priceHTML + '</div>' + save +
        '<p class="pdp-desc">' + esc(p.description) + '</p>' +
        (p.colors.length ? '<div class="pdp-opt"><p class="opt-lbl">צבע: <span id="sel-color" style="color:var(--gray)">' + esc((p.colors[0] || {}).name || '') + '</span></p><div class="swatches" id="pdp-sw">' +
          p.colors.map(function (c, i) { return '<div class="sw' + (i === 0 ? ' on' : '') + '" data-color="' + esc(c.name) + '" title="' + esc(c.name) + '" style="width:30px;height:30px;background:' + esc(c.hex) + (c.hex.toLowerCase() === '#ffffff' ? ';border:1px solid #ccc' : '') + '"></div>'; }).join('') + '</div></div>' : '') +
        '<div class="pdp-opt"><p class="opt-lbl">מידה</p><div class="size-grid" id="pdp-sizes">' +
          p.sizes.map(function (s, i) { return '<button class="sz-btn' + (i === 0 ? ' on' : '') + '" data-size="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>' +
        (p.stock <= 10 ? '<p class="stock-lbl" style="margin-bottom:14px">⚡ מלאי אחרון — נותרו רק ' + p.stock + ' יחידות!</p>' : '') +
        '<div class="pdp-add-row"><button class="btn btn-primary btn-lg btn-full" id="pdp-add">הוסף לעגלה — ' + money(p.price) + '</button></div>' +
        '<div class="pdp-trust">' +
          '<div class="pdp-trust-item">' + ICON.truck + ' משלוח חינם בהזמנה מעל ' + money(S.freeShipThreshold) + '</div>' +
          '<div class="pdp-trust-item">' + ICON.refresh + ' ' + S.returnsDays + ' יום להחזרה ללא שאלות</div>' +
          '<div class="pdp-trust-item">' + ICON.lock + ' תשלום מאובטח ב-SSL</div>' +
        '</div>' +
      '</div></div></div></section>');
    main.appendChild(sec);

    var state = { size: p.sizes[0] || '', color: (p.colors[0] || {}).name || '' };
    $('#pdp-main');
    $all('#pdp-thumbs .pdp-thumb').forEach(function (t) { t.onclick = function () {
      $all('#pdp-thumbs .pdp-thumb').forEach(function (x) { x.classList.remove('on'); }); t.classList.add('on');
      $('#pdp-main').src = t.getAttribute('data-src'); }; });
    $all('#pdp-sizes .sz-btn').forEach(function (b) { b.onclick = function () {
      $all('#pdp-sizes .sz-btn').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); state.size = b.getAttribute('data-size'); }; });
    $all('#pdp-sw .sw').forEach(function (b) { b.onclick = function () {
      $all('#pdp-sw .sw').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); state.color = b.getAttribute('data-color');
      var sc = $('#sel-color'); if (sc) sc.textContent = state.color; }; });
    $('#pdp-add').onclick = function () { addToCart(p.id, state.size, state.color, 1); setTimeout(openCart, 220); };

    // Related products
    var related = store.products.filter(function (x) { return x.category === p.category && x.id !== p.id; }).slice(0, 4);
    if (!related.length) related = store.products.filter(function (x) { return x.id !== p.id; }).slice(0, 4);
    if (related.length) {
      var rel = el('<section class="section" style="padding-top:0"><div class="container"><div class="sec-hdr"><h2 class="sec-title reveal">מוצרים דומים</h2></div><div class="prod-slider grid" id="related-grid"></div></div></section>');
      main.appendChild(rel);
      related.forEach(function (rp) { $('#related-grid', rel).appendChild(productCard(rp)); });
    }

    // Sticky add to cart
    var sticky = el('<div class="sticky-atc"><div class="sticky-atc-info"><img src="' + esc(p.images[0]) + '" alt=""><div><div class="sticky-atc-name">' + esc(p.name) + '</div><div style="font-family:var(--head);font-weight:700;color:var(--accent)">' + money(p.price) + '</div></div></div><button class="btn btn-primary" id="sticky-add">הוסף לעגלה</button></div>');
    document.body.appendChild(sticky);
    $('#sticky-add').onclick = function () { addToCart(p.id, state.size, state.color, 1); setTimeout(openCart, 220); };
    window.addEventListener('scroll', function () { sticky.classList.toggle('show', window.scrollY > 600); }, { passive: true });

    // live viewers jitter
    var lv = $('#live-view'); var base = 8 + Math.floor(Math.random() * 20);
    lv.textContent = base;
    setInterval(function () { base = Math.max(5, base + (Math.random() < .5 ? -1 : 1) * (Math.random() < .3 ? 2 : 1)); lv.textContent = base; }, 4200);

    document.title = p.name + ' — ' + S.brandFirst + S.brandSecond;
    initReveal(); initCountdown(); initAnnRotate(); initSalesProof(); buildPopup();
  }

  /* --------------------------- widgets ------------------------------- */
  function initReveal() {
    var els = $all('.reveal:not(.vis),.pcard:not(.vis),.tcard:not(.vis)');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('vis'); }); return; }
    var obs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); obs.unobserve(e.target); } }); }, { threshold: .1, rootMargin: '0px 0px -36px 0px' });
    els.forEach(function (e) { obs.observe(e); });
  }

  function initSliders() {
    $all('[data-scroll]').forEach(function (b) { b.onclick = function () {
      var t = document.getElementById(b.getAttribute('data-scroll')); if (!t) return;
      var dir = +b.getAttribute('data-dir');
      // RTL-aware: scrollBy negative moves visually depending on dir
      t.scrollBy({ left: dir * t.offsetWidth * .82, behavior: 'smooth' });
    }; });
  }

  function initCountdown() {
    if (!store.urgency.enabled || !$('#d0')) return;
    var end;
    if (store.urgency.endDate) { end = new Date(store.urgency.endDate).getTime(); }
    else {
      // rolling: persist a 3-day target so it feels consistent per visitor
      var k = 'elitehooper_timer_end';
      var saved = +localStorage.getItem(k);
      if (!saved || saved < Date.now()) { saved = Date.now() + 3 * 864e5 + 8 * 36e5 + 42 * 6e4; localStorage.setItem(k, saved); }
      end = saved;
    }
    var pad = function (n) { return String(n).padStart(2, '0'); };
    function set(k, v) { var s = pad(v); var a = $('#' + k + '0'), b = $('#' + k + '1'); if (a) a.textContent = s[0]; if (b) b.textContent = s[1]; }
    function tick() {
      var d = Math.max(0, end - Date.now());
      set('d', Math.floor(d / 864e5)); set('h', Math.floor((d % 864e5) / 36e5));
      set('m', Math.floor((d % 36e5) / 6e4)); set('s', Math.floor((d % 6e4) / 1e3));
    }
    tick(); setInterval(tick, 1000);
  }

  function initAnnRotate() {
    var slides = $all('.ann-slide'); if (slides.length < 2) return;
    var i = 0;
    setInterval(function () { slides[i].classList.remove('active'); i = (i + 1) % slides.length; slides[i].classList.add('active'); }, 3800);
  }

  function initSalesProof() {
    if (!store.salesProof || !store.salesProof.enabled || reduce) return;
    var node = el('<div class="sproof" id="sproof"><img class="sproof-img" id="sproof-img" alt=""><div><div class="sproof-txt" id="sproof-txt"></div><div class="sproof-meta"><span class="dot"></span><span id="sproof-time"></span></div></div><button class="sproof-close" aria-label="סגור">×</button></div>');
    document.body.appendChild(node);
    node.querySelector('.sproof-close').onclick = function () { node.classList.remove('show'); clearTimeout(loopT); };
    var names = store.salesProof.names, prods = store.products;
    var loopT;
    function show() {
      var nm = names[Math.floor(Math.random() * names.length)];
      var pr = prods[Math.floor(Math.random() * prods.length)];
      var mins = 2 + Math.floor(Math.random() * 40);
      $('#sproof-img').src = pr.images[0];
      $('#sproof-txt').innerHTML = '<b>' + esc(nm) + '</b> רכש/ה זה עתה<br>' + esc(pr.name);
      $('#sproof-time').textContent = 'לפני ' + mins + ' דקות · רכישה מאומתת';
      node.classList.add('show');
      setTimeout(function () { node.classList.remove('show'); }, 5200);
      loopT = setTimeout(show, 5200 + 9000 + Math.random() * 8000);
    }
    loopT = setTimeout(show, 6500);
  }

  /* ---------------------------- popup -------------------------------- */
  function buildPopup() {
    var pop = store.popup; if (!pop || !pop.enabled) return;
    if (sessionStorage.getItem('elitehooper_popup_seen')) return;
    var node = el('<div class="pop-ov" id="pop-ov"><div class="popup" role="dialog">' +
      '<div class="pop-media"><img src="' + esc(pop.image) + '" alt=""><div class="pop-media-ov"><span class="pop-badge">' + esc(pop.badge) + '</span></div></div>' +
      '<div class="pop-content"><button class="pop-close" id="pop-close" aria-label="סגור">' + ICON.close + '</button>' +
        '<h2 class="pop-h2">' + esc(pop.titleLine1) + '<br>' + esc(pop.titleLine2) + '</h2>' +
        '<p class="pop-sub">' + esc(pop.subtitle) + '</p>' +
        '<div class="pop-in-wrap"><input type="email" class="pop-input" placeholder="האימייל שלך" id="pop-email"><button class="btn btn-primary btn-sm" id="pop-submit">אני רוצה!</button></div>' +
        '<p style="font-size:.72rem;color:var(--gray)">ללא ספאם. בטל בכל עת.</p>' +
        '<button class="pop-skip" id="pop-skip">לא, תודה</button></div></div></div>');
    document.body.appendChild(node);
    $('#pop-close').onclick = closePopup; $('#pop-skip').onclick = closePopup;
    $('#pop-submit').onclick = function () { this.textContent = '✓ נשלח!'; this.style.background = '#22C55E'; this.style.borderColor = '#22C55E'; setTimeout(closePopup, 1400); };
    setTimeout(function () { node.classList.add('open'); }, (pop.delaySeconds || 6) * 1000);
  }
  function closePopup() { var p = $('#pop-ov'); if (p) { p.classList.remove('open'); sessionStorage.setItem('elitehooper_popup_seen', '1'); lock(false); } }

  /* ---------------------------- toast -------------------------------- */
  var toastT;
  function toast(msg, plain) {
    var t = $('#toast');
    if (!t) { t = el('<div class="toast" id="toast"></div>'); document.body.appendChild(t); }
    t.innerHTML = (plain ? '' : ICON.check) + '<span>' + esc(msg) + '</span>';
    t.classList.add('show'); clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------------------------- boot --------------------------------- */
  var API = {
    openCart: openCart, addToCart: addToCart, openQB: openQB,
    subscribe: function (btn) { btn.textContent = 'נרשמת ✓'; btn.style.background = '#22C55E'; btn.style.borderColor = '#22C55E'; },
    toast: toast
  };
  window.EliteStore = API;

  function start() {
    applyTheme();
    renderChrome();
    var page = document.body.getAttribute('data-page');
    if (page === 'home') renderHome();
    else if (page === 'shop') renderShop();
    else if (page === 'product') renderProduct();
  }
  function domReady(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  // On a hosted origin, load published content from data/store.json (if present)
  // so every visitor sees the latest admin export. On file:// this is skipped.
  function boot() {
    if (location.protocol === 'file:') { domReady(start); return; }
    fetch('data/store.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j) { D.hydrateFrom(j); store = D.load(); S = store.settings; } })
      .catch(function () {})
      .then(function () { domReady(start); });
  }
  boot();
})();
