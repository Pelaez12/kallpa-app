import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

mkdirSync('test-results', { recursive: true });
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const pushCalls = [];
const pageErrors = [];
page.on('pageerror', err => pageErrors.push(err.message));

await context.route('**/api/push/**', async route => {
  pushCalls.push(route.request().url());
  await route.abort();
});
await context.route('https://wa.me/**', route => route.abort());
await context.route('https://*.supabase.co/**', route => route.abort());
await context.route('https://analytics.tiktok.com/**', route => route.abort());
await context.route(/^https?:\/\/(?!localhost\b|127\.0\.0\.1\b)/i, async (route, request) => {
  if (request.method() === 'POST') return route.abort();
  return route.fallback();
});
await page.addInitScript(() => {
  window.installRequests = 0;
});

await page.goto(BASE_URL);
assert.equal(await page.locator('#enable-notifications').count(), 0);
assert.equal(await page.locator('#disable-notifications').count(), 0);
assert.equal(await page.locator('img[src$=".svg"], img[src*=".svg?"]').count(), 0);
assert.equal(await page.locator('svg').count(), 0);

const manifest = await page.evaluate(async () => {
  await navigator.serviceWorker.ready;
  const res = await fetch('/manifest.webmanifest');
  return res.json();
});
assert(Array.isArray(manifest.icons) && manifest.icons.length > 0);
assert.equal(manifest.icons.some(icon => /\.svg(?:$|\?)/i.test(icon.src || '')), false, 'Manifest must not contain SVG icons');

await page.evaluate(() => {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = async () => { window.installRequests++; };
  event.userChoice = Promise.resolve({ outcome: 'accepted' });
  window.dispatchEvent(event);
});

await page.waitForSelector('#install-banner:not([hidden])');
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, 'Install banner must not cause horizontal overflow');
await page.screenshot({ path: 'test-results/install-banner.png' });
await page.locator('#banner-install').click();
assert.equal(await page.evaluate(() => installRequests), 1);
await page.locator('#install-app').click();
assert.equal(await page.evaluate(() => installRequests), 1);
await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
assert.equal(await page.locator('#install-app').isVisible(), false);
assert.equal(pushCalls.length, 0, 'PWA must not call /api/push/* when push notifications are disabled');
assert.equal(pageErrors.length, 0, pageErrors.join('\n'));

console.log(JSON.stringify({ passed: true, pushUiRemoved: true, pushApiCalls: pushCalls.length, installEventHandling: true }));
await browser.close();
