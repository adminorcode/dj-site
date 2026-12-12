import { expect, test } from '@playwright/test';
import { offlineYouTube, watch } from './support/youtube.mjs';

// Plano 004: movimento das seções D2. Etapa 1 — chave global html.sc-motion
// (AC-01), opção "Movimento" por widget (AC-02) e carregamento (AC-11).
// Roda também no projeto firefox (AC-12).

const FIXTURE = '/scorpion-fixture-motion/';
const hasMotion = (page) => page.evaluate(() => document.documentElement.classList.contains('sc-motion'));
// Opacidade de cada [data-sc-reveal]; com inView, só dos que estão na tela.
const revealOpacities = (page, inView = false) => page.evaluate((only) => [...document.querySelectorAll('[data-sc-reveal]')]
  .filter((element) => {
    if (!only) return true;
    const box = element.getBoundingClientRect();
    return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
  })
  .map((element) => getComputedStyle(element).opacity), inView);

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
  expect(await revealOpacities(page)).not.toContain('0');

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
  await page.goto('/');
  expect(await revealOpacities(page)).not.toContain('0');
  await context.close();
});

test('opção Movimento: classe sc-motion-on só no widget com ela ligada', async ({ page }) => {
  await page.goto(FIXTURE);
  const widgets = page.locator('.elementor-widget-scorpion-section-header');
  await expect(widgets).toHaveCount(2);
  await expect(widgets.nth(0)).toHaveClass(/(^|\s)sc-motion-on(\s|$)/);
  expect(await widgets.nth(1).getAttribute('class')).not.toMatch(/sc-motion-/);
  // O widget parado entra já revelado.
  await expect.poll(() => hasMotion(page)).toBe(true);
  await expect(widgets.nth(1).locator('[data-sc-reveal]')).toHaveClass(/(^|\s)is-in(\s|$)/);
});

// ---------- Etapa 2: linha de sinal (AC-03, AC-12) ----------

// Rola até y e espera dois quadros, para as timelines de rolagem atualizarem.
// Repete até chegar: no Firefox a posição às vezes ainda não é a pedida
// dois quadros depois.
async function scrollTo(page, y) {
  await page.evaluate(async (top) => {
    const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const target = Math.max(0, Math.min(top, document.documentElement.scrollHeight - window.innerHeight));
      window.scrollTo({ top: target, behavior: 'instant' });
      await frames();
      if (Math.abs(window.scrollY - target) < 2) return;
    }
  }, y);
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

// Etapa 3 — parallax (AC-04 a AC-07). Mede caixas na tela, não valores de CSS:
// translate em % e a composição com transform variam entre navegadores.
const box = (locator) => locator.evaluate((element) => {
  const { top, bottom, height } = element.getBoundingClientRect();
  return { top, bottom, height, middle: top + height / 2 };
});
const docTop = (locator) => locator.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
const backgroundLayers = (page, selector) => page.locator(selector)
  .evaluate((element) => getComputedStyle(element).backgroundImage.split('gradient(').length - 1);

