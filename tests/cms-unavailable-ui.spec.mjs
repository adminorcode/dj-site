import { test, expect } from '@playwright/test';

test.use({ channel: 'chrome' });
test('CMS unavailable styling remains readable on both routes', async ({ page }) => {
  for (const path of ['/', '/presskit']) {
    await page.goto('http://localhost:5173' + path);
    await page.evaluate(() => {
      const state = document.createElement('main');
      state.className = 'cmsUnavailable';
      state.innerHTML = '<h1>Conteúdo indisponível</h1><p>Tente novamente mais tarde.</p>';
      document.body.append(state);
    });
    const state = page.locator('.cmsUnavailable');
    await expect(state).toBeVisible();
    await expect(state.locator('h1')).toBeVisible();
    const colors = await state.evaluate(el => ({ background: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color }));
    expect(colors.background).toBe('rgb(17, 18, 15)');
    expect(colors.color).toBe('rgb(255, 255, 255)');
  }
});
