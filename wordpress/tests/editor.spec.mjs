import { expect, test } from '@playwright/test';

// O widget aparece no painel do Elementor, na categoria Scorpion.
test.skip(({ isMobile }) => isMobile, 'Editor do Elementor só no desktop');

test('widget Scorpion Cosmic Hero aparece no painel do editor', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/scorpion-fixture-hero/');
  const pageId = await page.evaluate(() => document.body.className.match(/page-id-(\d+)/)?.[1]);
  expect(pageId).toBeTruthy();

  await page.goto('/wp-login.php');
  await page.locator('#user_login').fill(process.env.WORDPRESS_ADMIN_USER ?? 'admin');
  await page.locator('#user_pass').fill(process.env.WORDPRESS_ADMIN_PASSWORD ?? 'password');
  await page.locator('#wp-submit').click();
  await page.waitForURL(/wp-admin/);

  await page.goto(`/wp-admin/post.php?post=${pageId}&action=elementor`);
  const search = page.locator('#elementor-panel-elements-search-input');
  await expect(search).toBeVisible({ timeout: 60_000 });
  await search.fill('Scorpion');
  await expect(page.locator('#elementor-panel-elements .elementor-element', { hasText: 'Scorpion Cosmic Hero' })).toBeVisible();

  const preview = page.frameLocator('#elementor-preview-iframe');
  await expect(preview.locator('.elementor-widget-scorpion-cosmic-hero[data-scorpion-ready="true"]')).toHaveCount(1, { timeout: 30_000 });
  await expect(page.locator('#elementor-loading')).toBeHidden({ timeout: 30_000 });
  await page.screenshot({ path: '.local/evidence/003-etapa2-editor-painel.png' });
});
