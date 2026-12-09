import { expect, test } from '@playwright/test';
import { offlineYouTube, watch } from './support/youtube.mjs';

// Plano 004: movimento das seções D2. Etapa 1 — chave global html.sc-motion
// (AC-01), opção "Movimento" por widget (AC-02) e carregamento (AC-11).
// Roda também no projeto firefox (AC-12).

const FIXTURE = '/scorpion-fixture-motion/';
const hasMotion = (page) => page.evaluate(() => document.documentElement.classList.contains('sc-motion'));

test('chave global liga com JavaScript e sem reduced motion', async ({ page }) => {
  const { requests, errors } = watch(page);
  await page.goto(FIXTURE, { waitUntil: 'networkidle' });
  expect(requests.some((url) => url.includes('/scorpion-core/assets/build/motion.js'))).toBe(true);
  expect(requests.some((url) => url.includes('/scorpion-core/assets/css/motion.css'))).toBe(true);
  await expect.poll(() => hasMotion(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('reduced motion desliga a chave, também com a página aberta', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ ...testInfo.project.use, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const { errors } = watch(page);
  await page.goto(FIXTURE, { waitUntil: 'networkidle' });
  expect(await hasMotion(page)).toBe(false);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => hasMotion(page)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => hasMotion(page)).toBe(false);
  expect(errors).toEqual([]);
  await context.close();
});

test('sem JavaScript: sem chave e com os títulos visíveis', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ ...testInfo.project.use, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(FIXTURE);
  expect(await hasMotion(page)).toBe(false);
  await expect(page.locator('.sc-head__title')).toHaveCount(2);
  for (const title of await page.locator('.sc-head__title').all()) await expect(title).toBeVisible();
  await context.close();
});

test('opção Movimento: classe sc-motion-on só no widget com ela ligada', async ({ page }) => {
  await page.goto(FIXTURE);
  const widgets = page.locator('.elementor-widget-scorpion-section-header');
  await expect(widgets).toHaveCount(2);
  await expect(widgets.nth(0)).toHaveClass(/(^|\s)sc-motion-on(\s|$)/);
  expect(await widgets.nth(1).getAttribute('class')).not.toMatch(/sc-motion-/);
});

test('home carrega o movimento; a loja não carrega o script', async ({ page }) => {
  await offlineYouTube(page);
  const home = watch(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(home.requests.some((url) => url.includes('/build/motion.js'))).toBe(true);
  await expect.poll(() => hasMotion(page)).toBe(true);
  await expect(page.locator('.elementor-widget-scorpion-cosmic-hero.sc-motion-on')).toHaveCount(1);
  // O Firefox headless do contêiner não tem WebGL: o hero cai no fundo em CSS
  // e o Three.js registra o erro (mesmo critério do teste "sem WebGL" do hero).
  expect(home.errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);

  const shop = watch(page);
  await page.goto('/loja/', { waitUntil: 'networkidle' });
  expect(shop.requests.filter((url) => url.includes('/build/motion.js'))).toEqual([]);
  expect(await hasMotion(page)).toBe(false);
  expect(shop.errors).toEqual([]);
});
