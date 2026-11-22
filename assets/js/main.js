/**
 * GEENIX — Core Interactive Script  |  assets/js/main.js  v5.0
 * ─────────────────────────────────────────────────────────────────
 * Handles:
 *  • Native CSS scroll-driven progress fallback (when unsupported)
 *  • Floating glass header state & scroll-spy
 *  • Accessible mobile nav drawer (inert isolation, ESC, focus management)
 *  • Safe smooth anchor scrolling (selector-injection safe)
 *  • Interactive pointer spotlight & 3D hero terminal tilt (hover pointers)
 *  • Animated hero stat counters
 *  • IntersectionObserver scroll reveals
 *  • Accessible Web3Forms contact validation & submission (zero innerHTML)
 *  • Back-to-top button, dynamic footer year & deferred AI assistant
 * ─────────────────────────────────────────────────────────────────
 */

'use strict';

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
  const hasHoverPointer = window.matchMedia('(hover: hover)').matches;
  const supportsScrollTimeline = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline', 'scroll()');

  const hdr = $('#hdr');
  const navToggle = $('#nav-toggle');
  const navList = $('#nav-list');
  const mainEl = $('#main');
  const footerEl = $('footer');
  const btt = $('#btt');
  const fyear = $('#fyear');
  const navHashLinks = $$('.nl[href^="#"]');
  const sections = $$('section[id]');

  const HDR_OFFSET = 84;
  const SCROLL_GLASS = 36;
  const SCROLL_BTT = 340;
  const isInnerScrolledHeader = hdr?.classList.contains('scrolled') && !sections.some(s => s.id === 'home');

  /* ── Dynamic Footer Year ──────────────────────────────────────── */
  if (fyear) {
    fyear.textContent = String(new Date().getFullYear());
  }

  /* ── Top Scroll Progress Bar ──────────────────────────────────── */
  let scrollProgress = $('#scroll-progress');
  if (!scrollProgress) {
    scrollProgress = document.createElement('div');
    scrollProgress.id = 'scroll-progress';
    scrollProgress.setAttribute('aria-hidden', 'true');
    document.body.prepend(scrollProgress);
  }

  /* ── Header Glass, Scroll Progress Fallback & Scroll-Spy ──────── */
  const handleScroll = rafThrottle(() => {
    const y = window.scrollY;

    if (!supportsScrollTimeline && !prefersReducedMotion) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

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

    const desktopMedia = window.matchMedia('(min-width: 921px)');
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

  /* ── Cursor Spotlight & 3D Terminal Tilt (Hover Pointers Only) ── */
  if (!prefersReducedMotion && hasHoverPointer) {
    const spotlightTargets = $$(
      '.svc-card, .port-card, .feature-card, .ap-item, .process-step, .related-link, .cinfo-list li'
    );

    spotlightTargets.forEach((card) => {
      const updateSpotlight = rafThrottle((clientX, clientY) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${clientY - rect.top}px`);
      });

      card.addEventListener('mousemove', (e) => updateSpotlight(e.clientX, e.clientY), { passive: true });
    });

    const heroTerm = $('.hero-terminal');
    if (heroTerm) {
      const updateTilt = rafThrottle((clientX, clientY) => {
        const rect = heroTerm.getBoundingClientRect();
        const nx = ((clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;
        heroTerm.style.setProperty('--rx', `${(-ny * 4).toFixed(2)}deg`);
        heroTerm.style.setProperty('--ry', `${(nx * 4).toFixed(2)}deg`);
      });

      heroTerm.addEventListener('mousemove', (e) => updateTilt(e.clientX, e.clientY), { passive: true });
      heroTerm.addEventListener('mouseleave', () => {
        heroTerm.style.setProperty('--rx', '0deg');
        heroTerm.style.setProperty('--ry', '0deg');
      }, { passive: true });
    }
  }

  /* ── Animated Hero Stat Counters ──────────────────────────────── */
  const statsWrap = $('.hero-stats');
  if (statsWrap && !prefersReducedMotion) {
    let animated = false;

    const animateStats = () => {
      if (animated) return;
      animated = true;

      $$('.hs-n', statsWrap).forEach((statEl) => {
        const textNode = statEl.firstChild;
        if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return;
        const target = parseInt(textNode.nodeValue.trim(), 10);
        if (Number.isNaN(target) || target <= 0) return;

        const duration = 900;
        let start = null;
        const step = (now) => {
          if (start === null) start = now;
          const t = Math.min(1, Math.max(0, (now - start) / duration));
          const eased = 1 - Math.pow(1 - t, 3);
          textNode.nodeValue = String(Math.round(target * eased));
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            textNode.nodeValue = String(target);
          }
        };
        requestAnimationFrame(step);
      });
    };

    const statsObs = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) {
        animateStats();
        statsObs.disconnect();
      }
    }, { threshold: 0.25 });

    statsObs.observe(statsWrap);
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
        el.style.transitionDelay = `${(idx % 4) * 0.06}s`;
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

    const icon = document.createElement('i');
    icon.className = type === 'success' ? 'fas fa-circle-check' : 'fas fa-circle-exclamation';
    icon.setAttribute('aria-hidden', 'true');

    const body = document.createElement('div');
    const title = document.createElement('strong');
    const desc = document.createElement('span');

    if (type === 'success') {
      title.textContent = 'Message sent!';
      desc.textContent = "We'll respond within 24 hours.";
    } else {
      title.textContent = 'Failed to send.';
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
      const icon = submitBtn.querySelector('i');
      submitBtn.disabled = isSubmitting;
      submitBtn.setAttribute('aria-busy', String(isSubmitting));
      if (lbl) lbl.textContent = isSubmitting ? 'Sending…' : defaultLabel;
      if (icon) icon.className = isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-paper-plane';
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

      // Honeypot check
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
      defaultLabel: 'Send Message',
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
      defaultLabel: 'Send Inquiry',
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

  /* ── Deferred AI Assistant Widget ─────────────────────────────── */
  const loadChatbot = () => {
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
