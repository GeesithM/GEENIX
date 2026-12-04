/**
 * GEENIX — Core Interactive Script  |  assets/js/main.js
 * ─────────────────────────────────────────────────────────────────
 * Handles:
 *  • Warm Dark / Warm Paper Light theme persistence & toggle
 *  • Header scroll state & scroll-spy
 *  • Accessible mobile nav drawer (inert isolation, ESC, focus management)
 *  • Safe smooth anchor scrolling (selector-injection safe)
 *  • Multi-deliverable hero preview tabs, payment radios & booking slots
 *  • One-click clipboard copy controls
 *  • Sticky guide Table of Contents scroll-spy & FAQ expand/collapse all
 *  • IntersectionObserver scroll reveals
 *  • Accessible Web3Forms contact validation & submission (zero innerHTML)
 *  • Back-to-top button, dynamic footer year & deferred concierge widget
 * ─────────────────────────────────────────────────────────────────
 */

'use strict';

const THEME_STORAGE_KEY = 'geenix-theme';
const THEME_COLORS = { dark: '#161513', light: '#f7f4ee' };

const getSavedTheme = () => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return 'dark';
};

const applyTheme = (theme, persist = false) => {
  const mode = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = mode;

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', THEME_COLORS[mode]);
  }

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage access errors
    }
  }

  return mode;
};

// Apply saved theme immediately before first DOMContentLoaded paint
let currentTheme = applyTheme(getSavedTheme(), false);

const rafThrottle = (fn) => {
  let ticking = false;
  return (...args) => {
    if (!ticking) {
      requestAnimationFrame(() => {
        fn(...args);
        ticking = false;
      });
      ticking = true;
    }
  };
};

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Build a 16px Lucide-style 1.5-stroke SVG icon without innerHTML */
const createSvgIcon = (name) => {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'ico');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  if (name === 'check-circle') {
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'm9 12 2 2 4-4');
    svg.append(circle, path);
  } else if (name === 'alert-circle') {
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', '12');
    line.setAttribute('y1', '8');
    line.setAttribute('x2', '12');
    line.setAttribute('y2', '12');
    const dot = document.createElementNS(SVG_NS, 'line');
    dot.setAttribute('x1', '12');
    dot.setAttribute('y1', '16');
    dot.setAttribute('x2', '12.01');
    dot.setAttribute('y2', '16');
    svg.append(circle, line, dot);
  }

  return svg;
};

