// AC-05: tarefas longas do hero com GPU real (Chrome do host), mesmo método do plano 002.
// Uso: npm run perf:hero [-- URL]. O Chromium do container renderiza WebGL por software
// (SwiftShader) e gera tarefas longas que não existem num aparelho real.
import { chromium } from '@playwright/test';

const url = process.argv[2] || 'http://localhost:8889/scorpion-fixture-hero/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const out = [];
for (const profile of [{ name: 'mobile', width: 390, height: 844, cpu: 4 }, { name: 'desktop', width: 1440, height: 900, cpu: 1 }]) {
  const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
  await page.addInitScript(() => {
    window.__lt = [];
    new PerformanceObserver((list) => window.__lt.push(...list.getEntries().map((entry) => ({ start: Math.round(entry.startTime), duration: Math.round(entry.duration) })))).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  const result = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl');
    const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    return { tasks: window.__lt, canvas: document.querySelectorAll('.cosmicEffects canvas').length, renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null };
  });
  out.push({ ...profile, ...result });
  await context.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
