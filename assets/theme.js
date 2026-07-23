/**
 * EliteHooper — theme.js
 * Vanilla JS — No jQuery, no heavy libs
 * RTL-aware, AJAX cart, drawers, countdown, scroll effects
 */

'use strict';

/* ==========================================================================
   Utilities
   ========================================================================== */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const on = (el, evt, fn, opts) => el && el.addEventListener(evt, fn, opts);
const off = (el, evt, fn) => el && el.removeEventListener(evt, fn);

function formatMoney(cents, format) {
  const amount = (cents / 100).toFixed(2).replace('.', '.');
  return (format || '₪{{ amount }}').replace('{{ amount }}', amount);
}

function debounce(fn, delay = 200) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}

/* ==========================================================================
   1. Announcement Bar Slider
   ========================================================================== */

function initAnnouncementBar() {
  const bar = $('.announcement-bar');
  if (!bar) return;
  const slides = $$('.announcement-bar__slide', bar);
  if (slides.length <= 1) return;

  let current = 0;
  slides[0].classList.add('is-active');

  setInterval(() => {
    slides[current].classList.remove('is-active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('is-active');
  }, 4000);
}

/* ==========================================================================
   2. Countdown Timer
   ========================================================================== */

function initCountdown() {
  const timer = $('.js-countdown');
  if (!timer) return;

  const endDate = new Date(timer.dataset.end);
  if (isNaN(endDate)) return;

  const units = {
    days:    timer.querySelector('[data-unit="days"]'),
    hours:   timer.querySelector('[data-unit="hours"]'),
    minutes: timer.querySelector('[data-unit="minutes"]'),
    seconds: timer.querySelector('[data-unit="seconds"]'),
  };

  function setDigits(el, val) {
    if (!el) return;
    const str = String(val).padStart(2, '0');
    const digits = el.querySelectorAll('.urgency-banner__digit');
    if (digits.length >= 2) {
      digits[0].textContent = str[0];
      digits[1].textContent = str[1];
    }
  }

  function tick() {
    const now  = new Date();
    const diff = endDate - now;

    if (diff <= 0) {
      timer.closest('.urgency-banner')?.remove();
      return;
    }

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    setDigits(units.days, d);
    setDigits(units.hours, h);
    setDigits(units.minutes, m);
    setDigits(units.seconds, s);
  }

  tick();
  setInterval(tick, 1000);
}

/* ==========================================================================
   3. Sticky Header
   ========================================================================== */

function initStickyHeader() {
  const header = $('.site-header');
  if (!header) return;

  // On non-hero pages, always opaque
  const isHeroPage = document.body.classList.contains('template-index');

  function updateHeader() {
    const scrolled = window.scrollY > 50;
    header.classList.toggle('is-scrolled', scrolled);
  }

  if (!isHeroPage) {
    header.classList.add('is-scrolled');
    return;
  }

  updateHeader();
  on(window, 'scroll', debounce(updateHeader, 10), { passive: true });
}

/* ==========================================================================
   4. Mobile Menu
   ========================================================================== */

function initMobileMenu() {
  const toggle   = $('.js-mobile-menu-toggle');
  const menu     = $('.mobile-menu');
  const overlay  = $('.mobile-menu-overlay');
  const closeBtn = $('.js-mobile-menu-close');

  if (!toggle || !menu) return;

  function open() {
    menu.classList.add('is-open');
    overlay?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    toggle.setAttribute('aria-expanded', 'true');
    closeBtn?.focus();
  }

  function close() {
    menu.classList.remove('is-open');
    overlay?.classList.remove('is-open');
    document.body.style.overflow = '';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }

  on(toggle, 'click', open);
  on(closeBtn, 'click', close);
  on(overlay, 'click', close);

  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) close();
  });
}

/* ==========================================================================
   5. Search Overlay
   ========================================================================== */

function initSearch() {
  const openBtns  = $$('.js-search-open');
  const overlay   = $('.search-overlay');
  const closeBtn  = $('.js-search-close');
  const input     = $('.search-overlay__input');

  if (!overlay) return;

  function open() {
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => input?.focus(), 100);
  }

  function close() {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  openBtns.forEach(btn => on(btn, 'click', open));
  on(closeBtn, 'click', close);

  on(overlay, 'click', (e) => {
    if (e.target === overlay) close();
  });

  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
  });
}

