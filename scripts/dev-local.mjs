import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const cmsRoot = resolve(root, 'cms');
const tokenFile = resolve(cmsRoot, '.tmp/frontend-read-token');
const localEnv = {
  ...process.env,
  APP_KEYS: 'local-key-one,local-key-two,local-key-three,local-key-four',
  API_TOKEN_SALT: 'local-api-token-salt',
  ADMIN_JWT_SECRET: 'local-admin-jwt-secret',
  TRANSFER_TOKEN_SALT: 'local-transfer-token-salt',
  JWT_SECRET: 'local-jwt-secret',
  ENCRYPTION_KEY: 'local-encryption-key',
  HOST: '127.0.0.1',
  PORT: '1337',
  PUBLIC_URL: 'http://127.0.0.1:1337',
  DATABASE_CLIENT: 'sqlite',
  DATABASE_FILENAME: '.tmp/local-data.db',
  DATABASE_URL: '',
  DATABASE_SSL: 'false',
  UPLOAD_PROVIDER: 'local',
  SEED_DEMO_CONTENT: 'true',
  LOCAL_FRONTEND_TOKEN: 'true',
  LOCAL_FRONTEND_TOKEN_FILE: tokenFile,
};

function run(command, args, cwd, env) {
  return spawn(command, args, { cwd, env, stdio: 'inherit' });
}

function stop(child) {
  if (!child.killed) child.kill();
}

const cms = run(
  process.execPath,
  [resolve(cmsRoot, 'node_modules/@strapi/strapi/bin/strapi.js'), 'develop'],
  cmsRoot,
  localEnv,
);

let token;
let lastReadStatus = 'not-started';
for (let attempt = 0; attempt < 120; attempt += 1) {
  if (cms.exitCode !== null) process.exit(cms.exitCode || 1);
  if (existsSync(tokenFile)) {
    token = readFileSync(tokenFile, 'utf8').trim();
    try {
      const response = await fetch(
        'http://127.0.0.1:1337/api/homepage?status=published&locale=pt-BR',
        { headers: { Authorization: 'Bearer ' + token } },
      );
      lastReadStatus = String(response.status);
      if (response.status === 200) break;
    } catch {
      lastReadStatus = 'unreachable';
    }
  }
  await delay(1000);
}

if (!token || lastReadStatus !== '200') {
  stop(cms);
  throw new Error('Strapi local did not provide authenticated published content. Last status: ' + lastReadStatus);
}

const frontend = run(
  process.execPath,
  [resolve(root, 'node_modules/vite/bin/vite.js')],
  root,
  {
    ...process.env,
    WRANGLER_LOG_PATH: resolve(root, '.wrangler/wrangler.log'),
    STRAPI_URL: 'http://127.0.0.1:1337',
    STRAPI_API_TOKEN: token,
    STRAPI_ALLOW_FIXTURES: 'false',
  },
);

const shutdown = () => {
  stop(frontend);
  stop(cms);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
frontend.on('exit', (code) => {
  stop(cms);
  process.exitCode = code ?? 0;
});
cms.on('exit', (code) => {
  stop(frontend);
  process.exitCode = code ?? 1;
});