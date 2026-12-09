import { test, expect } from '@playwright/test';

test.use({ baseURL: 'http://localhost:5173', channel: 'chrome' });

test('hero and destinations use the editorial fixture in the correct order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main')).toHaveAttribute('data-content-source', 'fixture');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('SCORPION');
  await expect(page.getByText('Progressive trance · Live act', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Booking request/ }).first()).toHaveAttribute('href', '#contact');
  const ids = await page.locator('main > section[id]').evaluateAll(nodes => nodes.map(node => node.id));
  expect(ids).toEqual(['music', 'about', 'gallery', 'contact']);
  await expect(page.locator('.booking a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:booking@example.com');
  await expect(page.getByRole('link', { name: /Press kit/ }).first()).toHaveAttribute('href', '/presskit');
});

test('cosmic hero keeps the existing light and colorful sections', async ({ page }) => {
  await page.goto('/');
  const colors = await page.evaluate(() => ({
    page: getComputedStyle(document.body).backgroundColor,
    hero: getComputedStyle(document.querySelector('.cosmicHero')).backgroundColor,
    about: getComputedStyle(document.querySelector('#about')).backgroundColor,
    booking: getComputedStyle(document.querySelector('#contact')).backgroundColor,
  }));
  expect(colors).toEqual({ page: 'rgb(241, 239, 229)', hero: 'rgb(2, 6, 9)', about: 'rgb(202, 255, 55)', booking: 'rgb(157, 128, 255)' });
});

test('video link retains a visible keyboard focus outline', async ({ page }) => {
  await page.goto('/');
  const link = page.locator('.videoCard');
  await link.focus();
  await expect(link).toBeFocused();
  expect(await link.evaluate(el => getComputedStyle(el).outlineWidth)).toBe('3px');
});

test('mobile navigation works with keyboard and closes on selection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.locator('.navToggle');
  await toggle.focus(); await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#cosmic-menu a[href="#music"]').focus();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await page.locator('#cosmic-menu a[href="#gallery"]').click();
  await expect(page).toHaveURL(/#gallery$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('long editorial names and ticker remain readable on mobile with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const result = await page.evaluate(() => {
    const mark = document.querySelector('.cosmicMark');
    document.querySelector('.cosmicNavLogo').textContent = 'SCORPION'.repeat(8);
    mark.innerHTML = '<span class="alternateMark">THE EXCEPTIONALLY LONG ARTIST NAME</span>';
    const label = mark.querySelector('.alternateMark');
    document.querySelector('.tickerTrack span').textContent = 'Long editorial ticker '.repeat(25);
    const ticker = document.querySelector('.cosmicTicker');
    const rect = label.getBoundingClientRect();
    return { left: rect.left, right: rect.right, words: label.textContent, tickerHeight: ticker.scrollHeight, tickerWidth: ticker.scrollWidth, clientWidth: ticker.clientWidth, tickerTop: ticker.getBoundingClientRect().top, scrollBottom: document.querySelector('.cosmicScroll').getBoundingClientRect().bottom, menuRight: document.querySelector('.navToggle').getBoundingClientRect().right };
  });
  expect(result.left).toBeGreaterThanOrEqual(0);
  expect(result.right).toBeLessThanOrEqual(390);
  expect(result.words).toBe('THE EXCEPTIONALLY LONG ARTIST NAME');
  expect(result.tickerWidth).toBeLessThanOrEqual(result.clientWidth);
  expect(result.tickerHeight).toBeGreaterThan(40);
  expect(result.scrollBottom).toBeLessThanOrEqual(result.tickerTop);
  expect(result.menuRight).toBeLessThanOrEqual(390);
});

test('reduced motion and disabled JavaScript keep the page navigable', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage(); await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.noScriptNav a[href="/presskit"]')).toBeVisible();
  await page.locator('.noScriptNav a[href="/presskit"]').click();
  await expect(page).toHaveURL(/\/presskit$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await context.close();
});

for (const width of [390, 768, 1440, 1920]) {
  test(`home and press kit remain within viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/presskit']) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (route === '/') {
        const box = await page.locator('.cosmicMark').boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      } else {
        const bounds = await page.locator('.pressHero h1').evaluate(el => {
          const range = document.createRange(); range.selectNodeContents(el);
          return [...range.getClientRects()].map(rect => ({ left: rect.left, right: rect.right }));
        });
        for (const rect of bounds) { expect(rect.left).toBeGreaterThanOrEqual(0); expect(rect.right).toBeLessThanOrEqual(width); }
      }
    }
  });
}

test('WebGL failure retains the fallback and controls', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return original.call(this, type, ...args);
    };
  });
  await page.goto('/');
  await expect(page.locator('.cosmicFallback')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: /Booking request/ }).first()).toBeVisible();
});

test('a lost WebGL context reveals the fallback', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.cosmicEffects canvas');
  await expect(canvas).toHaveCount(1, { timeout: 20000 });
  await canvas.evaluate(element => element.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await expect(canvas).toBeHidden();
  await expect(page.locator('.cosmicFallback')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await canvas.evaluate(element => element.dispatchEvent(new Event('webglcontextrestored')));
  await expect(canvas).toBeVisible();
});
