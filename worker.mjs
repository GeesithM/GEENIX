/**
 * GEENIX - Cloudflare Worker Entrypoint | worker.mjs
 * Serves /api/verify-turnstile for server-side Turnstile siteverify
 * and delegates all other requests to static ASSETS.
 */

export const EXPECTED_ACTION = 'site-verify';
export const DEFAULT_PRODUCTION_HOSTNAMES = Object.freeze(['www.geenix.live', 'geenix.live']);
export const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_BODY_BYTES = 8192;
const MAX_TOKEN_LENGTH = 2048;

const BASE_JSON_HEADERS = Object.freeze({
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
});

const jsonResponse = (body, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...BASE_JSON_HEADERS,
      ...extraHeaders,
    },
  });

export const parseAllowedHostnames = (raw) => {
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

export const extractClientIp = (headers) => {
  if (!headers || typeof headers.get !== 'function') return '';
  const cfIp = (headers.get('cf-connecting-ip') || '').trim();
  if (cfIp) return cfIp;

  const forwarded = (headers.get('x-forwarded-for') || '').trim();
  if (forwarded) {
    const first = forwarded.split(',')[0].trim();
    // Strip optional IPv4 :port suffix (leave IPv6 literals intact)
    if (first && first.includes(':') && !first.startsWith('[') && first.indexOf(':') === first.lastIndexOf(':')) {
      return first.slice(0, first.indexOf(':')).trim();
    }
    return first;
  }

  return (headers.get('x-client-ip') || '').trim();
};

const readBodyTextLimited = async (request, maxBytes) => {
  const contentLength = request.headers.get('content-length');
  if (contentLength) {
    const len = Number(contentLength);
    if (Number.isFinite(len) && len > maxBytes) {
      return { error: 'too_large' };
    }
  }

  if (!request.body) return { text: '' };

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      try {
        await reader.cancel();
      } catch {
        // Ignore cancel failures
      }
      return { error: 'too_large' };
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { text: new TextDecoder().decode(merged) };
};

const parseRequestPayload = (rawText, contentType) => {
  const type = String(contentType || '').toLowerCase();
  if (type.includes('application/x-www-form-urlencoded')) {
    try {
      const params = new URLSearchParams(rawText);
      return { 'cf-turnstile-response': params.get('cf-turnstile-response') };
    } catch {
      return null;
    }
  }

  if (!rawText || !rawText.trim()) return null;
  try {
    const parsed = JSON.parse(rawText);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export async function verifyTurnstileRequest(request, env = {}, fetchImpl = fetch) {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'POST' });
  }

  const secret = String(env?.TURNSTILE_SECRET_KEY || env?.TURNSTILE_SECRET || '').trim();
  if (!secret) {
    return jsonResponse({ ok: false, error: 'verification_unavailable' }, 503);
  }

  const expectedHostnames = parseAllowedHostnames(env?.TURNSTILE_HOSTNAMES);
  if (expectedHostnames.size === 0) {
    return jsonResponse({ ok: false, error: 'verification_failed' }, 403);
  }

  const originHeader = request.headers.get('origin');
  if (originHeader) {
    try {
      const parsedOrigin = new URL(originHeader);
      if (!expectedHostnames.has(parsedOrigin.hostname.toLowerCase())) {
        return jsonResponse({ ok: false, error: 'verification_failed' }, 403);
      }
    } catch {
      return jsonResponse({ ok: false, error: 'verification_failed' }, 403);
    }
  }

  let bodyResult;
  try {
    bodyResult = await readBodyTextLimited(request, MAX_BODY_BYTES);
  } catch {
    return jsonResponse({ ok: false, error: 'invalid_request' }, 400);
  }

  if (bodyResult.error === 'too_large') {
    return jsonResponse({ ok: false, error: 'invalid_request' }, 400);
  }

  const payload = parseRequestPayload(bodyResult.text, request.headers.get('content-type'));
  if (!payload) {
    return jsonResponse({ ok: false, error: 'invalid_request' }, 400);
  }

  const token = payload['cf-turnstile-response'];
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    return jsonResponse({ ok: false, error: 'verification_failed' }, 403);
  }

  const clientIp = extractClientIp(request.headers);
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
    return jsonResponse({ ok: false, error: 'verification_failed' }, 403);
  }

  if (
    result?.success !== true ||
    result?.action !== EXPECTED_ACTION ||
    typeof result?.hostname !== 'string' ||
    !expectedHostnames.has(result.hostname.toLowerCase())
  ) {
    return jsonResponse({ ok: false, error: 'verification_failed' }, 403);
  }

  return jsonResponse({ ok: true }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/verify-turnstile') {
      return verifyTurnstileRequest(request, env);
    }
    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'not_found' }, 404);
    }
    if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  },
};
