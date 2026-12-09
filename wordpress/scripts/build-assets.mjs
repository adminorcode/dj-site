// Compila os assets do plugin scorpion-core. Roda no serviço `node`:
//   npm run assets:build   (host)  →  node scripts/build-assets.mjs (contêiner)
// Saída versionada em wp-content/plugins/scorpion-core/assets/, para o plugin
// funcionar em qualquer hospedagem sem etapa de build.
import { context, build } from 'esbuild';
import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const plugin = path.join(root, 'wp-content/plugins/scorpion-core');
const out = path.join(plugin, 'assets/build');
const fontsOut = path.join(plugin, 'assets/fonts');
const watch = process.argv.includes('--watch');

const fonts = [
  ['@fontsource-variable/orbitron', 'orbitron-latin-wght-normal.woff2', 'orbitron'],
  ['@fontsource-variable/space-grotesk', 'space-grotesk-latin-wght-normal.woff2', 'space-grotesk'],
  ['@fontsource/share-tech-mono', 'share-tech-mono-latin-400-normal.woff2', 'share-tech-mono'],
  ['@fontsource-variable/archivo', 'archivo-latin-standard-normal.woff2', 'archivo'],
  ['@fontsource-variable/jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2', 'jetbrains-mono'],
];

async function copyFonts() {
  await mkdir(fontsOut, { recursive: true });
  for (const [pkg, file, slug] of fonts) {
    const dir = path.join(root, 'node_modules', pkg);
    await copyFile(path.join(dir, 'files', file), path.join(fontsOut, file));
    await copyFile(path.join(dir, 'LICENSE'), path.join(fontsOut, `${slug}-LICENSE.txt`));
  }
}

async function entries() {
  const dir = path.join(root, 'src');
  const names = await readdir(dir).catch(() => []);
  return names.filter((name) => name.endsWith('.js')).map((name) => path.join(dir, name));
}

// Scripts clássicos (IIFE) carregados pelo Elementor via get_script_depends().
// Módulos pesados (Three.js) ficam em src/modules/ e saem como ESM, carregados
// sob demanda com import() a partir dos scripts clássicos.
async function options() {
  const modulesDir = path.join(root, 'src/modules');
  const modules = (await readdir(modulesDir).catch(() => []))
    .filter((name) => name.endsWith('.js'))
    .map((name) => path.join(modulesDir, name));
  const common = { bundle: true, minify: true, target: 'es2020', legalComments: 'linked', logLevel: 'info' };
  return [
    { ...common, entryPoints: await entries(), outdir: out, format: 'iife' },
    ...(modules.length ? [{ ...common, entryPoints: modules, outdir: out, format: 'esm' }] : []),
  ];
}

await copyFonts();
if (!watch) await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const configs = await options();
if (watch) {
  for (const config of configs) await (await context(config)).watch();
} else {
  await Promise.all(configs.map((config) => build(config)));
}
