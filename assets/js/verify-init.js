/**
 * GEENIX - Early Theme & Turnstile Gate State Initializer | assets/js/verify-init.js
 * Loaded synchronously in <head> before stylesheets (strictly CSP-safe).
 */
'use strict';

(() => {
  const THEME_STORAGE_KEY = 'geenix-theme';
  const SESSION_KEY = 'geenix-turnstile-verified';

  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    document.documentElement.dataset.theme = stored === 'light' ? 'light' : 'dark';
  } catch {
    document.documentElement.dataset.theme = 'dark';
  }

  let verified = false;
  try {
    verified = sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    verified = false;
  }

  if (!verified) {
    document.documentElement.dataset.turnstileGate = 'pending';
  }
})();
