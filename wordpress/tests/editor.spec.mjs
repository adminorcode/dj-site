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

  // Numa instalação nova, o Elementor abre uma promoção (Angie) sobre o painel.
  // Só fecha: não instala nada nem aceita termos.
  const promo = page.getByRole('dialog').filter({ hasText: 'Angie' });
  await page.addLocatorHandler(promo, () => promo.getByRole('button', { name: 'Fechar' }).click());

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

// Plano 004 (AC-02, AC-13): no editor, o preview fica parado e a opção
// "Movimento" troca a classe sc-motion-on do widget, no preview e na página.
test('editor: preview sem movimento e opção Movimento por widget', async ({ page }) => {
  test.setTimeout(120_000);
  const path = '/scorpion-fixture-motion/';
  // Wrapper do primeiro título (id fm00002 no seed) com ou sem sc-motion-on.
  const published = async () => {
    const html = await (await page.request.get(path)).text();
    const wrapper = html.match(/<div[^>]*elementor-element-fm00002[^>]*>/)?.[0] ?? '';
    expect(wrapper).not.toBe('');
    return /\bsc-motion-on\b/.test(wrapper);
  };

  const frame = await openEditor(page, path);
  await expect(frame.locator('.elementor-widget-scorpion-section-header')).toHaveCount(2);
  expect(await frame.evaluate(() => document.documentElement.classList.contains('sc-motion'))).toBe(false);
  // Camadas decorativas não entram no editor (AC-13).
  await expect(frame.locator('.sc-signal-line')).toHaveCount(0);

  const first =frame.locator('.elementor-widget-scorpion-section-header').first();
  await expect(first).toHaveClass(/(^|\s)sc-motion-on(\s|$)/);
  const toggle = async () => {
    await first.locator('.sc-head__title').click();
    const control = page.locator('.elementor-control-motion');
    if (!(await control.isVisible())) await page.locator('.elementor-control-motion_section').click();
    await control.locator('.elementor-switch').click();
  };

  await toggle();
  await expect(first).not.toHaveClass(/sc-motion-on/);
  await publish(page);
  expect(await published()).toBe(false);

  // Volta ao padrão para os demais testes.
  await toggle();
  await expect(first).toHaveClass(/(^|\s)sc-motion-on(\s|$)/);
  await publish(page);
  expect(await published()).toBe(true);
});
