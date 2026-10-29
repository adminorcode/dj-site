import { StrapiError, getStrapiConfig } from './client.ts';
import { homeFixture, pressKitFixture } from './fixtures.ts';
import { queryHomeContent, queryPressKitContent } from './queries.ts';
import type { ContentResult, HomeContent, PressKitContent } from './types.ts';

export function fixturesAllowed(env = process.env): boolean {
  return env.NODE_ENV !== 'production' && env.STRAPI_ALLOW_FIXTURES === 'true';
}

function failureCode(error: unknown): string {
  if (error instanceof StrapiError) return error.code;
  return 'invalid-response';
}

export async function loadHomeContent(preview = false): Promise<ContentResult<HomeContent>> {
  try {
    if (!getStrapiConfig()) {
      return fixturesAllowed()
        ? { ok: true, source: 'fixture', data: homeFixture }
        : { ok: false, code: 'configuration' };
    }
    return { ok: true, source: 'strapi', data: await queryHomeContent(preview) };
  } catch (error) {
    const code = failureCode(error);
    console.error('CMS home content unavailable:', code);
    return fixturesAllowed()
      ? { ok: true, source: 'fixture', data: homeFixture }
      : { ok: false, code };
  }
}

export async function loadPressKitContent(
  preview = false,
): Promise<ContentResult<PressKitContent>> {
  try {
    if (!getStrapiConfig()) {
      return fixturesAllowed()
        ? { ok: true, source: 'fixture', data: pressKitFixture }
        : { ok: false, code: 'configuration' };
    }
    return { ok: true, source: 'strapi', data: await queryPressKitContent(preview) };
  } catch (error) {
    const code = failureCode(error);
    console.error('CMS press kit content unavailable:', code);
    return fixturesAllowed()
      ? { ok: true, source: 'fixture', data: pressKitFixture }
      : { ok: false, code };
  }
}