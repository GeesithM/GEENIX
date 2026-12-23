/**
 * GEENIX - Interactive Mini-Browser Live Demos  |  assets/js/demos.js
 * Loaded only on /portfolio/ | Strictly CSP-safe (zero inline styles, zero innerHTML, zero prices)
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* Mini-Browser Demo Tabs + Left Selector Cards */
  const pvTabs = $$('.pv-tab[role="tab"]');
  const demoCards = $$('.demo-hi-item[data-demo-target]');
  const pvBadgeText = $('#pv-badge-text');
  const pvUrlText = $('#pv-url-text');

  if (pvTabs.length) {
    const activateTab = (tab, moveFocus = false) => {
      if (!tab) return;
      pvTabs.forEach((item) => {
        const active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
        const panelId = item.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !active;
      });
      demoCards.forEach((card) => {
        const active = card.dataset.demoTarget === tab.id;
        card.classList.toggle('is-active', active);
        card.setAttribute('aria-pressed', String(active));
      });
      if (pvBadgeText && tab.dataset.badge) pvBadgeText.textContent = tab.dataset.badge;
      if (pvUrlText && tab.dataset.url) pvUrlText.textContent = tab.dataset.url;
      if (moveFocus) tab.focus();
    };

    pvTabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          activateTab(pvTabs[(idx + dir + pvTabs.length) % pvTabs.length], true);
        }
      });
    });

    demoCards.forEach((card) => {
      card.addEventListener('click', () => {
        const targetId = card.dataset.demoTarget;
        const targetTab = targetId ? document.getElementById(targetId) : null;
        if (targetTab) activateTab(targetTab, false);
      });
    });

    /* Deep-link support (?demo=biz|shop|book) */
    const demoParam = new URLSearchParams(window.location.search).get('demo');
    const demoMap = {
      biz: 'pv-tab-biz',
      shop: 'pv-tab-shop',
      book: 'pv-tab-book',
    };
    const initialTabId = demoParam && Object.hasOwn(demoMap, demoParam) ? demoMap[demoParam] : null;
    if (initialTabId) {
      const initialTab = document.getElementById(initialTabId);
      if (initialTab) activateTab(initialTab, false);
    }
  }

  /* Sample 1: Business Site Preview */
  const bizBtns = $$('#pv-panel-biz .pv-seg-btn');
  const bizTitleEl = $('#pv-biz-title');
  const bizDescEl = $('#pv-biz-desc');
  const bizSummaryEl = $('#pv-biz-summary');
  const bizBtn = $('#pv-biz-btn');
  const bizLiveEl = $('#pv-biz-live');
  const bizReceiptEl = $('#pv-biz-receipt');
  const bizResetBtn = $('#pv-biz-reset');

  if (bizBtns.length && bizBtn) {
    bizBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        bizBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', String(on));
        });
        if (bizTitleEl && btn.dataset.bizTitle) bizTitleEl.textContent = btn.dataset.bizTitle;
        if (bizDescEl && btn.dataset.bizDesc) bizDescEl.textContent = btn.dataset.bizDesc;
        if (bizSummaryEl && btn.dataset.bizSummary) bizSummaryEl.textContent = btn.dataset.bizSummary;
      });
    });

    bizBtn.addEventListener('click', () => {
      if (bizLiveEl && bizReceiptEl) {
        bizLiveEl.hidden = true;
        bizReceiptEl.hidden = false;
        bizResetBtn?.focus();
      }
    });

    bizResetBtn?.addEventListener('click', () => {
      if (bizLiveEl && bizReceiptEl) {
        bizReceiptEl.hidden = true;
        bizLiveEl.hidden = false;
        bizBtn.focus();
      }
    });
  }

  /* Sample 2: Online Shop Preview (No prices) */
  const shopItemBtns = $$('#pv-panel-shop .pv-seg-btn');
  const shopItemNameEl = $('#pv-shop-item-name');
  const qtyDecBtn = $('#pv-qty-dec');
  const qtyIncBtn = $('#pv-qty-inc');
  const qtyValEl = $('#pv-qty-val');
  const checkoutSummaryEl = $('#pv-checkout-summary');
  const checkoutBtn = $('#pv-checkout-btn');
  const storeLiveEl = $('#pv-store-live');
  const storeReceiptEl = $('#pv-store-receipt');
  const storeReceiptDetailEl = $('#pv-receipt-detail');
  const storeResetBtn = $('#pv-store-reset');
  const pvMethods = $$('#pv-panel-shop .pv-method[role="radio"]');

  if (pvMethods.length && qtyValEl && checkoutBtn) {
    let storeQty = 1;
    let activeItem = 'Ceylon Tea Gift Box';
    let activeMethod = 'Card or LANKAQR Pay';

    const syncStore = () => {
      qtyValEl.textContent = String(storeQty);
      if (qtyDecBtn) qtyDecBtn.disabled = storeQty <= 1;
      if (qtyIncBtn) qtyIncBtn.disabled = storeQty >= 5;
      if (shopItemNameEl) shopItemNameEl.textContent = activeItem;
      if (checkoutSummaryEl) {
        checkoutSummaryEl.textContent = `Sample cart: ${storeQty} × ${activeItem} · Customer pays via ${activeMethod}`;
      }
      if (storeReceiptDetailEl) {
        storeReceiptDetailEl.textContent = `${storeQty} × ${activeItem} · Customer paid via ${activeMethod} · Ready for courier dispatch`;
      }
    };

    shopItemBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        shopItemBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', String(on));
        });
        activeItem = btn.dataset.shopItem || activeItem;
        syncStore();
      });
    });

    const selectMethod = (selected, moveFocus = false) => {
      activeMethod = selected.dataset.methodName || 'Card or LANKAQR Pay';
      pvMethods.forEach((item) => {
        const on = item === selected;
        item.classList.toggle('is-selected', on);
        item.setAttribute('aria-checked', String(on));
        item.tabIndex = on ? 0 : -1;
      });
      syncStore();
      if (moveFocus) selected.focus();
    };

    pvMethods.forEach((item, idx) => {
      item.addEventListener('click', () => selectMethod(item));
      item.addEventListener('keydown', (e) => {
        if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault();
          const dir = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
          selectMethod(pvMethods[(idx + dir + pvMethods.length) % pvMethods.length], true);
        }
      });
    });

    qtyDecBtn?.addEventListener('click', () => { if (storeQty > 1) { storeQty -= 1; syncStore(); } });
    qtyIncBtn?.addEventListener('click', () => { if (storeQty < 5) { storeQty += 1; syncStore(); } });

    checkoutBtn.addEventListener('click', () => {
      if (storeLiveEl && storeReceiptEl) {
        syncStore();
        storeLiveEl.hidden = true;
        storeReceiptEl.hidden = false;
        storeResetBtn?.focus();
      }
    });

    storeResetBtn?.addEventListener('click', () => {
      if (storeLiveEl && storeReceiptEl) {
        storeReceiptEl.hidden = true;
        storeLiveEl.hidden = false;
        checkoutBtn.focus();
      }
    });

    syncStore();
  }

  /* Sample 3: Booking Page Preview (No prices) */
  const appSvcBtns = $$('#pv-panel-book .pv-seg-btn');
  const appSvcNameEl = $('#pv-app-svc-name');
  const pvSlots = $$('#pv-panel-book .pv-slot[role="radio"]');
  const bookingSummaryEl = $('#pv-booking-summary');
  const bookBtn = $('#pv-book-btn');
  const appLiveEl = $('#pv-app-live');
  const appReceiptEl = $('#pv-app-receipt');
  const bookReceiptDetailEl = $('#pv-book-receipt-detail');
  const bookResetBtn = $('#pv-book-reset');

  if (pvSlots.length && bookBtn) {
    let svcName = '1-on-1 Consultation · 30 mins';
    let slotLabel = 'Today · 10:30 AM';

    const syncApp = () => {
      if (appSvcNameEl) appSvcNameEl.textContent = svcName;
      if (bookingSummaryEl) bookingSummaryEl.textContent = `Chosen time: ${svcName} on ${slotLabel}`;
      if (bookReceiptDetailEl) bookReceiptDetailEl.textContent = `${svcName} saved for ${slotLabel}`;
    };

    appSvcBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        appSvcBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', String(on));
        });
        svcName = btn.dataset.svcName || svcName;
        syncApp();
      });
    });

    const selectSlot = (selected, moveFocus = false) => {
      slotLabel = selected.dataset.slotLabel || 'Today · 10:30 AM';
      pvSlots.forEach((item) => {
        const on = item === selected;
        item.classList.toggle('is-selected', on);
        item.setAttribute('aria-checked', String(on));
        item.tabIndex = on ? 0 : -1;
      });
      syncApp();
      if (moveFocus) selected.focus();
    };

    pvSlots.forEach((slot, idx) => {
      slot.addEventListener('click', () => selectSlot(slot));
      slot.addEventListener('keydown', (e) => {
        if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault();
          const dir = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
          selectSlot(pvSlots[(idx + dir + pvSlots.length) % pvSlots.length], true);
        }
      });
    });

    bookBtn.addEventListener('click', () => {
      if (appLiveEl && appReceiptEl) {
        syncApp();
        appLiveEl.hidden = true;
        appReceiptEl.hidden = false;
        bookResetBtn?.focus();
      }
    });

    bookResetBtn?.addEventListener('click', () => {
      if (appLiveEl && appReceiptEl) {
        appReceiptEl.hidden = true;
        appLiveEl.hidden = false;
        bookBtn.focus();
      }
    });

    syncApp();
  }
});