/* ==========================================================================
   6. AJAX Cart API
   ========================================================================== */

const CartAPI = {
  async get() {
    const res = await fetch('/cart.js');
    return res.json();
  },

  async add(items) {
    const res = await fetch('/cart/add.js', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ items }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.description || 'שגיאה בהוספה לעגלה');
    }
    return res.json();
  },

  async change(line, quantity) {
    const res = await fetch('/cart/change.js', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ line, quantity }),
    });
    return res.json();
  },

  async update(updates) {
    const res = await fetch('/cart/update.js', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ updates }),
    });
    return res.json();
  },
};

/* ==========================================================================
   7. Cart Drawer
   ========================================================================== */

const CartDrawer = {
  el:        null,
  overlay:   null,
  itemsEl:   null,
  countEl:   null,
  subtotalEl: null,
  badgeEls:  [],

  init() {
    this.el        = $('.cart-drawer');
    this.overlay   = $('.cart-overlay');
    this.itemsEl   = $('.cart-drawer__items');
    this.countEl   = $('.cart-drawer__count');
    this.subtotalEl = $('.cart-drawer__subtotal-value');
    this.badgeEls  = $$('.js-cart-count');

    if (!this.el) return;

    // Open triggers
    $$('.js-cart-open').forEach(btn => on(btn, 'click', (e) => {
      e.preventDefault();
      this.open();
    }));

    // Close
    on($('.js-cart-close'), 'click', () => this.close());
    on(this.overlay, 'click', () => this.close());
    on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && this.el.classList.contains('is-open')) this.close();
    });

    // Item interactions (delegated)
    on(this.el, 'click', (e) => {
      const removeBtn = e.target.closest('.js-cart-remove');
      const qtyBtn    = e.target.closest('.js-qty-btn');

      if (removeBtn) {
        const line = parseInt(removeBtn.dataset.line, 10);
        this.updateItem(line, 0);
      }

      if (qtyBtn) {
        const line    = parseInt(qtyBtn.dataset.line, 10);
        const delta   = parseInt(qtyBtn.dataset.delta, 10);
        const current = parseInt(qtyBtn.closest('.qty-control').querySelector('.qty-value').textContent, 10);
        const newQty  = Math.max(0, current + delta);
        this.updateItem(line, newQty);
      }
    });

    // Initial render from global cart data
    if (window.EliteHooper?.cart) {
      this.render(window.EliteHooper.cart);
    }
  },

  open() {
    this.el.classList.add('is-open');
    this.overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    this.el.querySelector('.js-cart-close')?.focus();
  },

  close() {
    this.el.classList.remove('is-open');
    this.overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  },

  async refresh() {
    const cart = await CartAPI.get();
    this.render(cart);
    return cart;
  },

  async updateItem(line, qty) {
    const cart = await CartAPI.change(line, qty);
    this.render(cart);
  },

  updateBadge(count) {
    this.badgeEls.forEach(el => {
      el.textContent = count;
      el.hidden = count === 0;
      el.classList.add('is-bouncing');
      setTimeout(() => el.classList.remove('is-bouncing'), 500);
    });
  },

  updateShippingBar(totalCents) {
    const bar      = $('.cart-shipping-bar');
    const fillEl   = $('.cart-shipping-bar__fill');
    const textEl   = $('.cart-shipping-bar__text');
    const threshold = window.EliteHooper?.settings?.freeShippingThreshold || 20000;

    if (!bar) return;

    const pct = Math.min(100, (totalCents / threshold) * 100);
    if (fillEl) fillEl.style.width = pct + '%';

    if (totalCents >= threshold) {
      if (textEl) textEl.innerHTML = `<strong>מגיע לך משלוח חינם! 🎉</strong>`;
    } else {
      const remaining = formatMoney(threshold - totalCents);
      if (textEl) textEl.innerHTML = `עוד <strong>${remaining}</strong> למשלוח חינם`;
    }
  },

  render(cart) {
    if (!this.el) return;

    const count = cart.item_count || 0;
    this.updateBadge(count);
    this.updateShippingBar(cart.total_price);

    if (this.countEl) this.countEl.textContent = `(${count})`;
    if (this.subtotalEl) this.subtotalEl.textContent = formatMoney(cart.total_price);

    if (!this.itemsEl) return;

    if (count === 0) {
      this.itemsEl.innerHTML = '';
      const emptyEl = $('.cart-drawer__empty');
      if (emptyEl) emptyEl.hidden = false;
      const footerEl = $('.cart-drawer__footer');
      if (footerEl) footerEl.hidden = true;
      return;
    }

    const emptyEl = $('.cart-drawer__empty');
    if (emptyEl) emptyEl.hidden = true;
    const footerEl = $('.cart-drawer__footer');
    if (footerEl) footerEl.hidden = false;

    this.itemsEl.innerHTML = cart.items.map((item, idx) => `
      <div class="cart-item" data-key="${item.key}">
        <img
          class="cart-item__img"
          src="${item.image}"
          alt="${item.product_title}"
          loading="lazy"
          width="80"
          height="80"
        >
        <div class="cart-item__info">
          <div class="cart-item__name">${item.product_title}</div>
          <div class="cart-item__meta">
            ${item.variant_title && item.variant_title !== 'Default Title' ? `<span>מידה: ${item.variant_title}</span>` : ''}
          </div>
          <div class="cart-item__actions">
            <div class="qty-control">
              <button class="qty-btn js-qty-btn" data-line="${idx + 1}" data-delta="-1" aria-label="הפחת כמות">−</button>
              <span class="qty-value">${item.quantity}</span>
              <button class="qty-btn js-qty-btn" data-line="${idx + 1}" data-delta="1" aria-label="הגדל כמות">+</button>
            </div>
            <span class="price">${formatMoney(item.line_price)}</span>
            <button class="cart-item__remove js-cart-remove" data-line="${idx + 1}">הסר</button>
          </div>
        </div>
      </div>
    `).join('');
  },
};

