import { expect, test } from '@playwright/test';
import { lightHeroVideo } from './support/hero-video.mjs';

// Etapa 4 do plano 003: home e press kit na direção D2 (AC-06, AC-07), live
// sets com player sob demanda e lista de sinal guardada no WordPress.

function watch(page) {
  const requests = [];
  const errors = [];
  page.on('request', (request) => requests.push(request.url()));
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !/i\.ytimg\.com|youtube/.test(message.text())) errors.push(message.text());
  });
  return { requests, errors };
}

// Nada de rede do YouTube nos testes: miniaturas e player respondem vazio.
async function offlineYouTube(page) {
  await page.route(/(ytimg|youtube(-nocookie)?)\.com/, (route) => route.fulfill({ status: 204, body: '' }));
  await lightHeroVideo(page);
}

test('home segue a ordem da D2, com âncoras, um h1 e sem rolagem lateral', async ({ page }) => {
  await offlineYouTube(page);
  const { requests, errors } = watch(page);
  await page.goto('/', { waitUntil: 'networkidle' });

  const order = await page.locator('.elementor > .e-con').evaluateAll((sections) => sections.map((section) => section.id).filter(Boolean));
  expect(order).toEqual(['music', 'live', 'about', 'dates', 'signal', 'contact']);
  await expect(page.locator('#gallery')).toHaveCount(1);
  for (const href of await page.locator('.cosmicHero nav a[href^="#"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')))) {
    if (href !== '#top') await expect(page.locator(href), href).toHaveCount(1);
  }

  await expect(page.locator('h1')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(requests.filter((url) => /fonts\.(googleapis|gstatic)\.com/.test(url))).toEqual([]);
  expect(requests.filter((url) => /youtube(-nocookie)?\.com\/embed/.test(url))).toEqual([]);
  expect(await page.evaluate(() => document.fonts.check('900 40px Archivo') && document.fonts.check('12px "JetBrains Mono"'))).toBe(true);

  // Conteúdo real e estado vazio da agenda (sem datas publicadas).
  await expect(page.locator('.sc-tracks tbody tr')).toHaveCount(5);
  await expect(page.locator('.sc-dates__empty')).toBeVisible();
  // Merch: três produtos do catálogo da loja (seed "shop"), com preço e link para o produto.
  await expect(page.locator('.sc-merch__card')).toHaveCount(3);
  for (const card of await page.locator('.sc-merch__card').all()) {
    await expect(card).toContainText('R$');
    await expect(card.locator('a.sc-merch__name')).toHaveAttribute('href', /\/produto\//);
    // Foto ocupa o quadro 4:5 (altura de layout; o zoom do enquadramento é transformação).
    const [media, image] = await card.locator('.sc-merch__media, .sc-merch__media img').evaluateAll((nodes) => nodes.map((node) => node.offsetHeight));
    expect(Math.abs(image - media)).toBeLessThan(2);
  }
  const buttonTops = await page.locator('.sc-merch__card .sc-btn').evaluateAll((buttons) => buttons.map((button) => Math.round(button.getBoundingClientRect().top)));
  expect(new Set(buttonTops).size, 'botões dos produtos alinhados').toBe(1);
  await expect(page.locator('.sc-merch__all a')).toHaveAttribute('href', /\/loja\/$/);
  expect(errors).toEqual([]);
  // Na captura de página inteira, imagens com loading="lazy" fora da tela ficam vazias: carrega todas antes.
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; });
    const pending = [...document.images].filter((image) => !image.complete).map((image) => new Promise((resolve) => {
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', resolve, { once: true });
    }));
    await Promise.race([Promise.all(pending), new Promise((resolve) => setTimeout(resolve, 3000))]);
  });
  await page.screenshot({ path: `.local/evidence/003-etapa4-home-${test.info().project.name}.png`, fullPage: true });
});

