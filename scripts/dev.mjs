import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const root = process.cwd();
const vite = resolve(root, 'node_modules/vite/bin/vite.js');
const child = spawn(process.execPath, [vite], {
  cwd: root,
  env: {
    ...process.env,
    WRANGLER_LOG_PATH: resolve(root, '.wrangler/wrangler.log'),
  },
  stdio: 'inherit',
});
child.on('exit', (code) => {
  process.exitCode = code ?? 0;
});