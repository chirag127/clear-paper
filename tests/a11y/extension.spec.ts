import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, expect, test } from '@playwright/test';

const extDir = fileURLToPath(new URL('../../browser/browser-extension', import.meta.url));
const themeDir = fileURLToPath(new URL('../../browser/chromium-theme', import.meta.url));

test('Chrome theme manifest uses only RGB triples', () => {
  const m = JSON.parse(readFileSync(`${themeDir}/manifest.json`, 'utf8'));
  for (const [k, v] of Object.entries(m.theme.colors)) {
    expect(Array.isArray(v) && (v as number[]).length === 3, k).toBe(true);
  }
});

test('extension styles a site only after it is turned on', async () => {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: [`--disable-extensions-except=${extDir}`, `--load-extension=${extDir}`],
  });
  try {
    let [worker] = context.serviceWorkers();
    if (!worker) worker = await context.waitForEvent('serviceworker');
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4173/style-guide.html');
    await expect(page.locator('#clear-paper-style')).toHaveCount(0);
    await worker.evaluate(() => (globalThis as unknown as { chrome: { storage: { sync: { set(v: object): Promise<void> } } } }).chrome.storage.sync.set({ sites: ['127.0.0.1'] }));
    await expect(page.locator('#clear-paper-style')).toHaveCount(1);
    await worker.evaluate(() => (globalThis as unknown as { chrome: { storage: { sync: { set(v: object): Promise<void> } } } }).chrome.storage.sync.set({ sites: [] }));
    await expect(page.locator('#clear-paper-style')).toHaveCount(0);
  } finally {
    await context.close();
  }
});
