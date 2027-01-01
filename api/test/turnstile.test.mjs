import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import worker, {
  EXPECTED_ACTION,
  SITEVERIFY_URL,
  verifyTurnstileRequest,
} from '../../worker.mjs';

const require = createRequire(import.meta.url);
const { verifyTurnstilePayload } = require('../src/lib/turnstile.js');

const makeJsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const makeWorkerRequest = (body, { method = 'POST', headers = {} } = {}) => {
  const init = {
    method,
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://www.geenix.live',
      'cf-connecting-ip': '203.0.113.10',
      ...headers,
    },
  };
  if (method !== 'GET' && method !== 'HEAD') {
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  return new Request('https://www.geenix.live/api/verify-turnstile', init);
};

const runBoth = async ({ method = 'POST', headers = {}, rawBody = '', env = {}, fetchImpl }) => {
  const wHeaders = {
    'Content-Type': 'application/json',
    Origin: 'https://www.geenix.live',
    'cf-connecting-ip': '203.0.113.10',
    ...headers,
  };
  const wRes = await verifyTurnstileRequest(
    makeWorkerRequest(rawBody, { method, headers: wHeaders }),
    env,
    fetchImpl
  );
  const wJson = await wRes.json();

  const aRes = await verifyTurnstilePayload({
    method,
    headers: wHeaders,
    rawBody,
    env,
    fetchImpl,
  });

  assert.equal(wRes.headers.get('cache-control'), 'no-store');
  assert.equal(wRes.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(wRes.status, aRes.status, `Status mismatch: worker=${wRes.status} azure=${aRes.status}`);
  assert.deepEqual(wJson, aRes.jsonBody, 'JSON body mismatch between worker and azure');
  return { wRes, wJson, aRes };
};

test('method guard rejects GET with 405 and Allow: POST', async () => {
  const { wRes, aRes } = await runBoth({
    method: 'GET',
    env: { TURNSTILE_SECRET_KEY: 'test-secret' },
    fetchImpl: async () => { throw new Error('must not call fetch'); },
  });
  assert.equal(wRes.status, 405);
  assert.equal(wRes.headers.get('allow'), 'POST');
  assert.equal(aRes.headers.Allow, 'POST');
});

test('missing secret fails closed with 503', async () => {
  const { wRes, wJson } = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-123' }),
    env: {},
    fetchImpl: async () => { throw new Error('must not call fetch'); },
  });
  assert.equal(wRes.status, 503);
  assert.equal(wJson.ok, false);
});

test('reads TURNSTILE_SECRET_KEY and falls back to TURNSTILE_SECRET', async () => {
  const seenSecrets = [];
  const fetchImpl = async (url, init) => {
    assert.equal(url, SITEVERIFY_URL);
    const params = new URLSearchParams(init.body.toString());
    seenSecrets.push(params.get('secret'));
    return makeJsonResponse({ success: true, action: EXPECTED_ACTION, hostname: 'www.geenix.live' });
  };

  const r1 = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-a' }),
    env: { TURNSTILE_SECRET_KEY: 'secret-primary' },
    fetchImpl,
  });
  assert.equal(r1.wRes.status, 200);

  const r2 = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-b' }),
    env: { TURNSTILE_SECRET: 'secret-fallback' },
    fetchImpl,
  });
  assert.equal(r2.wRes.status, 200);
  assert.deepEqual(seenSecrets, ['secret-primary', 'secret-primary', 'secret-fallback', 'secret-fallback']);
});

test('missing, empty, non-string, and >2048-char tokens return 403 without calling fetch', async () => {
  const neverFetch = async () => { throw new Error('must not call fetch'); };
  const env = { TURNSTILE_SECRET_KEY: 'test-secret' };

  for (const payload of [
    {},
    { 'cf-turnstile-response': '' },
    { 'cf-turnstile-response': 12345 },
    { 'cf-turnstile-response': 'a'.repeat(2049) },
  ]) {
    const { wRes, wJson } = await runBoth({
      rawBody: JSON.stringify(payload),
      env,
      fetchImpl: neverFetch,
    });
    assert.equal(wRes.status, 403);
    assert.equal(wJson.ok, false);
  }
});

test('invalid JSON and oversize bodies return 400', async () => {
  const neverFetch = async () => { throw new Error('must not call fetch'); };
  const env = { TURNSTILE_SECRET_KEY: 'test-secret' };

  const badJson = await runBoth({ rawBody: '{not json', env, fetchImpl: neverFetch });
  assert.equal(badJson.wRes.status, 400);

  const bigBody = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'x'.repeat(9000) }),
    env,
    fetchImpl: neverFetch,
  });
  assert.equal(bigBody.wRes.status, 400);
});

test('untrusted Origin header returns 403 without calling fetch', async () => {
  const { wRes } = await runBoth({
    headers: { Origin: 'https://evil.example' },
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-123' }),
    env: { TURNSTILE_SECRET_KEY: 'test-secret' },
    fetchImpl: async () => { throw new Error('must not call fetch'); },
  });
  assert.equal(wRes.status, 403);
});