/* ==========================================================================
   8. Quick Buy Drawer
   ========================================================================== */

const QuickBuy = {
  el:      null,
  overlay: null,

  init() {
    this.el      = $('.quick-buy-drawer');
    this.overlay = $('.quick-buy-overlay');

    if (!this.el) return;

    // Open via event (triggered from product cards)
    on(document, 'elitehooper:quickbuy:open', (e) => this.open(e.detail));

    // Close
    on($('.js-quick-buy-close'), 'click', () => this.close());
    on(this.overlay, 'click', () => this.close());

    on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && this.el.classList.contains('is-open')) this.close();
    });

    // Size selection
    on(this.el, 'click', (e) => {
      const sizeBtn = e.target.closest('.js-size-btn');
      if (!sizeBtn) return;
      $$('.js-size-btn', this.el).forEach(b => b.classList.remove('is-selected'));
      sizeBtn.classList.add('is-selected');
    });

    // ATC
    on($('.js-quick-buy-atc'), 'click', async () => {
      const selectedSize = $('.js-size-btn.is-selected', this.el);
      if (!selectedSize && $$('.js-size-btn', this.el).length > 0) {
        alert('נא לבחור מידה');
        return;
      }

      const variantId = selectedSize ? selectedSize.dataset.variantId : this.el.dataset.variantId;
      if (!variantId) return;

      const btn = $('.js-quick-buy-atc');
      btn.classList.add('btn--loading');
      btn.disabled = true;

      try {
        await CartAPI.add([{ id: parseInt(variantId, 10), quantity: 1 }]);
        await CartDrawer.refresh();
        this.close();
        CartDrawer.open();
      } catch (err) {
        alert(err.message);
      } finally {
        btn.classList.remove('btn--loading');
        btn.disabled = false;
      }
    });
  },

  open({ productTitle, productImage, productUrl, variants, variantId }) {
    if (!this.el) return;

    const body = $('.quick-buy-drawer__body');
    if (!body) return;

    // Build size options HTML
    const hasSizes = variants && variants.length > 1;
    const sizesHtml = hasSizes
      ? variants.map(v => `
          <button
            class="size-btn js-size-btn ${v.available ? '' : 'is-disabled'}"
            data-variant-id="${v.id}"
            ${v.available ? '' : 'disabled aria-disabled="true"'}
          >${v.title}</button>
        `).join('')
      : '';

    body.innerHTML = `
      <div class="quick-buy-drawer__product">
        <img class="quick-buy-drawer__img" src="${productImage}" alt="${productTitle}" width="100" loading="eager">
        <div>
          <div class="quick-buy-drawer__name">${productTitle}</div>
        </div>
      </div>
      ${hasSizes ? `
        <div class="quick-buy-drawer__options">
          <div>
            <div class="quick-buy-drawer__option-label">בחר מידה</div>
            <div class="size-grid">${sizesHtml}</div>
          </div>
        </div>
      ` : ''}
    `;

    // If single variant, store directly
    if (!hasSizes && variantId) {
      this.el.dataset.variantId = variantId;
    } else {
      delete this.el.dataset.variantId;
    }

    const viewLink = $('.quick-buy-drawer__view-link');
    if (viewLink) viewLink.href = productUrl;

    this.el.classList.add('is-open');
    this.overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  },

  close() {
    this.el?.classList.remove('is-open');
    this.overlay?.classList.remove('is-open');
    document.body.style.overflow = '';
  },
};

