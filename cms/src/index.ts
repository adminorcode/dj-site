import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Core } from '@strapi/strapi';
import { seedDemoContent } from './seed';

interface ContentApiToken {
  accessKey?: string;
}

interface ContentApiTokenService {
  getByName(name: string, options?: { includeDecryptedKey?: boolean }): Promise<ContentApiToken | null>;
  create(attributes: {
    name: string;
    description: string;
    type: 'read-only';
    lifespan: null;
  }): Promise<ContentApiToken>;
}

function localTokenPath() {
  return resolve(process.cwd(), process.env.LOCAL_FRONTEND_TOKEN_FILE ?? '.tmp/frontend-read-token');
}

async function ensureLocalFrontendToken(strapi: Core.Strapi) {
  if (process.env.LOCAL_FRONTEND_TOKEN !== 'true') return;

  const tokenFile = localTokenPath();

  const tokens = strapi.service('admin::api-token-content-api') as unknown as ContentApiTokenService;
  const existing = await tokens.getByName('scorpion-local-frontend', {
    includeDecryptedKey: true,
  });
  const created = existing ? undefined : await tokens.create({
    name: 'scorpion-local-frontend',
    description: 'Local development token for the Scorpion frontend.',
    type: 'read-only',
    lifespan: null,
  });
  const token = existing?.accessKey ?? created?.accessKey;
  if (!token) throw new Error('Could not create the local frontend API token.');

  mkdirSync(dirname(tokenFile), { recursive: true });
  writeFileSync(tokenFile, token + '\n', { encoding: 'utf8', mode: 0o600 });
  strapi.log.info('Local frontend read token is ready.');
}

const lifecycle = {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureLocalFrontendToken(strapi);
    if (process.env.SEED_DEMO_CONTENT === 'true') {
      await seedDemoContent(strapi);
    }
  },
};

export default lifecycle;