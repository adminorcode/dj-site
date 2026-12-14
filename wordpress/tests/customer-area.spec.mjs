import { expect, test } from '@playwright/test';
import { accessLink, messagesTo, waitForMessage } from './support/mailpit.mjs';
import { asAdmin, createOrder, loginAdmin, wcApi } from './support/wc-admin.mjs';

// Plano 005 — área do cliente.
// Etapa 1: acompanhamento no admin (AC-05 a AC-07); os dados que a área do
// cliente mostra vêm de Order_Tracking::view().
// Etapa 2: acesso por link no e-mail (AC-02 a AC-04, AC-09), lido no Mailpit.

test('admin: status novos, peça pronta, rastreio e previsão manual', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'tela de admin: só no desktop');
  await loginAdmin(page);
  const order = await createOrder(page, { email: `admin-005-${Date.now()}@example.test` });
  try {
    await page.goto(`/wp-admin/admin.php?page=wc-orders&action=edit&id=${order.id}`);

    const status = page.locator('#order_status');
    await expect(status.locator('option[value="wc-sc-production"]')).toHaveText('Em produção');
    await expect(status.locator('option[value="wc-sc-shipped"]')).toHaveText('Enviado');

    const box = page.locator('#scorpion-order-tracking');
    await expect(box).toContainText('Peças prontas: 0 de 3');
    await expect(box).toContainText('Previsão calculada:');

    const ready = page.locator('#order_line_items .sc-item-ready input[type="checkbox"]');
    await expect(ready).toHaveCount(2);
    await ready.first().check();
    await box.locator('#sc_tracking_code').fill('aa123456789br');
    await box.locator('#sc_eta').fill('2027-02-03');
    await status.selectOption('wc-sc-shipped', { force: true });
    await page.locator('button.save_order').click();
    await page.waitForLoadState('load');

    await expect(page.locator('#order_status')).toHaveValue('wc-sc-shipped');
    await expect(page.locator('#order_line_items .sc-item-ready input[type="checkbox"]').first()).toBeChecked();
    await expect(page.locator('#order_line_items .sc-item-ready input[type="checkbox"]').nth(1)).not.toBeChecked();
    await expect(page.locator('#sc_tracking_code')).toHaveValue('AA123456789BR');
    await expect(page.locator('#sc_eta')).toHaveValue('2027-02-03');
    await expect(page.locator('#scorpion-order-tracking')).toContainText('Peças prontas: 2 de 3');
    await expect(page.locator('#scorpion-order-tracking')).not.toContainText('Previsão calculada');

    // Desmarcar e limpar a previsão volta ao cálculo.
    await page.locator('#order_line_items .sc-item-ready input[type="checkbox"]').first().uncheck();
    await page.locator('#sc_eta').fill('');
    await page.locator('button.save_order').click();
    await page.waitForLoadState('load');
    await expect(page.locator('#scorpion-order-tracking')).toContainText('Peças prontas: 0 de 3');
    await expect(page.locator('#scorpion-order-tracking')).toContainText('Previsão calculada:');
  } finally {
    await wcApi(page, 'DELETE', `orders/${order.id}?force=true`);
  }
});

test('admin: configuração dos prazos da previsão', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'tela de admin: só no desktop');
  await loginAdmin(page);
  await page.goto('/wp-admin/admin.php?page=wc-settings&tab=products&section=scorpion_customer');
  await expect(page.locator('#scorpion_production_days')).toHaveValue('15');
  await expect(page.locator('#scorpion_shipping_days')).toHaveValue('7');
});

// ---------------------------------------------------------------------------
// Etapa 2 — acesso por link
// ---------------------------------------------------------------------------

// Cada fluxo cria pedidos pelo admin e espera e-mail: mais tempo que o padrão.
const FLOW_TIMEOUT = 90_000;

const uniqueEmail = (label) => `${label}-${test.info().project.name}-${Date.now()}@example.test`;

async function requestLink(page, email) {
  await page.goto('/meus-pedidos/');
  await page.getByLabel('E-mail', { exact: true }).fill(email);
  await page.getByRole('button', { name: 'Enviar link de acesso' }).click();
  await page.waitForURL(/enviado=|erro=/);
}

const sentNotice = 'Se houver pedidos com esse e-mail, enviamos um link de acesso.';

