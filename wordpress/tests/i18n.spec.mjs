import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { lightHeroVideo } from './support/hero-video.mjs';

// Idiomas (plano 003, AC-13): português padrão sem prefixo, inglês em /en/ pelo
// TranslatePress, seletor PT · EN e dicionário do seed (seed/i18n/en_US.json).

const dictionary = JSON.parse(await readFile(new URL('../seed/i18n/en_US.json', import.meta.url), 'utf8'));

async function offlineYouTube(page) {
  await page.route(/(ytimg|youtube(-nocookie)?)\.com/, (route) => route.fulfill({ status: 204, body: '' }));
  await lightHeroVideo(page);
}

/** Textos que o TranslatePress traduz: nós de texto e atributos alt, title, aria-label, placeholder e a meta description. */
const strings = (page) =>
  page.evaluate(() => {
    const out = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const parent = walker.currentNode.parentElement;
      if (parent && !parent.closest('script, style')) out.add(walker.currentNode.textContent.trim());
    }
    for (const element of document.querySelectorAll('[alt], [title], [aria-label], [placeholder]')) {
      for (const name of ['alt', 'title', 'aria-label', 'placeholder']) {
        if (element.hasAttribute(name)) out.add(element.getAttribute(name).trim());
      }
    }
    out.add(document.querySelector('meta[name="description"]')?.content.trim() ?? '');
    out.delete('');
    return [...out];
  });

for (const [pt, en] of [['/', '/en/'], ['/press-kit/', '/en/press-kit/']]) {
  test(`${en} traz em inglês todo texto do dicionário que aparece em ${pt}`, async ({ page }) => {
    await offlineYouTube(page);
    await page.goto(pt);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    const portuguese = (await strings(page)).filter((text) => text in dictionary);
    expect(portuguese.length).toBeGreaterThan(10);

    await page.goto(en);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    const english = new Set(await strings(page));
    expect(portuguese.filter((text) => english.has(text)), 'textos ainda em português').toEqual([]);
    expect(portuguese.filter((text) => !english.has(dictionary[text])), 'traduções ausentes').toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    // Na captura de página inteira, imagens com loading="lazy" fora da tela ficam vazias: carrega todas antes.
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; });
      const pending = [...document.images].filter((image) => !image.complete).map((image) => new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      }));
      await Promise.race([Promise.all(pending), new Promise((resolve) => setTimeout(resolve, 3000))]);
    });
    await page.screenshot({ path: `.local/evidence/003-i18n${en.replaceAll('/', '-').replace(/-$/, '')}-${test.info().project.name}.png`, fullPage: true });
  });
}

test('cabeçalhos hreflang e textos fixos dos widgets em cada idioma', async ({ page }) => {
  await offlineYouTube(page);
  await page.goto('/');
  const alternates = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((links) => Object.fromEntries(links.map((link) => [link.hreflang, new URL(link.href).pathname])));
  expect(alternates).toMatchObject({ 'pt-BR': '/', en: '/en/' });
  await expect(page.locator('.sc-tracks thead')).toContainText('Faixa');
  await expect(page.locator('.sc-signal__form').getByRole('textbox', { name: 'WhatsApp (opcional)' })).toBeAttached();

  await page.goto('/en/');
  await expect(page.locator('.sc-tracks thead')).toContainText('Title');
  await expect(page.locator('.sc-signal__form').getByRole('textbox', { name: 'WhatsApp (optional)' })).toBeAttached();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^Original music/);
});

test('seletor PT · EN troca o idioma mantendo a página', async ({ page, baseURL }) => {
  await offlineYouTube(page);
  await page.goto('/press-kit/');
  const switcher = page.locator('.sc-topbar .sc-lang');
  await expect(switcher.getByRole('link', { name: 'PT' })).toHaveAttribute('aria-current', 'page');
  await switcher.getByRole('link', { name: 'EN' }).click();
  await expect(page).toHaveURL(/\/en\/press-kit\/$/);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.sc-topbar .sc-lang').getByRole('link', { name: 'EN' })).toHaveAttribute('aria-current', 'page');

  await page.locator('.sc-footer .sc-lang').getByRole('link', { name: 'PT' }).click();
  await expect(page).toHaveURL(`${baseURL}/press-kit/`);
});

test('seletor no menu do hero, também no celular', async ({ page, isMobile, baseURL }) => {
  await offlineYouTube(page);
  await page.goto('/en/', { waitUntil: 'networkidle' });
  // Letras do logo não passam pelo dicionário (o "P" virava "S", tamanho da loja).
  await expect(page.locator('.cosmicMark .markLetters')).toHaveText(/^SC\s*RPION$/);
  const nav = page.locator('.cosmicHero .cosmicNav');
  if (isMobile) {
    const toggle = nav.locator('.navToggle');
    await expect(toggle).toHaveText('Menu');
    await toggle.click();
    await expect(toggle).toHaveText('Close');
  }
  await expect(nav.getByRole('link', { name: 'Music' })).toBeVisible();
  await nav.locator('.sc-lang').getByRole('link', { name: 'PT' }).click();
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(page.locator('.cosmicHero .cosmicNav').getByRole('link', { name: 'Música' })).toBeAttached();
});

test('inscrição feita em /en/ volta para /en/ e guarda o idioma', async ({ page, isMobile, baseURL }) => {
  test.skip(isMobile, 'Fluxo de dados testado uma vez, no desktop');
  await offlineYouTube(page);
  await page.goto('/en/#signal');
  const email = `playwright-en+${Date.now()}@example.com`;
  const form = page.locator('.sc-signal__form');
  await form.getByRole('textbox', { name: 'E-mail' }).fill(email);
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: /Join the list/ }).click();
  await expect(page).toHaveURL(/\/en\/\?signal=ok#signal$/);
  await expect(page.locator('.sc-signal__status[role="status"]')).toHaveText("You're on the list. See you on the floor.");

  await page.goto('/wp-login.php');
  await page.locator('#user_login').fill(process.env.WORDPRESS_ADMIN_USER ?? 'admin');
  await page.locator('#user_pass').fill(process.env.WORDPRESS_ADMIN_PASSWORD ?? 'password');
  await page.locator('#wp-submit').click();
  await page.waitForURL(/wp-admin/);
  const href = await page.goto('/wp-admin/edit.php?post_type=scorpion_subscriber').then(() => page.getByRole('link', { name: 'Exportar CSV' }).getAttribute('href'));
  const line = (await (await page.request.get(href)).text()).split('\n').find((row) => row.startsWith(`${email},`));
  // O consentimento guardado é o texto original (português), com o idioma em que foi mostrado.
  expect(line).toContain('Aceito receber novidades do Scorpion');
  expect(line.trimEnd().endsWith(`,${baseURL}/en/,en_US`)).toBe(true);

  const row = page.locator('#the-list tr', { hasText: email });
  await page.goto(await row.locator('a.submitdelete').getAttribute('href'));
  await expect(page.locator('#the-list tr', { hasText: email })).toHaveCount(0);
});
