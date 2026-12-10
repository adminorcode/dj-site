import { expect, test } from '@playwright/test';
import { offlineYouTube } from './support/youtube.mjs';

// Etapa 3 do plano 003 — widget Scorpion Cosmic Hero (AC-02 a AC-05).
const FIXTURE = '/scorpion-fixture-hero/';
const hero = (page) => page.locator('.cosmicHero');

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  return errors;
}

test('conteúdo, links e camadas do hero', async ({ page }, testInfo) => {
  const errors = collectErrors(page);
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto(FIXTURE, { waitUntil: 'networkidle' });

  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1, name: 'SCORPION' })).toBeVisible();
  await expect(hero(page).locator('.cosmicKicker')).toHaveText('● Progressive trance · Live act');
  await expect(hero(page).locator('.cosmicTagline')).toHaveText('Progressive trance · Live act');
  await expect(hero(page).locator('.cosmicIntro')).toContainText('grooves envolventes');
  await expect(hero(page).locator('a.cosmicButton')).toHaveAttribute('href', '#contact');
  await expect(hero(page).locator('a.cosmicSecondary')).toHaveAttribute('href', '#music');
  await expect(hero(page).locator('a.cosmicScroll')).toHaveAttribute('href', '#about');
  await expect(hero(page).locator('.cosmicTicker span').first()).toContainText('PROGRESSIVE TRANCE');
  await expect(hero(page).locator('.cosmicMark')).toHaveAttribute('aria-hidden', 'true');
  await expect(hero(page).locator('.cosmicMark .markIcon')).toHaveCount(1);

  await expect(hero(page).locator('.cosmicEffects canvas')).toHaveCount(1);
  await expect(hero(page).locator('canvas.starCanvas')).toBeVisible();
  expect(requests.some((url) => url.includes('/assets/build/cosmic-webgl.js'))).toBe(true);

  const layout = await page.evaluate(() => {
    const mark = document.querySelector('.cosmicMark').getBoundingClientRect();
    const box = document.querySelector('.cosmicHero').getBoundingClientRect();
    return { overflow: document.documentElement.scrollWidth - window.innerWidth, markLeft: mark.left, markRight: mark.right, width: window.innerWidth, heroWidth: box.width, heroHeight: box.height, viewportHeight: window.innerHeight };
  });
  expect(layout.overflow).toBeLessThanOrEqual(0);
  expect(layout.markLeft).toBeGreaterThanOrEqual(0);
  expect(layout.markRight).toBeLessThanOrEqual(layout.width);
  expect(layout.heroWidth).toBe(layout.width);
  expect(layout.heroHeight).toBeGreaterThanOrEqual(layout.viewportHeight);

  await page.waitForTimeout(1600);
  await page.screenshot({ path: `.local/evidence/hero-wp-${testInfo.project.name}.png` });
  expect(errors).toEqual([]);
});

test('reduced motion: sem WebGL nem animação, texto legível', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ ...testInfo.project.use, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = collectErrors(page);
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto(FIXTURE, { waitUntil: 'networkidle' });

  await expect(page.locator('.elementor-widget-scorpion-cosmic-hero[data-scorpion-ready="true"]')).toHaveCount(1);
  await expect(hero(page).locator('.cosmicEffects canvas')).toHaveCount(0);
  expect(requests.some((url) => url.includes('cosmic-webgl.js'))).toBe(false);
  await expect(hero(page).locator('.cosmicFallback')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'SCORPION' })).toBeVisible();
  await expect(hero(page).locator('.cosmicTicker span[aria-hidden="true"]')).toBeHidden();
  await expect(hero(page).locator('.tickerToggle')).toBeHidden();
  expect(await hero(page).locator('.markLetter').first().evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
  expect(errors).toEqual([]);
  await context.close();
});