/* ==========================================================================
   9. Product Cards — Quick Buy trigger & Color swatches
   ========================================================================== */

function initProductCards() {
  // Quick Buy buttons on cards
  on(document, 'click', (e) => {
    const btn = e.target.closest('.js-quick-buy-btn');
    if (!btn) return;
    e.preventDefault();

    const card = btn.closest('.product-card');
    if (!card) return;

    const detail = {
      productTitle: card.dataset.productTitle || '',
      productImage: card.dataset.productImage || '',
      productUrl:   card.dataset.productUrl || '#',
      variantId:    card.dataset.variantId || '',
      variants:     JSON.parse(card.dataset.variants || '[]'),
    };

    document.dispatchEvent(new CustomEvent('elitehooper:quickbuy:open', { detail }));
  });

  // Color swatch hover — swap product card image
  on(document, 'mouseenter', (e) => {
    const swatch = e.target.closest('.js-card-swatch');
    if (!swatch) return;

    const card = swatch.closest('.product-card');
    if (!card) return;

    const img1 = card.querySelector('.product-card__img--primary');
    const img2 = card.querySelector('.product-card__img--secondary');
    const newSrc = swatch.dataset.image;
    const newSrc2 = swatch.dataset.image2;

    if (img1 && newSrc) img1.src = newSrc;
    if (img2 && newSrc2) img2.src = newSrc2;

    $$('.js-card-swatch', card).forEach(s => s.classList.remove('is-selected'));
    swatch.classList.add('is-selected');
  }, true);
}

/* ==========================================================================
   10. Add to Cart — Product Page
   ========================================================================== */

function initProductForm() {
  const form = $('.js-product-form');
  if (!form) return;

  // Variant selection
  on(form, 'click', (e) => {
    const sizeBtn = e.target.closest('.js-size-btn');
    if (!sizeBtn || sizeBtn.classList.contains('is-disabled')) return;

    $$('.js-size-btn', form).forEach(b => b.classList.remove('is-selected'));
    sizeBtn.classList.add('is-selected');

    // Update hidden variant input
    const variantInput = form.querySelector('[name="id"]');
    if (variantInput) variantInput.value = sizeBtn.dataset.variantId;

    // Update selected label
    const selectedLabel = form.querySelector('.js-selected-size-label');
    if (selectedLabel) selectedLabel.textContent = sizeBtn.textContent.trim();
  });

  // Color swatch on product page
  on(form, 'click', (e) => {
    const swatch = e.target.closest('.js-color-swatch');
    if (!swatch) return;

    $$('.js-color-swatch', form).forEach(s => s.classList.remove('is-selected'));
    swatch.classList.add('is-selected');

    // Swap gallery main image
    const mainImg = $('.product-gallery__main-img');
    if (mainImg && swatch.dataset.image) mainImg.src = swatch.dataset.image;
  });

  // ATC button
  const atcBtn = form.querySelector('.js-atc-btn');
  if (!atcBtn) return;

  on(form, 'submit', async (e) => {
    e.preventDefault();
    const variantInput = form.querySelector('[name="id"]');
    const qtyInput     = form.querySelector('[name="quantity"]');

    if (!variantInput?.value) {
      alert('נא לבחור מידה');
      return;
    }

    atcBtn.classList.add('btn--loading');
    atcBtn.disabled = true;
    const originalText = atcBtn.textContent;
    atcBtn.textContent = 'מוסיף...';

    try {
      await CartAPI.add([{
        id:       parseInt(variantInput.value, 10),
        quantity: parseInt(qtyInput?.value || '1', 10),
      }]);
      const cart = await CartDrawer.refresh();
      CartDrawer.open();
    } catch (err) {
      alert(err.message);
    } finally {
      atcBtn.classList.remove('btn--loading');
      atcBtn.disabled = false;
      atcBtn.textContent = originalText;
    }
  });
}

