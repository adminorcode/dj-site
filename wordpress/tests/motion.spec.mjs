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

// ---------- Etapa 2: linha de sinal (AC-03, AC-12) ----------

// Rola até y e espera dois quadros, para as timelines de rolagem atualizarem.
async function scrollTo(page, y) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

// Fração visível da .sc-signal-line da seção: 1 - (recorte de baixo do inset()).
function signalFraction(page, id) {
  return page.locator(`#${id} > .sc-signal-line`).evaluate((element) => {
    const clip = getComputedStyle(element).clipPath;
    const values = clip.match(/inset\(([^)]*)\)/)?.[1].trim().split(/\s+/) ?? [];
    const bottom = values[2] ?? values[0] ?? '0%';
    const height = element.getBoundingClientRect().height;
    const cut = bottom.endsWith('%') ? parseFloat(bottom) / 100 : parseFloat(bottom) / height;
    return 1 - cut;
  });
}

test('linha de sinal acompanha o centro da tela', async ({ page }) => {
  await offlineYouTube(page);
  const { errors } = watch(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect.poll(() => hasMotion(page)).toBe(true);
  const supported = await page.evaluate(() => CSS.supports('animation-timeline: view()'));

  if (!supported) {
    // Sem scroll-driven animations: linha lateral de sempre, sem camada nova.
    await expect(page.locator('.sc-signal-line')).toHaveCount(0);
    expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
    return;
  }

  // Uma camada por seção com linha; o rodapé (sc-flush sem .sc-rail) fica sem.
  const layout = await page.evaluate(() => [...document.querySelectorAll('.e-con.sc-sec')].map((section) => ({
    id: section.id,
    signals: section.querySelectorAll(':scope > .sc-signal-line').length,
    rail: section.matches('.sc-black, .sc-paper') || Boolean(section.querySelector('.sc-rail')),
  })));
  for (const section of layout) expect(section.signals, section.id || 'seção sem id').toBe(section.rail ? 1 : 0);

  const viewport = page.viewportSize().height;
  for (const id of ['music', 'live', 'about', 'dates']) {
    const { top, height } = await page.locator(`#${id}`).evaluate((element) => {
      const box = element.getBoundingClientRect();
      return { top: box.top + window.scrollY, height: box.height };
    });
    for (const [at, expected] of [[0, 0], [0.5, 0.5], [1, 1]]) {
      await scrollTo(page, top + height * at - viewport / 2);
      const fraction = await signalFraction(page, id);
      expect(Math.abs(fraction - expected), `#${id} em ${at * 100}%: ${fraction.toFixed(2)}`).toBeLessThanOrEqual(0.1);
    }
  }

  const color = (id) => page.locator(`#${id} > .sc-signal-line`).evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(await color('music')).toBe('rgb(0, 229, 255)');
  expect(await color('signal')).toBe('rgb(0, 229, 255)');
  // Papel: tinta. No desktop é o começo do degradê para o preto; no celular, cor sólida.
  const paper = await page.locator('#dates > .sc-signal-line').evaluate((element) => {
    const style = getComputedStyle(element);
    return style.backgroundImage === 'none' ? style.backgroundColor : style.backgroundImage.match(/rgb\([^)]*\)/)?.[0];
  });
  expect(paper).toBe('rgb(2, 6, 9)');

  // Linha alinhada à lateral: mesma coordenada x da .sc-rail do Live sets.
  const x = (selector) => page.locator(selector).evaluate((element) => Math.round(element.getBoundingClientRect().left));
  expect(await x('#live > .sc-signal-line')).toBe(await x('#live .sc-rail'));

  await scrollTo(page, (await page.locator('#about').evaluate((element) => element.getBoundingClientRect().top + window.scrollY + element.offsetHeight / 2)) - viewport / 2);
  await page.screenshot({ path: `.local/evidence/004-etapa2-sinal-${test.info().project.name}.png` });
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('navegador sem scroll-driven animations fica com a linha de sempre', async ({ page }) => {
  // Chromium e Firefox da imagem suportam; simula um navegador que não suporta.
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args) => (/animation-timeline/.test(args.join(' ')) ? false : supports(...args));
  });
  await offlineYouTube(page);
  const { errors } = watch(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect.poll(() => hasMotion(page)).toBe(true);
  await expect(page.locator('.sc-signal-line')).toHaveCount(0);
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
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