test('sem JavaScript: conteúdo, CTA e links do menu acessíveis', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ ...testInfo.project.use, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(FIXTURE);
  await expect(page.getByRole('heading', { level: 1, name: 'SCORPION' })).toBeVisible();
  await expect(hero(page).locator('a.cosmicButton')).toBeVisible();
  await expect(hero(page).locator('.navToggle')).toBeHidden();
  await expect(hero(page).locator('.cosmicNavLinks a', { hasText: 'Galeria' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.waitForTimeout(1500); // fim da animação de entrada (CSS), que roda mesmo sem JS
  await page.screenshot({ path: `.local/evidence/hero-wp-nojs-${testInfo.project.name}.png` });
  await context.close();
});

test('sem WebGL: fallback em CSS, sem erro de página', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function getContext(type, ...rest) {
      return /webgl/i.test(type) ? null : original.call(this, type, ...rest);
    };
  });
  await page.goto(FIXTURE, { waitUntil: 'networkidle' });
  await expect(page.locator('.elementor-widget-scorpion-cosmic-hero[data-scorpion-ready="true"]')).toHaveCount(1);
  await expect(hero(page).locator('.cosmicEffects canvas')).toHaveCount(0);
  await expect(hero(page).locator('.cosmicFallback')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'SCORPION' })).toBeVisible();
  // O Three.js registra no console que não conseguiu criar o contexto; erros de página não são aceitos.
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('aba oculta pausa os loops de animação', async ({ page }) => {
  await page.addInitScript(() => {
    window.__rafCalls = 0;
    const original = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => { window.__rafCalls += 1; return original(callback); };
  });
  await page.goto(FIXTURE, { waitUntil: 'networkidle' });
  await expect(hero(page).locator('.cosmicEffects canvas')).toHaveCount(1);
  const running = await page.evaluate(async () => { const start = window.__rafCalls; await new Promise((resolve) => setTimeout(resolve, 500)); return window.__rafCalls - start; });
  expect(running).toBeGreaterThan(5);

  const paused = await page.evaluate(async () => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    await new Promise((resolve) => setTimeout(resolve, 200));
    const start = window.__rafCalls;
    await new Promise((resolve) => setTimeout(resolve, 500));
    return window.__rafCalls - start;
  });
  expect(paused).toBeLessThanOrEqual(1);
});

test('menu móvel abre, fecha com Esc e ao escolher um link', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Menu recolhível só no celular');
  await page.goto(FIXTURE, { waitUntil: 'networkidle' });
  const toggle = hero(page).locator('.navToggle');
  const links = hero(page).locator('.cosmicNavLinks');
  await expect(toggle).toBeVisible();
  await expect(links).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(links).toBeVisible();
  await links.locator('a').first().focus();
  await page.keyboard.press('Escape');
  await expect(links).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.click();
  await links.locator('a', { hasText: 'Galeria' }).click();
  await expect(links).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

// Plano 004, AC-10: pausa do letreiro.
test('ticker pausa pelo botão, pelo teclado e no hover', async ({ page }) => {
  await offlineYouTube(page);
  const errors = collectErrors(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  const ticker = hero(page).locator('.cosmicTicker');
  const track = ticker.locator('.tickerTrack');
  const button = ticker.locator('.tickerToggle');
  const state = () => track.evaluate((element) => getComputedStyle(element).animationPlayState);
  await expect(button).toBeVisible();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toHaveAttribute('aria-label', 'Pausar letreiro');
  const size = await button.boundingBox();
  expect(Math.round(size.width)).toBe(32);
  expect(Math.round(size.height)).toBe(32);

  await page.mouse.move(0, 0);
  expect(await state()).toBe('running');
  await ticker.hover({ position: { x: 20, y: 10 } });
  expect(await state()).toBe('paused');
  await page.mouse.move(0, 0);
  expect(await state()).toBe('running');

  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(button).toHaveAttribute('aria-label', 'Retomar letreiro');
  await page.mouse.move(0, 0);
  await page.locator('body').focus();
  await page.evaluate(() => document.activeElement?.blur());
  expect(await state()).toBe('paused');

  // Teclado: Espaço no botão retoma.
  await button.focus();
  await page.keyboard.press('Space');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await page.evaluate(() => document.activeElement?.blur());
  expect(await state()).toBe('running');

  await page.goto('/en/', { waitUntil: 'networkidle' });
  await expect(hero(page).locator('.tickerToggle')).toHaveAttribute('aria-label', 'Pause ticker');
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});