/* ==========================================================================
   11. Gallery — Product Page
   ========================================================================== */

function initProductGallery() {
  const gallery = $('.product-gallery');
  if (!gallery) return;

  const mainImg = gallery.querySelector('.product-gallery__main-img');
  const thumbs  = $$('.product-gallery__thumb', gallery);

  thumbs.forEach(thumb => {
    on(thumb, 'click', () => {
      thumbs.forEach(t => t.classList.remove('is-active'));
      thumb.classList.add('is-active');
      if (mainImg) mainImg.src = thumb.dataset.src || thumb.src;
    });
  });

  if (thumbs[0]) thumbs[0].classList.add('is-active');
}

/* ==========================================================================
   12. Accordion
   ========================================================================== */

function initAccordion() {
  $$('.accordion__trigger').forEach(trigger => {
    on(trigger, 'click', () => {
      const item    = trigger.closest('.accordion__item');
      const content = item.querySelector('.accordion__content');
      const isOpen  = item.classList.contains('is-open');

      // Close others in same accordion
      const accordion = trigger.closest('.accordion');
      $$('.accordion__item.is-open', accordion).forEach(openItem => {
        openItem.classList.remove('is-open');
        openItem.querySelector('.accordion__content').style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('is-open');
        content.style.maxHeight = content.scrollHeight + 'px';
      }

      trigger.setAttribute('aria-expanded', !isOpen);
    });
  });
}

/* ==========================================================================
   13. Size Guide Modal
   ========================================================================== */

function initSizeGuide() {
  const modal     = $('.size-guide-modal');
  const openBtns  = $$('.js-size-guide-open');
  const closeBtn  = $('.js-size-guide-close');
  const backdrop  = $('.size-guide-modal__backdrop');

  if (!modal) return;

  function open() {
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  }

  function close() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  openBtns.forEach(btn => on(btn, 'click', open));
  on(closeBtn, 'click', close);
  on(backdrop, 'click', close);
  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });
}

/* ==========================================================================
   14. Quantity Selector — Product Page
   ========================================================================== */

function initQtySelectors() {
  $$('.js-qty-decrease').forEach(btn => {
    on(btn, 'click', () => {
      const input = btn.closest('.qty-control').querySelector('.qty-value, [name="quantity"]');
      if (!input) return;
      const val = Math.max(1, parseInt(input.textContent || input.value, 10) - 1);
      if (input.tagName === 'INPUT') input.value = val;
      else input.textContent = val;
    });
  });

  $$('.js-qty-increase').forEach(btn => {
    on(btn, 'click', () => {
      const input = btn.closest('.qty-control').querySelector('.qty-value, [name="quantity"]');
      if (!input) return;
      const val = parseInt(input.textContent || input.value, 10) + 1;
      if (input.tagName === 'INPUT') input.value = val;
      else input.textContent = val;
    });
  });
}

/* ==========================================================================
   15. Scroll Reveal — Intersection Observer
   ========================================================================== */

function initScrollReveal() {
  const els = $$('.reveal, .product-card, .testimonial-card');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
}

/* ==========================================================================
   16. Horizontal Slider — Collection Rows
   ========================================================================== */

function initCollectionSliders() {
  $$('.js-product-slider').forEach(slider => {
    const wrapper = slider.closest('.collection-row__slider-wrapper');
    if (!wrapper) return;

    const prevBtn = wrapper.querySelector('.collection-row__nav--prev');
    const nextBtn = wrapper.querySelector('.collection-row__nav--next');

    const scrollAmount = () => slider.offsetWidth * 0.8;

    // RTL: "next" scrolls left (negative direction in RTL layout)
    on(prevBtn, 'click', () => slider.scrollBy({ left: scrollAmount(), behavior: 'smooth' }));
    on(nextBtn, 'click', () => slider.scrollBy({ left: -scrollAmount(), behavior: 'smooth' }));
  });
}