test('valid siteverify returns 200 ok:true and supports form-urlencoded payload', async () => {
  let capturedParams = null;
  const fetchImpl = async (url, init) => {
    assert.equal(url, SITEVERIFY_URL);
    capturedParams = new URLSearchParams(init.body.toString());
    return makeJsonResponse({ success: true, action: EXPECTED_ACTION, hostname: 'www.geenix.live' });
  };

  const jsonCase = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'valid-tok' }),
    env: { TURNSTILE_SECRET_KEY: 'sec-1' },
    fetchImpl,
  });
  assert.equal(jsonCase.wRes.status, 200);
  assert.deepEqual(jsonCase.wJson, { ok: true });
  assert.equal(capturedParams.get('response'), 'valid-tok');
  assert.equal(capturedParams.get('remoteip'), '203.0.113.10');

  const formCase = await runBoth({
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    rawBody: 'cf-turnstile-response=form-tok',
    env: { TURNSTILE_SECRET_KEY: 'sec-1' },
    fetchImpl,
  });
  assert.equal(formCase.wRes.status, 200);
  assert.deepEqual(formCase.wJson, { ok: true });
});

test('action mismatch returns 403', async () => {
  const { wRes } = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-123' }),
    env: { TURNSTILE_SECRET_KEY: 'sec-1' },
    fetchImpl: async () => makeJsonResponse({ success: true, action: 'other', hostname: 'www.geenix.live' }),
  });
  assert.equal(wRes.status, 403);
});

test('hostname mismatch (evil.example and localhost by default) returns 403', async () => {
  const env = { TURNSTILE_SECRET_KEY: 'sec-1' };

  for (const hostname of ['evil.example', 'localhost', '127.0.0.1']) {
    const { wRes } = await runBoth({
      rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-123' }),
      env,
      fetchImpl: async () => makeJsonResponse({ success: true, action: EXPECTED_ACTION, hostname }),
    });
    assert.equal(wRes.status, 403, `Expected 403 for hostname ${hostname}`);
  }
});

test('explicit TURNSTILE_HOSTNAMES allows configured local hostnames', async () => {
  const { wRes, wJson } = await runBoth({
    headers: { Origin: 'http://localhost:8787' },
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-local' }),
    env: {
      TURNSTILE_SECRET_KEY: 'sec-1',
      TURNSTILE_HOSTNAMES: 'localhost, 127.0.0.1',
    },
    fetchImpl: async () => makeJsonResponse({ success: true, action: EXPECTED_ACTION, hostname: 'localhost' }),
  });
  assert.equal(wRes.status, 200);
  assert.deepEqual(wJson, { ok: true });
});

test('replayed/duplicate token returns 403', async () => {
  const { wRes } = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'dup-tok' }),
    env: { TURNSTILE_SECRET_KEY: 'sec-1' },
    fetchImpl: async () => makeJsonResponse({
      success: false,
      'error-codes': ['timeout-or-duplicate'],
    }),
  });
  assert.equal(wRes.status, 403);
});

test('upstream HTTP 500 and network errors fail closed with 403', async () => {
  const env = { TURNSTILE_SECRET_KEY: 'sec-1' };

  const http500 = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-1' }),
    env,
    fetchImpl: async () => makeJsonResponse({ error: 'boom' }, 500),
  });
  assert.equal(http500.wRes.status, 403);

  const netErr = await runBoth({
    rawBody: JSON.stringify({ 'cf-turnstile-response': 'tok-2' }),
    env,
    fetchImpl: async () => { throw new TypeError('network down'); },
  });
  assert.equal(netErr.wRes.status, 403);
});

test('worker default fetch routes unknown /api/* to 404 and static paths to ASSETS', async () => {
  let assetCalled = false;
  const mockEnv = {
    ASSETS: {
      fetch: async () => {
        assetCalled = true;
        return new Response('<h1>OK</h1>', { status: 200 });
      },
    },
  };

  const api404 = await worker.fetch(new Request('https://www.geenix.live/api/unknown'), mockEnv);
  assert.equal(api404.status, 404);
  assert.equal(assetCalled, false);

  const pageRes = await worker.fetch(new Request('https://www.geenix.live/'), mockEnv);
  assert.equal(pageRes.status, 200);
  assert.equal(assetCalled, true);
});

test('live Cloudflare siteverify smoke test with official test secrets', async () => {
  // Always-pass test secret returns success:true without action/hostname matching our production domain,
  // so our strict handler MUST reject it with 403 (confirming action/hostname enforcement on real response).
  const alwaysPass = await verifyTurnstileRequest(
    makeWorkerRequest({ 'cf-turnstile-response': 'XXXX.DUMMY.TOKEN.XXXX' }),
    { TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA' }
  );
  assert.equal(alwaysPass.status, 403);

  // Always-fail test secret must return 403.
  const alwaysFail = await verifyTurnstileRequest(
    makeWorkerRequest({ 'cf-turnstile-response': 'XXXX.DUMMY.TOKEN.XXXX' }),
    { TURNSTILE_SECRET_KEY: '2x0000000000000000000000000000000AA' }
  );
  assert.equal(alwaysFail.status, 403);

  // Token-already-spent test secret must return 403.
  const alreadySpent = await verifyTurnstileRequest(
    makeWorkerRequest({ 'cf-turnstile-response': 'XXXX.DUMMY.TOKEN.XXXX' }),
    { TURNSTILE_SECRET_KEY: '3x0000000000000000000000000000000AA' }
  );
  assert.equal(alreadySpent.status, 403);

  // Verify raw Cloudflare siteverify test endpoint round-trip matches our assumptions.
  const rawPass = await fetch(SITEVERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({
      secret: '1x0000000000000000000000000000000AA',
      response: 'XXXX.DUMMY.TOKEN.XXXX',
    }),
  });
  assert.equal(rawPass.ok, true);
  const rawPassJson = await rawPass.json();
  assert.equal(rawPassJson.success, true);
});
