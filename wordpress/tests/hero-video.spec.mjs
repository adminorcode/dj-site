import { expect, test } from '@playwright/test';

// Momentos ao vivo (branch HeroVid): a nebulosa alterna com trechos do vídeo.
// Fixture com vídeo sintético de 12 s, nebulosa 2 s e trecho 1,5 s.
const FIXTURE = '/scorpion-fixture-hero-video/';
const PLAIN = '/scorpion-fixture-hero/';

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  return errors;
}

// Registra cada troca nebulosa ↔ vídeo com o tempo do vídeo naquele momento.
async function recordCycle(page, ms) {
  return page.evaluate((duration) => new Promise((resolve) => {
    const hero = document.querySelector('.cosmicHero');
    const video = document.querySelector('.heroScenesVideo');
    const log = [];
    const t0 = performance.now();
    let prev = hero.hasAttribute('data-scene');
    const id = setInterval(() => {
      const on = hero.hasAttribute('data-scene');
      if (on !== prev) { log.push({ at: performance.now() - t0, scene: on, time: video.currentTime }); prev = on; }
    }, 25);
    setTimeout(() => { clearInterval(id); resolve(log); }, duration);
  }), ms);
}

test('alterna nebulosa e vídeo nos tempos do painel, retomando de onde parou', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto(FIXTURE, { waitUntil: 'load' });

  const box = page.locator('.heroScenes');
  await expect(box).toHaveAttribute('data-hero-ms', '2000');
  await expect(box).toHaveAttribute('data-scene-ms', '1500');
  await expect(box.locator('.heroScenesTag')).toHaveText('Live moments');
  await expect(page.locator('.heroScenesVideo')).toHaveAttribute('src', /scorpion-hero-video-test.*\.mp4$/);

  const log = await recordCycle(page, 9000);
  const starts = log.filter((entry) => entry.scene);
  const ends = log.filter((entry) => !entry.scene);
  expect(starts.length).toBeGreaterThanOrEqual(2);

  // Ciclo = trecho + nebulosa − fade (o fade de saída já conta como nebulosa):
  // 1,5 + 2 − 0,5 = 3 s, com folga para o buffer e o relógio.
  const cycle = starts[1].at - starts[0].at;
  expect(cycle).toBeGreaterThan(2800);
  expect(cycle).toBeLessThan(3800);
  // O vídeo some 0,5 s antes do fim do trecho (fade): visível ~1 s com o fade de entrada.
  const visible = ends.find((entry) => entry.at > starts[0].at).at - starts[0].at;
  expect(visible).toBeGreaterThan(800);
  expect(visible).toBeLessThan(1500);
  // Continuidade: o segundo trecho começa onde o primeiro parou, sem voltar ao início.
  expect(starts[1].time).toBeGreaterThan(1.2);
  expect(errors).toEqual([]);
});

test('reduced motion: sem vídeo e sem download', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ ...testInfo.project.use, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const videos = [];
  page.on('request', (request) => { if (request.url().endsWith('.mp4')) videos.push(request.url()); });
  await page.goto(FIXTURE, { waitUntil: 'load' });
  await page.waitForTimeout(3500);
  await expect(page.locator('.heroScenes')).toBeHidden();
  expect(videos).toEqual([]);
  await context.close();
});

test('sem vídeo escolhido, o hero não ganha a camada', async ({ page }) => {
  await page.goto(PLAIN, { waitUntil: 'load' });
  await expect(page.locator('.cosmicHero')).toHaveCount(1);
  await expect(page.locator('.heroScenes')).toHaveCount(0);
});