/* ==========================================================================
   17. Newsletter Popup
   ========================================================================== */

function initNewsletterPopup() {
  const overlay = $('.newsletter-popup-overlay');
  if (!overlay) return;

  // Don't show if already seen this session
  if (sessionStorage.getItem('elitehooper_popup_seen')) return;

  const delay   = parseInt(overlay.dataset.delay || '8', 10) * 1000;
  const closeBtn = overlay.querySelector('.newsletter-popup__close');
  const skipBtn  = overlay.querySelector('.newsletter-popup__skip');
  const form     = overlay.querySelector('.js-popup-form');

  function show() {
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    sessionStorage.setItem('elitehooper_popup_seen', '1');
  }

  function hide() {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  // Show after delay
  setTimeout(show, delay);

  on(closeBtn, 'click', hide);
  on(skipBtn, 'click', hide);

  on(overlay, 'click', (e) => {
    if (e.target === overlay) hide();
  });

  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) hide();
  });

  // Form submit
  on(form, 'submit', async (e) => {
    e.preventDefault();
    const emailInput = form.querySelector('[name="contact[email]"]');
    if (!emailInput?.value) return;

    const submitBtn = form.querySelector('[type="submit"]');
    const successEl = overlay.querySelector('.js-popup-success');
    submitBtn.disabled = true;

    try {
      const res = await fetch('/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body:    new URLSearchParams(new FormData(form)).toString(),
      });

      if (res.ok && successEl) {
        form.hidden = true;
        successEl.hidden = false;
        setTimeout(hide, 3000);
      }
    } catch {
      submitBtn.disabled = false;
    }
  });
}

/* ==========================================================================
   18. Newsletter Section Forms
   ========================================================================== */

function initNewsletterForms() {
  $$('.js-newsletter-form').forEach(form => {
    on(form, 'submit', async (e) => {
      e.preventDefault();
      const btn     = form.querySelector('[type="submit"]');
      const success = form.querySelector('.js-newsletter-success');
      btn.disabled = true;

      try {
        await fetch('/contact', {
          method:  'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body:    new URLSearchParams(new FormData(form)).toString(),
        });
        form.reset();
        if (success) { success.hidden = false; }
        else btn.textContent = 'נרשמת! ✓';
      } catch {
        btn.disabled = false;
      }
    });
  });
}

/* ==========================================================================
   19. Testimonials Carousel (simple prev/next)
   ========================================================================== */

function initTestimonialsCarousel() {
  const carousel = $('.js-testimonials-carousel');
  if (!carousel) return;

  const track  = carousel.querySelector('.testimonials__track');
  const prevBtn = carousel.querySelector('.js-testimonials-prev');
  const nextBtn = carousel.querySelector('.js-testimonials-next');

  if (!track) return;

  on(prevBtn, 'click', () => track.scrollBy({ left: track.offsetWidth, behavior: 'smooth' }));
  on(nextBtn, 'click', () => track.scrollBy({ left: -track.offsetWidth, behavior: 'smooth' }));
}

/* ==========================================================================
   20. Mobile Menu Accordion (sub-nav)
   ========================================================================== */

function initMobileSubNav() {
  $$('.js-mobile-subnav-toggle').forEach(toggle => {
    on(toggle, 'click', () => {
      const item = toggle.closest('.mobile-menu__item');
      item?.classList.toggle('is-open');
      const sub = item?.querySelector('.mobile-menu__subnav');
      if (sub) sub.style.maxHeight = item.classList.contains('is-open') ? sub.scrollHeight + 'px' : null;
    });
  });
}

/* ==========================================================================
   Boot
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initAnnouncementBar();
  initCountdown();
  initStickyHeader();
  initMobileMenu();
  initMobileSubNav();
  initSearch();
  CartDrawer.init();
  QuickBuy.init();
  initProductCards();
  initProductForm();
  initProductGallery();
  initAccordion();
  initSizeGuide();
  initQtySelectors();
  initScrollReveal();
  initCollectionSliders();
  initNewsletterPopup();
  initNewsletterForms();
  initTestimonialsCarousel();
});