test('login: página dedicada, sem cache, fora do índice e na barra da loja', async ({ page }) => {
  const response = await page.goto('/meus-pedidos/');
  expect(response.headers()['cache-control']).toContain('no-store');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('.sc-shop-bar')).toBeVisible();
  await expect(page.locator('[data-sc-orders="login"] h1')).toHaveText('Acompanhe seu pedido');
  await expect(page.getByLabel('E-mail', { exact: true })).toHaveAttribute('type', 'email');
  // Armadilha para robôs: fora da tela e fora do Tab.
  await expect(page.locator('.sc-orders-trap input')).not.toBeInViewport();
  await expect(page.locator('.sc-orders-trap input')).toHaveAttribute('tabindex', '-1');
});

test('link: comprador recebe o e-mail; e-mail sem pedido vê a mesma mensagem e não recebe nada', async ({ page, browser }) => {
  test.setTimeout(FLOW_TIMEOUT);
  const buyer = uniqueEmail('comprador');
  const stranger = uniqueEmail('sem-pedido');
  const order = await asAdmin(browser, (admin) => createOrder(admin, { email: buyer }));
  try {
    await requestLink(page, buyer.toUpperCase());
    await expect(page.locator('[data-sc-notice="sent"]')).toContainText(sentNotice);
    const message = await waitForMessage(buyer);
    expect(message.Subject).toContain('Scorpion');
    expect(accessLink(message)).toMatch(/\/meus-pedidos\/\?acesso=[a-f0-9]{64}$/);

    await requestLink(page, stranger);
    await expect(page.locator('[data-sc-notice="sent"]')).toContainText(sentNotice);
    await page.waitForTimeout(1500);
    expect(await messagesTo(stranger)).toHaveLength(0);

    await requestLink(page, 'nao-e-email');
    await expect(page.locator('[data-sc-notice="email"]')).toBeVisible();
    await expect(page.getByLabel('E-mail', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  } finally {
    await asAdmin(browser, (admin) => wcApi(admin, 'DELETE', `orders/${order.id}?force=true`));
  }
});

test('sessão: link de uso único, só os pedidos do e-mail, pedido alheio bloqueado e sair', async ({ page, browser, context }) => {
  test.setTimeout(FLOW_TIMEOUT);
  const buyer = uniqueEmail('dono');
  const other = uniqueEmail('outro');
  const [mine, theirs] = await asAdmin(browser, async (admin) => [
    await createOrder(admin, { email: buyer }),
    await createOrder(admin, { email: other }),
  ]);
  try {
    await requestLink(page, buyer);
    const link = accessLink(await waitForMessage(buyer));

    await page.goto(link);
    await expect(page).toHaveURL(/\/meus-pedidos\/$/);
    await expect(page.locator('[data-sc-orders="list"]')).toBeVisible();
    await expect(page.locator('.sc-orders-email')).toHaveText(buyer);
    await expect(page.locator(`[data-sc-order="${mine.id}"]`)).toBeVisible();
    await expect(page.locator(`[data-sc-order="${theirs.id}"]`)).toHaveCount(0);

    const cookie = (await context.cookies()).find((c) => c.name === 'sc_customer');
    expect(cookie).toBeTruthy();
    expect(cookie.httpOnly).toBe(true);
    expect(cookie.sameSite).toBe('Lax');
    expect(cookie.expires * 1000 - Date.now()).toBeGreaterThan(6.9 * 24 * 3600 * 1000);

    await page.goto(`/meus-pedidos/?pedido=${theirs.id}`);
    await expect(page.locator('[data-sc-orders="list"]')).toBeVisible();
    await expect(page.locator('body')).not.toContainText(`#${theirs.number}`);

    await page.goto(`/meus-pedidos/?pedido=${mine.id}`);
    await expect(page.locator('[data-sc-orders="detail"]')).toHaveAttribute('data-sc-order', String(mine.id));

    // O mesmo link, aberto de novo (outro navegador), não vale mais.
    const again = await browser.newContext();
    const second = await again.newPage();
    await second.goto(link);
    await expect(second.locator('[data-sc-notice="link"]')).toContainText('expirou ou já foi usado');
    await second.goto('/meus-pedidos/?acesso=abc');
    await expect(second.locator('[data-sc-notice="link"]')).toBeVisible();
    await again.close();

    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page.locator('[data-sc-orders="login"]')).toBeVisible();
    await page.goto('/meus-pedidos/');
    await expect(page.locator('[data-sc-orders="login"]')).toBeVisible();
    expect((await context.cookies()).find((c) => c.name === 'sc_customer')).toBeFalsy();
  } finally {
    await asAdmin(browser, async (admin) => {
      await wcApi(admin, 'DELETE', `orders/${mine.id}?force=true`);
      await wcApi(admin, 'DELETE', `orders/${theirs.id}?force=true`);
    });
  }
});

test('limite: a 4ª solicitação em 15 minutos é recusada e não envia e-mail', async ({ page, browser }) => {
  test.setTimeout(FLOW_TIMEOUT);
  const buyer = uniqueEmail('limite');
  const order = await asAdmin(browser, (admin) => createOrder(admin, { email: buyer }));
  try {
    for (let i = 1; i <= 3; i += 1) {
      await requestLink(page, buyer);
      await expect(page.locator('[data-sc-notice="sent"]')).toBeVisible();
      await waitForMessage(buyer, { count: i });
    }
    await requestLink(page, buyer);
    await expect(page.locator('[data-sc-notice="limit"]')).toContainText('Muitas tentativas');
    await page.waitForTimeout(1500);
    expect(await messagesTo(buyer)).toHaveLength(3);
  } finally {
    await asAdmin(browser, (admin) => wcApi(admin, 'DELETE', `orders/${order.id}?force=true`));
  }
});

// ---------------------------------------------------------------------------
// Etapa 3 — interface (AC-05 a AC-08 na tela do cliente)
// ---------------------------------------------------------------------------

const shot = (page, name) => page.screenshot({ path: `.local/evidence/005-${name}-${test.info().project.name}.png`, fullPage: true });
const noHorizontalScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

/** Pede o link e entra na área com ele (sessão no contexto da página). */
async function signIn(page, email) {
  const before = (await messagesTo(email)).length;
  await requestLink(page, email);
  await page.goto(accessLink(await waitForMessage(email, { count: before + 1 })));
  await expect(page.locator('[data-sc-orders="list"]')).toBeVisible();
}

async function markFirstReady(admin, orderId) {
  await admin.goto(`/wp-admin/admin.php?page=wc-orders&action=edit&id=${orderId}`);
  await admin.locator('#order_line_items .sc-item-ready input[type="checkbox"]').first().check();
  await admin.locator('button.save_order').click();
  await admin.waitForLoadState('load');
}

test('detalhe em produção: etapa atual, previsão automática, peças prontas e resumo', async ({ page, browser }) => {
  test.setTimeout(FLOW_TIMEOUT);
  const email = uniqueEmail('producao');
  const order = await asAdmin(browser, async (admin) => {
    const created = await createOrder(admin, { email });
    await wcApi(admin, 'PUT', `orders/${created.id}`, { status: 'sc-production' });
    await markFirstReady(admin, created.id);
    return created;
  });
  try {
    await signIn(page, email);
    const card = page.locator(`[data-sc-order="${order.id}"]`);
    await expect(card.locator('.sc-orders-chip')).toHaveText('Em produção');
    await expect(card.locator('.sc-orders-mini__seg.is-done')).toHaveCount(2);
    await expect(card).toContainText('Previsão:');
    await shot(page, 'lista');
    await card.locator('.sc-orders-card__link').click();

    const detail = page.locator('[data-sc-orders="detail"]');
    await expect(detail.locator('h1')).toHaveText(`Pedido #${order.number}`);
    await expect(detail.locator('.sc-step[aria-current="step"] .sc-step__label')).toContainText('Em produção');
    await expect(detail.locator('.sc-step.is-done')).toHaveCount(2);
    await expect(detail.locator('.sc-step.is-done .sc-step__date')).toHaveCount(2);
    await expect(detail.locator('.sc-orders-eta')).toHaveAttribute('data-eta', 'auto');
    await expect(detail.locator('.sc-orders-eta__date')).toHaveText(/^\d{1,2} \S{3} \d{4}$/);
    await expect(detail.locator('.sc-orders-tracking')).toHaveCount(0);
    await expect(detail.locator('.sc-orders-items__count')).toHaveText('2 de 3 peças prontas');
    await expect(detail.locator('.sc-orders-item').first()).toHaveAttribute('data-ready', 'yes');
    await expect(detail.locator('.sc-orders-item').first().locator('.sc-orders-badge')).toHaveText('Pronta');
    await expect(detail.locator('.sc-orders-item').nth(1).locator('.sc-orders-badge')).toHaveText('Em produção');
    await expect(detail.locator('.sc-orders-item__name').first()).not.toContainText('<');
    await expect(detail.locator('.sc-orders-summary')).toContainText('Total');
    await expect(detail.locator('.sc-orders-summary')).toContainText(/R\$\s?\d/);
    await expect(detail.locator('.sc-orders-address')).toContainText('Rua A, 1');
    await expect(page.locator('.page-header .entry-title')).toHaveCount(0);
    expect(await noHorizontalScroll(page)).toBe(true);

    const dot = detail.locator('.sc-step.is-current .sc-step__dot');
    expect(await dot.evaluate((el) => getComputedStyle(el).animationName)).toBe('sc-orders-pulse');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await dot.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    // Teclado: o primeiro Tab depois do "voltar" chega ao botão Sair, com foco visível.
    await detail.locator('.sc-orders-back a').focus();
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toHaveText('Sair');
    expect(await focused.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
    await shot(page, 'detalhe-producao');
  } finally {
    await asAdmin(browser, (admin) => wcApi(admin, 'DELETE', `orders/${order.id}?force=true`));
  }
});

test('detalhe enviado: rastreio com link e copiar, previsão manual, todas as peças prontas', async ({ page, browser, context }) => {
  test.setTimeout(FLOW_TIMEOUT);
  const email = uniqueEmail('enviado');
  const order = await asAdmin(browser, async (admin) => {
    const created = await createOrder(admin, { email });
    await wcApi(admin, 'PUT', `orders/${created.id}`, {
      status: 'sc-shipped',
      meta_data: [
        { key: '_sc_tracking_code', value: 'QB123456789BR' },
        { key: '_sc_eta', value: '2027-02-03' },
      ],
    });
    return created;
  });
  try {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await signIn(page, email);
    await page.goto(`/meus-pedidos/?pedido=${order.id}`);
    const detail = page.locator('[data-sc-orders="detail"]');
    await expect(detail.locator('.sc-step[aria-current="step"] .sc-step__label')).toContainText('Enviado');
    await expect(detail.locator('.sc-orders-eta')).toHaveAttribute('data-eta', 'manual');
    await expect(detail.locator('.sc-orders-eta__date')).toHaveText(/^3 fev 2027$/i);
    await expect(detail.locator('.sc-orders-tracking__code')).toHaveText('QB123456789BR');
    await expect(detail.locator('.sc-orders-tracking__link')).toHaveAttribute('href', /rastreamento\.correios\.com\.br/);
    await expect(detail.locator('.sc-orders-tracking__link')).toHaveAttribute('rel', 'noopener');
    const copy = detail.locator('.sc-orders-copy');
    await expect(copy).toBeVisible();
    await copy.click();
    await expect(copy).toHaveText('Copiado');
    await expect(detail.locator('.sc-orders-items__count')).toHaveText('3 de 3 peças prontas');
    await expect(detail.locator('.sc-orders-badge')).toHaveText(['Pronta', 'Pronta']);
    expect(await noHorizontalScroll(page)).toBe(true);
    await shot(page, 'detalhe-enviado');
  } finally {
    await asAdmin(browser, (admin) => wcApi(admin, 'DELETE', `orders/${order.id}?force=true`));
  }
});

test('cancelado, não pago e lista vazia', async ({ page, browser }) => {
  test.setTimeout(FLOW_TIMEOUT);
  const email = uniqueEmail('estados');
  const [cancelled, pending] = await asAdmin(browser, async (admin) => {
    const a = await createOrder(admin, { email });
    await wcApi(admin, 'PUT', `orders/${a.id}`, { status: 'cancelled' });
    const b = await createOrder(admin, { email, status: 'pending', paid: false });
    return [a, b];
  });
  try {
    await signIn(page, email);
    await expect(page.locator(`[data-sc-order="${cancelled.id}"] .sc-orders-chip`)).toHaveText('Cancelado');
    await expect(page.locator(`[data-sc-order="${cancelled.id}"] .sc-orders-mini`)).toHaveCount(0);
    await expect(page.locator(`[data-sc-order="${pending.id}"] .sc-orders-chip`)).toHaveText('Pedido recebido');

    await page.goto(`/meus-pedidos/?pedido=${cancelled.id}`);
    await expect(page.locator('.sc-orders-issue')).toContainText('Este pedido foi cancelado.');
    await expect(page.locator('.sc-steps, .sc-orders-eta')).toHaveCount(0);
    await expect(page.locator('.sc-orders-items')).toHaveAttribute('data-sc-progress', 'no');
    await expect(page.locator('.sc-orders-badge')).toHaveCount(0);
    await shot(page, 'cancelado');

    await page.goto(`/meus-pedidos/?pedido=${pending.id}`);
    await expect(page.locator('.sc-step[aria-current="step"] .sc-step__label')).toContainText('Pedido recebido');
    await expect(page.locator('.sc-orders-eta')).toHaveAttribute('data-eta', 'pending');
    await expect(page.locator('.sc-orders-eta__date')).toHaveText('A definir');
    await expect(page.locator('.sc-orders-badge')).toHaveCount(0);

    await asAdmin(browser, async (admin) => {
      await wcApi(admin, 'DELETE', `orders/${cancelled.id}?force=true`);
      await wcApi(admin, 'DELETE', `orders/${pending.id}?force=true`);
    });
    await page.goto('/meus-pedidos/');
    await expect(page.locator('.sc-orders-empty')).toContainText('Nenhum pedido encontrado');
    await expect(page.locator('.sc-orders-empty a')).toHaveAttribute('href', /\/loja\/$/);
  } finally {
    await asAdmin(browser, async (admin) => {
      for (const id of [cancelled.id, pending.id]) await wcApi(admin, 'DELETE', `orders/${id}?force=true`).catch(() => {});
    });
  }
});

test('login: visual, "Enviando…" e reenviar só depois de 60 s', async ({ page }) => {
  await page.goto('/meus-pedidos/');
  expect(await noHorizontalScroll(page)).toBe(true);
  await shot(page, 'login');

  const submit = page.locator('.sc-orders-submit');
  expect(await submit.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(170, 255, 0)');
  await page.getByLabel('E-mail', { exact: true }).fill(uniqueEmail('visual'));
  // Segura o primeiro envio na página para ver o estado "Enviando…" (o handler
  // do customer.js roda antes deste, que só cancela a navegação).
  await page.evaluate(() => {
    document.querySelector('.sc-orders-form').addEventListener('submit', (event) => event.preventDefault(), { once: true });
  });
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveText('Enviando…');
  await page.evaluate(() => document.querySelector('.sc-orders-form').submit());
  await page.waitForURL(/enviado=1/);

  await expect(page.locator('[data-sc-orders="login"] h1')).toHaveText('Confira seu e-mail');
  const resend = page.locator('.sc-orders-submit');
  await expect(resend).toBeDisabled();
  await expect(resend).toHaveText(/^Enviar novo link \(\d+s\)$/);
  expect(await noHorizontalScroll(page)).toBe(true);
  await shot(page, 'link-enviado');
});

// ---------------------------------------------------------------------------
// Etapa 4 — pontos de entrada e inglês (AC-01, AC-08)
// ---------------------------------------------------------------------------

test('pontos de entrada: "Meus pedidos" na loja, no hero e no press kit, em PT e EN', async ({ page, isMobile }) => {
  await page.goto('/loja/');
  await expect(page.locator('.sc-shop-bar').getByRole('link', { name: 'Meus pedidos' })).toHaveAttribute('href', /\/meus-pedidos\/$/);
  expect(await noHorizontalScroll(page)).toBe(true);

  await page.goto('/');
  const nav = page.locator('.cosmicHero .cosmicNav');
  if (isMobile) await nav.locator('.navToggle').click();
  await expect(nav.getByRole('link', { name: 'Meus pedidos' })).toHaveAttribute('href', /\/meus-pedidos\/$/);
  await expect(nav.getByRole('link', { name: /Press kit/ })).toBeVisible();
  await shot(page, 'hero-menu');

  await page.goto('/press-kit/');
  await expect(page.getByRole('link', { name: 'Meus pedidos' }).first()).toHaveAttribute('href', /\/meus-pedidos\/$/);

  await page.goto('/en/');
  if (isMobile) await page.locator('.cosmicHero .cosmicNav .navToggle').click();
  await expect(page.locator('.cosmicHero .cosmicNav').getByRole('link', { name: 'My orders' })).toHaveAttribute('href', /\/en\/meus-pedidos\/$/);

  await page.goto('/en/loja/');
  const myOrders = page.locator('.sc-shop-bar').getByRole('link', { name: 'My orders' });
  await expect(myOrders).toHaveAttribute('href', /\/en\/meus-pedidos\/$/);
  await myOrders.click();
  await expect(page).toHaveURL(/\/en\/meus-pedidos\/$/);
  await expect(page.locator('[data-sc-orders="login"] h1')).toHaveText('Track your order');
  await expect(page.locator('.sc-orders-submit')).toHaveText('Send access link');
  expect(await noHorizontalScroll(page)).toBe(true);
  await shot(page, 'login-en');
});
