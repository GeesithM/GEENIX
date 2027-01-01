/**
 * GEENIX - Shared Turnstile Verification Logic | api/src/lib/turnstile.js
 * CommonJS mirror of worker.mjs canonical siteverify verification rules.
 */
'use strict';

const EXPECTED_ACTION = 'site-verify';
const DEFAULT_PRODUCTION_HOSTNAMES = Object.freeze(['www.geenix.live', 'geenix.live']);
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_BODY_BYTES = 8192;
const MAX_TOKEN_LENGTH = 2048;

const parseAllowedHostnames = (raw) => {
  const source = typeof raw === 'string' && raw.trim() !== ''
    ? raw.split(',')
    : DEFAULT_PRODUCTION_HOSTNAMES;
  const out = new Set();
  for (const item of source) {
    const cleaned = String(item).trim().toLowerCase();
    if (cleaned) out.add(cleaned);
  }
  return out;
};

const getHeader = (headers, name) => {
  if (!headers) return '';
  if (typeof headers.get === 'function') return String(headers.get(name) || '');
  const lower = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === lower) return String(headers[key] || '');
  }
  return '';
};

const extractClientIp = (headers) => {
  const cfIp = getHeader(headers, 'cf-connecting-ip').trim();
  if (cfIp) return cfIp;

  const forwarded = getHeader(headers, 'x-forwarded-for').trim();
  if (forwarded) {
    const first = forwarded.split(',')[0].trim();
    if (first && first.includes(':') && !first.startsWith('[') && first.indexOf(':') === first.lastIndexOf(':')) {
      return first.slice(0, first.indexOf(':')).trim();
    }
    return first;
  }

  return getHeader(headers, 'x-client-ip').trim();
};

const parseRequestPayload = (rawText, contentType) => {
  if (typeof rawText !== 'string') return null;
  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    return null;
  }

  const type = String(contentType || '').toLowerCase();
  if (type.includes('application/x-www-form-urlencoded')) {
    try {
      const params = new URLSearchParams(rawText);
      return { 'cf-turnstile-response': params.get('cf-turnstile-response') };
    } catch {
      return null;
    }
  }

  if (!rawText.trim()) return null;
  try {
    const parsed = JSON.parse(rawText);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

async function verifyTurnstilePayload({ method, headers, rawBody, env = {}, fetchImpl = fetch }) {
  if (String(method || '').toUpperCase() !== 'POST') {
    return {
      status: 405,
      headers: { Allow: 'POST' },
      jsonBody: { ok: false, error: 'method_not_allowed' },
    };
  }

  const secret = String(env?.TURNSTILE_SECRET_KEY || env?.TURNSTILE_SECRET || '').trim();
  if (!secret) {
    return {
      status: 503,
      jsonBody: { ok: false, error: 'verification_unavailable' },
    };
  }

  const expectedHostnames = parseAllowedHostnames(env?.TURNSTILE_HOSTNAMES);
  if (expectedHostnames.size === 0) {
    return {
      status: 403,
      jsonBody: { ok: false, error: 'verification_failed' },
    };
  }

  const originHeader = getHeader(headers, 'origin').trim();
  if (originHeader) {
    try {
      const parsedOrigin = new URL(originHeader);
      if (!expectedHostnames.has(parsedOrigin.hostname.toLowerCase())) {
        return {
          status: 403,
          jsonBody: { ok: false, error: 'verification_failed' },
        };
      }
    } catch {
      return {
        status: 403,
        jsonBody: { ok: false, error: 'verification_failed' },
      };
    }
  }

  const payload = parseRequestPayload(rawBody, getHeader(headers, 'content-type'));
  if (!payload) {
    return {
      status: 400,
      jsonBody: { ok: false, error: 'invalid_request' },
    };
  }

  const token = payload['cf-turnstile-response'];
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    return {
      status: 403,
      jsonBody: { ok: false, error: 'verification_failed' },
    };
  }

  const clientIp = extractClientIp(headers);
  const formFields = {
    secret,
    response: token,
  };
  if (clientIp) formFields.remoteip = clientIp;

  let result;
  try {
    const verifyRes = await fetchImpl(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams(formFields),
    });
    if (!verifyRes.ok) {
      throw new Error(`siteverify_${verifyRes.status}`);
    }
    result = await verifyRes.json();
  } catch {
    return {
      status: 403,
      jsonBody: { ok: false, error: 'verification_failed' },
    };
  }

  if (
    result?.success !== true ||
    result?.action !== EXPECTED_ACTION ||
    typeof result?.hostname !== 'string' ||
    !expectedHostnames.has(result.hostname.toLowerCase())
  ) {
    return {
      status: 403,
      jsonBody: { ok: false, error: 'verification_failed' },
    };
  }

  return {
    status: 200,
    jsonBody: { ok: true },
  };
}

module.exports = {
  EXPECTED_ACTION,
  DEFAULT_PRODUCTION_HOSTNAMES,
  SITEVERIFY_URL,
  MAX_BODY_BYTES,
  MAX_TOKEN_LENGTH,
  parseAllowedHostnames,
  extractClientIp,
  parseRequestPayload,
  verifyTurnstilePayload,
};
