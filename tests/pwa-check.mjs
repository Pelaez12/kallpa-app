import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
mkdirSync('test-results', { recursive: true });
const browser = await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL || undefined});
const context = await browser.newContext({viewport:{width:390,height:844}});
const page = await context.newPage();
const pushCalls = [];
await page.route('**/api/push/**', async route => {
  pushCalls.push(route.request().url());
  await route.abort();
});
await page.addInitScript(() => {
  window.installRequests = 0;
});
await page.goto('http://localhost:4173');
assert.equal(await page.locator('#enable-notifications').count(), 0);
assert.equal(await page.locator('#disable-notifications').count(), 0);
await page.evaluate(() => {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = async () => { window.installRequests++; };
  event.userChoice = Promise.resolve({ outcome: 'accepted' });
  window.dispatchEvent(event);
});
await page.waitForSelector('#install-banner:not([hidden])');
await page.screenshot({ path: 'test-results/install-banner.png' });
await page.locator('#banner-install').click();
assert.equal(await page.evaluate(() => installRequests), 1);
await page.locator('#install-app').click();
assert.equal(await page.evaluate(() => installRequests), 1);
await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
assert.equal(await page.locator('#install-app').isVisible(), false);
assert.equal(pushCalls.length, 0, 'PWA must not call /api/push/* when push notifications are disabled');
console.log(JSON.stringify({ passed: true, pushUiRemoved: true, pushApiCalls: pushCalls.length, installEventHandling: true }));
await browser.close();
