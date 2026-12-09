import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const baseURL = process.env.COSMIC_PERF_URL || 'http://localhost:5173';
const suffix = process.env.COSMIC_PERF_LABEL || 'dev';
const results = [];
for (const profile of [{ name: 'mobile', width: 390, height: 844, cpu: 4 }, { name: 'desktop', width: 1440, height: 900, cpu: 1 }]) {
  const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height } });
  await context.tracing.start({ screenshots: true, snapshots: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
  await page.addInitScript(() => {
    window.__longTasks = [];
    new PerformanceObserver(list => window.__longTasks.push(...list.getEntries().map(entry => ({ start: entry.startTime, duration: entry.duration })))).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(baseURL + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  const tasks = await page.evaluate(() => window.__longTasks);
  await context.tracing.stop({ path: `plans/002-direcao-visual-demo-3/evidence/trace-${suffix}-${profile.name}.zip` });
  results.push({ ...profile, tasks });
  await context.close();
}
await browser.close();
await writeFile(`plans/002-direcao-visual-demo-3/evidence/performance-${suffix}.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results));
