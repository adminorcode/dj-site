// AC-11 do plano 004: rolagem da home de ponta a ponta com GPU real (Chrome do
// host), em celular (390×844, CPU 4x) e desktop (1440×900, CPU 1x).
// Uso: npm run perf:motion [-- URL]. Mede tarefas longas e CLS durante a
// rolagem e conta os listeners de scroll dos scripts do plugin no window e no
// document. Grava plans/004-movimento-parallax/evidence/performance.json e
// sai com código 1 se algum limite for ultrapassado.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const url = process.argv[2] || process.env.WORDPRESS_URL || 'http://localhost:8889/';
const output = path.resolve(import.meta.dirname, '../../plans/004-movimento-parallax/evidence/performance.json');
const LIMITS = { longTaskMs: 50, cls: 0.01, scrollListeners: 0 };
const profiles = [
  { name: 'mobile', width: 390, height: 844, cpu: 4, mobile: true },
  { name: 'desktop', width: 1440, height: 900, cpu: 1, mobile: false },
];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
for (const profile of profiles) {
  const context = await browser.newContext({
    viewport: { width: profile.width, height: profile.height },
    isMobile: profile.mobile,
    hasTouch: profile.mobile,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
  const scripts = new Map();
  cdp.on('Debugger.scriptParsed', (event) => scripts.set(event.scriptId, event.url));
  await cdp.send('Debugger.enable');

  await page.addInitScript(() => {
    window.__perf = { tasks: [], shifts: [] };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__perf.tasks.push({ start: Math.round(entry.startTime), duration: Math.round(entry.duration) });
    }).observe({ type: 'longtask', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__perf.shifts.push(entry.value);
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(3000);
  await page.evaluate(() => { window.__perf.tasks = []; window.__perf.shifts = []; });
  await page.mouse.move(profile.width / 2, profile.height / 2);

  const scroll = async (direction) => {
    for (let step = 0; step < 400; step += 1) {
      const done = await page.evaluate((down) => (down
        ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
        : window.scrollY <= 0), direction > 0);
      if (done) return;
      await page.mouse.wheel(0, 360 * direction);
      await page.waitForTimeout(120);
    }
  };
  await scroll(1);
  await scroll(-1);
  await page.waitForTimeout(500);

  const perf = await page.evaluate(() => ({
    tasks: window.__perf.tasks,
    cls: Number(window.__perf.shifts.reduce((sum, value) => sum + value, 0).toFixed(4)),
    motion: document.documentElement.classList.contains('sc-motion'),
    nebula: document.querySelectorAll('.cosmicEffects canvas').length,
  }));

  const listeners = [];
  for (const expression of ['window', 'document']) {
    const { result } = await cdp.send('Runtime.evaluate', { expression });
    const { listeners: found } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId });
    for (const listener of found.filter((item) => item.type === 'scroll')) {
      listeners.push({ target: expression, url: scripts.get(listener.scriptId) || '', line: listener.lineNumber });
    }
  }
  const plugin = listeners.filter((listener) => listener.url.includes('/scorpion-core/'));
  const longest = Math.max(0, ...perf.tasks.map((task) => task.duration));
  results.push({
    ...profile,
    ...perf,
    longestTaskMs: longest,
    scrollListeners: { plugin: plugin.length, other: listeners.length - plugin.length, details: listeners },
    pass: longest <= LIMITS.longTaskMs && perf.cls < LIMITS.cls && plugin.length <= LIMITS.scrollListeners,
  });
  await context.close();
}
await browser.close();

const report = { url, date: new Date().toISOString(), limits: LIMITS, profiles: results };
await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(results.map(({ name, longestTaskMs, cls, scrollListeners, pass }) => ({ name, longestTaskMs, cls, scrollListeners: scrollListeners.plugin, pass }))));
process.exitCode = results.every((result) => result.pass) ? 0 : 1;
