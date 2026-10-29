import assert from 'node:assert/strict';
import test from 'node:test';

import {
  StrapiError,
  getStrapiConfig,
  strapiFetch,
} from '../lib/strapi/client.ts';
import { normalizeUrl, parseMedia } from '../lib/strapi/media.ts';
import { buildStrapiParams } from '../lib/strapi/queries.ts';
import { fixturesAllowed } from '../lib/strapi/content.ts';
import {
  parseHomepage,
  parseTrack,
  unwrapCollection,
  unwrapSingle,
} from '../lib/strapi/schemas.ts';

const config = {
  url: 'https://cms.example.com',
  token: 'server-secret',
  locale: 'pt-BR',
  revalidateSeconds: 300,
  timeoutMs: 50,
};

test('fixtures are impossible in production even when the flag is set', () => {
  assert.equal(fixturesAllowed({ NODE_ENV: 'production', STRAPI_ALLOW_FIXTURES: 'true' }), false);
  assert.equal(fixturesAllowed({ NODE_ENV: 'development', STRAPI_ALLOW_FIXTURES: 'true' }), true);
});
test('getStrapiConfig rejects unsafe protocols', () => {
  assert.throws(
    () => getStrapiConfig({ STRAPI_URL: 'file:///etc/passwd' }),
    (error) => error instanceof StrapiError && error.code === 'configuration',
  );
});

test('strapiFetch sends the server token and cache tags', async () => {
  let captured;
  const payload = await strapiFetch('api/homepage?status=published', {
    config,
    tags: ['homepage'],
    fetcher: async (url, init) => {
      captured = { url: String(url), init };
      return Response.json({ data: { documentId: 'home' } });
    },
  });

  assert.equal(captured.url, 'https://cms.example.com/api/homepage?status=published');
  assert.equal(captured.init.headers.get('Authorization'), 'Bearer server-secret');
  assert.deepEqual(captured.init.next, { revalidate: 300, tags: ['homepage'] });
  assert.equal(payload.data.documentId, 'home');
});

test('strapiFetch bypasses caches for draft preview requests', async () => {
  let captured;
  await strapiFetch('api/homepage?status=draft', {
    config,
    tags: ['homepage'],
    fetcher: async (_url, init) => {
      captured = init;
      return Response.json({ data: { documentId: 'home-preview' } });
    },
  });

  assert.equal(captured.cache, 'no-store');
  assert.equal(captured.next, undefined);
});
test('strapiFetch classifies auth, not found, upstream and invalid JSON failures', async () => {
  for (const [status, code] of [[401, 'unauthorized'], [404, 'not-found'], [503, 'upstream']]) {
    await assert.rejects(
      strapiFetch('api/test', {
        config,
        fetcher: async () => new Response('', { status }),
      }),
      (error) => error instanceof StrapiError && error.code === code,
    );
  }

  await assert.rejects(
    strapiFetch('api/test', {
      config,
      fetcher: async () => new Response('not-json', { status: 200 }),
    }),
    (error) => error instanceof StrapiError && error.code === 'invalid-response',
  );
});

test('strapiFetch aborts requests that exceed the timeout', async () => {
  await assert.rejects(
    strapiFetch('api/slow', {
      config: { ...config, timeoutMs: 5 },
      fetcher: async (_url, init) =>
        await new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        }),
    }),
    (error) => error instanceof StrapiError && error.code === 'timeout',
  );
});


test('public queries request published content while preview requests drafts', () => {
  const published = new URLSearchParams(buildStrapiParams(false, ['order:asc', 'title:asc', 'documentId:asc'], config));
  assert.equal(published.get('status'), 'published');
  assert.equal(published.get('locale'), 'pt-BR');
  assert.equal(published.get('sort[0]'), 'order:asc');
  assert.equal(published.get('sort[1]'), 'title:asc');
  assert.equal(published.get('sort[2]'), 'documentId:asc');
  const populated = new URLSearchParams(
    buildStrapiParams(false, ['order:asc'], config, ['audio', 'seo.shareImage'], 2),
  );
  assert.equal(populated.get('pagination[page]'), '2');
  assert.equal(populated.get('pagination[pageSize]'), '100');
  assert.equal(populated.get('populate[audio]'), 'true');
  assert.equal(populated.get('populate[seo][populate][shareImage]'), 'true');
  assert.equal(populated.has('populate'), false);

  const preview = new URLSearchParams(buildStrapiParams(true, undefined, config));
  assert.equal(preview.get('status'), 'draft');
});
test('media normalization supports relative and absolute HTTP URLs only', () => {
  assert.equal(
    normalizeUrl('/uploads/photo.jpg', 'https://cms.example.com'),
    'https://cms.example.com/uploads/photo.jpg',
  );
  assert.equal(
    normalizeUrl('https://cdn.example.com/photo.jpg', 'https://cms.example.com'),
    'https://cdn.example.com/photo.jpg',
  );
  assert.throws(() => normalizeUrl('javascript:alert(1)', 'https://cms.example.com'));
  assert.equal(
    parseMedia(null, 'https://cms.example.com', '/fallback.jpg', 'Fallback').alternativeText,
    'Fallback',
  );
});

test('Strapi envelopes and representative content are validated', () => {
  assert.equal(unwrapSingle({ data: { title: 'Home' } }).title, 'Home');
  assert.equal(unwrapCollection({ data: [{ documentId: '1' }] }).length, 1);

  const homepage = parseHomepage({
    heroKicker: 'Live',
    heroTitle: 'SCORPION',
    heroIntro: 'Intro',
    heroImageUrl: '/hero.jpg',
    heroImageAlt: 'Hero',
    musicKicker: 'Selected',
    musicHeading: 'Music',
    musicCtaLabel: 'Listen',
    aboutKicker: 'About',
    aboutHeading: 'Heading',
    aboutBody: 'Body',
    portraitUrl: '/portrait.jpg',
    portraitAlt: 'Portrait',
    stats: [{ value: '100%', label: 'Energy' }],
    videoKicker: 'Watch',
    videoHeading: 'Watch',
    videoIntro: 'Video intro',
    videoCtaLabel: 'Play',
    featuredVideoUrl: 'https://youtube.com/example',
    featuredVideoImageUrl: '/video.jpg',
    featuredVideoImageAlt: 'Video',
    galleryKicker: 'Gallery',
    galleryHeading: 'Gallery',
    galleryCategoriesLabel: 'Live',
    bookingKicker: 'Bookings',
    bookingHeading: 'Booking',
    bookingCtaLabel: 'Book',
    pressKitCtaLabel: 'Press kit',
    tickerText: 'Scorpion',
  }, config.url);
  assert.equal(homepage.heroImage.url, 'https://cms.example.com/hero.jpg');

  const track = parseTrack({
    documentId: 'track-1',
    title: 'No Line',
    slug: 'no-line',
    order: 2,
    featured: true,
  }, config.url);
  assert.equal(track.order, 2);
  assert.throws(() => parseTrack({ title: 'Missing identity' }, config.url));
});