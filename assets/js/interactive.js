/**
 * GEENIX - Website Finder & Contact Forms Module  |  assets/js/interactive.js
 * Loaded only on /, /services/, and /contact/ (Zero prices, strictly CSP-safe)
 */
'use strict';

(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const GOALS = {
    website: {
      title: 'Custom Business Website',
      desc: 'A clean, mobile-friendly site designed to build trust and turn visitors into calls or WhatsApp messages.',
      timeline: 'Typical launch: 1–3 weeks',
      timelineLong: 'Typical launch: 2–4 weeks',
      platform: 'Built for easy updates',
      goalChip: 'Business website',
      serviceOpt: 'Custom Website',
      includedExtras: [],
      bullets: [
        'Design preview before building starts',
        'Tested on real mobile phones and computers',
        'Google search basics set up from day one',
        '100% ownership of your domain and website',
      ],
    },
    store: {
      title: 'Sri Lankan Online Shop',
      desc: 'Sell products 24/7 with mobile-friendly product pages, quick checkout, and simple stock tracking.',
      timeline: 'Typical launch: 3–6 weeks',
      timelineLong: 'Typical launch: 3–6 weeks',
      platform: 'WooCommerce online store',
      goalChip: 'Online shop',
      serviceOpt: 'Online Store (WooCommerce)',
      includedExtras: ['payments', 'editing'],
      bullets: [
        'PayHere, WebXpay, Koko & Cash on Delivery checkout',
        'Islandwide courier shipping & delivery zones',
        'Simple dashboard to manage products and orders',
        'Fast product browsing on mobile data',
      ],
    },
    booking: {
      title: 'Booking System or Customer Portal',
      desc: 'Let customers reserve appointments, manage accounts, or track requests anytime without phone tag.',
      timeline: 'Typical launch: 3–6 weeks',
      timelineLong: 'Typical launch: 4–6 weeks',
      platform: 'Custom web app',
      goalChip: 'Booking / custom app',
      serviceOpt: 'Next.js / React Web App',
      includedExtras: [],
      bullets: [
        '24/7 online booking calendar or client login portal',
        'Automatic email and inquiry confirmations',
        'Organized staff view for daily appointments',
        'Smooth app-like experience on phones and laptops',
      ],
    },
    refresh: {
      title: 'Website Redesign & Speed Upgrade',
      desc: 'Turn an outdated or slow website into a fresh, modern experience that keeps mobile visitors engaged.',
      timeline: 'Typical launch: 1–3 weeks',
      timelineLong: 'Typical launch: 2–4 weeks',
      platform: 'Fresh design & fast loading',
      goalChip: 'Upgrade / not sure',
      serviceOpt: 'Speed Optimization',
      includedExtras: [],
      bullets: [
        'Clean new page design reviewed before building',
        'Much faster loading on mobile data connections',
        'Easy-to-tap menus and clear buttons on phones',
        'Keep your existing domain and Google rankings safe',
      ],
    },
  };

  const EXTRAS = {
    whatsapp: { label: 'One-tap WhatsApp inquiries', bullet: 'Instant WhatsApp inquiry button on key pages', addsTime: false },
    payments: { label: 'PayHere, Koko & card payments', bullet: 'Local Sri Lankan card and installment payments', addsTime: true },
    editing: { label: 'Update text & photos yourself', bullet: 'Simple admin login to edit content anytime', addsTime: false },
    multilang: { label: 'Sinhala or Tamil language option', bullet: 'Multi-language switcher for local customers', addsTime: true },
  };

  const buildPlan = (goalKey, extraSet) => {
    const cfg = GOALS[goalKey] || GOALS.website;
    const pickedExtras = [];
    const bullets = [...cfg.bullets];
    let hasLongExtra = false;

    for (const [key, extra] of Object.entries(EXTRAS)) {
      if (cfg.includedExtras.includes(key)) {
        pickedExtras.push(`${extra.label} (included)`);
      } else if (extraSet.has(key)) {
        pickedExtras.push(extra.label);
        bullets.push(extra.bullet);
        if (extra.addsTime) hasLongExtra = true;
      }
    }

    return {
      goalKey,
      title: cfg.title,
      desc: cfg.desc,
      timeline: hasLongExtra ? cfg.timelineLong : cfg.timeline,
      platform: cfg.platform,
      goalChip: cfg.goalChip,
      serviceOpt: cfg.serviceOpt,
      includedExtras: cfg.includedExtras,
      pickedExtras,
      bullets: bullets.slice(0, 5),
    };
  };

  const createFormIcon = (name) => {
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
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', '12');
    c.setAttribute('cy', '12');
    c.setAttribute('r', '10');
    if (name === 'check-circle') {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', 'm9 12 2 2 4-4');
      svg.append(c, p);
    } else {
      const l = document.createElementNS(SVG_NS, 'line');
      l.setAttribute('x1', '12'); l.setAttribute('y1', '8'); l.setAttribute('x2', '12'); l.setAttribute('y2', '12');
      const d = document.createElementNS(SVG_NS, 'line');
      d.setAttribute('x1', '12'); d.setAttribute('y1', '16'); d.setAttribute('x2', '12.01'); d.setAttribute('y2', '16');
      svg.append(c, l, d);
    }
    return svg;
  };

  document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Interactive Website Finder (No prices) */
    const finderShell = $('.finder-shell');
    if (finderShell) {
      const goalBtns = $$('[data-finder-goal]', finderShell);
      const extraBtns = $$('[data-finder-extra]', finderShell);
      const titleEl = $('#finder-title');
      const descEl = $('#finder-desc');
      const timelineEl = $('#finder-timeline');
      const platformEl = $('#finder-platform');
      const listEl = $('#finder-inc-list');
      const applyBtn = $('#finder-apply-btn');

      let activeGoal = 'website';
      const selectedExtras = new Set();

      const updateFinder = () => {
        const plan = buildPlan(activeGoal, selectedExtras);
        extraBtns.forEach((btn) => {
          const key = btn.dataset.finderExtra;
          const tagEl = $('.finder-extra-tag', btn);
          const included = plan.includedExtras.includes(key);
          const checked = selectedExtras.has(key);
          btn.disabled = included;
          btn.classList.toggle('is-included', included);
          btn.classList.toggle('is-checked', !included && checked);
          btn.setAttribute('aria-pressed', String(included || checked));
          if (tagEl) tagEl.textContent = included ? 'Included' : (checked ? 'Selected' : 'Optional');
        });

        if (titleEl) titleEl.textContent = plan.title;
        if (descEl) descEl.textContent = plan.desc;
        if (timelineEl) timelineEl.textContent = plan.timeline;
        if (platformEl) platformEl.textContent = plan.platform;

        if (listEl) {
          const frag = document.createDocumentFragment();
          plan.bullets.forEach((item) => {
            const li = document.createElement('li');
            li.textContent = item;
            frag.append(li);
          });
          listEl.replaceChildren(frag);
        }
      };

      goalBtns.forEach((btn, idx) => {
        const pick = (el, focus = false) => {
          activeGoal = el.dataset.finderGoal || 'website';
          goalBtns.forEach((b) => {
            const on = b === el;
            b.classList.toggle('is-selected', on);
            b.setAttribute('aria-checked', String(on));
            b.tabIndex = on ? 0 : -1;
          });
          updateFinder();
          if (focus) el.focus();
        };
        btn.addEventListener('click', () => pick(btn));
        btn.addEventListener('keydown', (e) => {
          if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            const dir = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
            pick(goalBtns[(idx + dir + goalBtns.length) % goalBtns.length], true);
          }
        });
      });

      extraBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.finderExtra;
          if (!key || btn.disabled) return;
          if (selectedExtras.has(key)) selectedExtras.delete(key);
          else selectedExtras.add(key);
          updateFinder();
        });
      });

      applyBtn?.addEventListener('click', () => {
        const plan = buildPlan(activeGoal, selectedExtras);
        if ((finderShell.dataset.finderMode || 'inline') === 'navigate') {
          const params = new URLSearchParams({ goal: activeGoal });
          const extras = Array.from(selectedExtras).filter((k) => !plan.includedExtras.includes(k));
          if (extras.length) params.set('extras', extras.join(','));
          window.location.href = `/contact/?${params.toString()}#contact-form`;
          return;
        }

        const targetForm = $('#cform');
        const subjectInput = $('#fs');
        const messageInput = $('#fm');
        const banner = $('#cform-scope-banner');
        const bannerText = $('#cform-scope-text');

        const radio = targetForm?.querySelector(`input[name="project_goal"][value="${plan.goalChip}"]`);
        if (radio) radio.checked = true;
        if (subjectInput) subjectInput.value = `Website inquiry: ${plan.title}`;
        if (messageInput) {
          const lines = [
            `What we need: ${plan.title}`,
            `Ideal timeframe: ${plan.timeline.replace('Typical launch: ', '')}`,
          ];
          if (plan.pickedExtras.length) lines.push(`Helpful extras: ${plan.pickedExtras.join(', ')}`);
          lines.push('', 'Tell us a little about your business: ');
          messageInput.value = lines.join('\n');
          messageInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (banner) banner.hidden = false;
        if (bannerText) bannerText.textContent = `${plan.title} added to your message`;

        const contactSection = $('#contact');
        if (contactSection && window.__geenixScrollTo) {
          window.__geenixScrollTo(contactSection, '#contact');
          setTimeout(() => $('#fn')?.focus({ preventScroll: true }), 260);
        }
      });

      updateFinder();
    }

    $('#cform-scope-clear')?.addEventListener('click', () => {
      const banner = $('#cform-scope-banner');
      if (banner) banner.hidden = true;
      if ($('#fm')) $('#fm').value = '';
      if ($('#fs')) $('#fs').value = '';
    });

    /* Hydrate /contact/ Page from Website Finder */
    const contactPageForm = $('#contact-form');
    if (contactPageForm) {
      const params = new URLSearchParams(window.location.search);
      const qGoal = params.get('goal');
      const qExtras = (params.get('extras') || '').split(',').filter(Boolean);

      if (qGoal && GOALS[qGoal]) {
        const plan = buildPlan(qGoal, new Set(qExtras.filter((k) => Boolean(EXTRAS[k]))));
        const serviceSelect = $('#contact-service');
        const msgArea = $('#contact-message');
        const banner = $('#contact-scope-banner');
        const bannerText = $('#contact-scope-text');

        if (serviceSelect) serviceSelect.value = plan.serviceOpt;
        const radio = contactPageForm.querySelector(`input[name="project_goal"][value="${plan.goalChip}"]`);
        if (radio) radio.checked = true;

        if (msgArea) {
          const lines = [
            `What we need: ${plan.title}`,
            `Ideal timeframe: ${plan.timeline.replace('Typical launch: ', '')}`,
          ];
          if (plan.pickedExtras.length) lines.push(`Helpful extras: ${plan.pickedExtras.join(', ')}`);
          lines.push('', 'Tell us more about your business: ');
          msgArea.value = lines.join('\n');
        }
        if (banner) banner.hidden = false;
        if (bannerText) bannerText.textContent = `${plan.title} added to your message`;
      }

      $('#contact-scope-clear')?.addEventListener('click', () => {
        const banner = $('#contact-scope-banner');
        if (banner) banner.hidden = true;
        if ($('#contact-message')) $('#contact-message').value = '';
      });
    }

    /* Quick-Brief Starter Chips */
    $$('.brief-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const targetId = chip.dataset.briefTarget;
        const text = chip.dataset.brief;
        if (!targetId || !text) return;
        const area = document.getElementById(targetId);
        if (!area) return;
        area.value = text;
        area.dispatchEvent(new Event('input', { bubbles: true }));
        if (chip.dataset.briefSubject && $('#fs')) $('#fs').value = chip.dataset.briefSubject;
        if (chip.dataset.briefService && $('#contact-service')) $('#contact-service').value = chip.dataset.briefService;
        area.focus();
      });
    });

    /* Accessible FormSubmit Handling */
    const ALLOWED_FORM_HOSTS = new Set(['formsubmit.co']);
    const buildStatusBanner = (type) => {
      const wrap = document.createElement('div');
      wrap.className = `fstat ${type === 'success' ? 'fsucc' : 'ferr'}`;
      wrap.setAttribute('role', 'alert');
      wrap.setAttribute('aria-atomic', 'true');
      const icon = createFormIcon(type === 'success' ? 'check-circle' : 'alert-circle');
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

    const initContactForm = ({ form, fieldMap, submitBtn, defaultLabel, successEl, errorEl, statusWrap, scopeBanner }) => {
      if (!form || !submitBtn) return;
      let lastSubmitTime = 0;
      const fields = Object.keys(fieldMap).map((id) => document.getElementById(id)).filter((el) => el && form.contains(el));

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

      const showStatus = (type) => {
        if (successEl && errorEl) {
          successEl.hidden = type !== 'success';
          errorEl.hidden = type !== 'error';
          (type === 'success' ? successEl : errorEl).scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
        } else if (statusWrap) {
          statusWrap.replaceChildren(buildStatusBanner(type));
          statusWrap.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
        }
      };

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (successEl) successEl.hidden = true;
        if (errorEl) errorEl.hidden = true;
        if (statusWrap) statusWrap.replaceChildren();

        const honeypot = form.querySelector('[name="_honey"]');
        if (honeypot && ((honeypot.type === 'checkbox' && honeypot.checked) || (honeypot.type !== 'checkbox' && honeypot.value.trim() !== ''))) {
          showStatus('success');
          form.reset();
          return;
        }
        if (!validateAll()) return;

        const now = Date.now();
        if (now - lastSubmitTime < 5000) return;
        lastSubmitTime = now;

        let endpointUrl;
        try {
          endpointUrl = new URL(form.action);
          if (endpointUrl.protocol !== 'https:' || !ALLOWED_FORM_HOSTS.has(endpointUrl.hostname)) throw new Error('Untrusted form destination');
        } catch {
          showStatus('error');
          return;
        }

        setSubmitting(true);
        try {
          const payload = Object.fromEntries(new FormData(form).entries());
          for (const key of Object.keys(payload)) {
            if (typeof payload[key] === 'string') payload[key] = payload[key].trim();
          }
          if (typeof payload.email === 'string' && payload.email) payload._replyto = payload.email;
          const res = await fetch(endpointUrl.toString(), {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json().catch(() => null);
          if (data?.success !== true && data?.success !== 'true') throw new Error(data?.message || 'Submission rejected');
          showStatus('success');
          form.reset();
          if (scopeBanner) scopeBanner.hidden = true;
          fields.forEach((f) => setFieldError(f, ''));
        } catch {
          showStatus('error');
        } finally {
          setSubmitting(false);
        }
      });
    };

    const cform = $('#cform');
    if (cform) {
      initContactForm({
        form: cform,
        submitBtn: $('#sub-btn'),
        defaultLabel: 'Send message',
        successEl: $('#fsucc'),
        errorEl: $('#ferr'),
        scopeBanner: $('#cform-scope-banner'),
        fieldMap: {
          fn: { errId: 'fn-err', required: true, minLength: 2, maxLength: 80, messages: { required: 'Please enter your name.', minLength: 'Name must be at least 2 characters.' } },
          fe: { errId: 'fe-err', required: true, maxLength: 100, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, messages: { required: 'Please enter your email address.', pattern: 'Please enter a valid email address.' } },
          fm: { errId: 'fm-err', required: true, minLength: 10, maxLength: 2000, messages: { required: 'Please enter a short description of your project.', minLength: 'Message must be at least 10 characters.' } },
        },
      });
    }

    if (contactPageForm) {
      initContactForm({
        form: contactPageForm,
        submitBtn: $('button[type="submit"]', contactPageForm),
        defaultLabel: 'Send inquiry',
        statusWrap: $('#contact-form-status'),
        scopeBanner: $('#contact-scope-banner'),
        fieldMap: {
          'contact-name': { errId: 'contact-err-name', required: true, minLength: 2, maxLength: 80, messages: { required: 'Please enter your full name.', minLength: 'Name must be at least 2 characters.' } },
          'contact-email': { errId: 'contact-err-email', required: true, maxLength: 100, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, messages: { required: 'Please enter your email address.', pattern: 'Please enter a valid email address.' } },
          'contact-message': { errId: 'contact-err-message', required: true, minLength: 10, maxLength: 2000, messages: { required: 'Please share your project details.', minLength: 'Please enter at least 10 characters.' } },
        },
      });
    }
  });
})();
