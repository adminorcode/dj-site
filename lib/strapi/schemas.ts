import { optionalMedia, parseMedia } from './media.ts';
import type {
  GalleryItem,
  Homepage,
  PressAsset,
  PressKit,
  Seo,
  SiteSettings,
  Track,
} from './types.ts';

type ObjectValue = Record<string, unknown>;

function object(value: unknown, label: string): ObjectValue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
  return value as ObjectValue;
}

function string(value: unknown, label: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${label} must be a non-empty string.`);
  }
  return value.trim();
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function url(value: unknown, label: string): string {
  const raw = string(value, label);
  const parsed = new URL(raw);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`${label} must use HTTP or HTTPS.`);
  }
  return parsed.toString();
}

function optionalUrl(value: unknown, label: string): string | undefined {
  return optionalString(value) ? url(value, label) : undefined;
}

function email(value: unknown, label: string): string {
  const raw = string(value, label);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
    throw new Error(`${label} must be a valid email.`);
  }
  return raw;
}

function number(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function parseSeo(value: unknown, origin: string): Seo | undefined {
  if (!value) return undefined;
  const input = object(value, 'seo');
  return {
    metaTitle: string(input.metaTitle, 'seo.metaTitle'),
    metaDescription: string(input.metaDescription, 'seo.metaDescription'),
    shareImage: optionalMedia(input.shareImage, origin),
  };
}

export function unwrapSingle(payload: unknown): ObjectValue {
  const envelope = object(payload, 'Strapi response');
  return object(envelope.data, 'Strapi response.data');
}

export function unwrapCollection(payload: unknown): ObjectValue[] {
  const envelope = object(payload, 'Strapi response');
  return list(envelope.data).map((entry, index) => object(entry, `data[${index}]`));
}

export function parseSiteSettings(input: unknown, origin: string): SiteSettings {
  const value = object(input, 'site-setting');
  const defaultSeo = parseSeo(value.defaultSeo, origin);
  if (!defaultSeo) throw new Error('site-setting.defaultSeo is required.');
  return {
    artistName: string(value.artistName, 'artistName'),
    tagline: string(value.tagline, 'tagline'),
    genre: string(value.genre, 'genre'),
    location: string(value.location, 'location'),
    bookingEmail: email(value.bookingEmail, 'bookingEmail'),
    instagramUrl: optionalUrl(value.instagramUrl, 'instagramUrl'),
    youtubeUrl: optionalUrl(value.youtubeUrl, 'youtubeUrl'),
    defaultSeo,
  };
}

export function parseHomepage(input: unknown, origin: string): Homepage {
  const value = object(input, 'homepage');
  return {
    heroKicker: string(value.heroKicker, 'heroKicker'),
    heroTitle: string(value.heroTitle, 'heroTitle'),
    heroIntro: string(value.heroIntro, 'heroIntro'),
    heroImage: parseMedia(value.heroImage, origin, value.heroImageUrl, value.heroImageAlt),
    musicKicker: string(value.musicKicker, 'musicKicker'),
    musicHeading: string(value.musicHeading, 'musicHeading'),
    musicCtaLabel: string(value.musicCtaLabel, 'musicCtaLabel'),
    musicIntro: optionalString(value.musicIntro),
    aboutKicker: string(value.aboutKicker, 'aboutKicker'),
    aboutHeading: string(value.aboutHeading, 'aboutHeading'),
    aboutBody: string(value.aboutBody, 'aboutBody'),
    portrait: parseMedia(value.portrait, origin, value.portraitUrl, value.portraitAlt),
    stats: list(value.stats).map((entry) => {
      const stat = object(entry, 'stat');
      return { value: string(stat.value, 'stat.value'), label: string(stat.label, 'stat.label') };
    }),
    videoKicker: string(value.videoKicker, 'videoKicker'),
    videoHeading: string(value.videoHeading, 'videoHeading'),
    videoIntro: string(value.videoIntro, 'videoIntro'),
    videoCtaLabel: string(value.videoCtaLabel, 'videoCtaLabel'),
    featuredVideoUrl: url(value.featuredVideoUrl, 'featuredVideoUrl'),
    featuredVideoImage: parseMedia(
      value.featuredVideoImage,
      origin,
      value.featuredVideoImageUrl,
      value.featuredVideoImageAlt,
    ),
    galleryKicker: string(value.galleryKicker, 'galleryKicker'),
    galleryHeading: string(value.galleryHeading, 'galleryHeading'),
    galleryCategoriesLabel: string(value.galleryCategoriesLabel, 'galleryCategoriesLabel'),
    bookingKicker: string(value.bookingKicker, 'bookingKicker'),
    bookingHeading: string(value.bookingHeading, 'bookingHeading'),
    bookingCtaLabel: string(value.bookingCtaLabel, 'bookingCtaLabel'),
    pressKitCtaLabel: string(value.pressKitCtaLabel, 'pressKitCtaLabel'),
    tickerText: string(value.tickerText, 'tickerText'),
    seo: parseSeo(value.seo, origin),
  };
}

export function parseTrack(input: unknown, origin: string): Track {
  const value = object(input, 'track');
  return {
    documentId: string(value.documentId, 'track.documentId'),
    title: string(value.title, 'track.title'),
    slug: string(value.slug, 'track.slug'),
    versionLabel: optionalString(value.versionLabel),
    durationSeconds:
      typeof value.durationSeconds === 'number' ? number(value.durationSeconds) : undefined,
    audio: optionalMedia(value.audio, origin),
    externalUrl: optionalUrl(value.externalUrl, 'track.externalUrl'),
    order: number(value.order),
    featured: value.featured === true,
  };
}

export function parseGalleryItem(input: unknown, origin: string): GalleryItem {
  const value = object(input, 'gallery-item');
  const category = string(value.category, 'gallery-item.category');
  if (!['live', 'studio', 'people'].includes(category)) {
    throw new Error('gallery-item.category is invalid.');
  }
  return {
    documentId: string(value.documentId, 'gallery-item.documentId'),
    title: string(value.title, 'gallery-item.title'),
    image: parseMedia(value.image, origin, value.imageUrl, value.altText),
    altText: string(value.altText, 'gallery-item.altText'),
    caption: optionalString(value.caption),
    category: category as GalleryItem['category'],
    order: number(value.order),
  };
}

export function parsePressKit(input: unknown, origin: string): PressKit {
  const value = object(input, 'press-kit');
  return {
    eyebrow: string(value.eyebrow, 'press-kit.eyebrow'),
    title: string(value.title, 'press-kit.title'),
    intro: string(value.intro, 'press-kit.intro'),
    backLabel: string(value.backLabel, 'press-kit.backLabel'),
    aboutKicker: string(value.aboutKicker, 'press-kit.aboutKicker'),
    biographyHeading: string(value.biographyHeading, 'press-kit.biographyHeading'),
    assetsKicker: string(value.assetsKicker, 'press-kit.assetsKicker'),
    assetsHeading: string(value.assetsHeading, 'press-kit.assetsHeading'),
    emptyAssetsMessage: string(value.emptyAssetsMessage, 'press-kit.emptyAssetsMessage'),
    downloadAllLabel: string(value.downloadAllLabel, 'press-kit.downloadAllLabel'),
    footerLabel: string(value.footerLabel, 'press-kit.footerLabel'),
    heroImage: parseMedia(value.heroImage, origin, value.heroImageUrl, value.heroImageAlt),
    shortBiography: string(value.shortBiography, 'press-kit.shortBiography'),
    fullBiography: string(value.fullBiography, 'press-kit.fullBiography'),
    facts: list(value.facts).map((entry) => {
      const fact = object(entry, 'fact');
      return { label: string(fact.label, 'fact.label'), value: string(fact.value, 'fact.value') };
    }),
    downloadAll: optionalMedia(value.downloadAll, origin),
    seo: parseSeo(value.seo, origin),
  };
}

export function parsePressAsset(input: unknown, origin: string): PressAsset {
  const value = object(input, 'press-asset');
  const kind = string(value.kind, 'press-asset.kind');
  if (!['photo', 'logo', 'rider', 'biography', 'other'].includes(kind)) {
    throw new Error('press-asset.kind is invalid.');
  }
  return {
    documentId: string(value.documentId, 'press-asset.documentId'),
    title: string(value.title, 'press-asset.title'),
    description: optionalString(value.description),
    file: parseMedia(value.file, origin, value.externalUrl, value.title),
    kind: kind as PressAsset['kind'],
    order: number(value.order),
  };
}