async function openHome(page) {
  await offlineYouTube(page);
  const { errors } = watch(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect.poll(() => hasMotion(page)).toBe(true);
  const supported = await page.evaluate(() => CSS.supports('animation-timeline: view()'));
  const { width, height } = page.viewportSize();
  return { errors, supported, viewport: height, mobile: width < 768 };
}

// A foto ocupa só a parte de cima do Live sets (height: auto do Elementor vence
// o height: 100%, desde o 003) e se funde ao fundo pelo degradê. O que importa
// é a borda de cima: ela nunca pode descolar do topo da seção.
test('parallax do Live sets: a foto anda e não descola do topo', async ({ page }) => {
  const { errors, supported, viewport, mobile } = await openHome(page);
  test.skip(!supported, 'sem scroll-driven animations');
  const live = page.locator('.sc-live');
  const photo = page.locator('.sc-live__bg img');
  const top = await docTop(live);
  const { height } = await box(live);

  const shifts = [];
  for (const at of [0, 0.25, 0.5, 0.75, 1]) {
    await scrollTo(page, top - viewport + (height + viewport) * at);
    const section = await box(live);
    const image = await box(photo);
    expect(image.top, `topo em ${at}`).toBeLessThanOrEqual(section.top + 0.5);
    // Translação em fração da altura da foto (sem o scale 1.85, que tira 42,5% em cima).
    const own = image.height / 1.85;
    shifts.push((image.top - section.top) / own + 0.425);
  }
  const peak = Math.max(...shifts.map(Math.abs));
  expect(shifts[4] - shifts[0], 'a foto desce enquanto a página sobe').toBeGreaterThan(0.2);
  if (mobile) expect(peak, 'metade da amplitude no celular').toBeLessThan(0.25);
  else expect(peak).toBeGreaterThan(0.3);
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('estrelas em duas velocidades', async ({ page }) => {
  const { errors, supported, viewport } = await openHome(page);
  test.skip(!supported, 'sem scroll-driven animations');
  await expect(page.locator('#music > .sc-starfield')).toHaveCount(1);
  const top = await docTop(page.locator('#music'));
  const { height } = await box(page.locator('#music'));
  const offsets = () => page.locator('#music').evaluate((section) => {
    const base = section.getBoundingClientRect().top;
    const layer = (name) => section.querySelector(`.sc-starfield__${name}`).getBoundingClientRect().top - base;
    return { far: layer('far'), near: layer('near') };
  });
  await scrollTo(page, top - viewport / 2);
  const before = await offsets();
  await scrollTo(page, top + height / 2);
  const after = await offsets();
  const far = Math.abs(after.far - before.far);
  const near = Math.abs(after.near - before.near);
  expect(far).toBeGreaterThan(1);
  expect(near).toBeGreaterThan(far * 1.5);
  // As estrelas saíram do fundo: ali só sobra a linha lateral.
  expect(await backgroundLayers(page, '#music')).toBe(1);
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('sobre e galeria: parallax só a partir de 768 px; hover da galeria igual', async ({ page }) => {
  const { errors, supported, viewport, mobile } = await openHome(page);
  test.skip(!supported, 'sem scroll-driven animations');
  const about = page.locator('.sc-about');
  const frame = page.locator('.sc-about__frame');
  const photo = frame.locator('img');
  const item = page.locator('.sc-gallery__item a').first();
  const picture = item.locator('img');

  if (mobile) {
    for (const element of [photo, picture]) {
      const style = await element.evaluate((node) => ({ translate: getComputedStyle(node).translate, scale: getComputedStyle(node).scale }));
      expect(style).toEqual({ translate: 'none', scale: 'none' });
    }
  } else {
    const aboutTop = await docTop(about);
    const offset = async () => {
      const [f, p, s, a] = await Promise.all([box(frame), box(photo), box(page.locator('.sc-about__constellation')), box(about)]);
      return { photo: p.middle - f.middle, stars: s.top - a.top };
    };
    await scrollTo(page, aboutTop - viewport * 0.8);
    const start = await offset();
    await scrollTo(page, aboutTop);
    const end = await offset();
    expect(end.photo - start.photo, 'foto desce').toBeGreaterThan(2);
    expect(end.stars - start.stars, 'constelação sobe').toBeLessThan(-2);
    // A moldura recorta a foto: a legenda continua abaixo dela.
    expect((await box(page.locator('.sc-about__figure figcaption'))).top).toBeGreaterThanOrEqual((await box(frame)).bottom);

    const galleryTop = await docTop(item);
    await scrollTo(page, galleryTop - viewport * 0.8);
    const a = (await box(picture)).middle - (await box(item)).middle;
    await scrollTo(page, galleryTop);
    const b = (await box(picture)).middle - (await box(item)).middle;
    expect(b - a).toBeGreaterThan(2);
    const [image, link] = await Promise.all([box(picture), box(item)]);
    expect(image.top).toBeLessThanOrEqual(link.top + 0.5);
    expect(image.bottom).toBeGreaterThanOrEqual(link.bottom - 0.5);
  }

  await item.scrollIntoViewIfNeeded();
  await item.hover();
  await expect.poll(() => picture.evaluate((node) => getComputedStyle(node).transform)).toMatch(/^matrix\(1\.03, 0, 0, 1\.03/);
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('saída do hero: o texto sobe e some, o resto fica', async ({ page }) => {
  const { errors, supported, viewport } = await openHome(page);
  test.skip(!supported, 'sem scroll-driven animations');
  const content = page.locator('.cosmicContent');
  const opacity = () => content.evaluate((element) => Number(getComputedStyle(element).opacity));
  const exitStart = (await box(page.locator('.cosmicHero'))).bottom - viewport;
  expect(await opacity()).toBe(1);

  await scrollTo(page, exitStart + viewport * 0.35);
  const middle = await opacity();
  expect(middle).toBeGreaterThan(0.3);
  expect(middle).toBeLessThan(0.7);
  expect(await page.locator('.cosmicNav').evaluate((element) => getComputedStyle(element).opacity)).toBe('1');

  await scrollTo(page, exitStart + viewport * 0.75);
  expect(await opacity()).toBeLessThan(0.05);
  await scrollTo(page, 0);
  expect(await opacity()).toBe(1);
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

// ---------- Etapa 4: entradas (AC-08) ----------

test('primeira dobra e âncora não escondem conteúdo', async ({ page }) => {
  await offlineYouTube(page);
  const { errors } = watch(page);
  for (const path of ['/', '/#live']) {
    await page.goto('about:blank');
    await page.goto(path, { waitUntil: 'load' });
    await expect.poll(() => hasMotion(page)).toBe(true);
    // Espera todos os da tela estarem revelados e lê na hora: se tivessem
    // animado, ainda estariam no meio da transição.
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('[data-sc-reveal]:not(.is-in)')].some((element) => {
      const box = element.getBoundingClientRect();
      return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
    }))).toBe(false);
    const visible = await revealOpacities(page, true);
    // Em / a primeira dobra é só o hero; em /#live, a seção inteira está na tela.
    if (path !== '/') expect(visible.length, path).toBeGreaterThan(0);
    expect(visible, path).not.toContain('0');
    // Sem transição em andamento: tudo já está com opacidade 1.
    expect(visible.every((opacity) => opacity === '1'), `${path}: ${visible}`).toBe(true);
  }
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('entradas acontecem uma vez e terminam visíveis', async ({ page }) => {
  const { errors, viewport, mobile } = await openHome(page);
  const reveal = page.locator('[data-sc-reveal]');
  expect(await reveal.count()).toBeGreaterThan(10);
  // Abaixo da dobra, esperam escondidos (o grupo do cabeçalho fica visível; só os filhos animam).
  const waiting = page.locator('[data-sc-reveal]:not(.is-in)');
  expect(await waiting.count()).toBeGreaterThan(0);
  expect(await page.locator('[data-sc-reveal]:not(.is-in):not(.sc-head)').first().evaluate((element) => getComputedStyle(element).opacity)).toBe('0');

  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += viewport * 0.6) await scrollTo(page, y);
  await scrollTo(page, height);
  await expect.poll(() => waiting.count()).toBe(0);

  // Uma vez só: voltar ao topo não esconde de novo.
  await scrollTo(page, 0);
  expect(await waiting.count()).toBe(0);
  // Seções longe da tela ficam com content-visibility: auto e congelam a
  // transição até voltarem; por isso a conferência é seção a seção, na tela.
  for (let y = 0; y < height; y += viewport * 0.6) {
    await scrollTo(page, y);
    await expect.poll(async () => (await revealOpacities(page, true)).every((opacity) => opacity === '1'), `y=${y}`).toBe(true);
  }

  // Cabeçalhos: marcador aceso, título sem máscara e rótulo inteiro.
  const head = page.locator('.sc-head[data-sc-reveal]').first();
  await expect.poll(() => head.locator('.sc-mark').evaluate((element) => getComputedStyle(element).scale)).toBe('none');
  await expect.poll(() => head.locator('.sc-head__title').evaluate((element) => getComputedStyle(element).translate)).toBe('none');
  if (!mobile) {
    await expect.poll(() => head.locator('.sc-movement').evaluate((element) => getComputedStyle(element).clipPath)).toBe('inset(0px)');
  }
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('linhas das tabelas entram sem mudar a largura das colunas', async ({ page }) => {
  await openHome(page);
  const widths = () => page.evaluate(() => [...document.querySelectorAll('.sc-tracks tbody tr, .sc-dates tbody tr')]
    .map((row) => [...row.cells].map((cell) => Math.round(cell.getBoundingClientRect().width)).join(',')));
  const before = await widths();
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += page.viewportSize().height * 0.6) await scrollTo(page, y);
  await expect.poll(() => page.locator('tr[data-sc-reveal]:not(.is-in)').count()).toBe(0);
  expect(await widths()).toEqual(before);
});

// ---------- Etapa 5: microinterações (AC-09) ----------

test('varredura da forma de onda no hover e no foco', async ({ page }) => {
  const { errors, mobile } = await openHome(page);
  test.skip(mobile, 'a coluna da forma de onda some no celular');
  const rows = page.locator('.sc-tracks tbody tr');
  const sweep = (row) => row.locator('.sc-track__wave--sweep').evaluate((element) => getComputedStyle(element).clipPath);
  await rows.first().scrollIntoViewIfNeeded();
  // Espera as linhas terminarem de entrar: o hover no meio da entrada erra a linha.
  for (const row of [rows.first(), rows.nth(1)]) {
    await expect.poll(() => row.evaluate((element) => `${getComputedStyle(element).opacity} ${getComputedStyle(element).translate}`)).toBe('1 none');
  }
  expect(await sweep(rows.nth(1))).toBe('inset(0px 100% 0px 0px)');

  await rows.first().hover();
  await expect.poll(() => sweep(rows.first())).toBe('inset(0px)');

  await page.mouse.move(0, 0);
  await rows.nth(1).locator('a').focus();
  await expect.poll(() => sweep(rows.nth(1))).toBe('inset(0px)');
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('troca de set com transição', async ({ page }) => {
  const { errors } = await openHome(page);
  const live = page.locator('.sc-live');
  await live.scrollIntoViewIfNeeded();
  const supported = await page.evaluate(() => typeof document.startViewTransition === 'function');
  // Conta as transições iniciadas, sem mudar o comportamento.
  await page.evaluate(() => {
    window.__transitions = [];
    const original = document.startViewTransition?.bind(document);
    if (!original) return;
    document.startViewTransition = (update) => {
      const names = [...document.querySelectorAll('.sc-live__featured, .sc-live__caption')].map((element) => element.style.viewTransitionName);
      const transition = original(update);
      window.__transitions.push({ names, finished: transition.finished });
      return transition;
    };
  });
  await live.locator('[data-sc-yt-switch="I-rOCZJ_Ksg"]').click();
  await expect(live.locator('.sc-yt iframe')).toHaveAttribute('src', /embed\/I-rOCZJ_Ksg/);
  await expect(live.locator('[data-sc-yt-caption]')).toHaveText('Garden Music Festival');
  await expect(live.locator('[data-sc-yt-switch="I-rOCZJ_Ksg"]')).toHaveAttribute('aria-current', 'true');

  const started = await page.evaluate(async () => {
    await Promise.all(window.__transitions.map((item) => item.finished.catch(() => {})));
    return window.__transitions.map((item) => item.names);
  });
  if (supported) expect(started).toEqual([['sc-live-player', 'sc-live-caption']]);
  else expect(started).toEqual([]);
  // Depois da troca, nenhum nome fica para trás.
  expect(await page.evaluate(() => [...document.querySelectorAll('*')].filter((element) => element.style?.viewTransitionName).length)).toBe(0);
  expect(errors.filter((message) => !/WebGL/i.test(message))).toEqual([]);
});

test('anel no play e pulso do próximo show ao entrar', async ({ page }) => {
  await openHome(page);
  for (const [selector, name, count] of [['.sc-live__featured .sc-yt__button', 'sc-ring', '1'], ['.sc-next', 'sc-pulse', '3']]) {
    const element = page.locator(selector).first();
    // Sem datas futuras no seed, a agenda mostra só a mensagem de vazio: o
    // cartão entra pela mesma marcação do PHP, para conferir o CSS.
    if (selector === '.sc-next' && !(await element.count())) {
      await page.locator('.sc-dates-block').evaluate((block) => block.insertAdjacentHTML('afterbegin', '<article class="sc-next is-in" data-sc-reveal></article>'));
      await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 600)));
    }
    await element.scrollIntoViewIfNeeded();
    await expect.poll(() => element.evaluate((node) => getComputedStyle(node, '::after').animationName)).toBe(name);
    expect(await element.evaluate((node) => getComputedStyle(node, '::after').animationIterationCount)).toBe(count);
  }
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
  // Sem camadas: estrelas no fundo da seção, como antes. (O parallax em CSS
  // fica no @supports, que esta simulação não alcança.)
  await expect(page.locator('.sc-starfield')).toHaveCount(0);
  expect(await backgroundLayers(page, '#music')).toBe(6);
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