test('live sets: o player só carrega no clique e a lista troca o vídeo', async ({ page, baseURL }) => {
  await offlineYouTube(page);
  await page.goto('/#live');
  const live = page.locator('.sc-live');
  await expect(live.locator('.sc-yt iframe')).toHaveCount(0);

  await live.locator('[data-sc-yt-play]').click();
  await expect(live.locator('.sc-yt iframe')).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/__URk5iOISE\?autoplay=1/);

  await live.locator('[data-sc-yt-switch="I-rOCZJ_Ksg"]').click();
  // Continua na home (qualquer porta: a worktree do 004 usa outra).
  await expect.poll(() => new URL(page.url()).origin + new URL(page.url()).pathname).toBe(`${new URL(baseURL).origin}/`);
  await expect(live.locator('.sc-yt iframe')).toHaveAttribute('src', /embed\/I-rOCZJ_Ksg/);
  await expect(live.locator('[data-sc-yt-caption]')).toHaveText('Garden Music Festival');
  await expect(live.locator('[data-sc-yt-switch="I-rOCZJ_Ksg"]')).toHaveAttribute('aria-current', 'true');
});

test('barra rápida do celular aparece depois do hero e some no booking', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'A barra só existe em telas pequenas');
  await offlineYouTube(page);
  await page.goto('/');
  const bar = page.locator('[data-sc-quickbar]');
  await expect(bar).toHaveClass(/is-hidden/);
  await page.locator('#music').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 400));
  await expect(bar).not.toHaveClass(/is-hidden/);
  await expect(bar.getByRole('link', { name: 'Booking' })).toHaveAttribute('href', '#contact');
  await page.locator('#contact .sc-contacts').scrollIntoViewIfNeeded();
  await expect(bar).toHaveClass(/is-hidden/);
});

test('lista de sinal guarda a inscrição no WordPress e exporta CSV', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Fluxo de dados testado uma vez, no desktop');
  test.setTimeout(90_000);
  await offlineYouTube(page);
  const email = `playwright+${Date.now()}@example.com`;

  await page.goto('/#signal');
  const form = page.locator('.sc-signal__form');
  await form.getByRole('textbox', { name: 'E-mail' }).fill(email);
  await form.getByRole('textbox', { name: 'WhatsApp (opcional)' }).fill('+55 11 90000-0000');
  await form.getByRole('button', { name: /Entrar na lista/ }).click();
  // Sem consentimento o navegador não envia (campo obrigatório).
  await expect(page).not.toHaveURL(/signal=/);
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: /Entrar na lista/ }).click();
  await expect(page).toHaveURL(/\?signal=ok#signal$/);
  await expect(page.locator('.sc-signal__status[role="status"]')).toBeVisible();

  // Envios forjados direto ao admin-post.php, com os campos ocultos válidos.
  const hidden = await form.evaluate((element) => Object.fromEntries([...element.querySelectorAll('input[type="hidden"]')].map((input) => [input.name, input.value])));
  const post = async (fields) => {
    const response = await page.request.post('/wp-admin/admin-post.php', { form: { ...hidden, consent: '1', ...fields }, maxRedirects: 0 });
    return { status: response.status(), location: response.headers().location ?? '' };
  };
  // E-mail já inscrito: resposta igual, dados preservados (conferidos no painel).
  expect(await post({ email, whatsapp: '+1 555 000 0000' })).toMatchObject({ status: 303, location: expect.stringContaining('signal=ok') });
  // Texto de consentimento trocado no envio é recusado.
  const forged = `forged+${Date.now()}@example.com`;
  expect((await post({ email: forged, consent_text: 'Outro texto' })).location).toContain('signal=error');
  // Campos em formato de lista não derrubam o handler.
  expect((await post({ 'email[]': 'x@example.com', 'return[]': 'x' })).status).toBe(303);

  await page.goto('/wp-login.php');
  await page.locator('#user_login').fill(process.env.WORDPRESS_ADMIN_USER ?? 'admin');
  await page.locator('#user_pass').fill(process.env.WORDPRESS_ADMIN_PASSWORD ?? 'password');
  await page.locator('#wp-submit').click();
  await page.waitForURL(/wp-admin/);

  await page.goto('/wp-admin/edit.php?post_type=scorpion_subscriber');
  const row = page.locator('#the-list tr', { hasText: email });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('+5511900000000');

  const href = await page.getByRole('link', { name: 'Exportar CSV' }).getAttribute('href');
  const csv = await page.request.get(href);
  expect(csv.headers()['content-type']).toContain('text/csv');
  const body = await csv.text();
  expect(body).toContain(`${email},5511900000000,`);
  expect(body).not.toContain(forged);
  expect(body.split('\n')[0]).toContain('email,whatsapp,consent_at,consent_text,source,language');
  expect(body.split('\n').find((line) => line.startsWith(`${email},`))).toMatch(/,pt_BR\r?$/);

  // Limpeza: manda a inscrição de teste para a lixeira.
  await page.goto(await row.locator('a.submitdelete').getAttribute('href'));
  await expect(page.locator('#the-list tr', { hasText: email })).toHaveCount(0);
});

