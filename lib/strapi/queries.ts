import { getStrapiConfig, strapiFetch, type StrapiConfig } from './client.ts';
import {
  parseGalleryItem,
  parseHomepage,
  parsePressAsset,
  parsePressKit,
  parseSiteSettings,
  parseTrack,
  unwrapCollection,
  unwrapSingle,
} from './schemas.ts';
import type { HomeContent, PressKitContent } from './types.ts';

function applyPopulate(query: URLSearchParams, fields: string[]) {
  for (const field of fields) {
    const [parent, child] = field.split('.');
    if (child) query.set(`populate[${parent}][populate][${child}]`, 'true');
    else query.set(`populate[${parent}]`, 'true');
  }
}

export function buildStrapiParams(
  preview: boolean,
  sort?: string | string[],
  config: StrapiConfig | null = getStrapiConfig(),
  populate: string[] = [],
  page?: number,
): string {
  if (!config) throw new Error('Strapi is not configured.');
  const query = new URLSearchParams({
    status: preview ? 'draft' : 'published',
    locale: config.locale,
  });
  if (sort) {
    const sortFields = Array.isArray(sort) ? sort : [sort];
    sortFields.forEach((field, index) => query.set('sort[' + index + ']', field));
  }
  if (page) {
    query.set('pagination[page]', String(page));
    query.set('pagination[pageSize]', '100');
    query.set('pagination[withCount]', 'true');
  }
  applyPopulate(query, populate);
  return query.toString();
}

function pageCount(payload: unknown): number {
  if (!payload || typeof payload !== 'object') return 1;
  const meta = (payload as { meta?: unknown }).meta;
  if (!meta || typeof meta !== 'object') return 1;
  const pagination = (meta as { pagination?: unknown }).pagination;
  if (!pagination || typeof pagination !== 'object') return 1;
  const count = (pagination as { pageCount?: unknown }).pageCount;
  return typeof count === 'number' && Number.isFinite(count) && count > 0 ? count : 1;
}

async function queryAll(
  endpoint: string,
  preview: boolean,
  sort: string[],
  tags: string[],
  populate: string[],
): Promise<Record<string, unknown>[]> {
  const config = getStrapiConfig();
  if (!config) throw new Error('Strapi is not configured.');

  const entries: Record<string, unknown>[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const payload = await strapiFetch<unknown>(
      `api/${endpoint}?${buildStrapiParams(preview, sort, config, populate, page)}`,
      { tags },
    );
    entries.push(...unwrapCollection(payload));
    totalPages = pageCount(payload);
    page += 1;
  } while (page <= totalPages && page <= 1000);

  return entries;
}

export async function queryHomeContent(preview = false): Promise<HomeContent> {
  const config = getStrapiConfig();
  if (!config) throw new Error('Strapi is not configured.');

  const [settingsPayload, pagePayload, trackEntries, galleryEntries] = await Promise.all([
    strapiFetch<unknown>(
      `api/site-setting?${buildStrapiParams(preview, undefined, config, ['defaultSeo.shareImage'])}`,
      { tags: ['site-settings'] },
    ),
    strapiFetch<unknown>(
      `api/homepage?${buildStrapiParams(preview, undefined, config, [
        'heroImage',
        'portrait',
        'stats',
        'featuredVideoImage',
        'seo.shareImage',
      ])}`,
      { tags: ['homepage'] },
    ),
    queryAll('tracks', preview, ['order:asc', 'title:asc', 'documentId:asc'], ['tracks'], ['audio', 'cover']),
    queryAll('gallery-items', preview, ['order:asc', 'title:asc', 'documentId:asc'], ['gallery'], ['image']),
  ]);

  return {
    settings: parseSiteSettings(unwrapSingle(settingsPayload), config.url),
    page: parseHomepage(unwrapSingle(pagePayload), config.url),
    tracks: trackEntries
      .map((entry) => parseTrack(entry, config.url))
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
    gallery: galleryEntries
      .map((entry) => parseGalleryItem(entry, config.url))
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
  };
}

export async function queryPressKitContent(preview = false): Promise<PressKitContent> {
  const config = getStrapiConfig();
  if (!config) throw new Error('Strapi is not configured.');

  const [settingsPayload, pagePayload, assetEntries] = await Promise.all([
    strapiFetch<unknown>(
      `api/site-setting?${buildStrapiParams(preview, undefined, config, ['defaultSeo.shareImage'])}`,
      { tags: ['site-settings'] },
    ),
    strapiFetch<unknown>(
      `api/press-kit?${buildStrapiParams(preview, undefined, config, [
        'heroImage',
        'facts',
        'downloadAll',
        'seo.shareImage',
      ])}`,
      { tags: ['press-kit'] },
    ),
    queryAll('press-assets', preview, ['order:asc', 'title:asc', 'documentId:asc'], ['press-kit'], ['file']),
  ]);

  return {
    settings: parseSiteSettings(unwrapSingle(settingsPayload), config.url),
    page: parsePressKit(unwrapSingle(pagePayload), config.url),
    assets: assetEntries
      .map((entry) => parsePressAsset(entry, config.url))
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
  };
}