/** Safely resolve a #hash string to an element without querySelector injection/crash */
const getElementByHash = (hash) => {
  if (!hash || hash === '#' || !hash.startsWith('#')) return null;
  try {
    const id = decodeURIComponent(hash.slice(1));
    return id ? document.getElementById(id) : null;
  } catch {
    return null;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hdr = $('#hdr');
  const themeToggle = $('#theme-toggle');
  const navToggle = $('#nav-toggle');
  const navList = $('#nav-list');
  const mainEl = $('#main');
  const footerEl = $('footer');
  const btt = $('#btt');
  const fyear = $('#fyear');
  const navHashLinks = $$('.nl[href^="#"]');
  const sections = $$('section[id]');

  const HDR_OFFSET = 80;
  const SCROLL_GLASS = 36;
  const SCROLL_BTT = 340;
  const isInnerScrolledHeader = hdr?.classList.contains('scrolled') && !sections.some(s => s.id === 'home');

  /* ── Theme Toggle Sync ────────────────────────────────────────── */
  const syncThemeToggle = (mode) => {
    if (!themeToggle) return;
    const isLight = mode === 'light';
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    themeToggle.title = isLight ? 'Switch to dark theme' : 'Switch to light theme';
  };

  syncThemeToggle(currentTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = currentTheme === 'light' ? 'dark' : 'light';
      currentTheme = applyTheme(next, true);
      syncThemeToggle(currentTheme);
    });
  }

  /* ── Dynamic Footer Year ──────────────────────────────────────── */
  if (fyear) {
    fyear.textContent = String(new Date().getFullYear());
  }

  /* ── Header Scroll State & Scroll-Spy ─────────────────────────── */
  const handleScroll = rafThrottle(() => {
    const y = window.scrollY;

    if (hdr && !isInnerScrolledHeader) {
      hdr.classList.toggle('scrolled', y > SCROLL_GLASS);
    }

    btt?.classList.toggle('show', y > SCROLL_BTT);

    if (navHashLinks.length && sections.length) {
      let currentId = sections[0]?.id || '';
      for (const section of sections) {
        if (y >= section.offsetTop - HDR_OFFSET - 32) {
          currentId = section.id;
        }
      }

      for (const link of navHashLinks) {
        const isActive = link.getAttribute('href') === `#${currentId}`;
        link.classList.toggle('active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
  });

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll, { passive: true });
  handleScroll();

  /* ── Accessible Mobile Navigation Drawer ──────────────────────── */
  let closeNav = () => {};

  if (navToggle && navList) {
    const setOutsideInert = (state) => {
      if (mainEl) mainEl.inert = state;
      if (footerEl) footerEl.inert = state;
    };

    const getFocusableNavItems = () =>
      $$('a[href], button:not([disabled])', navList).filter(el => !el.closest('[hidden]'));

    const handleOutsideClick = (e) => {
      if (!navList.contains(e.target) && !navToggle.contains(e.target)) {
        closeNav();
      }
    };

    const handleNavKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeNav();
        navToggle.focus();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = [navToggle, ...getFocusableNavItems()];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const openNav = () => {
      document.body.classList.add('nav-open');
      setOutsideInert(true);
      navList.classList.add('open');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Close navigation menu');

      const items = getFocusableNavItems();
      if (items.length) items[0].focus();

      document.addEventListener('click', handleOutsideClick, true);
      document.addEventListener('keydown', handleNavKeyDown);
    };

    closeNav = () => {
      if (!navList.classList.contains('open')) return;
      navList.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open navigation menu');
      document.body.classList.remove('nav-open');
      setOutsideInert(false);

      document.removeEventListener('click', handleOutsideClick, true);
      document.removeEventListener('keydown', handleNavKeyDown);
    };

    navToggle.addEventListener('click', () => {
      if (navList.classList.contains('open')) {
        closeNav();
      } else {
        openNav();
      }
    });

    navList.addEventListener('click', (e) => {
      if (e.target.closest('a[href]')) {
        closeNav();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 961px)');
    desktopMedia.addEventListener('change', (e) => {
      if (e.matches) closeNav();
    });
  }

  /* ── Safe Smooth Anchor Scrolling ─────────────────────────────── */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href) return;

      const target = href === '#' ? document.documentElement : getElementByHash(href);
      if (!target) return;

      e.preventDefault();
      closeNav();

      const top = href === '#'
        ? 0
        : Math.max(0, target.getBoundingClientRect().top + window.scrollY - HDR_OFFSET);

      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });

      if (history.pushState && href !== '#') {
        history.pushState(null, '', href);
      }

      if (href !== '#') {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
    });
  });

  /* ── Back to Top ──────────────────────────────────────────────── */
  if (btt) {
    btt.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      const target = mainEl || $('h1');
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
    });
  }

  /* ── Multi-Deliverable Hero Preview Tabs & Radio Controls ─────── */
  const pvTabs = $$('.pv-tab[role="tab"]');
  const pvVitalsText = $('#pv-vitals-text');
  if (pvTabs.length) {
    const activateTab = (tab, moveFocus = false) => {
      const targetId = tab.getAttribute('aria-controls');
      pvTabs.forEach((item) => {
        const active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
        const panelId = item.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !active;
      });
      if (pvVitalsText && tab.dataset.vitals) {
        pvVitalsText.textContent = tab.dataset.vitals;
      }
      if (moveFocus) tab.focus();
      if (targetId) {
        const activePanel = document.getElementById(targetId);
        if (activePanel) activePanel.hidden = false;
      }
    };

    pvTabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const next = pvTabs[(idx + dir + pvTabs.length) % pvTabs.length];
          activateTab(next, true);
        }
      });
    });
  }

  const initRadioGroup = (selector, summaryEl) => {
    const items = $$(selector);
    if (!items.length) return;

    const selectItem = (selected, moveFocus = false) => {
      items.forEach((item) => {
        const active = item === selected;
        item.classList.toggle('is-selected', active);
        item.setAttribute('aria-checked', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      if (summaryEl && selected.dataset.summary) {
        summaryEl.textContent = selected.dataset.summary;
      }
      if (moveFocus) selected.focus();
    };

    items.forEach((item, idx) => {
      item.addEventListener('click', () => selectItem(item));
      item.addEventListener('keydown', (e) => {
        if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
          e.preventDefault();
          const dir = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
          const next = items[(idx + dir + items.length) % items.length];
          selectItem(next, true);
        }
      });
    });
  };

  initRadioGroup('.pv-method[role="radio"]', $('#pv-checkout-summary'));
  initRadioGroup('.pv-slot[role="radio"]', $('#pv-booking-summary'));

  /* ── One-Click Copy Buttons ───────────────────────────────────── */
  $$('[data-copy]').forEach((btn) => {
    const defaultLabel = btn.textContent.trim() || 'Copy';
    let resetTimer = null;

    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;

      let copied = false;
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.className = 'sr-only';
        temp.setAttribute('readonly', '');
        document.body.appendChild(temp);
        temp.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        temp.remove();
      }

      if (copied) {
        if (resetTimer) clearTimeout(resetTimer);
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        resetTimer = setTimeout(() => {
          btn.textContent = defaultLabel;
          btn.classList.remove('is-copied');
        }, 1800);
      }
    });
  });

  /* ── Guide Sticky Table of Contents Scroll-Spy ────────────────── */
  const tocLinks = $$('.guide-toc a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const linkById = new Map();
    const headings = [];

    tocLinks.forEach((link) => {
      const target = getElementByHash(link.getAttribute('href'));
      if (target) {
        linkById.set(target.id, link);
        headings.push(target);
      }
    });

    const setActiveToc = (id) => {
      tocLinks.forEach((link) => {
        link.classList.toggle('is-active', link === linkById.get(id));
      });
    };

    if (headings.length) {
      setActiveToc(headings[0].id);
      const tocObs = new IntersectionObserver((entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          setActiveToc(visible.target.id);
        }
      }, {
        rootMargin: '-96px 0px -60% 0px',
        threshold: 0,
      });

      headings.forEach((h) => tocObs.observe(h));
    }
  }

  /* ── FAQ Expand / Collapse All ────────────────────────────────── */
  const faqToggleAll = $('#faq-toggle-all');
  if (faqToggleAll) {
    const faqItems = $$('.faq-item');
    const syncFaqToggle = () => {
      const allOpen = faqItems.length > 0 && faqItems.every((item) => item.open);
      faqToggleAll.textContent = allOpen ? 'Collapse all' : 'Expand all';
      faqToggleAll.setAttribute('aria-expanded', String(allOpen));
    };

    syncFaqToggle();
    faqToggleAll.addEventListener('click', () => {
      const shouldOpen = faqItems.some((item) => !item.open);
      faqItems.forEach((item) => {
        item.open = shouldOpen;
      });
      syncFaqToggle();
    });

    faqItems.forEach((item) => {
      item.addEventListener('toggle', syncFaqToggle);
    });
  }

  /* ── Scroll Reveal Observer ───────────────────────────────────── */
  const autoReveal = $$('.feature-card, .process-step, .related-link, .svc-cta-banner')
    .filter(el => !el.classList.contains('js-reveal'));
  autoReveal.forEach(el => el.classList.add('js-reveal'));

  const revealEls = $$('.js-reveal');
  const initialHashTarget = getElementByHash(window.location.hash);

  if (!prefersReducedMotion && !initialHashTarget && revealEls.length && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObs.unobserve(entry.target);
        }
      }
    }, {
      threshold: 0.04,
      rootMargin: '0px 0px -24px 0px',
    });

    revealEls.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('revealed');
      } else {
        el.style.transitionDelay = `${(idx % 4) * 0.05}s`;
        revealObs.observe(el);
      }
    });
  } else {
    revealEls.forEach(el => el.classList.add('revealed'));
  }

  /* ── Contact Forms (#cform & #contact-form) ───────────────────── */
  const ALLOWED_FORM_HOSTS = new Set(['api.web3forms.com']);

  const buildStatusBanner = (type) => {
    const wrap = document.createElement('div');
    wrap.className = `fstat ${type === 'success' ? 'fsucc' : 'ferr'}`;
    wrap.setAttribute('role', 'alert');
    wrap.setAttribute('aria-atomic', 'true');

    const icon = createSvgIcon(type === 'success' ? 'check-circle' : 'alert-circle');

    const body = document.createElement('div');
    const title = document.createElement('strong');
    const desc = document.createElement('span');

    if (type === 'success') {
      title.textContent = 'Message sent';
      desc.textContent = "We'll respond within 24 hours.";
    } else {
      title.textContent = 'Could not send right now';
      desc.append('Please email us directly at ');
      const mailLink = document.createElement('a');
      mailLink.href = 'mailto:hello@geenix.live';
      mailLink.textContent = 'hello@geenix.live';
      desc.append(mailLink);
    }

    body.append(title, desc);
    wrap.append(icon, body);
    return wrap;
  };

  const initContactForm = ({ form, fieldMap, submitBtn, defaultLabel, successEl, errorEl, statusWrap }) => {
    if (!form || !submitBtn) return;

    let lastSubmitTime = 0;
    const SUBMIT_COOLDOWN_MS = 5000;

    const fields = Object.keys(fieldMap)
      .map(id => document.getElementById(id))
      .filter(el => el && form.contains(el));

    const validateField = (field) => {
      const cfg = fieldMap[field.id];
      if (!cfg) return { valid: true, message: '' };
      const value = field.value.trim();

      if (cfg.required && !value) return { valid: false, message: cfg.messages.required };
      if (cfg.minLength && value.length < cfg.minLength) return { valid: false, message: cfg.messages.minLength };
      if (cfg.maxLength && value.length > cfg.maxLength) return { valid: false, message: `Maximum ${cfg.maxLength} characters allowed.` };
      if (cfg.pattern && value && !cfg.pattern.test(value)) return { valid: false, message: cfg.messages.pattern };
      return { valid: true, message: '' };
    };

    const setFieldError = (field, message) => {
      const cfg = fieldMap[field.id];
      const errEl = cfg?.errId ? document.getElementById(cfg.errId) : null;
      if (!errEl) return;

      if (message) {
        errEl.textContent = message;
        errEl.hidden = false;
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', errEl.id);
      } else {
        errEl.textContent = '';
        errEl.hidden = true;
        field.removeAttribute('aria-invalid');
      }
    };

    fields.forEach((field) => {
      field.addEventListener('blur', () => {
        if (field.value.trim().length > 0 || field.getAttribute('aria-invalid') === 'true') {
          const { valid, message } = validateField(field);
          setFieldError(field, valid ? '' : message);
        }
      });

      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          const { valid, message } = validateField(field);
          setFieldError(field, valid ? '' : message);
        }
      });
    });

    const validateAll = () => {
      let allValid = true;
      let firstInvalid = null;

      fields.forEach((field) => {
        const { valid, message } = validateField(field);
        setFieldError(field, valid ? '' : message);
        if (!valid) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      firstInvalid?.focus();
      return allValid;
    };

    const setSubmitting = (isSubmitting) => {
      const lbl = submitBtn.querySelector('.blbl, span');
      submitBtn.disabled = isSubmitting;
      submitBtn.setAttribute('aria-busy', String(isSubmitting));
      if (lbl) lbl.textContent = isSubmitting ? 'Sending…' : defaultLabel;
    };

    const clearStatus = () => {
      if (successEl) successEl.hidden = true;
      if (errorEl) errorEl.hidden = true;
      if (statusWrap) statusWrap.replaceChildren();
    };

    const showStatus = (type) => {
      if (successEl && errorEl) {
        successEl.hidden = type !== 'success';
        errorEl.hidden = type !== 'error';
        const target = type === 'success' ? successEl : errorEl;
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      } else if (statusWrap) {
        statusWrap.replaceChildren(buildStatusBanner(type));
        statusWrap.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearStatus();

      const honeypot = form.querySelector('[name="botcheck"]');
      if (honeypot && ((honeypot.type === 'checkbox' && honeypot.checked) || (honeypot.type !== 'checkbox' && honeypot.value.trim() !== ''))) {
        showStatus('success');
        form.reset();
        return;
      }

      if (!validateAll()) return;

      const now = Date.now();
      if (now - lastSubmitTime < SUBMIT_COOLDOWN_MS) return;
      lastSubmitTime = now;

      let endpointUrl;
      try {
        endpointUrl = new URL(form.action);
        if (endpointUrl.protocol !== 'https:' || !ALLOWED_FORM_HOSTS.has(endpointUrl.hostname)) {
          throw new Error('Untrusted form destination');
        }
      } catch {
        showStatus('error');
        return;
      }

      setSubmitting(true);

      try {
        const formData = new FormData(form);
        for (const [key, value] of formData.entries()) {
          if (typeof value === 'string') {
            formData.set(key, value.trim());
          }
        }

        const res = await fetch(endpointUrl.toString(), {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        showStatus('success');
        form.reset();
        fields.forEach(f => setFieldError(f, ''));
      } catch {
        showStatus('error');
      } finally {
        setSubmitting(false);
      }
    });
  };

  /* Homepage Contact Form */
  const cform = $('#cform');
  if (cform) {
    initContactForm({
      form: cform,
      submitBtn: $('#sub-btn'),
      defaultLabel: 'Send message',
      successEl: $('#fsucc'),
      errorEl: $('#ferr'),
      fieldMap: {
        fn: {
          errId: 'fn-err',
          required: true,
          minLength: 2,
          maxLength: 80,
          messages: {
            required: 'Please enter your name.',
            minLength: 'Name must be at least 2 characters.',
          },
        },
        fe: {
          errId: 'fe-err',
          required: true,
          maxLength: 100,
          pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          messages: {
            required: 'Please enter your email address.',
            pattern: 'Please enter a valid email address.',
          },
        },
        fm: {
          errId: 'fm-err',
          required: true,
          minLength: 10,
          maxLength: 2000,
          messages: {
            required: 'Please enter a short description of your project.',
            minLength: 'Message must be at least 10 characters.',
          },
        },
      },
    });
  }

  /* Dedicated /contact/ Page Form */
  const contactPageForm = $('#contact-form');
  if (contactPageForm) {
    initContactForm({
      form: contactPageForm,
      submitBtn: $('button[type="submit"]', contactPageForm),
      defaultLabel: 'Send inquiry',
      statusWrap: $('#contact-form-status'),
      fieldMap: {
        'contact-name': {
          errId: 'contact-err-name',
          required: true,
          minLength: 2,
          maxLength: 80,
          messages: {
            required: 'Please enter your full name.',
            minLength: 'Name must be at least 2 characters.',
          },
        },
        'contact-email': {
          errId: 'contact-err-email',
          required: true,
          maxLength: 100,
          pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          messages: {
            required: 'Please enter your email address.',
            pattern: 'Please enter a valid email address.',
          },
        },
        'contact-message': {
          errId: 'contact-err-message',
          required: true,
          minLength: 10,
          maxLength: 2000,
          messages: {
            required: 'Please share your project details.',
            minLength: 'Please enter at least 10 characters.',
          },
        },
      },
    });
  }

  /* ── Deferred Studio Concierge Widget ──────────────────────────── */
  const loadChatbot = () => {
    if (!footerEl && !$('#cform') && !$('#contact-form') && document.body.classList.contains('error-page')) {
      return;
    }
    if (document.querySelector('script[src$="/assets/js/chatbot.js"]')) return;

    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = '/assets/css/chatbot.css';
    document.head.appendChild(stylesheet);

    const script = document.createElement('script');
    script.src = '/assets/js/chatbot.js';
    script.defer = true;
    document.body.appendChild(script);
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadChatbot, { timeout: 2200 });
  } else {
    setTimeout(loadChatbot, 1200);
  }
});
