/**
 * GEENIX - Studio Concierge Widget  |  assets/js/chatbot.js
 * ─────────────────────────────────────────────────────────────────
 *  • Zero hardcoded client-side API keys
 *  • Optional server-side proxy endpoint support (/api/chat)
 *  • Built-in instant GEENIX Concierge knowledge engine fallback
 *  • Zero innerHTML on untrusted content (pure DOM node builder + URL allowlist)
 *  • Uniform 16px 1.5-stroke inline SVG icons (zero Font Awesome dependency)
 *  • IME-safe Enter-to-submit, Escape close, focus restore, mobile inert lock
 * ─────────────────────────────────────────────────────────────────
 */

'use strict';

(() => {
  const CHAT_PROXY_ENDPOINT = '';
  const WHATSAPP_URL = 'https://wa.me/94718934434';
  const MAX_HISTORY = 16;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /* ── Curated GEENIX Knowledge Base (Local Zero-Latency Engine) ── */
  const KNOWLEDGE_RULES = [
    {
      match: /\b(demo|demos|live example|live examples|live preview|interactive)\b/i,
      reply: [
        'Try our interactive website demos right in your browser or browse our portfolio:',
        '- **Business Website** - Switch services and test a quick inquiry flow',
        '- **Online Shop** - Adjust quantities and test PayHere, Koko, or COD checkout',
        '- **Booking Portal** - Pick a session type and reserve an appointment slot',
        '',
        '[Try Live Interactive Demos](/portfolio/#demos) or [Browse Portfolio](/portfolio/).'
      ].join('\n'),
    },
    {
      match: /\b(finder|choose|fit|recommend|which|suggest|plan)\b/i,
      reply: [
        'Use our interactive **Website Planner** to pick your goal and see what fits your business best:',
        '- [Open Website Planner](/services/#finder)',
        '- [Try Live Interactive Demos](/portfolio/#demos)',
        '',
        'It recommends the right setup in plain English and lets you send the details straight to us.'
      ].join('\n'),
    },
    {
      match: /\b(price|pricing|cost|quote|budget|rate|fee|how much|charge)\b/i,
      reply: [
        'Every quote is tailored cleanly to what your business actually needs - with zero hidden fees:',
        '- **Custom Business Websites** - Built around your pages and branding',
        '- **Online Shops** - Connected to PayHere, WebXpay, Koko & local couriers',
        '- **Booking Systems & Portals** - Tailored to your customer workflow',
        '',
        'Payments split comfortably across design, preview, and launch stages, and you own 100% of your site. [Request a free quote](/contact/) or call [+94 71 893 4434](tel:+94718934434).'
      ].join('\n'),
    },
    {
      match: /\b(payhere|webxpay|koko|mintpay|genie|stripe|payment|gateway|checkout|ecommerce|e-commerce|woocommerce|shop|store)\b/i,
      reply: [
        'We build fast, easy-to-manage **online shops** tailored for Sri Lankan and international buyers:',
        '- **Local Payments:** PayHere, WebXpay, Genie, local bank gateways & Cash on Delivery',
        '- **Installments:** Koko & Mintpay 3-installment options',
        '- **International Cards:** Multi-currency checkout for overseas buyers',
        '- Simple mobile checkout and courier delivery rules',
        '',
        'See our [Online Shop Services](/services/woocommerce-development/) or [try the online shop demo](/portfolio/?demo=shop#demos).'
      ].join('\n'),
    },
    {
      match: /\b(service|offer|build|do you do|capabilities|solution|web dev|website)\b/i,
      reply: [
        'Here is how **GEENIX** can help your business grow online:',
        '- **Business Websites** - Clean, fast websites built to bring in inquiries',
        '- **Online Shops** - WooCommerce stores with PayHere, WebXpay, Koko & COD',
        '- **Booking Pages & Portals** - Custom tools and customer dashboards',
        '- **WordPress Websites** - Easy for your team to update without messy templates',
        '- **Design, SEO & Speed Upgrades** - Design previews first, Google visibility & faster mobile loading',
        '',
        'Browse [All Services](/services/) or tell me what you have in mind.'
      ].join('\n'),
    },
    {
      match: /\b(react|next\.?js|node|stack|tech|technology|wordpress|figma|framework)\b/i,
      reply: [
        'We pick the simplest, most reliable platform for your goals - no tech guesswork needed:',
        '- **Easy Self-Editing Sites:** Clean custom WordPress (without heavy slow templates)',
        '- **Online Shops:** WooCommerce with local Sri Lankan & global payments',
        '- **Custom Booking & Web Apps:** React & Next.js for smooth interactive screens',
        '- **Visual Previews:** See your full design preview before coding starts',
        '',
        'Explore [Next.js Services](/services/nextjs-development/) or [WordPress Services](/services/wordpress-development/).'
      ].join('\n'),
    },
    {
      match: /\b(portfolio|work|projects|examples|case stud|showcase|experience)\b/i,
      reply: [
        'Here is what we showcase across our **GEENIX Portfolio**:',
        '- **Business & Company Websites** - Clean mobile-first flagships built for speed and Google SEO',
        '- **Online Stores** - WooCommerce shops with PayHere, WebXpay, Koko, Mintpay & COD checkout',
        '- **UI/UX Redesigns** - Figma prototypes approved before a single line of code is written',
        '- **Bookings & Custom Web Apps** - React & Next.js portals and dashboards',
        '',
        'Explore the [Portfolio](/portfolio/) or [try our interactive demos](/portfolio/#demos).'
      ].join('\n'),
    },
    {
      match: /\b(process|workflow|how do you work|steps|timeline|how long|days|weeks|delivery)\b/i,
      reply: [
        'Our simple **4-step process** keeps everything clear from start to launch:',
        '- **01. Chat & Plan** - Agree on pages, features, and timeline',
        '- **02. See the Design** - Preview your screens and suggest edits',
        '- **03. Build & Test** - Try the working website on your own phone',
        '- **04. Launch & Own It** - Go live cleanly with 100% ownership',
        '',
        '**Typical Timelines:** 1–3 weeks for business websites, 3–6 weeks for online shops or custom booking portals. [Get started here](/contact/).'
      ].join('\n'),
    },
    {
      match: /\b(seo|google|rank|speed|performance|vitals|slow|fast|pagespeed)\b/i,
      reply: [
        'Every GEENIX website is built to load fast on Sri Lankan mobile data and show up cleanly on Google:',
        '- Fast page loading tuned for everyday phones',
        '- Clear page titles, descriptions, and local Sri Lankan search setup',
        '- Lightweight images and clean code without heavy template bloat',
        '',
        'Learn more about our [Google SEO Services](/services/seo-services/) or [Website Speed Upgrades](/services/website-performance/).'
      ].join('\n'),
    },
    {
      match: /\b(contact|call|phone|whatsapp|email|talk|hire|colombo|sri lanka|location|hours|meet)\b/i,
      reply: [
        "We're based in **Sri Lanka** (Mon – Sat) and work with businesses across Sri Lanka and worldwide:",
        '- **WhatsApp:** [Chat on WhatsApp](https://wa.me/94718934434)',
        '- **Email:** [hello@geenix.live](mailto:hello@geenix.live)',
        '- **Phone:** [+94 71 893 4434](tel:+94718934434)',
        '- **Hours:** Mon – Sat, 9:00 AM – 6:00 PM (Replies within 24 hours)',
        '',
        'Send us a quick message on our [Contact Page](/contact/).'
      ].join('\n'),
    },
    {
      match: /\b(hi|hello|hey|ayubowan|good morning|good evening|good afternoon)\b/i,
      reply: 'Hello - welcome to **GEENIX**. Tell me what you want to build - a business website, online shop, booking page, or website upgrade - and I can help guide you.',
    },
  ];

  const DEFAULT_REPLY = [
    'At **GEENIX**, we build fast business websites, online shops (with PayHere & WebXpay), WordPress sites, booking systems, and Google SEO upgrades in Sri Lanka.',
    '',
    'For friendly advice and a free tailored quote within 24 hours:',
    '- [Send us a message](/contact/)',
    '- [Chat on WhatsApp](https://wa.me/94718934434)',
    '- Email [hello@geenix.live](mailto:hello@geenix.live) or call [+94 71 893 4434](tel:+94718934434)',
  ].join('\n');

  let isOpen = false;
  let isLoading = false;
  let conversationHistory = [];
  let elements = {};
  const mobileChatMq = window.matchMedia('(max-width: 640px)');
  const inertedByChat = new Set();

  function init() {
    buildUI();
    attachEvents();
    window.addEventListener('geenix:open-chat', openChat);
    setTimeout(() => {
      elements.trigger.classList.add('show');
    }, 450);
    if (window.__geenixOpenChatPending) {
      window.__geenixOpenChatPending = false;
      openChat();
    }
  }

  /* ── Safe URL Validation (strictly blocks //, \, control chars, http:, javascript:, data:, vbscript:) ── */
  function parseSafeHref(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return null;
    if (/[\u0000-\u001F\u007F]/.test(trimmed) || trimmed.includes('\\') || trimmed.startsWith('//')) {
      return null;
    }
    if (/^\/(?!\/)[^\s\\]*$/.test(trimmed)) {
      return { href: trimmed, external: false };
    }
    if (/^#[A-Za-z0-9_-]+$/.test(trimmed)) {
      return { href: trimmed, external: false };
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:') {
        return { href: parsed.href, external: parsed.origin !== window.location.origin };
      }
      if (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
        return { href: parsed.href, external: false };
      }
      return null;
    } catch {
      return null;
    }
  }

  /* ── Pure DOM Inline Markdown Parser (Zero innerHTML / Zero XSS) ─ */
  function appendInlineMarkdown(parent, text) {
    const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.append(document.createTextNode(text.slice(lastIndex, match.index)));
      }

      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        const strong = document.createElement('strong');
        strong.textContent = token.slice(2, -2);
        parent.append(strong);
      } else if (token.startsWith('`') && token.endsWith('`')) {
        const code = document.createElement('code');
        code.textContent = token.slice(1, -1);
        parent.append(code);
      } else if (token.startsWith('[')) {
        const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
        const safe = linkMatch ? parseSafeHref(linkMatch[2]) : null;
        if (linkMatch && safe) {
          const a = document.createElement('a');
          a.href = safe.href;
          a.textContent = linkMatch[1];
          if (safe.external) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          parent.append(a);
        } else {
          parent.append(document.createTextNode(token));
        }
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.append(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderSafeMarkdownFragment(text) {
    const frag = document.createDocumentFragment();
    const lines = String(text || '').split(/\r?\n/);
    let currentList = null;

    const flushList = () => {
      if (currentList) {
        frag.append(currentList);
        currentList = null;
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        flushList();
        continue;
      }

      const listMatch = /^[-*]\s+(.+)$/.exec(line);
      if (listMatch) {
        if (!currentList) currentList = document.createElement('ul');
        const li = document.createElement('li');
        appendInlineMarkdown(li, listMatch[1]);
        currentList.append(li);
      } else {
        flushList();
        const p = document.createElement('p');
        appendInlineMarkdown(p, line);
        frag.append(p);
      }
    }

    flushList();
    return frag;
  }

  /* ── Build Uniform 1.5-Stroke SVG Icons Safely ───────────────── */
  function createSvgIcon(name, extraClass = '', size = 16) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    const cls = extraClass ? `ico ${extraClass}` : 'ico';
    svg.setAttribute('class', cls);
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (name === 'message-square') {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z');
      svg.append(p);
    } else if (name === 'x') {
      const l1 = document.createElementNS(SVG_NS, 'path');
      l1.setAttribute('d', 'M18 6 6 18');
      const l2 = document.createElementNS(SVG_NS, 'path');
      l2.setAttribute('d', 'm6 6 12 12');
      svg.append(l1, l2);
    } else if (name === 'arrow-up') {
      const p1 = document.createElementNS(SVG_NS, 'path');
      p1.setAttribute('d', 'M12 19V5');
      const p2 = document.createElementNS(SVG_NS, 'path');
      p2.setAttribute('d', 'm5 12 7-7 7 7');
      svg.append(p1, p2);
    } else if (name === 'user') {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2');
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', '12');
      c.setAttribute('cy', '7');
      c.setAttribute('r', '4');
      svg.append(p, c);
    }

    return svg;
  }

  function createBrandMark(size = 18) {
    const img = document.createElement('img');
    img.src = '/images/logo-96.webp?v=2';
    img.alt = '';
    img.width = size;
    img.height = size;
    img.decoding = 'async';
    return img;
  }

  /* ── Build Widget DOM Safely ──────────────────────────────────── */
  function buildUI() {
    let trigger = document.getElementById('chatbot-trigger');
    if (!trigger) {
      trigger = document.createElement('button');
      trigger.className = 'chatbot-trigger show';
      trigger.id = 'chatbot-trigger';
      trigger.type = 'button';
      trigger.setAttribute('aria-label', 'Open GEENIX assistant');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', 'chatbot-window');
      trigger.title = 'Ask GEENIX Concierge';

      const badge = document.createElement('span');
      badge.className = 'chatbot-badge';
      badge.setAttribute('aria-hidden', 'true');
      trigger.append(
        createSvgIcon('message-square', 'cb-icon-chat', 18),
        createSvgIcon('x', 'cb-icon-close', 18),
        badge
      );
      document.body.append(trigger);
    }
    trigger.dataset.ready = '1';

    const win = document.createElement('section');
    win.className = 'chatbot-window';
    win.id = 'chatbot-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', 'GEENIX Concierge');
    win.setAttribute('aria-hidden', 'true');

    // Header
    const header = document.createElement('div');
    header.className = 'chatbot-header';

    const avatar = document.createElement('div');
    avatar.className = 'chatbot-header-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.append(createBrandMark(22));

    const info = document.createElement('div');
    info.className = 'chatbot-header-info';

    const title = document.createElement('div');
    title.className = 'chatbot-header-title';
    title.textContent = 'GEENIX Concierge';

    const status = document.createElement('div');
    status.className = 'chatbot-header-status';
    const dot = document.createElement('span');
    dot.className = 'chatbot-status-dot';
    dot.setAttribute('aria-hidden', 'true');
    const statusText = document.createElement('span');
    statusText.textContent = 'Online · Instant answers';
    status.append(dot, statusText);
    info.append(title, status);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'chatbot-header-close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close assistant');
    closeBtn.title = 'Close chat';
    closeBtn.append(createSvgIcon('x', '', 16));

    header.append(avatar, info, closeBtn);

    // Messages
    const messages = document.createElement('div');
    messages.className = 'chatbot-messages';
    messages.id = 'chatbot-messages';
    messages.setAttribute('aria-live', 'polite');
    messages.setAttribute('aria-relevant', 'additions');

    // Input Form
    const form = document.createElement('form');
    form.className = 'chatbot-input-wrap';
    form.id = 'chatbot-form';

    const inputLabel = document.createElement('label');
    inputLabel.htmlFor = 'chatbot-input';
    inputLabel.className = 'sr-only';
    inputLabel.textContent = 'Ask GEENIX Concierge a question';

    const input = document.createElement('textarea');
    input.className = 'chatbot-input';
    input.id = 'chatbot-input';
    input.placeholder = 'Ask about websites, shops, or quotes…';
    input.rows = 1;
    input.maxLength = 600;
    input.enterKeyHint = 'send';

    const sendBtn = document.createElement('button');
    sendBtn.className = 'chatbot-send';
    sendBtn.id = 'chatbot-send';
    sendBtn.type = 'submit';
    sendBtn.setAttribute('aria-label', 'Send message');
    sendBtn.disabled = true;
    sendBtn.append(createSvgIcon('arrow-up', '', 16));

    form.append(inputLabel, input, sendBtn);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'chatbot-footer';
    footer.append('GEENIX · ');
    const footerLink = document.createElement('a');
    footerLink.href = '/contact/';
    footerLink.textContent = 'Free quote';
    const waLink = document.createElement('a');
    waLink.href = WHATSAPP_URL;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.textContent = 'WhatsApp';
    footer.append(footerLink, ' · ', waLink);

    win.append(header, messages, form, footer);
    document.body.append(win);

    elements = { trigger, window: win, messages, form, input, sendBtn, closeBtn };

    addBotMessage(
      "Welcome to **GEENIX**. Ask me about business websites, online shops with PayHere or Koko, live demos, timelines, or how to get started.",
      true
    );
  }

  /* ── Events ───────────────────────────────────────────────────── */
  function attachEvents() {
    elements.trigger.addEventListener('click', () => (isOpen ? closeChat() : openChat()));
    elements.closeBtn.addEventListener('click', closeChat);

    elements.form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSend();
    });

    // IME-safe Enter-to-submit (guards isComposing + Safari keyCode 229)
    elements.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (e.isComposing || e.keyCode === 229) return;
        elements.form.requestSubmit();
      }
    });

    elements.input.addEventListener('input', () => {
      const hasText = elements.input.value.trim().length > 0;
      elements.sendBtn.disabled = !hasText || isLoading;
      autoResizeInput();
    });

    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        closeChat();
        return;
      }
      if (e.key === 'Tab' && mobileChatMq.matches) {
        const focusables = Array.from(
          elements.window.querySelectorAll(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!elements.window.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    document.addEventListener('click', (e) => {
      if (!isOpen) return;
      const path = e.composedPath ? e.composedPath() : [];
      const insideWin = path.includes(elements.window) || elements.window.contains(e.target);
      const insideTrigger = path.includes(elements.trigger) || elements.trigger.contains(e.target);
      if (!insideWin && !insideTrigger) {
        closeChat();
      }
    });

    mobileChatMq.addEventListener('change', (e) => {
      if (isOpen) {
        setMobileInert(e.matches);
        elements.window.setAttribute('aria-modal', String(e.matches));
      }
    });
  }

  function setMobileInert(state) {
    const targets = [
      document.getElementById('main'),
      document.getElementById('hdr'),
      document.querySelector('footer'),
      document.getElementById('btt'),
      elements.trigger,
    ].filter(Boolean);

    if (state && mobileChatMq.matches) {
      targets.forEach((el) => {
        if (!el.inert) {
          el.inert = true;
          inertedByChat.add(el);
        }
      });
    } else {
      inertedByChat.forEach((el) => {
        el.inert = false;
      });
      inertedByChat.clear();
    }
  }

  function openChat() {
    if (isOpen) return;
    window.__geenixCloseNav?.();
    isOpen = true;
    document.body.classList.add('cb-open');
    setMobileInert(true);
    elements.trigger.classList.add('show', 'active', 'seen');
    elements.trigger.setAttribute('aria-expanded', 'true');
    elements.trigger.setAttribute('aria-label', 'Close GEENIX assistant');
    elements.window.classList.add('open');
    elements.window.setAttribute('aria-hidden', 'false');
    elements.window.setAttribute('aria-modal', String(mobileChatMq.matches));
    setTimeout(() => elements.input.focus(), 220);
    scrollToBottom();
  }

  function closeChat() {
    if (!isOpen) return;
    isOpen = false;
    document.body.classList.remove('cb-open');
    setMobileInert(false);
    elements.trigger.classList.remove('active');
    elements.trigger.setAttribute('aria-expanded', 'false');
    elements.trigger.setAttribute('aria-label', 'Open GEENIX assistant');
    elements.window.classList.remove('open');
    elements.window.setAttribute('aria-hidden', 'true');
    elements.window.setAttribute('aria-modal', 'false');
    elements.trigger.focus();
  }

  function handleSend() {
    const text = elements.input.value.trim();
    if (!text || isLoading) return;

    addUserMessage(text);
    elements.input.value = '';
    elements.sendBtn.disabled = true;
    autoResizeInput();

    respondToUser(text);
  }

  function resolveLocalReply(query) {
    for (const rule of KNOWLEDGE_RULES) {
      if (rule.match.test(query)) return rule.reply;
    }
    return DEFAULT_REPLY;
  }

  async function respondToUser(userMessage) {
    isLoading = true;
    elements.sendBtn.disabled = true;
    conversationHistory.push({ role: 'user', text: userMessage });
    if (conversationHistory.length > MAX_HISTORY * 2) {
      conversationHistory = conversationHistory.slice(-MAX_HISTORY * 2);
    }

    const typingEl = showTypingIndicator();

    try {
      let replyText = '';

      const proxySafe =
        typeof CHAT_PROXY_ENDPOINT === 'string' &&
        CHAT_PROXY_ENDPOINT.trim() !== '' &&
        (() => {
          const ep = CHAT_PROXY_ENDPOINT.trim();
          if (/^\/(?!\/)[^\s\\]*$/.test(ep)) return true;
          try {
            return new URL(ep).protocol === 'https:';
          } catch {
            return false;
          }
        })();

      if (proxySafe) {
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;
        try {
          const res = await fetch(CHAT_PROXY_ENDPOINT.trim(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ messages: conversationHistory }),
            signal: controller ? controller.signal : undefined,
          });

          if (res.ok) {
            const data = await res.json();
            if (typeof data?.reply === 'string' && data.reply.trim()) {
              replyText = data.reply.trim();
            }
          }
        } finally {
          if (timeoutId !== null) clearTimeout(timeoutId);
        }
      }

      if (!replyText) {
        await new Promise((r) => setTimeout(r, 260));
        replyText = resolveLocalReply(userMessage);
      }

      typingEl.remove();
      conversationHistory.push({ role: 'assistant', text: replyText });
      addBotMessage(replyText);
    } catch {
      typingEl.remove();
      addBotMessage(resolveLocalReply(userMessage));
    } finally {
      isLoading = false;
      elements.sendBtn.disabled = elements.input.value.trim().length === 0;
    }
  }

  /* ── Message Rendering ────────────────────────────────────────── */
  function addUserMessage(text) {
    const msg = document.createElement('div');
    msg.className = 'cb-msg cb-msg-user';

    const avatar = document.createElement('div');
    avatar.className = 'cb-msg-avatar';
    avatar.append(createSvgIcon('user', '', 14));

    const bubble = document.createElement('div');
    bubble.className = 'cb-msg-bubble';
    bubble.textContent = text;

    msg.append(avatar, bubble);
    elements.messages.append(msg);
    scrollToBottom();
  }

  function addBotMessage(markdownText, showQuickActions = false) {
    const msg = document.createElement('div');
    msg.className = 'cb-msg cb-msg-bot';

    const avatar = document.createElement('div');
    avatar.className = 'cb-msg-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.append(createBrandMark(16));

    const bubble = document.createElement('div');
    bubble.className = 'cb-msg-bubble';
    bubble.append(renderSafeMarkdownFragment(markdownText));

    if (showQuickActions) {
      const actions = document.createElement('div');
      actions.className = 'cb-quick-actions';
      const prompts = [
        'Which website fits my business?',
        'Try live website demos',
        'Online shop with PayHere & Koko',
        'How do I get a quote?',
      ];

      for (const prompt of prompts) {
        const btn = document.createElement('button');
        btn.className = 'cb-quick-btn';
        btn.type = 'button';
        btn.textContent = prompt;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          actions.remove();
          elements.input.value = prompt;
          handleSend();
        });
        actions.append(btn);
      }

      bubble.append(actions);
    }

    msg.append(avatar, bubble);
    elements.messages.append(msg);
    scrollToBottom();
  }

  function showTypingIndicator() {
    const typing = document.createElement('div');
    typing.className = 'cb-typing';
    typing.id = 'cb-typing-indicator';

    const avatar = document.createElement('div');
    avatar.className = 'cb-msg-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.append(createBrandMark(16));

    const dots = document.createElement('div');
    dots.className = 'cb-typing-dots';
    dots.setAttribute('aria-label', 'GEENIX Concierge is typing');

    for (let i = 0; i < 3; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'cb-typing-dot';
      dots.append(dot);
    }

    typing.append(avatar, dots);
    elements.messages.append(typing);
    scrollToBottom();
    return typing;
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      elements.messages.scrollTo({
        top: elements.messages.scrollHeight,
        behavior: 'smooth',
      });
    });
  }

  function autoResizeInput() {
    const el = elements.input;
    const lineCount = el.value.split('\n').length;
    el.rows = Math.min(4, Math.max(1, lineCount));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
