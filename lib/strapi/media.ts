import type { StrapiMedia } from './types.ts';

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function normalizeUrl(value: string, origin: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error('Media URL is empty.');

  const parsed = new URL(trimmed, `${origin.replace(/\/$/, '')}/`);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Media URL must use HTTP or HTTPS.');
  }
  return parsed.toString();
}

export function parseMedia(
  value: unknown,
  origin: string,
  fallbackUrl?: unknown,
  fallbackAlt?: unknown,
): StrapiMedia {
  const media = record(value);
  const rawUrl =
    (typeof media?.url === 'string' && media.url) ||
    (typeof fallbackUrl === 'string' && fallbackUrl);

  if (!rawUrl) throw new Error('Required media URL is missing.');

  return {
    url: normalizeUrl(rawUrl, origin),
    alternativeText:
      (typeof media?.alternativeText === 'string' && media.alternativeText) ||
      (typeof fallbackAlt === 'string' && fallbackAlt) ||
      undefined,
    name: typeof media?.name === 'string' ? media.name : undefined,
    ext: typeof media?.ext === 'string' ? media.ext : undefined,
    size: typeof media?.size === 'number' ? media.size : undefined,
  };
}

export function optionalMedia(
  value: unknown,
  origin: string,
  fallbackUrl?: unknown,
  fallbackAlt?: unknown,
): StrapiMedia | undefined {
  try {
    return parseMedia(value, origin, fallbackUrl, fallbackAlt);
  } catch {
    return undefined;
  }
}