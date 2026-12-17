/**
 * GEENIX - Lazy-Loaded Quick Find Search Dialog  |  assets/js/command.js
 * Strictly CSP-safe (zero inline styles, zero innerHTML, zero prices)
 */
'use strict';

(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const hdr = document.getElementById('hdr');
  const mainEl = document.getElementById('main');
  const footerEl = document.querySelector('footer');
  const hasFinderHere = Boolean(document.getElementById('finder'));
  const hasContactHere = Boolean(document.getElementById('contact'));

  const createSvg = (kind) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'ico');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.6');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const add = (tag, attrs) => {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      svg.append(el);
    };

    if (kind === 'search') {
      add('circle', { cx: '11', cy: '11', r: '8' });
      add('path', { d: 'm21 21-4.3-4.3' });
    } else if (kind === 'Quick actions') {
      add('polygon', { points: '13 2 3 14 12 14 11 22 21 10 12 10 13 2' });
    } else if (kind === 'Services') {
      add('rect', { width: '7', height: '7', x: '3', y: '3', rx: '1.5' });
      add('rect', { width: '7', height: '7', x: '14', y: '3', rx: '1.5' });
      add('rect', { width: '7', height: '7', x: '14', y: '14', rx: '1.5' });
      add('rect', { width: '7', height: '7', x: '3', y: '14', rx: '1.5' });
    } else {
      add('path', { d: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z' });
      add('path', { d: 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z' });
    }
    return svg;
  };

  const CMD_ITEMS = [
    {
      title: 'Find the right website for your business',
      sub: 'Pick your goal to see what setup fits best',
      tag: 'Planner',
      cat: 'Quick actions',
      keywords: 'website finder planner choose recommend goal timeline',
      action: () => {
        const el = document.getElementById('finder');
        if (hasFinderHere && el && window.__geenixScrollTo) window.__geenixScrollTo(el, '#finder');
        else window.location.href = '/services/#finder';
      },
    },
    {
      title: 'Switch dark / light theme',
      sub: 'Toggle Obsidian Dark and Architectural Light modes',
      tag: 'Theme',
      cat: 'Quick actions',
      keywords: 'dark light mode appearance platinum theme color',
      action: () => window.__geenixSwitchTheme?.(window.innerWidth / 2, 32),
    },
    {
      title: 'Ask GEENIX Assistant',
      sub: 'Quick answers about websites, gateways & timelines',
      tag: 'Assistant',
      cat: 'Quick actions',
      keywords: 'chat assistant help concierge support question',
      action: () => window.__geenixLoadChat?.(true),
    },
    {
      title: 'Copy studio email (hello@geenix.live)',
      sub: 'Copy email address directly to clipboard',
      tag: 'Copy',
      cat: 'Quick actions',
      keywords: 'email mail contact copy hello',
      action: () => window.__geenixCopy?.('hello@geenix.live'),
    },
    {
      title: 'Message GEENIX / Request a free quote',
      sub: 'Sri Lanka team · reply within 24 hours',
      tag: 'Contact',
      cat: 'Quick actions',
      keywords: 'contact hire quote talk message form',
      action: () => {
        const el = document.getElementById('contact');
        if (hasContactHere && el && window.__geenixScrollTo) window.__geenixScrollTo(el, '#contact');
        else window.location.href = '/contact/';
      },
    },
    { title: 'Open WhatsApp (+94 71 893 4434)', sub: 'Direct chat with our team', tag: 'WhatsApp', cat: 'Quick actions', keywords: 'whatsapp phone call sri lanka colombo', href: 'https://wa.me/94718934434', external: true },
    { title: 'Business Websites (Custom)', sub: 'Fast company sites built around your brand', tag: 'Service', cat: 'Services', keywords: 'business website company custom html', href: '/services/web-development/' },
    { title: 'Online Shops (WooCommerce)', sub: 'PayHere, WebXpay, Koko, Mintpay & COD', tag: 'Service', cat: 'Services', keywords: 'ecommerce online store shop woocommerce payhere koko', href: '/services/woocommerce-development/' },
    { title: 'Next.js Websites & Web Apps', sub: 'Fast modern sites & custom web apps', tag: 'Service', cat: 'Services', keywords: 'nextjs web app portal speed performance', href: '/services/nextjs-development/' },
    { title: 'Booking Systems & Web Apps (React)', sub: 'Interactive customer portals & dashboards', tag: 'Service', cat: 'Services', keywords: 'react dashboard portal booking tool', href: '/services/react-development/' },
    { title: 'WordPress Websites', sub: 'Easy for your team to update anytime', tag: 'Service', cat: 'Services', keywords: 'wordpress cms self editable blog', href: '/services/wordpress-development/' },
    { title: 'Website Design & Redesigns', sub: 'Preview your screens before building', tag: 'Service', cat: 'Services', keywords: 'figma ui ux design prototype redesign', href: '/services/ui-ux-design/' },
    { title: 'Google SEO Services', sub: 'Help Sri Lankan & global buyers find you', tag: 'Service', cat: 'Services', keywords: 'seo google ranking search setup', href: '/services/seo-services/' },
    { title: 'Website Speed Upgrades', sub: 'Make slow websites open fast on mobile data', tag: 'Service', cat: 'Services', keywords: 'speed pagespeed slow mobile optimization', href: '/services/website-performance/' },
    { title: 'All 8 Studio Services', sub: 'Browse every service by business goal', tag: 'Overview', cat: 'Services', keywords: 'services overview all', href: '/services/' },
    { title: 'Sri Lanka Website Planning Guide', sub: 'What shapes a website quote & what to check first', tag: 'Guide', cat: 'Guides', keywords: 'plan website quote blog guide sri lanka checklist', href: '/blog/website-cost-sri-lanka/' },
    { title: 'Sri Lanka Payment Gateways Guide', sub: 'Compare PayHere, WebXpay, Genie, Koko & Mintpay', tag: 'Guide', cat: 'Guides', keywords: 'payment gateway payhere webxpay koko mintpay stripe cod', href: '/blog/sri-lanka-payment-gateways/' },
    { title: 'WordPress vs. Custom Website Guide', sub: 'Compare editing, speed & daily care', tag: 'Guide', cat: 'Guides', keywords: 'wordpress vs custom react nextjs compare', href: '/blog/wordpress-vs-custom-website/' },
    { title: 'Portfolio & Case Studies', sub: 'Explore the websites and web apps we build', tag: 'Portfolio', cat: 'Guides', keywords: 'portfolio examples work specimens case studies', href: '/portfolio/' },
    { title: 'Frequently Asked Questions', sub: 'Answers on timelines, gateways & ownership', tag: 'FAQ', cat: 'Guides', keywords: 'about studio colombo team faq questions', href: '/faq/' },
  ];

  const backdrop = document.createElement('div');
  backdrop.className = 'cmd-backdrop';
  backdrop.id = 'cmd-palette';
  backdrop.hidden = true;

  const dialog = document.createElement('div');
  dialog.className = 'cmd-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', 'Quick site search');

  const head = document.createElement('div');
  head.className = 'cmd-head';
  const input = document.createElement('input');
  input.className = 'cmd-input';
  input.id = 'cmd-input';
  input.type = 'search';
  input.placeholder = 'Find a service, portfolio item, guide, or action…';
  input.setAttribute('aria-label', 'Search GEENIX website');
  input.autocomplete = 'off';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'cmd-close';
  closeBtn.type = 'button';
  closeBtn.textContent = 'Esc';
  closeBtn.setAttribute('aria-label', 'Close quick search');
  head.append(createSvg('search'), input, closeBtn);

  const catsWrap = document.createElement('div');
  catsWrap.className = 'cmd-cats';
  catsWrap.setAttribute('role', 'tablist');
  catsWrap.setAttribute('aria-label', 'Search categories');

  const catNames = ['All', 'Quick actions', 'Services', 'Guides'];
  let activeCat = 'All';
  const catBtns = catNames.map((cat) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cat === 'All' ? 'cmd-cat-btn is-active' : 'cmd-cat-btn';
    b.textContent = cat;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(cat === 'All'));
    b.addEventListener('click', () => {
      activeCat = cat;
      catBtns.forEach((btn) => {
        const on = btn === b;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
      renderList();
    });
    catsWrap.append(b);
    return b;
  });

  const list = document.createElement('div');
  list.className = 'cmd-list';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Matching pages and actions');

  const foot = document.createElement('div');
  foot.className = 'cmd-foot';
  const footLeft = document.createElement('span');
  footLeft.textContent = '↑↓ Navigate · ↵ Open · Esc Close';
  const footRight = document.createElement('span');
  footRight.className = 'cmd-foot-brand';
  footRight.textContent = 'GEENIX';
  foot.append(footLeft, footRight);

  dialog.append(head, catsWrap, list, foot);
  backdrop.append(dialog);
  document.body.append(backdrop);

  let filtered = [];
  let selectedIdx = 0;
  let lastFocus = null;
  let previousBackgroundInert = null;

  const setBackgroundInert = (state) => {
    const bttEl = document.getElementById('btt');
    const chatTriggerEl = document.getElementById('chatbot-trigger');
    const background = [hdr, mainEl, footerEl, bttEl, chatTriggerEl].filter(Boolean);
    if (state) {
      if (!previousBackgroundInert) {
        previousBackgroundInert = new Map(background.map((el) => [el, el.inert]));
      }
      background.forEach((el) => { el.inert = true; });
      return;
    }
    if (!previousBackgroundInert) return;
    previousBackgroundInert.forEach((wasInert, el) => { el.inert = wasInert; });
    previousBackgroundInert = null;
  };

  const closePalette = (restoreFocus = true) => {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    setBackgroundInert(false);
    if (restoreFocus && lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  const runItem = (item) => {
    closePalette(false);
    if (typeof item.action === 'function') item.action();
    else if (item.href) {
      if (item.external) window.open(item.href, '_blank', 'noopener,noreferrer');
      else window.location.href = item.href;
    }
  };

  const updateActiveHighlight = () => {
    Array.from(list.querySelectorAll('.cmd-item')).forEach((row, idx) => {
      const active = idx === selectedIdx;
      row.classList.toggle('is-active', active);
      row.setAttribute('aria-selected', String(active));
      if (active) row.scrollIntoView({ block: 'nearest' });
    });
  };

  const renderList = () => {
    const q = input.value.trim().toLowerCase();
    filtered = CMD_ITEMS.filter((item) => {
      if (activeCat !== 'All' && item.cat !== activeCat) return false;
      if (!q) return true;
      return `${item.title} ${item.sub} ${item.tag} ${item.keywords}`.toLowerCase().includes(q);
    });

    selectedIdx = 0;
    const frag = document.createDocumentFragment();
    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'cmd-empty';
      empty.textContent = 'No matching pages found. Try another word.';
      frag.append(empty);
    } else {
      filtered.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = idx === 0 ? 'cmd-item is-active' : 'cmd-item';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(idx === 0));

        const leftWrap = document.createElement('span');
        leftWrap.className = 'cmd-item-left';

        const icoWrap = document.createElement('span');
        icoWrap.className = 'cmd-item-ico';
        icoWrap.setAttribute('aria-hidden', 'true');
        icoWrap.append(createSvg(item.cat));

        const textWrap = document.createElement('span');
        textWrap.className = 'cmd-item-main';
        const titleEl = document.createElement('span');
        titleEl.className = 'cmd-item-title';
        titleEl.textContent = item.title;
        const subEl = document.createElement('span');
        subEl.className = 'cmd-item-sub';
        subEl.textContent = item.sub;
        textWrap.append(titleEl, subEl);

        leftWrap.append(icoWrap, textWrap);

        const tagEl = document.createElement('span');
        tagEl.className = 'cmd-item-tag';
        tagEl.textContent = item.tag;

        btn.append(leftWrap, tagEl);
        btn.addEventListener('mouseenter', () => {
          selectedIdx = idx;
          updateActiveHighlight();
        });
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          runItem(item);
        });
        frag.append(btn);
      });
    }
    list.replaceChildren(frag);
  };

  const openPalette = () => {
    window.__geenixCloseNav?.();
    lastFocus = document.activeElement;
    setBackgroundInert(true);
    backdrop.hidden = false;
    input.value = '';
    activeCat = 'All';
    catBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === 0);
      btn.setAttribute('aria-selected', String(i === 0));
    });
    renderList();
    requestAnimationFrame(() => input.focus());
  };

  closeBtn.addEventListener('click', () => closePalette(true));
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closePalette(true); });
  input.addEventListener('input', renderList);

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette(true);
    } else if (e.key === 'ArrowDown' && filtered.length) {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % filtered.length;
      updateActiveHighlight();
    } else if (e.key === 'ArrowUp' && filtered.length) {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
      updateActiveHighlight();
    } else if (e.key === 'Enter' && document.activeElement === input && filtered.length) {
      e.preventDefault();
      runItem(filtered[selectedIdx]);
    }
  });

  window.__geenixCmd = {
    open: openPalette,
    close: () => closePalette(true),
    toggle: () => (backdrop.hidden ? openPalette() : closePalette(true)),
  };

  if (window.__geenixOpenCmdPending) {
    window.__geenixOpenCmdPending = false;
    openPalette();
  }
})();
