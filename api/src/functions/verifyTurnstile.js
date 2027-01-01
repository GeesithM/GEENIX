/**
 * GEENIX - Azure Static Web Apps HTTP Function | POST /api/verify-turnstile
 */
'use strict';

const { app } = require('@azure/functions');
const { MAX_BODY_BYTES, verifyTurnstilePayload } = require('../lib/turnstile');

const BASE_HEADERS = Object.freeze({
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
});

app.http('verify-turnstile', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'verify-turnstile',
  handler: async (request) => {
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return {
        status: 400,
        headers: BASE_HEADERS,
        jsonBody: { ok: false, error: 'invalid_request' },
      };
    }

    let rawBody = '';
    try {
      rawBody = await request.text();
    } catch {
      return {
        status: 400,
        headers: BASE_HEADERS,
        jsonBody: { ok: false, error: 'invalid_request' },
      };
    }

    const result = await verifyTurnstilePayload({
      method: request.method,
      headers: {
        origin: request.headers.get('origin') || '',
        'content-type': request.headers.get('content-type') || '',
        'cf-connecting-ip': request.headers.get('cf-connecting-ip') || '',
        'x-forwarded-for': request.headers.get('x-forwarded-for') || '',
        'x-client-ip': request.headers.get('x-client-ip') || '',
      },
      rawBody,
      env: process.env,
    });

    return {
      status: result.status,
      headers: {
        ...BASE_HEADERS,
        ...(result.headers || {}),
      },
      jsonBody: result.jsonBody,
    };
  },
});
