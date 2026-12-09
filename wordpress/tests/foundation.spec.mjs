import { expect, test } from '@playwright/test';

// Etapa 2 do plano 003: fontes locais, kit global e ciclo de vida do widget.
const FIXTURE = '/scorpion-fixture-hero/';

function watch(page) {
  const requests = [];
  const errors = [];
  page.on('request', (request) => requests.push(request.url()));
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  return { requests, errors };
}

test('página com o widget usa fontes locais e inicializa o handler', async ({ page }) => {
  const { requests, errors } = watch(page);
  await page.goto(FIXTURE, { waitUntil: 'networkidle' });

  expect(requests.filter((url) => /fonts\.(googleapis|gstatic)\.com/.test(url))).toEqual([]);
  expect(requests.some((url) => url.includes('/scorpion-core/assets/fonts/orbitron-latin-wght-normal.woff2'))).toBe(true);

  const heading = page.getByRole('heading', { name: 'Orbitron local' });
  await expect(heading).toBeVisible();
  expect(await heading.evaluate((element) => getComputedStyle(element).fontFamily)).toContain('Orbitron');
  expect(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('900 32px Orbitron'); })).toBe(true);

  await expect(page.locator('.elementor-widget-scorpion-cosmic-hero[data-scorpion-ready="true"]')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1, name: 'SCORPION FIXTURE' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('página sem o widget não carrega o script do hero', async ({ page }) => {
  const { requests, errors } = watch(page);
  await page.goto('/loja/', { waitUntil: 'networkidle' });
  expect(requests.filter((url) => url.includes('cosmic-hero'))).toEqual([]);
  expect(requests.filter((url) => /fonts\.(googleapis|gstatic)\.com/.test(url))).toEqual([]);
  expect(errors).toEqual([]);
});