test('enquadramento do produto no editor chega ao card de merch da home', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Editor do produto só no desktop');
  test.setTimeout(90_000);
  await page.goto('/');
  const card = page.locator('.sc-merch__card').first();
  const slug = new URL(await card.locator('a.sc-merch__name').getAttribute('href')).pathname;

  await page.goto('/wp-login.php');
  await page.locator('#user_login').fill(process.env.WORDPRESS_ADMIN_USER ?? 'admin');
  await page.locator('#user_pass').fill(process.env.WORDPRESS_ADMIN_PASSWORD ?? 'password');
  await page.locator('#wp-submit').click();
  await page.waitForURL(/wp-admin/);
  await page.goto(slug);
  const productId = await page.evaluate(() => document.body.className.match(/postid-(\d+)/)?.[1]);
  expect(productId).toBeTruthy();

  const box = page.locator('#scorpion-merch-frame');
  const values = async () => box.locator('[data-sc-frame-input]').evaluateAll((inputs) => Object.fromEntries(inputs.map((input) => [input.dataset.scFrameInput, input.value])));
  const save = async (frame) => {
    for (const [key, value] of Object.entries(frame)) await box.locator(`[data-sc-frame-input="${key}"]`).fill(String(value));
    await page.locator('#publish').click();
    await page.waitForURL(/message=1/);
  };
  await page.goto(`/wp-admin/post.php?post=${productId}&action=edit`);
  await expect(box.locator('.sc-frame-editor__frame img')).toBeVisible();
  const original = await values();

  try {
    await save({ zoom: 1.5, x: 10, y: -5 });
    await expect(box.locator('.sc-frame-editor__frame')).toHaveAttribute('style', /--sc-merch-zoom: ?1\.5/);
    await page.goto('/');
    await expect(page.locator(`.sc-merch__media[href$="${slug}"]`)).toHaveAttribute('style', /--sc-merch-x:10%;--sc-merch-y:-5%;--sc-merch-zoom:1\.5/);
  } finally {
    await page.goto(`/wp-admin/post.php?post=${productId}&action=edit`);
    await save(original);
  }
  expect(await values()).toEqual(original);
});

test('press kit tem um h1, links de volta à home e downloads válidos', async ({ page }) => {
  const { errors } = watch(page);
  await page.goto('/press-kit/', { waitUntil: 'networkidle' });
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.sc-topbar a[href="/#contact"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  const downloads = await page.locator('.sc-download').evaluateAll((links) => links.map((link) => link.href));
  expect(downloads).toHaveLength(4);
  // Fotos em alta ficam na pasta do Drive do artista (externa, não baixada no teste).
  expect(downloads.filter((url) => url.startsWith('https://drive.google.com/drive/folders/'))).toHaveLength(1);
  for (const url of downloads.filter((url) => url.startsWith('http://localhost'))) {
    const response = await page.request.get(url);
    expect(response.status(), url).toBe(200);
    if (url.endsWith('.zip')) {
      const zip = (await response.body()).toString('latin1');
      for (const name of ['scorpion-press-photo.jpg', 'scorpion-biography.txt', 'logos/scorpion-logo-branco.svg']) expect(zip, name).toContain(name);
    }
    if (url.endsWith('.txt')) expect(await response.text()).toContain('Fabiano Aleixo');
  }
  expect(errors).toEqual([]);
});

test('home e press kit sem conteúdo provisório', async ({ page }) => {
  for (const url of ['/', '/press-kit/']) {
    await page.goto(url);
    const html = await page.content();
    for (const mock of ['example.com', 'unsplash', 'provisóri', 'gallery-live-crowd', 'gallery-in-motion']) expect(html, `${url} ${mock}`).not.toContain(mock);
  }
  await page.goto('/');
  await expect(page.locator('#contact a[href="https://wa.me/5551996562564"]')).toHaveCount(1);
  await expect(page.locator('#gallery img')).not.toHaveCount(0);
});
