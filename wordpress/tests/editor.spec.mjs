import { expect, test } from '@playwright/test';

// Editor do Elementor: o widget aparece no painel (etapa 2), a edição chega ao
// preview e à página publicada (AC-02) e re-renderizar não acumula instâncias
// nem contextos WebGL (AC-04).
test.skip(({ isMobile }) => isMobile, 'Editor do Elementor só no desktop');
test.describe.configure({ mode: 'serial' });

const FIXTURE = '/scorpion-fixture-hero/';

async function openEditor(page, path = FIXTURE) {
  await page.goto(path);
  const pageId = await page.evaluate(() => document.body.className.match(/page-id-(\d+)/)?.[1]);
  expect(pageId).toBeTruthy();

  await page.goto('/wp-login.php');
  await page.locator('#user_login').fill(process.env.WORDPRESS_ADMIN_USER ?? 'admin');
  await page.locator('#user_pass').fill(process.env.WORDPRESS_ADMIN_PASSWORD ?? 'password');
  await page.locator('#wp-submit').click();
  await page.waitForURL(/wp-admin/);

  await page.goto(`/wp-admin/post.php?post=${pageId}&action=elementor`);
  await expect(page.locator('#elementor-panel-elements-search-input')).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('#elementor-loading')).toBeHidden({ timeout: 30_000 });
  const frame = await (await page.locator('#elementor-preview-iframe').elementHandle()).contentFrame();
  return frame;
}

async function setTitle(page, frame, value) {
  const input = page.locator('.elementor-control-title input[data-setting="title"]');
  await input.fill(value);
  await expect(frame.locator('.cosmicHero h1')).toHaveText(value, { timeout: 15_000 });
  await expect(frame.locator('.elementor-widget-scorpion-cosmic-hero[data-scorpion-ready="true"]')).toHaveCount(1);
}

async function publish(page) {
  const button = page.getByRole('button', { name: /^(Publicar|Atualizar)$/ });
  await expect(button).toBeEnabled();
  const saved = page.waitForResponse((response) => response.url().includes('admin-ajax.php') && response.request().postData()?.includes('save_builder'));
  await button.click();
  expect((await saved).ok()).toBe(true);
}

test('widget Scorpion Cosmic Hero aparece no painel do editor', async ({ page }) => {
  test.setTimeout(90_000);
  const frame = await openEditor(page);
  const search = page.locator('#elementor-panel-elements-search-input');
  await search.fill('Scorpion');
  await expect(page.locator('#elementor-panel-elements .elementor-element', { hasText: 'Scorpion Cosmic Hero' })).toBeVisible();
  await expect(frame.locator('.elementor-widget-scorpion-cosmic-hero[data-scorpion-ready="true"]')).toHaveCount(1);
  await page.screenshot({ path: '.local/evidence/003-etapa2-editor-painel.png' });
});

test('home abre no editor com os widgets da D2 no painel e no preview', async ({ page }) => {
  test.setTimeout(90_000);
  const frame = await openEditor(page, '/');
  await page.locator('#elementor-panel-elements-search-input').fill('Scorpion');
  for (const name of ['Scorpion Live sets', 'Scorpion Música', 'Scorpion Agenda', 'Scorpion Lista de inscrição', 'Scorpion Booking']) {
    await expect(page.locator('#elementor-panel-elements .elementor-element', { hasText: name })).toBeVisible();
  }
  for (const selector of ['.sc-music', '.sc-live', '.sc-about', '.sc-dates-block', '.sc-signal', '.sc-booking', '.sc-quickbar']) {
    await expect(frame.locator(selector), selector).toHaveCount(1);
  }
  await page.screenshot({ path: '.local/evidence/003-etapa4-editor-home.png' });
});

test('editar o hero no Elementor atualiza preview e página sem acumular WebGL', async ({ page }) => {
  test.setTimeout(180_000);
  // Guarda os contextos WebGL criados em cada frame (inclusive o preview) para
  // conferir quantos continuam ativos depois das edições.
  await page.addInitScript(() => {
    const contexts = [];
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function patched(type, ...rest) {
      const context = getContext.call(this, type, ...rest);
      if (context && /webgl/i.test(type) && !contexts.includes(context)) contexts.push(context);
      return context;
    };
    window.__webgl = () => ({ created: contexts.length, active: contexts.filter((context) => !context.isContextLost()).length });
  });

  const frame = await openEditor(page);
  await frame.locator('.cosmicHero h1').click();
  await expect(page.locator('.elementor-control-title input[data-setting="title"]')).toBeVisible();
  await expect(frame.locator('.cosmicHero .cosmicEffects canvas')).toHaveCount(1, { timeout: 15_000 });

  for (let index = 1; index <= 10; index += 1) {
    await setTitle(page, frame, `SCORPION EDIT ${index}`);
  }
  await expect(frame.locator('.cosmicHero .cosmicEffects canvas')).toHaveCount(1, { timeout: 15_000 });
  const state = await frame.evaluate(() => ({ live: window.scorpionCosmicHero.live(), ...window.__webgl() }));
  expect(state.live).toBe(1);
  expect(state.created).toBeGreaterThanOrEqual(10);
  expect(state.active).toBe(1);
  test.info().annotations.push({ type: 'webgl', description: JSON.stringify(state) });
  await page.screenshot({ path: '.local/evidence/003-etapa3-editor-hero.png' });

  await publish(page);
  const published = await (await page.request.get(FIXTURE)).text();
  expect(published).toContain('SCORPION EDIT 10');

  // Volta ao texto padrão para os demais testes.
  await setTitle(page, frame, 'SCORPION');
  await publish(page);
  expect(await (await page.request.get(FIXTURE)).text()).not.toContain('SCORPION EDIT');
});
