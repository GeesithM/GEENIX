/**
 * GEENIX - Site-Entry Cloudflare Turnstile Gate | assets/js/turnstile-gate.js
 * Strictly CSP-safe (zero innerHTML, zero inline styles, native <dialog>).
 */
'use strict';

(() => {
  const SITEKEY = '0x4AAAAAAHMLKx60FD1_lPyD';
  const ACTION = 'site-verify';
  const VERIFY_ENDPOINT = '/api/verify-turnstile';
  const SESSION_KEY = 'geenix-turnstile-verified';
  const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SCRIPT_LOAD_TIMEOUT_MS = 15000;
  const VERIFY_REQUEST_TIMEOUT_MS = 12000;

  const isSessionVerified = () => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  };

  const markSessionVerified = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  };

  const createSvgIcon = (kind) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'ico');
    svg.setAttribute('width', kind === 'shield' ? '14' : '15');
    svg.setAttribute('height', kind === 'shield' ? '14' : '15');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (kind === 'shield') {
      const p1 = document.createElementNS(SVG_NS, 'path');
      p1.setAttribute('d', 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z');
      const p2 = document.createElementNS(SVG_NS, 'path');
      p2.setAttribute('d', 'm9 12 2 2 4-4');
      svg.append(p1, p2);
    } else if (kind === 'check') {
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', '12');
      c.setAttribute('cy', '12');
      c.setAttribute('r', '10');
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', 'm9 12 2 2 4-4');
      svg.append(c, p);
    } else if (kind === 'error') {
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', '12');
      c.setAttribute('cy', '12');
      c.setAttribute('r', '10');
      const l1 = document.createElementNS(SVG_NS, 'line');
      l1.setAttribute('x1', '12');
      l1.setAttribute('y1', '8');
      l1.setAttribute('x2', '12');
      l1.setAttribute('y2', '12');
      const l2 = document.createElementNS(SVG_NS, 'line');
      l2.setAttribute('x1', '12');
      l2.setAttribute('y1', '16');
      l2.setAttribute('x2', '12.01');
      l2.setAttribute('y2', '16');
      svg.append(c, l1, l2);
    } else {
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', '12');
      c.setAttribute('cy', '12');
      c.setAttribute('r', '10');
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', 'M12 6v6l4 2');
      svg.append(c, p);
    }
    return svg;
  };

  let supportsDisplayTransition;
  const canTransitionDisplay = () => {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    // Check via class toggle? Without inline style, check overlay + transition-behavior
    supportsDisplayTransition = Boolean(window.CSS?.supports?.('overlay', 'auto'));
    return supportsDisplayTransition;
  };

  const supportsTopLayerExit = () =>
    Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());

  const waitForAnimations = async (el, fallbackMs) => {
    const animations = typeof el.getAnimations === 'function' ? el.getAnimations({ subtree: true }) : [];
    if (!animations.length) return;
    await Promise.race([
      Promise.allSettled(animations.map((a) => a.finished)),
      new Promise((resolve) => setTimeout(resolve, fallbackMs)),
    ]);
  };

  const closeTopLayer = async (dialog, reducedMotion) => {
    const fallbackMs = reducedMotion ? 160 : 600;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      await waitForAnimations(dialog, fallbackMs);
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
      dialog.close();
      return;
    }
    dialog.close();
    await new Promise((resolve) => setTimeout(resolve, reducedMotion ? 120 : 300));
  };

  const buildGateDialog = () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'turnstile-gate';
    dialog.className = 'turnstile-gate';
    dialog.setAttribute('closedby', 'none');
    dialog.setAttribute('aria-labelledby', 'turnstile-gate-title');
    dialog.setAttribute('aria-describedby', 'turnstile-gate-desc');

    const card = document.createElement('div');
    card.className = 'tg-card';

    const head = document.createElement('div');
    head.className = 'tg-head';

    const logoWrap = document.createElement('div');
    logoWrap.className = 'tg-logo';
    logoWrap.setAttribute('translate', 'no');

    const logoDark = document.createElement('img');
    logoDark.src = '/images/logo-horizontal.webp?v=2';
    logoDark.alt = 'GEENIX';
    logoDark.width = 136;
    logoDark.height = 29;
    logoDark.decoding = 'async';
    logoDark.className = 'nav-logo-horiz nav-logo-dark';

    const logoLight = document.createElement('img');
    logoLight.src = '/images/logo-horizontal-light.webp?v=2';
    logoLight.alt = '';
    logoLight.setAttribute('aria-hidden', 'true');
    logoLight.width = 136;
    logoLight.height = 29;
    logoLight.decoding = 'async';
    logoLight.className = 'nav-logo-horiz nav-logo-light';

    logoWrap.append(logoDark, logoLight);

    const badge = document.createElement('span');
    badge.className = 'tg-badge';
    badge.append(createSvgIcon('shield'), document.createTextNode('SECURITY CHECK'));

    head.append(logoWrap, badge);

    const title = document.createElement('h1');
    title.id = 'turnstile-gate-title';
    title.className = 'tg-title';
    title.textContent = 'Verify you are human';

    const desc = document.createElement('p');
    desc.id = 'turnstile-gate-desc';
    desc.className = 'tg-desc';
    desc.textContent = 'Quick security check before entering geenix.live.';

    const stage = document.createElement('div');
    stage.className = 'tg-stage';

    const loader = document.createElement('div');
    loader.className = 'tg-loader';
    const spinner = document.createElement('span');
    spinner.className = 'tg-spinner';
    spinner.setAttribute('aria-hidden', 'true');
    const loaderText = document.createElement('span');
    loaderText.textContent = 'Loading security check…';
    loader.append(spinner, loaderText);

    const widgetEl = document.createElement('div');
    widgetEl.id = 'turnstile-gate-widget';
    widgetEl.className = 'tg-widget';

    stage.append(loader, widgetEl);

    const statusEl = document.createElement('div');
    statusEl.className = 'tg-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.dataset.state = 'loading';
    const statusIconWrap = document.createElement('span');
    statusIconWrap.className = 'tg-status-icon';
    statusIconWrap.append(createSvgIcon('clock'));
    const statusText = document.createElement('span');
    statusText.className = 'tg-status-text';
    statusText.textContent = 'Preparing Cloudflare verification…';
    statusEl.append(statusIconWrap, statusText);

    const actions = document.createElement('div');
    actions.className = 'tg-actions';
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn btn-ice tg-retry-btn';
    retryBtn.hidden = true;
    retryBtn.textContent = 'Try again';
    actions.append(retryBtn);

    const foot = document.createElement('p');
    foot.className = 'tg-foot';
    foot.textContent = 'Protected by Cloudflare Turnstile · Session verification';

    card.append(head, title, desc, stage, statusEl, actions, foot);
    dialog.append(card);

    return {
      dialog,
      loader,
      widgetEl,
      statusEl,
      statusIconWrap,
      statusText,
      retryBtn,
    };
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('error-page') || isSessionVerified()) {
      delete document.documentElement.dataset.turnstileGate;
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const activeTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    const ui = buildGateDialog();
    const { dialog, loader, widgetEl, statusEl, statusIconWrap, statusText, retryBtn } = ui;

    let verified = false;
    let verifying = false;
    let widgetId = null;
    let loadingScript = false;
    let scriptTimer = null;

    const setStatus = (state, message) => {
      statusEl.dataset.state = state;
      statusText.textContent = message;
      const iconKind = state === 'verified' ? 'check' : state === 'error' ? 'error' : 'clock';
      statusIconWrap.replaceChildren(createSvgIcon(iconKind));
    };

    const showRetry = (visible, focusBtn = false) => {
      retryBtn.hidden = !visible;
      if (visible && focusBtn) retryBtn.focus();
    };

    const clearScriptTimer = () => {
      if (scriptTimer !== null) {
        clearTimeout(scriptTimer);
        scriptTimer = null;
      }
    };

    const resetWidget = () => {
      if (window.turnstile && widgetId !== null) {
        try {
          window.turnstile.reset(widgetId);
        } catch {
          // Ignore reset errors if widget was unmounted
        }
      }
    };

    const finishVerification = async () => {
      verified = true;
      markSessionVerified();
      setStatus('verified', 'Verified. Entering GEENIX…');
      showRetry(false);

      const delay = prefersReducedMotion ? 0 : 320;
      if (delay > 0) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }

      await closeTopLayer(dialog, prefersReducedMotion);

      if (window.turnstile && widgetId !== null) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // Ignore cleanup errors
        }
        widgetId = null;
      }

      delete document.documentElement.dataset.turnstileGate;
      dialog.remove();
      window.dispatchEvent(new CustomEvent('geenix:verified'));
    };

    const handleToken = async (token) => {
      if (verified || verifying) return;
      if (typeof token !== 'string' || !token) {
        resetWidget();
        setStatus('error', 'Verification could not be completed. Please try again.');
        showRetry(true, true);
        return;
      }

      verifying = true;
      showRetry(false);
      setStatus('verifying', 'Verifying your session…');

      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), VERIFY_REQUEST_TIMEOUT_MS) : null;

      let statusCode = 0;
      try {
        const res = await fetch(VERIFY_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          credentials: 'same-origin',
          body: JSON.stringify({ 'cf-turnstile-response': token }),
          signal: controller ? controller.signal : undefined,
        });
        statusCode = res.status;
        const data = await res.json().catch(() => null);
        if (!res.ok || data?.ok !== true) {
          throw new Error('verification_rejected');
        }
        await finishVerification();
      } catch {
        resetWidget();
        setStatus(
          'error',
          statusCode === 503
            ? 'Verification service is temporarily unavailable. Please try again shortly.'
            : 'Verification could not be completed. Please try again.'
        );
        showRetry(true, true);
      } finally {
        if (timeoutId !== null) clearTimeout(timeoutId);
        verifying = false;
      }
    };

    const handleExpired = () => {
      if (verified) return;
      resetWidget();
      setStatus('ready', 'Verification expired. Refreshing check…');
    };

    const handleTimeout = () => {
      if (verified) return;
      setStatus('error', 'Verification timed out. Please try again.');
      showRetry(true, true);
    };

    const handleWidgetError = () => {
      if (verified) return true;
      loader.hidden = true;
      setStatus('error', 'Verification could not complete. Please try again.');
      showRetry(true, true);
      return true;
    };

    const renderWidget = () => {
      if (!window.turnstile || typeof window.turnstile.render !== 'function') return false;
      if (widgetId !== null) return true;
      try {
        widgetId = window.turnstile.render(widgetEl, {
          sitekey: SITEKEY,
          action: ACTION,
          theme: activeTheme,
          size: 'flexible',
          retry: 'auto',
          callback: handleToken,
          'expired-callback': handleExpired,
          'timeout-callback': handleTimeout,
          'error-callback': handleWidgetError,
        });
        loader.hidden = true;
        setStatus('ready', 'Complete the check above to continue.');
        return true;
      } catch {
        loader.hidden = true;
        setStatus('error', 'Could not initialize security check. Please try again.');
        showRetry(true, true);
        return false;
      }
    };

    const handleScriptFailure = () => {
      clearScriptTimer();
      loadingScript = false;
      const existing = document.querySelector('script[data-turnstile-api="true"]');
      if (existing) existing.remove();
      loader.hidden = true;
      setStatus('error', 'Could not load Cloudflare verification. Check your connection or browser blockers, then try again.');
      showRetry(true, true);
    };

    const loadTurnstileScript = () => {
      if (window.turnstile && typeof window.turnstile.render === 'function') {
        renderWidget();
        return;
      }
      if (loadingScript) return;

      loadingScript = true;
      loader.hidden = false;
      showRetry(false);
      setStatus('loading', 'Preparing Cloudflare verification…');

      const prev = document.querySelector('script[data-turnstile-api="true"]');
      if (prev) prev.remove();

      const script = document.createElement('script');
      script.src = TURNSTILE_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.dataset.turnstileApi = 'true';

      script.addEventListener('load', () => {
        clearScriptTimer();
        loadingScript = false;
        if (!renderWidget()) {
          handleScriptFailure();
        }
      });

      script.addEventListener('error', handleScriptFailure);

      scriptTimer = setTimeout(handleScriptFailure, SCRIPT_LOAD_TIMEOUT_MS);
      document.head.appendChild(script);
    };

    dialog.addEventListener('cancel', (e) => {
      if (!verified) {
        e.preventDefault();
        setStatus('ready', 'Complete the security check to continue.');
      }
    });

    dialog.addEventListener('close', () => {
      if (!verified && dialog.isConnected) {
        try {
          dialog.showModal();
        } catch {
          // Ignore if already open or detached
        }
      }
    });

    retryBtn.addEventListener('click', () => {
      showRetry(false);
      if (window.turnstile && widgetId !== null) {
        setStatus('ready', 'Refreshing security check…');
        resetWidget();
      } else {
        loadTurnstileScript();
      }
    });

    document.body.appendChild(dialog);
    dialog.showModal();
    document.documentElement.dataset.turnstileGate = 'open';
    loadTurnstileScript();
  });
})();
