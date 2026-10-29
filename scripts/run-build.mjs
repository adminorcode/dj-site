import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const candidates = process.platform === 'win32'
  ? [
      process.env.GIT_BASH_PATH,
      'C:\\Program Files\\Git\\bin\\bash.exe',
      'C:\\Program Files\\Git\\usr\\bin\\bash.exe',
    ].filter(Boolean)
  : ['bash'];

const bash = candidates.find((candidate) => process.platform !== 'win32' || existsSync(candidate));
if (!bash) {
  console.error('Git Bash is required on Windows. Set GIT_BASH_PATH if it is installed elsewhere.');
  process.exit(69);
}

const result = spawnSync(bash, ['scripts/build-verified.sh'], {
  cwd: process.cwd(),
  env: process.env,
  stdio: 'inherit',
});
if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);