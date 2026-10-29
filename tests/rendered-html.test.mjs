import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import http from 'node:http';
import test from 'node:test';

import { homeFixture, pressKitFixture } from '../lib/strapi/fixtures.ts';

function envelope(pathname) {
  const single = {
    '/api/site-setting': homeFixture.settings,
    '/api/homepage': homeFixture.page,
    '/api/press-kit': pressKitFixture.page,
  };
  if (pathname in single) return { data: single[pathname] };

  const collection = {
    '/api/tracks': homeFixture.tracks,
    '/api/gallery-items': homeFixture.gallery,
    '/api/press-assets': pressKitFixture.assets,
  };
  if (pathname in collection) {
    return {
      data: collection[pathname],
      meta: { pagination: { page: 1, pageSize: 100, pageCount: 1, total: collection[pathname].length } },
    };
  }
  return null;
}

const seenRequests = [];
const cms = http.createServer((request, response) => {
  seenRequests.push(new URL(request.url, 'http://localhost'));
  if (request.headers.authorization !== 'Bearer test-token') {
    response.writeHead(403).end();
    return;
  }
  const payload = envelope(new URL(request.url, 'http://localhost').pathname);
  if (!payload) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': 'application/json' });
  response.end(JSON.stringify(payload));
});
await new Promise((resolve) => cms.listen(0, '127.0.0.1', resolve));
test.after(() => new Promise((resolve, reject) => cms.close((error) => error ? reject(error) : resolve())));

const address = cms.address();
process.env.STRAPI_URL = 'http://127.0.0.1:' + address.port;
process.env.STRAPI_API_TOKEN = 'test-token';
process.env.STRAPI_ALLOW_FIXTURES = 'false';
process.env.STRAPI_WEBHOOK_SECRET = 'webhook-test';
process.env.STRAPI_PREVIEW_SECRET = 'preview-test';

const workerUrl = new URL('../dist/server/index.js', import.meta.url);
workerUrl.searchParams.set('test', process.pid + '-' + Date.now());
const { default: worker } = await import(workerUrl.href);

const binding = { ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) } };
const context = { waitUntil() {}, passThroughOnException() {} };

async function request(path, init) {
  return worker.fetch(new Request('http://localhost' + path, init), binding, context);
}

test('renders the home from a real Strapi HTTP contract', async () => {
  const response = await request('/', { headers: { accept: 'text/html' } });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /^text\/html\b/i);
  assert.match(html, /data-content-source="strapi"/);
  assert.match(html, /Desert Signal/);
  assert.doesNotMatch(html, /name="codex-preview"/);

  const tracksRequest = seenRequests.find((url) => url.pathname === '/api/tracks');
  assert.ok(tracksRequest);
  assert.equal(tracksRequest.searchParams.get('status'), 'published');
  assert.equal(tracksRequest.searchParams.get('pagination[page]'), '1');
  assert.equal(tracksRequest.searchParams.get('sort[0]'), 'order:asc');
  assert.equal(tracksRequest.searchParams.get('sort[1]'), 'title:asc');
  assert.equal(tracksRequest.searchParams.get('sort[2]'), 'documentId:asc');
  assert.equal(tracksRequest.searchParams.get('populate[audio]'), 'true');
});

test('renders press assets with real destinations and available file metadata', async () => {
  const response = await request('/presskit', { headers: { accept: 'text/html' } });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /SCORPION/);
  assert.match(html, /Press photo/);
  assert.match(html, /scorpion-press-photo\.jpg/);
  assert.match(html, /JPG/);
  assert.doesNotMatch(html, /href="#"/);
});

test('protects the CMS webhook', async () => {
  const unauthorized = await request('/api/revalidate', { method: 'POST', body: '{}' });
  assert.equal(unauthorized.status, 401);

  const accepted = await request('/api/revalidate', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-strapi-webhook-secret': 'webhook-test' },
    body: JSON.stringify({ model: 'homepage' }),
  });
  assert.equal(accepted.status, 200);
});

test('preview requires an allowed path and a valid short-lived HMAC', async () => {
  const expired = Math.floor(Date.now() / 1000) - 1;
  const expiredSignature = createHmac('sha256', 'preview-test').update(expired + ':/presskit').digest('hex');
  const expiredResponse = await request('/api/preview', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-preview-expires': String(expired),
      'x-preview-signature': expiredSignature,
    },
    body: JSON.stringify({ path: '/presskit' }),
  });
  assert.equal(expiredResponse.status, 401);

  const expires = Math.floor(Date.now() / 1000) + 120;
  const invalidPathSignature = createHmac('sha256', 'preview-test').update(expires + ':\\evil').digest('hex');
  const invalidPath = await request('/api/preview', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-preview-expires': String(expires),
      'x-preview-signature': invalidPathSignature,
    },
    body: JSON.stringify({ path: '\\evil' }),
  });
  assert.equal(invalidPath.status, 401);

  const signature = createHmac('sha256', 'preview-test').update(expires + ':/presskit').digest('hex');
  const valid = await request('/api/preview', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-preview-expires': String(expires),
      'x-preview-signature': signature,
    },
    body: JSON.stringify({ path: '/presskit' }),
    redirect: 'manual',
  });
  assert.equal(valid.status, 307);
  assert.equal(valid.headers.get('location'), '/presskit');
});