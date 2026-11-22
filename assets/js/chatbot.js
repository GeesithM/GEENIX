/**
 * GEENIX — AI Assistant Widget  |  assets/js/chatbot.js  v5.0
 * ─────────────────────────────────────────────────────────────────
 * Security & UX Hardened:
 *  • ZERO hardcoded client-side API keys (eliminates secret leakage)
 *  • Optional server-side proxy endpoint support (/api/chat)
 *  • Built-in instant GEENIX Concierge knowledge engine fallback
 *  • Zero innerHTML on untrusted content (pure DOM node builder + URL allowlist)
 *  • IME-safe Enter-to-submit (guards event.isComposing & keyCode === 229)
 *  • Accessible <form>, keyboard Esc close, focus restore, mobile inert lock
 * ─────────────────────────────────────────────────────────────────
 */

'use strict';

(() => {
  /**
   * Optional server-side proxy URL (e.g., '/api/chat' backed by an Azure Static
   * Web Apps Function holding GEMINI_API_KEY in server environment variables).
   * Leave empty to run the zero-latency built-in GEENIX Concierge locally.
   */
  const CHAT_PROXY_ENDPOINT = '';
  const MAX_HISTORY = 16;

  /* ── Curated GEENIX Knowledge Base (Local Zero-Latency Engine) ── */
  const KNOWLEDGE_RULES = [
    {
      match: /\b(price|pricing|cost|quote|budget|rate|lkr|fee|how much|charge|estimate)\b/i,
      reply: [
        'We share clear, fixed quotes before starting — no surprise fees:',
        '- **Business Websites:** LKR 60,000 – 150,000',
        '- **Online Stores (WooCommerce + PayHere / WebXpay):** LKR 150,000 – 300,000+',
        '- **Custom Web Apps (React / Next.js):** LKR 200,000 – 400,000+',
        '',
        'Payments split cleanly into 40% / 30% / 30% milestones, and you own 100% of your website. [Request a free quote](/contact/) or call [+94 71 893 4434](tel:+94718934434).'
      ].join('\n'),
    },
    {
      match: /\b(payhere|webxpay|koko|mintpay|genie|stripe|payment|gateway|ipg|checkout|ecommerce|e-commerce|woocommerce|shop|store)\b/i,
      reply: [
        'We build fast, easy-to-manage **online stores** tailored for Sri Lankan and international buyers:',
        '- **Local Payments:** PayHere, WebXpay, Genie, local bank gateways & Cash on Delivery',
        '- **Installments:** Koko & Mintpay support',
        '- **International Cards:** Stripe & multi-currency options',
        '- Simple mobile checkout and courier setup (PromptX, Koombiyo, Domex, DHL)',
        '',
        'See our [Online Store Services](/services/woocommerce-development/) or [request a free quote](/contact/).'
      ].join('\n'),
    },
    {
      match: /\b(service|offer|build|do you do|capabilities|solution|web dev|website)\b/i,
      reply: [
        'Here is how **GEENIX** can help your business grow online:',
        '- **Business Websites** — Clean, fast websites built to bring in inquiries',
        '- **Online Stores** — WooCommerce shops with PayHere, WebXpay, Koko & Stripe',
        '- **Custom Web Apps** — Smooth React & Next.js portals, booking tools & dashboards',
        '- **WordPress Websites** — Easy for your team to edit without slow templates',
        '- **UI/UX Design, SEO & Speed** — Figma previews, Google visibility & faster mobile loading',
        '',
        'Browse [All Services](/services/) or tell me what you have in mind.'
      ].join('\n'),
    },
    {
      match: /\b(react|next\.?js|node|stack|tech|technology|wordpress|figma|framework)\b/i,
      reply: [
        'We pick the simplest, most reliable platform for your goals — no tech guesswork needed:',
        '- **Easy Self-Editing Sites:** Clean custom WordPress (without heavy slow templates)',
        '- **Online Stores:** WooCommerce with local Sri Lankan & global payments',
        '- **Custom Web Apps & Fast Modern Sites:** React, Next.js & Node.js',
        '- **Visual Previews:** Clickable Figma designs before we start coding',
        '',
        'Explore [Next.js Development](/services/nextjs-development/) or [WordPress Development](/services/wordpress-development/).'
      ].join('\n'),
    },
    {
      match: /\b(portfolio|work|projects|examples|case stud|showcase|experience)\b/i,
      reply: [
        'We have delivered **50+ projects** with **100% client satisfaction** over **5+ years**:',
        '- **Business & Company Websites** — Fast, clean, and easy to find on Google',
        '- **Online Stores** — WooCommerce shops with smooth mobile checkout & PayHere',
        '- **Custom Web Apps** — Interactive React & Next.js portals and dashboards',
        '- **Campaign Landing Pages** — Clear messaging built to turn clicks into inquiries',
        '',
        'Browse our [Portfolio](/portfolio/) or [talk to our team](/contact/).'
      ].join('\n'),
    },
    {
      match: /\b(process|workflow|how do you work|steps|timeline|how long|days|weeks|delivery)\b/i,
      reply: [
        'Our simple **4-step process** keeps everything clear from start to launch:',
        '- **01. Discover & Plan** — Understand your goals and agree on a fixed quote',
        '- **02. Design Preview** — Preview your pages in Figma and request edits',
        '- **03. Build & Review** — We build cleanly and share live test links',
        '- **04. Test & Launch** — Check on real phones, set up Google basics & go live',
        '',
        '**Typical Timelines:** 1–3 weeks for business websites, 3–6 weeks for online stores or custom web apps. [Get started here](/contact/).'
      ].join('\n'),
    },
    {
      match: /\b(seo|google|rank|speed|performance|cwv|vitals|lcp|slow|fast|pagespeed)\b/i,
      reply: [
        'Every GEENIX website is built to load fast on Sri Lankan mobile data and show up cleanly on Google:',
        '- Fast page loading that passes **Google Core Web Vitals** on phones',
        '- Clear page titles, descriptions, and local Sri Lankan SEO setup',
        '- Lightweight images and clean code without heavy template bloat',
        '',
        'Learn more about our [SEO Services](/services/seo-services/) or [Speed Optimization](/services/website-performance/).'
      ].join('\n'),
    },
    {
      match: /\b(contact|call|phone|whatsapp|email|talk|hire|colombo|sri lanka|location|hours|meet)\b/i,
      reply: [
        "We're based in **Colombo, Sri Lanka** (GMT+5:30) and work with businesses across Sri Lanka and worldwide:",
        '- **Email:** [hello@geenix.live](mailto:hello@geenix.live)',
        '- **Phone / WhatsApp:** [+94 71 893 4434](tel:+94718934434)',
        '- **Hours:** Mon – Sat, 9:00 AM – 6:00 PM (Replies within 24 hours)',
        '',
        'Send us a quick message on our [Contact Page](/contact/).'
      ].join('\n'),
    },
    {
      match: /\b(hi|hello|hey|ayubowan|good morning|good evening|good afternoon)\b/i,
      reply: 'Hello! Welcome to **GEENIX**. Tell me what you want to build — a business website, online store, custom web app, or speed & SEO upgrade — and I can share timelines and LKR price ranges.',
    },
  ];

  const DEFAULT_REPLY = [
    'Great question! At **GEENIX**, we build fast business websites, online stores (with PayHere & WebXpay), WordPress sites, custom React/Next.js web apps, and Google SEO upgrades in Sri Lanka.',
    '',
    'For clear advice and a free fixed quote within 24 hours:',
    '- [Send us a message](/contact/)',
    '- Email [hello@geenix.live](mailto:hello@geenix.live) or call [+94 71 893 4434](tel:+94718934434)',
  ].join('\n');

  let isOpen = false;
  let isLoading = false;
  let conversationHistory = [];
  let elements = {};

  function init() {
    buildUI();
    attachEvents();
    setTimeout(() => {
      elements.trigger.classList.add('show');
    }, 900);
  }

  /* ── Safe URL Validation (blocks javascript:, data:, vbscript:) ── */
  function isSafeHref(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
    if (trimmed.startsWith('#')) return true;
    try {
      const parsed = new URL(trimmed, window.location.origin);
      return ['https:', 'http:', 'mailto:', 'tel:'].includes(parsed.protocol);
    } catch {
      return false;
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
        if (linkMatch && isSafeHref(linkMatch[2])) {
          const a = document.createElement('a');
          const href = linkMatch[2].trim();
          a.href = href;
          a.textContent = linkMatch[1];
          if (/^https?:\/\//i.test(href)) {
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

  /* ── Build Widget DOM Safely ──────────────────────────────────── */
  function createIcon(className) {
    const i = document.createElement('i');
    i.className = className;
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  function buildUI() {
    const trigger = document.createElement('button');
    trigger.className = 'chatbot-trigger';
    trigger.id = 'chatbot-trigger';
    trigger.type = 'button';
    trigger.setAttribute('aria-label', 'Open GEENIX assistant');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'chatbot-window');
    trigger.title = 'Ask GEENIX Assistant';

    const badge = document.createElement('span');
    badge.className = 'chatbot-badge';
    badge.setAttribute('aria-hidden', 'true');
    trigger.append(
      createIcon('fas fa-comments cb-icon-chat'),
      createIcon('fas fa-xmark cb-icon-close'),
      badge
    );

    const win = document.createElement('section');
    win.className = 'chatbot-window';
    win.id = 'chatbot-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', 'GEENIX Assistant');
    win.setAttribute('aria-hidden', 'true');

    // Header
    const header = document.createElement('div');
    header.className = 'chatbot-header';

    const avatar = document.createElement('div');
    avatar.className = 'chatbot-header-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.append(createIcon('fas fa-robot'));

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
    statusText.textContent = 'Online — Instant answers';
    status.append(dot, statusText);
    info.append(title, status);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'chatbot-header-close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close assistant');
    closeBtn.title = 'Close chat';
    closeBtn.append(createIcon('fas fa-xmark'));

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
    inputLabel.textContent = 'Ask GEENIX Assistant a question';

    const input = document.createElement('textarea');
    input.className = 'chatbot-input';
    input.id = 'chatbot-input';
    input.placeholder = 'Ask about services, pricing, timelines…';
    input.rows = 1;
    input.maxLength = 600;
    input.enterKeyHint = 'send';

    const sendBtn = document.createElement('button');
    sendBtn.className = 'chatbot-send';
    sendBtn.id = 'chatbot-send';
    sendBtn.type = 'submit';
    sendBtn.setAttribute('aria-label', 'Send message');
    sendBtn.disabled = true;
    sendBtn.append(createIcon('fas fa-paper-plane'));

    form.append(inputLabel, input, sendBtn);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'chatbot-footer';
    footer.append('GEENIX Digital Concierge · ');
    const footerLink = document.createElement('a');
    footerLink.href = '/contact/';
    footerLink.textContent = 'Request a Custom Quote';
    footer.append(footerLink);

    win.append(header, messages, form, footer);
    document.body.append(trigger, win);

    elements = { trigger, window: win, messages, form, input, sendBtn, closeBtn };

    addBotMessage(
      "Hi! I'm the **GEENIX Concierge**. Ask me about our web development services, Sri Lankan payment gateways, LKR pricing ranges, or timelines.",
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
      if (e.key === 'Escape' && isOpen) {
        closeChat();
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
  }

  function setMobileInert(state) {
    if (window.matchMedia('(max-width: 640px)').matches) {
      const main = document.getElementById('main');
      if (main) main.inert = state;
    }
  }

  function openChat() {
    isOpen = true;
    document.body.classList.add('cb-open');
    setMobileInert(true);
    elements.trigger.classList.add('active', 'seen');
    elements.trigger.setAttribute('aria-expanded', 'true');
    elements.trigger.setAttribute('aria-label', 'Close GEENIX assistant');
    elements.window.classList.add('open');
    elements.window.setAttribute('aria-hidden', 'false');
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

      if (CHAT_PROXY_ENDPOINT) {
        const res = await fetch(CHAT_PROXY_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ messages: conversationHistory }),
        });

        if (res.ok) {
          const data = await res.json();
          if (typeof data?.reply === 'string' && data.reply.trim()) {
            replyText = data.reply.trim();
          }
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
    avatar.append(createIcon('fas fa-user'));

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
    avatar.append(createIcon('fas fa-robot'));

    const bubble = document.createElement('div');
    bubble.className = 'cb-msg-bubble';
    bubble.append(renderSafeMarkdownFragment(markdownText));

    if (showQuickActions) {
      const actions = document.createElement('div');
      actions.className = 'cb-quick-actions';
      const prompts = [
        'What services do you offer?',
        'Website pricing in Sri Lanka',
        'PayHere & WooCommerce',
        'How does your process work?',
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
    avatar.append(createIcon('fas fa-robot'));

    const dots = document.createElement('div');
    dots.className = 'cb-typing-dots';
    dots.setAttribute('aria-label', 'GEENIX Assistant is typing');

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
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
