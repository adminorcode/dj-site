export type StrapiErrorCode =
  | 'configuration'
  | 'unauthorized'
  | 'not-found'
  | 'timeout'
  | 'upstream'
  | 'invalid-response';

export class StrapiError extends Error {
  public readonly code: StrapiErrorCode;
  public readonly status?: number;

  constructor(code: StrapiErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'StrapiError';
    this.code = code;
    this.status = status;
  }
}

export interface StrapiConfig {
  url: string;
  token?: string;
  locale: string;
  revalidateSeconds: number;
  timeoutMs: number;
}

export function getStrapiConfig(env = process.env): StrapiConfig | null {
  const rawUrl = env.STRAPI_URL?.trim();
  if (!rawUrl) return null;

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new StrapiError('configuration', 'STRAPI_URL is not a valid URL.');
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new StrapiError('configuration', 'STRAPI_URL must use HTTP or HTTPS.');
  }

  const revalidateSeconds = Number(env.STRAPI_REVALIDATE_SECONDS ?? 300);
  return {
    url: url.toString().replace(/\/$/, ''),
    token: env.STRAPI_API_TOKEN?.trim() || undefined,
    locale: env.STRAPI_LOCALE?.trim() || 'pt-BR',
    revalidateSeconds:
      Number.isFinite(revalidateSeconds) && revalidateSeconds >= 0
        ? revalidateSeconds
        : 300,
    timeoutMs: 8_000,
  };
}

type NextFetchInit = RequestInit & {
  next?: { revalidate: number; tags: string[] };
};

export async function strapiFetch<T>(
  path: string,
  options: {
    tags?: string[];
    config?: StrapiConfig | null;
    fetcher?: typeof fetch;
  } = {},
): Promise<T> {
  const config = options.config === undefined ? getStrapiConfig() : options.config;
  if (!config) {
    throw new StrapiError('configuration', 'Strapi is not configured.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);
  const headers = new Headers({ Accept: 'application/json' });
  if (config.token) headers.set('Authorization', `Bearer ${config.token}`);

  const url = new URL(path, `${config.url}/`);
  const preview = url.searchParams.get('status') === 'draft';
  const init: NextFetchInit = preview
    ? { headers, signal: controller.signal, cache: 'no-store' }
    : {
        headers,
        signal: controller.signal,
        next: {
          revalidate: config.revalidateSeconds,
          tags: options.tags ?? [],
        },
      };

  try {
    const response = await (options.fetcher ?? fetch)(url, init);

    if (response.status === 401 || response.status === 403) {
      throw new StrapiError('unauthorized', 'Strapi rejected the read token.', response.status);
    }
    if (response.status === 404) {
      throw new StrapiError('not-found', 'Strapi content was not found.', 404);
    }
    if (!response.ok) {
      throw new StrapiError('upstream', 'Strapi returned an upstream error.', response.status);
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new StrapiError('invalid-response', 'Strapi returned invalid JSON.');
    }
  } catch (error) {
    if (error instanceof StrapiError) throw error;
    if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      throw new StrapiError('timeout', 'Strapi request timed out.');
    }
    throw new StrapiError('upstream', 'Strapi could not be reached.');
  } finally {
    clearTimeout(timeout);
  }
}