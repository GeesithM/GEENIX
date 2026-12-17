/**
 * GEENIX - Core Runtime  |  assets/js/core.js
 * Strictly CSP-safe (zero inline styles, zero innerHTML)
 */
'use strict';

(() => {
  const THEME_STORAGE_KEY = 'geenix-theme';
  const THEME_COLORS = { dark: '#060911', light: '#fafbfd' };
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const getSavedTheme = () => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'light' || stored === 'dark') return stored;
    } catch {
      // Ignore storage restrictions
    }
    return 'dark';
  };

  const applyTheme = (theme, persist = false) => {
    const mode = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = mode;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', THEME_COLORS[mode]);
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, mode);
      } catch {
        // Ignore storage restrictions
      }
    }
    return mode;
  };

  let currentTheme = applyTheme(getSavedTheme(), false);

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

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

  const getElementByHash = (hash) => {
    if (!hash || hash === '#' || !hash.startsWith('#')) return null;
    try {
      const id = decodeURIComponent(hash.slice(1));
      return id ? document.getElementById(id) : null;
    } catch {
      return null;
    }
  };

  const createTriggerIcon = (name) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', name === 'x' ? 'ico cb-icon-close' : 'ico cb-icon-chat');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    if (name === 'x') {
      const l1 = document.createElementNS(SVG_NS, 'path');
      l1.setAttribute('d', 'M18 6 6 18');
      const l2 = document.createElementNS(SVG_NS, 'path');
      l2.setAttribute('d', 'm6 6 12 12');
      svg.append(l1, l2);
    } else {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z');
      svg.append(p);
    }
    return svg;
  };

  const writeClipboard = async (value) => {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        // Fallback below
      }
    }
    const temp = document.createElement('textarea');
    temp.value = value;
    temp.className = 'sr-only';
    temp.setAttribute('readonly', '');
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    temp.remove();
    return ok;
  };

  window.__geenixCopy = writeClipboard;

  document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hdr = $('#hdr');
    const themeToggle = $('#theme-toggle');
    const cmdTrigger = $('#cmd-trigger');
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
    const isInnerScrolledHeader = hdr?.classList.contains('scrolled') && !sections.some((s) => s.id === 'home');

    /* Legacy #estimator hash redirect to #finder */
    if (window.location.hash === '#estimator' && document.getElementById('finder')) {
      window.location.hash = '#finder';
    }

    /* Live Sri Lanka Status */
    const timeEls = $$('.js-colombo-time');
    const statusEls = $$('.js-colombo-status');
    const updateColomboClock = () => {
      if (!timeEls.length && !statusEls.length) return;
      try {
        const now = new Date();
        const timeStr = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Colombo',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(now);
        const day = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Colombo',
          weekday: 'short',
        }).format(now);
        const hour = Number(timeStr.split(':')[0]);
        const isOpenHours = day !== 'Sun' && hour >= 9 && hour < 18;
        timeEls.forEach((el) => { el.textContent = `${timeStr} IST`; });
        statusEls.forEach((el) => { el.textContent = isOpenHours ? 'Open today · Replies within 24h' : 'Replies within 24h'; });
      } catch {
        // Keep static fallback
      }
    };
    updateColomboClock();
    setInterval(updateColomboClock, 30000);

    /* Theme Toggle + Circular Iris View Transition */
    const syncThemeToggle = (mode) => {
      if (!themeToggle) return;
      const isLight = mode === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      themeToggle.title = isLight ? 'Switch to dark theme' : 'Switch to light theme';
    };
    syncThemeToggle(currentTheme);

    const switchThemeWithIris = (originX, originY) => {
      const next = currentTheme === 'light' ? 'dark' : 'light';
      if (!document.startViewTransition || prefersReducedMotion) {
        currentTheme = applyTheme(next, true);
        syncThemeToggle(currentTheme);
        return;
      }

      const x = typeof originX === 'number' && originX > 0 ? originX : window.innerWidth - 48;
      const y = typeof originY === 'number' && originY > 0 ? originY : 32;
      const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      document.documentElement.classList.add('theme-vt');
      const transition = document.startViewTransition(() => {
        currentTheme = applyTheme(next, true);
        syncThemeToggle(currentTheme);
      });

      transition.ready
        .then(() => {
          try {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 440,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          } catch {
            // Safe fallback
          }
        })
        .catch(() => {});

      transition.finished.finally(() => {
        document.documentElement.classList.remove('theme-vt');
      });
    };

    window.__geenixSwitchTheme = switchThemeWithIris;

    themeToggle?.addEventListener('click', (e) => {
      const rect = themeToggle.getBoundingClientRect();
      switchThemeWithIris(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2);
    });

    if (fyear) fyear.textContent = String(new Date().getFullYear());

    /* Smooth Hash Scrolling */
    const scrollToElement = (target, hash = '') => {
      if (!target) return;
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - HDR_OFFSET);
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      if (history.pushState && hash && hash !== '#') history.pushState(null, '', hash);
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    };
    window.__geenixScrollTo = scrollToElement;

    /* OS-Aware Shortcut Keycap */
    const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
    $$('.cmd-kbd').forEach((el) => { el.textContent = isApple ? '⌘K' : 'Ctrl K'; });

    /* On-Demand Command Palette Loader */
    let cmdLoading = false;
    const loadCmd = (openWhenReady = false) => {
      if (openWhenReady) window.__geenixOpenCmdPending = true;
      if (window.__geenixCmd) {
        if (openWhenReady) window.__geenixCmd.open();
        return;
      }
      if (cmdLoading) return;
      cmdLoading = true;

      if (!document.querySelector('link[href*="/assets/css/command.css"]')) {
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = '/assets/css/command.css?v=2';
        document.head.appendChild(css);
      }

      const js = document.createElement('script');
      js.src = '/assets/js/command.js?v=3';
      js.defer = true;
      document.body.appendChild(js);
    };
    window.__geenixLoadCmd = loadCmd;

    if (cmdTrigger) {
      cmdTrigger.addEventListener('pointerenter', () => loadCmd(false), { once: true });
      cmdTrigger.addEventListener('focus', () => loadCmd(false), { once: true });
      cmdTrigger.addEventListener('click', () => {
        window.__geenixCloseNav?.();
        if (window.__geenixCmd) window.__geenixCmd.open();
        else loadCmd(true);
      });
    }

    document.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === 'k') {
        e.preventDefault();
        window.__geenixCloseNav?.();
        if (window.__geenixCmd) window.__geenixCmd.toggle();
        else loadCmd(true);
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable;
        if (!isTyping) {
          e.preventDefault();
          if (window.__geenixCmd) window.__geenixCmd.open();
          else loadCmd(true);
        }
      }
    });

    /* Header Scroll State & Scroll-Spy */
    const handleScroll = rafThrottle(() => {
      const y = window.scrollY;
      if (hdr && !isInnerScrolledHeader) hdr.classList.toggle('scrolled', y > SCROLL_GLASS);
      btt?.classList.toggle('show', y > SCROLL_BTT);

      if (navHashLinks.length && sections.length) {
        let currentId = sections[0]?.id || '';
        for (const section of sections) {
          if (y >= section.offsetTop - HDR_OFFSET - 32) currentId = section.id;
        }
        for (const link of navHashLinks) {
          const isActive = link.getAttribute('href') === `#${currentId}`;
          link.classList.toggle('active', isActive);
          if (isActive) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    /* Accessible Mobile Nav Drawer */
    let closeNav = () => {};
    if (navToggle && navList) {
      const setOutsideInert = (state) => {
        if (mainEl) mainEl.inert = state;
        if (footerEl) footerEl.inert = state;
      };
      const getFocusableNavItems = () =>
        $$('a[href], button:not([disabled])', navList).filter((el) => !el.closest('[hidden]'));

      const handleOutsideClick = (e) => {
        if (!navList.contains(e.target) && !navToggle.contains(e.target)) closeNav();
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

      navToggle.addEventListener('click', () => (navList.classList.contains('open') ? closeNav() : openNav()));
      navList.addEventListener('click', (e) => { if (e.target.closest('a[href]')) closeNav(); });
      window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) closeNav(); });
    }
    window.__geenixCloseNav = closeNav;

    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href) return;
        const target = href === '#' ? document.documentElement : getElementByHash(href);
        if (!target) {
          closeNav();
          return;
        }
        e.preventDefault();
        closeNav();
        if (href === '#') window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        else scrollToElement(target, href);
      });
    });

    btt?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      const target = mainEl || $('h1');
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
    });

    /* Filter Bars */
    $$('.filter-bar').forEach((bar) => {
      const pills = $$('.filter-pill', bar);
      const grid = bar.parentElement?.querySelector('[data-filter-grid]') || bar.nextElementSibling;
      if (!grid) return;
      const cards = $$('[data-cat]', grid);
      if (!pills.length || !cards.length) return;
      pills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const filter = pill.dataset.filter || 'all';
          pills.forEach((p) => {
            const on = p === pill;
            p.classList.toggle('is-active', on);
            p.setAttribute('aria-pressed', String(on));
          });
          cards.forEach((card) => {
            card.hidden = !(filter === 'all' || card.dataset.cat === filter);
          });
        });
      });
    });

    /* Copy Buttons */
    $$('[data-copy]').forEach((btn) => {
      const defaultLabel = btn.textContent.trim() || 'Copy';
      let resetTimer = null;
      btn.addEventListener('click', async () => {
        const value = btn.dataset.copy;
        if (!value) return;
        if (await writeClipboard(value)) {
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

    /* Guide Sticky TOC */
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
        tocLinks.forEach((link) => link.classList.toggle('is-active', link === linkById.get(id)));
      };
      if (headings.length) {
        setActiveToc(headings[0].id);
        const tocObs = new IntersectionObserver((entries) => {
          const visible = entries.find((entry) => entry.isIntersecting);
          if (visible) setActiveToc(visible.target.id);
        }, { rootMargin: '-96px 0px -60% 0px', threshold: 0 });
        headings.forEach((h) => tocObs.observe(h));
      }
    }

    /* FAQ Expand/Collapse & Live Search */
    const faqToggleAll = $('#faq-toggle-all');
    const faqSearchInput = $('#faq-search');
    const faqMatchCountEl = $('#faq-match-count');
    const faqEmptyEl = $('#faq-empty');
    const faqResetBtn = $('#faq-reset-btn');

    if (faqToggleAll || faqSearchInput) {
      const faqItems = $$('.faq-item');
      const faqSections = $$('.svc-section').filter((sec) => $('.faq-item', sec));
      const getVisibleFaqItems = () => faqItems.filter((item) => !item.hidden);

      const syncFaqToggle = () => {
        if (!faqToggleAll) return;
        const visible = getVisibleFaqItems();
        const allOpen = visible.length > 0 && visible.every((item) => item.open);
        faqToggleAll.textContent = allOpen ? 'Collapse all' : 'Expand all';
        faqToggleAll.setAttribute('aria-expanded', String(allOpen));
      };

      const filterFaq = () => {
        if (!faqSearchInput) return;
        const query = faqSearchInput.value.trim().toLowerCase();
        let matches = 0;
        faqItems.forEach((item, idx) => {
          const hit = !query || (item.textContent || '').toLowerCase().includes(query);
          item.hidden = !hit;
          item.open = query ? hit : idx === 0;
          if (hit) matches += 1;
        });
        faqSections.forEach((sec) => {
          sec.hidden = !$$('.faq-item', sec).some((item) => !item.hidden);
        });
        if (faqMatchCountEl) faqMatchCountEl.textContent = matches === 1 ? '1 answer' : `${matches} answers`;
        if (faqEmptyEl) faqEmptyEl.hidden = matches > 0;
        syncFaqToggle();
      };

      syncFaqToggle();
      faqToggleAll?.addEventListener('click', () => {
        const visible = getVisibleFaqItems();
        const shouldOpen = visible.some((item) => !item.open);
        visible.forEach((item) => { item.open = shouldOpen; });
        syncFaqToggle();
      });
      faqItems.forEach((item) => item.addEventListener('toggle', syncFaqToggle));
      faqSearchInput?.addEventListener('input', filterFaq);
      faqResetBtn?.addEventListener('click', () => {
        if (faqSearchInput) {
          faqSearchInput.value = '';
          filterFaq();
          faqSearchInput.focus();
        }
      });
    }

    /* Progressive Below-the-Fold Reveal (Zero initial opacity:0 above the fold) */
    const autoReveal = $$('.feature-card, .process-step, .related-link, .svc-cta-banner')
      .filter((el) => !el.classList.contains('js-reveal'));
    autoReveal.forEach((el) => el.classList.add('js-reveal'));

    const revealEls = $$('.js-reveal');
    const initialHashTarget = getElementByHash(window.location.hash);

    if (!prefersReducedMotion && !initialHashTarget && revealEls.length && 'IntersectionObserver' in window) {
      const revealObs = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-queued');
            entry.target.classList.add('revealed');
            revealObs.unobserve(entry.target);
          }
        }
      }, { threshold: 0.04, rootMargin: '0px 0px -24px 0px' });

      revealEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top >= window.innerHeight * 0.98) {
          el.classList.add('is-queued');
          revealObs.observe(el);
        } else {
          el.classList.add('revealed');
        }
      });
    } else {
      revealEls.forEach((el) => el.classList.add('revealed'));
    }

    /* Zero-Cost Concierge Trigger & On-Demand Script Loader */
    let chatLoading = false;
    const loadChat = (openWhenReady = false) => {
      if (openWhenReady) window.__geenixOpenChatPending = true;
      if (document.querySelector('script[src*="/assets/js/chatbot.js"]')) {
        if (openWhenReady) {
          setTimeout(() => window.dispatchEvent(new CustomEvent('geenix:open-chat')), 0);
        }
        return;
      }
      if (chatLoading) return;
      chatLoading = true;

      if (!document.querySelector('link[href*="/assets/css/chatbot.css"]')) {
        const stylesheet = document.createElement('link');
        stylesheet.rel = 'stylesheet';
        stylesheet.href = '/assets/css/chatbot.css?v=2';
        document.head.appendChild(stylesheet);
      }

      const script = document.createElement('script');
      script.src = '/assets/js/chatbot.js?v=3';
      script.defer = true;
      document.body.appendChild(script);
    };
    window.__geenixLoadChat = loadChat;

    if (!document.body.classList.contains('error-page')) {
      const trigger = document.createElement('button');
      trigger.className = 'chatbot-trigger';
      trigger.id = 'chatbot-trigger';
      trigger.type = 'button';
      trigger.setAttribute('aria-label', 'Open GEENIX assistant');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', 'chatbot-window');
      trigger.title = 'Ask GEENIX Concierge';

      const badge = document.createElement('span');
      badge.className = 'chatbot-badge';
      badge.setAttribute('aria-hidden', 'true');
      trigger.append(createTriggerIcon('message-square'), createTriggerIcon('x'), badge);
      document.body.append(trigger);

      setTimeout(() => trigger.classList.add('show'), 900);
      trigger.addEventListener('pointerenter', () => loadChat(false), { once: true });
      trigger.addEventListener('focus', () => loadChat(false), { once: true });
      trigger.addEventListener('click', () => {
        if (!trigger.dataset.ready) loadChat(true);
      });
    }
  });
})();
