import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

mkdirSync('test-results', { recursive: true });

const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const VIEWPORT_WIDTHS = [320, 390, 768, 1280, 1440];

async function installSafeRoutes(targetContext, pushCalls) {
  await targetContext.route('**/api/push/**', async route => {
    pushCalls?.push(route.request().url());
    await route.abort();
  });
  await targetContext.route('https://wa.me/**', route => route.abort());
  await targetContext.route('https://*.supabase.co/**', route => route.abort());
  await targetContext.route('https://analytics.tiktok.com/**', route => route.abort());
  await targetContext.route(/^https?:\/\/(?!localhost\b|127\.0\.0\.1\b)/i, async (route, request) => {
    if (request.method() === 'POST') return route.abort();
    return route.fallback();
  });
}

async function assertNoSvgOrPush(page, pushCalls) {
  assert.equal(await page.locator('#enable-notifications, #disable-notifications').count(), 0, 'Push UI must not exist');
  assert.equal(await page.locator('img[src$=".svg"], img[src*=".svg?"]').count(), 0, 'SVG image logos must not exist');
  assert.equal(await page.locator('svg').count(), 0, 'Inline <svg> tags must not exist');
  assert.equal(pushCalls.length, 0, `Unexpected /api/push/* calls: ${pushCalls.join(', ')}`);
}

async function assertTouchTargetsAtLeast44(page, selectors) {
  for (const selector of selectors) {
    const loc = page.locator(selector);
    const count = await loc.count();
    for (let i = 0; i < count; i++) {
      const el = loc.nth(i);
      if (!(await el.isVisible())) continue;
      const box = await el.boundingBox();
      assert(box, `Missing boundingBox for visible ${selector} #${i}`);
      assert(Math.round(box.height) >= 44, `Touch target ${selector} #${i} height ${box.height.toFixed(1)}px < 44px`);
    }
  }
}

async function checkDesktopNavbarLayout(page, width) {
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(50);
  const subheaderVisible = await page.locator('.subheader-shortcut-bar').isVisible();
  assert.equal(subheaderVisible, false, `.subheader-shortcut-bar must be hidden at ${width}px`);

  const navCheck = await page.evaluate(() => {
    const nav = document.querySelector('.top-shortcut-nav');
    if (!nav) return { ok: false, reason: 'Missing .top-shortcut-nav' };
    const navRect = nav.getBoundingClientRect();
    const links = [...nav.querySelectorAll('a')].filter(a => a.offsetParent !== null);
    if (!links.length) return { ok: false, reason: 'No visible links in .top-shortcut-nav' };
    const clipped = [];
    for (const a of links) {
      const r = a.getBoundingClientRect();
      if (r.right > window.innerWidth + 1 || r.right > navRect.right + 2 || r.left < navRect.left - 2 || a.scrollWidth > a.clientWidth + 2) {
        clipped.push({ text: a.textContent.trim(), left: r.left, right: r.right, navRight: navRect.right, scrollW: a.scrollWidth, clientW: a.clientWidth });
      }
    }
    const normativa = links.find(a => /Normativa/i.test(a.textContent || ''));
    return {
      ok: clipped.length === 0 && Boolean(normativa) && nav.scrollWidth <= nav.clientWidth + 2,
      clipped,
      hasNormativa: Boolean(normativa),
      normativaHeight: normativa ? normativa.getBoundingClientRect().height : 0,
      navScrollW: nav.scrollWidth,
      navClientW: nav.clientWidth,
      docOverflow: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  assert.equal(navCheck.docOverflow, false, `Horizontal overflow at ${width}x900`);
  assert.equal(navCheck.ok, true, `Navbar clipping at ${width}x900: ${JSON.stringify(navCheck)}`);
  assert(Math.round(navCheck.normativaHeight) >= 44, `Normativa nav link height ${navCheck.normativaHeight}px < 44px at ${width}px`);
}

async function checkHolidaysForDate(context, isoNow, checks) {
  const holidayPage = await context.newPage();
  try {
    await holidayPage.addInitScript(fixedIso => {
      const OrigDate = window.Date;
      const fixedMs = new OrigDate(fixedIso).getTime();
      function MockDate(...args) {
        if (new.target) {
          return args.length === 0 ? new OrigDate(fixedMs) : new OrigDate(...args);
        }
        return args.length === 0 ? new OrigDate(fixedMs).toString() : OrigDate(...args);
      }
      MockDate.prototype = OrigDate.prototype;
      Object.setPrototypeOf(MockDate, OrigDate);
      MockDate.now = () => fixedMs;
      MockDate.UTC = OrigDate.UTC;
      MockDate.parse = OrigDate.parse;
      window.Date = MockDate;
    }, isoNow);

    await holidayPage.goto(`${BASE_URL}/#kallpa`);
    await holidayPage.waitForSelector('#panel-kallpa.active');
    await holidayPage.locator('#panel-kallpa [data-open-wizard="kallpaNatacion"], #panel-kallpa [data-reserve-flyer="kallpaNatacion"]').first().click();
    await holidayPage.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
    await holidayPage.locator('[data-wiz-action="start-wizard"]').click();

    for (const { slotId, keys } of checks) {
      await holidayPage.locator(`[data-wiz-slot="${slotId}"]`).click();
      for (const key of keys) {
        const chip = holidayPage.locator(`[data-wiz-day="${key}"]`);
        assert.equal(await chip.count(), 1, `Expected holiday chip ${key} (${slotId}) for ${isoNow}`);
        assert.equal(await chip.isDisabled(), true, `Holiday chip ${key} must be disabled`);
        assert.match(await chip.innerText(), /FERIADO/i);
      }
    }
  } finally {
    await holidayPage.close();
  }
}

const context = await chromium.launchPersistentContext(`test-results/profile-${Date.now()}`, {
  headless: true,
  channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  viewport: { width: 390, height: 844 },
});

const page = await context.newPage();
const errors = [];
const pushCalls = [];
page.on('pageerror', e => errors.push(e.message));
await installSafeRoutes(context, pushCalls);
await page.addInitScript(() => {
  window.lastOpened = null;
  window.open = (...args) => { window.lastOpened = args[0]; };
});

// 1. Existing Muay Thai, custom draft, Triatlón wizard, lightbox & catalog isolation checks
await page.goto(`${BASE_URL}/#muay-thai`);
await page.waitForSelector('#panel-muay-thai.active .option-card');
await page.evaluate(async () => { await navigator.serviceWorker.ready; await document.fonts.ready; });
await page.locator('#panel-muay-thai').scrollIntoViewIfNeeded();
await page.locator('#panel-muay-thai img').evaluate(img => img.decode());
await assertNoSvgOrPush(page, pushCalls);

assert.match(await page.locator('#panel-muay-thai').innerText(), /S\/ 200/);
assert.match(await page.locator('#panel-muay-thai').innerText(), /S\/ 290/);
assert.match(await page.locator('#panel-muay-thai').innerText(), /S\/ 360/);
await page.locator('#panel-muay-thai .option-card').last().focus();
await page.keyboard.press('Enter');
assert.match(await page.locator('#custom-msg-input').inputValue(), /18 CLASES x S\/ 360/);
await page.locator('#panel-muay-thai [data-reserve-flyer]').click();
assert.match(decodeURIComponent(await page.evaluate(() => lastOpened)), /MUAY THAI PARA MUJERES.*18 CLASES x S\/ 360/);

await page.locator('#custom-msg-input').fill('Mi consulta editada');
await page.locator('[data-tab=triatlon]').click();
await page.waitForSelector('#panel-triatlon.active');
await page.locator('#panel-triatlon [data-reserve-flyer]').click();
await page.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
await page.locator('[data-wiz-action="start-wizard"]').click();
assert.equal(await page.locator('[data-wiz-day]').count() >= 8, true);
await page.locator('[data-wiz-close]').click();

await page.locator('[data-tab=muay-thai]').click();
await page.waitForSelector('#panel-muay-thai.active');
assert.equal(await page.locator('#custom-msg-input').inputValue(), 'Mi consulta editada');

await page.locator('#panel-muay-thai .zoom-trigger-btn').click();
assert.equal(await page.locator('.lightbox-close').evaluate(el => el === document.activeElement), true);
await page.keyboard.press('Tab');
assert.equal(await page.locator('.lightbox-close').evaluate(el => el === document.activeElement), true);
await page.keyboard.press('Escape');
assert.equal(await page.locator('#panel-muay-thai .zoom-trigger-btn').evaluate(el => el === document.activeElement), true);

await page.locator('[data-tab=promociones]').click();
await page.waitForSelector('#panel-promociones.active');
await page.locator('#panel-promociones [data-flyer=triatlon] .option-card').first().click();
await page.locator('#panel-promociones [data-flyer=muayThai] [data-reserve-flyer]').click();
const catalogMessage = decodeURIComponent(await page.evaluate(() => lastOpened));
assert.match(catalogMessage, /MUAY THAI PARA MUJERES/);
assert.doesNotMatch(catalogMessage, /TRIATLÓN/);

// Assert PROMO_FLYERS_DATA.kallpaNatacion matches Grupal pricing (S/ 160 / S/ 270 / S/ 330)
const kallpaCatalogText = await page.locator('#panel-promociones [data-flyer="kallpaNatacion"]').innerText();
assert.match(kallpaCatalogText, /S\/ 160/);
assert.match(kallpaCatalogText, /S\/ 270/);
assert.match(kallpaCatalogText, /S\/ 330/);

// Unique IDs check
assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('[id]')].map(el => el.id).filter((id, i, ids) => ids.indexOf(id) !== i)), []);

// 2. Mobile 390x844 touch targets & empty search state
await page.setViewportSize({ width: 390, height: 844 });
await page.locator('[data-tab="verano-2026"]').click();
await page.waitForSelector('#panel-verano-2026.active');
await assertTouchTargetsAtLeast44(page, [
  '#open-shortcuts-btn',
  '.contact-pill-btn.primary-wa-pill',
  '.quick-jump-pill',
  '.smart-filter-chip',
  '#sticky-wa-btn',
  '#panel-verano-2026 .zoom-trigger-btn',
]);

await page.locator('#program-quick-search').fill('zzzzprogramanoexiste');
const visibleTabsEmpty = await page.locator('#programas .nav-btn').evaluateAll(els => els.filter(el => getComputedStyle(el).display !== 'none').length);
assert.equal(visibleTabsEmpty, 0, 'Expected 0 visible tabs when searching nonexistent program');
const resetSearchBtn = page.locator('#programas button:has-text("Mostrar todos"), #programas ~ * button:has-text("Mostrar todos"), button:has-text("Mostrar todos")').first();
assert.equal(await resetSearchBtn.isVisible(), true, 'Empty search state must show "Mostrar todos" button');
await assertTouchTargetsAtLeast44(page, ['button:has-text("Mostrar todos")']);
await resetSearchBtn.click();
assert.equal(await page.locator('#program-quick-search').inputValue(), '');
const visibleTabsRestored = await page.locator('#programas .nav-btn').evaluateAll(els => els.filter(el => getComputedStyle(el).display !== 'none').length);
assert.equal(visibleTabsRestored, 12, 'All 12 tabs must be restored after clicking Mostrar todos');

// 3. veranoNinos 8-class (S/ 270) & 2-month pack (S/ 500, Ver 2 meses juntos, maxDays = 62) slot-matching
await page.locator('[data-tab="verano-2026"]').click();
await page.waitForSelector('#panel-verano-2026.active');
await page.locator('#panel-verano-2026 [data-flyer="veranoNinos"] .option-card[data-sku="KALLPA-NAT-NINO-8M"]').click();
await page.locator('#panel-verano-2026 [data-reserve-flyer="veranoNinos"]').click();
await page.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
await page.locator('[data-wiz-action="start-wizard"]').click();
assert.equal(await page.locator('[data-wiz-slot="ninos-mj"]').getAttribute('aria-pressed'), 'true', '8-class SKU must match ninos-mj slot');
assert.match(await page.locator('#kallpa-wizard-dialog').innerText(), /S\/\s*270/);
const count8m = await page.locator('[data-wiz-day][aria-pressed="true"]').count();
assert(count8m > 0 && count8m <= 8, `Expected 1..8 auto-selected days for 8M, got ${count8m}`);
await page.locator('[data-wiz-close]').click();

await page.locator('#panel-verano-2026 [data-flyer="veranoNinos"] .option-card[data-sku="KALLPA-NAT-NINO-8B"]').click();
await page.locator('#panel-verano-2026 [data-reserve-flyer="veranoNinos"]').click();
await page.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
await page.locator('[data-wiz-action="start-wizard"]').click();
assert.equal(await page.locator('[data-wiz-slot="ninos-mj"]').getAttribute('aria-pressed'), 'true', '8B SKU must match ninos-mj slot');
const twoMonthPill = page.locator('[data-wiz-cycle="all"]');
assert.equal(await twoMonthPill.count(), 1, '2-month summer pack must render Ver 2 meses juntos pill');
assert.equal(await twoMonthPill.getAttribute('aria-pressed'), 'true');
assert.match(await twoMonthPill.innerText(), /2\s*meses\s*juntos/i);
assert.match(await page.locator('#kallpa-wizard-dialog').innerText(), /S\/\s*500/);
const count8b = await page.locator('[data-wiz-day][aria-pressed="true"]').count();
assert(count8b > 0 && count8b <= 62, `Expected 1..62 selected days for 2-month pack, got ${count8b}`);
// Switching slot to 12-class updates price to S/ 600
await page.locator('[data-wiz-slot="ninos-lmv"]').click();
assert.match(await page.locator('#kallpa-wizard-dialog').innerText(), /S\/\s*600/);
await page.locator('[data-wiz-close]').click();

// 3b. Verify flyer CTA appears BEFORE schedule/includes and "Ver más beneficios y horarios" toggles cleanly
const veranoCardOrder = await page.evaluate(() => {
  const card = document.querySelector('#panel-verano-2026 [data-flyer="bunkerOx2027"]');
  if (!card) return null;
  const cta = card.querySelector('.flyer-cta-bar');
  const sched = card.querySelector('.flyer-schedule-box');
  const more = card.querySelector('.flyer-more-details');
  return {
    ctaBeforeSched: Boolean(cta && sched && (cta.compareDocumentPosition(sched) & Node.DOCUMENT_POSITION_FOLLOWING)),
    hasMore: Boolean(more),
    startsClosed: more ? !more.open : false,
  };
});
assert.deepEqual(veranoCardOrder, { ctaBeforeSched: true, hasMore: true, startsClosed: true }, `Unexpected flyer card order: ${JSON.stringify(veranoCardOrder)}`);

// 4. kallpaNatacion Step 1 -> 2 -> 3: quota lock, +S/ 45 opt-in non-recoverable warning, mandatory terms, Yape/BBVA & mobile #wiz-level
await page.locator('[data-tab="kallpa"]').click();
await page.waitForSelector('#panel-kallpa.active');
await page.locator('#panel-kallpa [data-open-wizard="kallpaNatacion"], #panel-kallpa [data-reserve-flyer="kallpaNatacion"]').first().click();
await page.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
await page.locator('[data-wiz-action="start-wizard"]').click();
await page.locator('[data-wiz-plan-opt="kn-4c"]').click();
await page.locator('[data-wiz-slot="kn-lv"]').click();
if ((await page.locator('[data-wiz-day]:not([disabled])').count()) < 5 && (await page.locator('[data-wiz-cycle]').count()) > 1) {
  await page.locator('[data-wiz-cycle]').nth(1).click();
}
await page.locator('[data-wiz-action="select-package-days"]').click();
assert.equal(await page.locator('[data-wiz-day][aria-pressed="true"]').count(), 4);
const disabledUnselected = await page.locator('[data-wiz-day][aria-pressed="false"][disabled]').count();
assert(disabledUnselected > 0, 'Remaining unselected days must be locked by monthly quota');

await page.locator('#wiz-toggle-extra-btn').click();
await page.waitForSelector('#wiz-extra-notice');
const noticeText = await page.locator('#wiz-extra-notice').innerText();
assert.match(noticeText, /S\/\s*45/);
assert.match(noticeText, /no\s+se\s+podr[aá]\s+recuperar|no\s+recuperable/i);
await page.locator('[data-wiz-action="enable-extra-classes"]').click();
await page.waitForSelector('#wiz-extra-active');
await page.locator('[data-wiz-day][aria-pressed="false"]:not([disabled])').first().click();
assert.equal(await page.locator('[data-wiz-day][aria-pressed="true"]').count(), 5);
assert.match(await page.locator('#wiz-dynamic-price').innerText(), /S\/\s*205/);

await page.locator('[data-wiz-action="go-step2"]').click();
await page.waitForSelector('[data-wiz-action="loc-yes"]');
assert.match(await page.locator('#kallpa-wizard-dialog').innerText(), /Colegio Teresa Gonz[aá]lez de Fanning/i);
await page.locator('[data-wiz-action="loc-yes"]').click();
await page.waitForSelector('#wiz-fullname');

// Verify mobile 390x844 #wiz-level is not truncated/clipped and touch targets >= 44px
await assertTouchTargetsAtLeast44(page, ['#wiz-fullname', '#wiz-age', '#wiz-level', '[data-wiz-copy]', '[data-wiz-action="submit-wa"]']);
const levelLayout = await page.evaluate(() => {
  const age = document.getElementById('wiz-age')?.getBoundingClientRect();
  const lvlEl = document.getElementById('wiz-level');
  const lvl = lvlEl?.getBoundingClientRect();
  const dialog = document.getElementById('kallpa-wizard-dialog')?.getBoundingClientRect();
  return {
    ageBottom: age?.bottom || 0,
    lvlTop: lvl?.top || 0,
    lvlWidth: lvl?.width || 0,
    lvlHeight: lvl?.height || 0,
    scrollW: lvlEl?.scrollWidth || 0,
    clientW: lvlEl?.clientWidth || 0,
    dialogRight: dialog?.right || 0,
    lvlRight: lvl?.right || 0,
  };
});
assert(levelLayout.lvlWidth >= 240, `Mobile #wiz-level too narrow (${levelLayout.lvlWidth}px)`);
assert(levelLayout.lvlTop >= levelLayout.ageBottom - 2, `Mobile #wiz-level should stack on its own row below #wiz-age`);
assert(levelLayout.scrollW <= levelLayout.clientW + 2, `Mobile #wiz-level text truncated (scrollW=${levelLayout.scrollW}, clientW=${levelLayout.clientW})`);

const step3Text = await page.locator('#kallpa-wizard-dialog').innerText();
assert.match(step3Text, /955882306/);
assert.match(step3Text, /Luis Pel[aá]ez/);
assert.match(step3Text, /01116600020073587466/);
assert.match(step3Text, /001101660200735874/);
assert.equal(await page.locator('#kallpa-wizard-dialog a[href="/terminos-y-condiciones"]').count(), 1);

await page.locator('#wiz-fullname').fill('Prueba Adulto Mayor');
await page.locator('#wiz-age').fill('65');
await page.evaluate(() => { window.lastOpened = null; });
await page.locator('[data-wiz-action="submit-wa"]').click();
await page.waitForSelector('#wiz-step3-error');
assert.equal(await page.evaluate(() => window.lastOpened), null, 'WhatsApp must NOT open before accepting terms');

await page.locator('#wiz-accept-terms').check();
assert.equal(await page.locator('#wiz-step3-error').count(), 0);
assert.equal(await page.locator('#wiz-accept-terms').isChecked(), true);
await page.locator('[data-wiz-action="submit-wa"]').click();
const kallpaWaUrl = decodeURIComponent(await page.evaluate(() => window.lastOpened || ''));
assert.match(kallpaWaUrl, /wa\.me\/51955882306/);
assert.match(kallpaWaUrl, /S\/\s*205/);
assert.match(kallpaWaUrl, /Prueba Adulto Mayor/);
assert.match(kallpaWaUrl, /T[eé]rminos y Condiciones/);

// 5. PERU_HOLIDAYS 2026 & >= 2028 fixed holiday fallback
await checkHolidaysForDate(context, '2026-07-01T12:00:00', [
  { slotId: 'kn-lv', keys: ['2026-07-28', '2026-07-29'] },
]);
await checkHolidaysForDate(context, '2028-07-01T12:00:00', [
  { slotId: 'kn-lv', keys: ['2028-07-28'] },
  { slotId: 'kn-sab', keys: ['2028-07-29'] },
]);

// 6. natacionIntegral 3-month grouping (S/ 750 vs S/ 870, L-S vs Domingo), focus preservation, inert, and per-month trim
await page.locator('[data-tab="natacion"]').click();
await page.waitForSelector('#panel-natacion.active');
await page.locator('#panel-natacion [data-open-wizard="natacionIntegral"]').click();
await page.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
assert.equal(await page.evaluate(() => document.querySelector('.app-viewport')?.inert), true, '.app-viewport must be inert while wizard is open');
await page.locator('[data-wiz-action="start-wizard"]').click();
assert.equal(await page.locator('[data-wiz-cycle]').count(), 4, '3-month integral should show "all" + 3 month pills');
assert.equal(await page.locator('[data-wiz-cycle="all"]').getAttribute('aria-pressed'), 'true');
const integralCycleIds = await page.locator('[data-wiz-cycle]:not([data-wiz-cycle="all"])').evaluateAll(els => els.map(el => el.getAttribute('data-wiz-cycle')));
const integralCycleTexts = await page.locator('[data-wiz-cycle]:not([data-wiz-cycle="all"])').allInnerTexts();
for (let i = 0; i < integralCycleIds.length; i++) {
  const id = integralCycleIds[i];
  const month = Number(id.split('-')[1]);
  const expectedStart = month === 1 ? 7 : 1;
  assert.match(integralCycleTexts[i], new RegExp(`(Inicia el|inici[oó])\\s+${expectedStart}\\b`, 'i'), `Cycle ${id} should start on day ${expectedStart}: ${integralCycleTexts[i]}`);
  if (month === 1) {
    for (let d = 1; d <= 6; d++) {
      assert.equal(await page.locator(`[data-wiz-day="${id}-${String(d).padStart(2, '0')}"]`).count(), 0, `January must not include day ${d}`);
    }
  } else {
    const firstKey = `${id}-01`;
    const firstEl = page.locator(`[data-wiz-day="${firstKey}"]`);
    if (await firstEl.count() > 0) {
      assert.match(await firstEl.innerText(), /INICIO D[IÍ]A 1/i, `Cycle ${id} day 1 should carry start badge`);
    }
  }
}
assert.match(await page.locator('[data-wiz-plan-opt="int-opt1"]').innerText(), /S\/\s*750/);
assert.match(await page.locator('[data-wiz-plan-opt="int-opt2"]').innerText(), /S\/\s*870/);
assert.match(await page.locator('[data-wiz-slot="int-flex"]').innerText(), /Lunes a S[aá]bado/i);
assert.match(await page.locator('[data-wiz-slot="int-dom"]').innerText(), /Domingo/i);
await page.locator('[data-wiz-plan-opt="int-opt2"]').focus();
await page.locator('[data-wiz-plan-opt="int-opt2"]').click();
assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('[data-wiz-plan-opt="int-opt2"]')), true, 'Focus must stay on toggled plan option');
assert.match(await page.locator('#kallpa-wizard-dialog').innerText(), /S\/\s*870/);
await page.locator('[data-wiz-action="select-package-days"]').click();
await page.locator('[data-wiz-plan-opt="int-opt1"]').click();
const trimmedPerMonth = await page.evaluate(() => {
  const counts = {};
  for (const b of document.querySelectorAll('[data-wiz-day][aria-pressed="true"]')) {
    const m = b.dataset.wizDay.slice(0, 7);
    counts[m] = (counts[m] || 0) + 1;
  }
  return Object.values(counts);
});
assert.equal(trimmedPerMonth.length, 3, 'Expected selected days in all 3 months');
assert(trimmedPerMonth.every(c => c <= 8), `Expected <= 8 days per month after toggling 12->8, got ${JSON.stringify(trimmedPerMonth)}`);
await page.locator('[data-wiz-close]').click();
assert.equal(await page.evaluate(() => document.querySelector('.app-viewport')?.inert), false, '.app-viewport.inert must reset on wizard close');

// 6b. Regression: fresh #verano-2026 #sticky-wa-btn without pre-selected card must NOT show 1-month S/ 330 for 2-month 12B pack (must be S/ 600)
const freshVeranoPage = await context.newPage();
try {
  await freshVeranoPage.goto(`${BASE_URL}/#verano-2026`);
  await freshVeranoPage.waitForSelector('#panel-verano-2026.active');
  await freshVeranoPage.locator('#sticky-wa-btn').click();
  await freshVeranoPage.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
  await freshVeranoPage.locator('[data-wiz-action="start-wizard"]').click();
  if (await freshVeranoPage.locator('[data-wiz-cycle="all"]').count() > 0) {
    assert.match(await freshVeranoPage.locator('#wiz-dynamic-price').innerText(), /S\/\s*600/, '2-month 12B pack opened via #sticky-wa-btn must display S/ 600 (not 1-month S/ 330)');
  }
} finally {
  await freshVeranoPage.close();
}

// 7. paddle-openbox sticky WA bar: direct WhatsApp for Paddle Surf vs wizard for OpenBox
await page.locator('[data-tab="paddle-openbox"]').click();
await page.waitForSelector('#panel-paddle-openbox.active');
await page.locator('#panel-paddle-openbox [data-sku="KALLPA-PAD-1S"]').click();
await page.evaluate(() => { window.lastOpened = null; });
await page.locator('#sticky-wa-btn').click();
assert.equal(await page.locator('#kallpa-wizard-backdrop').getAttribute('aria-hidden'), 'true', 'Paddle Surf must NOT open OpenBox wizard');
assert.match(decodeURIComponent(await page.evaluate(() => window.lastOpened || '')), /PADDLE SURF/i);

await page.locator('#panel-paddle-openbox [data-sku="BUNKER-OPENBOX-1M"]').click();
await page.evaluate(() => { window.lastOpened = null; });
await page.locator('#sticky-wa-btn').click();
assert.equal(await page.locator('#kallpa-wizard-backdrop').getAttribute('aria-hidden'), 'false', 'OpenBox must open wizard');
assert.equal(await page.evaluate(() => window.lastOpened), null);
await page.locator('[data-wiz-close]').click();

// 7b. Regression: fresh #paddle-openbox #sticky-wa-btn opens bunkerOpenBox wizard with BUNKER-OPENBOX-1M / S/ 70 (not KALLPA-PAD-1S)
const freshPaddlePage = await context.newPage();
try {
  await freshPaddlePage.addInitScript(() => {
    window.lastOpened = null;
    window.open = (...args) => { window.lastOpened = args[0]; };
  });
  await freshPaddlePage.goto(`${BASE_URL}/#paddle-openbox`);
  await freshPaddlePage.waitForSelector('#panel-paddle-openbox.active');
  await freshPaddlePage.locator('#sticky-wa-btn').click();
  await freshPaddlePage.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
  const wizText = await freshPaddlePage.locator('#kallpa-wizard-dialog').innerText();
  assert.match(wizText, /OpenBox|Gimnasio Libre/i, 'Fresh #paddle-openbox #sticky-wa-btn must open bunkerOpenBox wizard');
  assert.match(wizText, /S\/\s*70/, 'Fresh #paddle-openbox #sticky-wa-btn must carry BUNKER-OPENBOX-1M (S/ 70), not KALLPA-PAD-1S');
  assert.equal(await freshPaddlePage.evaluate(() => window.lastOpened), null);
} finally {
  await freshPaddlePage.close();
}

// 8. Responsive horizontal overflow across 320, 390, 768, 1280, 1440 & Desktop navbar checks
const tabCount = await page.locator('#programas [role=tab]').count();
assert.equal(tabCount, 12, 'Expected 12 main tabs');
for (const width of VIEWPORT_WIDTHS) {
  await page.setViewportSize({ width, height: 900 });
  if (width >= 1280) {
    await checkDesktopNavbarLayout(page, width);
  }
  for (const tab of await page.locator('#programas [role=tab]').all()) {
    await tab.click();
    const key = await tab.getAttribute('data-tab');
    await page.waitForSelector(`#panel-${key}.active`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow ${width} ${key}`);
  }
}

// 9. [data-shortcut-tab] preserves hash on desktop
await page.setViewportSize({ width: 1280, height: 900 });
await page.locator('[data-tab="muay-thai"]').click();
await page.waitForSelector('#panel-muay-thai.active');
await page.locator('.top-shortcut-nav [data-shortcut-tab="verano-2026"][href="#instalaciones-galeria"]').click();
await page.waitForSelector('#panel-verano-2026.active');
assert.equal(await page.evaluate(() => location.hash), '#verano-2026', '[data-shortcut-tab] must preserve #verano-2026 hash');

// 10. Keyboard navigation + goBack + invalid hash resilience
await page.locator('[data-tab=muay-thai]').click();
await page.waitForSelector('#panel-muay-thai.active');
await page.locator('[data-tab=muay-thai]').focus();
await page.keyboard.press('ArrowRight');
await page.waitForSelector('#panel-promociones.active');
await page.goBack();
await page.waitForSelector('#panel-muay-thai.active');
await page.evaluate(() => { location.hash = '"][invalid'; });
await page.waitForTimeout(100);
assert.equal(errors.length, 0, errors.join('\n'));

// 11. /terminos-y-condiciones checks (8 points + zero overflow + zero SVG)
for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
  await page.setViewportSize(vp);
  const res = await page.goto(`${BASE_URL}/terminos-y-condiciones`);
  assert.equal(res?.status(), 200, '/terminos-y-condiciones must return HTTP 200');
  await assertNoSvgOrPush(page, pushCalls);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, `Overflow on /terminos-y-condiciones at ${vp.width}px`);
  const items = await page.locator('main ol li').allInnerTexts();
  assert.equal(items.length, 8, `Expected 8 normative points, got ${items.length}`);
  const joined = items.join(' ');
  assert.match(joined, /no hay devoluci[oó]n/i);
  assert.match(joined, /3 clases de recuperaci[oó]n/i);
  assert.match(joined, /Lentes y Gorra/i);
  assert.match(joined, /puntualidad/i);
  assert.match(joined, /aforo/i);
  assert.match(joined, /reserva su cupo/i);
}

// 11b. Dual-sede enrollment callout & 2 Google Maps iframes
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto(`${BASE_URL}/#ubicacion-mapa`);
await page.waitForSelector('#ubicacion-mapa');
const mapSectionText = await page.locator('#ubicacion-mapa').innerText();
assert.match(mapSectionText, /¿Dudas o consultas\?/i, 'Missing ¿Dudas o consultas? callout');
assert.match(mapSectionText, /Av\.\s*Talara\s*450/i, 'Missing Av. Talara 450 in map section');
assert.match(mapSectionText, /Sede de Matrículas y Gimnasio/i, 'Missing Sede de Matrículas y Gimnasio label');
assert.match(mapSectionText, /Sede de Natación/i, 'Missing Sede de Natación label');
assert.equal(await page.locator('#ubicacion-mapa iframe').count(), 2, 'Expected 2 Google Maps iframes (gym + pool)');

// 11c. All 11 scheduled programs use day 7 for Enero and day 1 for Febrero
const scheduledPrograms = [
  'veranoNinos', 'veranoAdultos', 'natacionIntegral', 'bunkerOx2027',
  'bunkerAtletas', 'bunkerCross', 'bunkerNatacion', 'kallpaNatacion',
  'bunkerGymBox', 'bunkerOpenBox', 'triatlon'
];
for (const programId of scheduledPrograms) {
  await page.evaluate((pid) => {
    window.openKallpaWizard({ programId: pid, initialStep: 1 });
  }, programId);
  await page.waitForSelector('#kallpa-wizard-backdrop[aria-hidden="false"]');
  const janPill = page.locator('[data-wiz-cycle$="-01"]');
  const febPill = page.locator('[data-wiz-cycle$="-02"]');
  if (await janPill.count() > 0) {
    assert.match(await janPill.innerText(), /Inicia el 7 de enero/i, `${programId}: Enero must start on day 7`);
  }
  if (await febPill.count() > 0) {
    const febText = await febPill.innerText();
    assert.match(febText, /Inicia el 1 de febrero/i, `${programId}: Febrero must start on day 1, got: ${febText}`);
    await febPill.click();
    const febId = await febPill.getAttribute('data-wiz-cycle');
    const firstFebKey = `${febId}-01`;
    const slotText = await page.locator('[data-wiz-slot][aria-pressed="true"]').innerText();
    if (/lunes|lun/i.test(slotText)) {
      assert.equal(await page.locator(`[data-wiz-day="${firstFebKey}"]`).count(), 1, `${programId}: ${firstFebKey} must exist for Mon-inclusive slot`);
    }
  }
  await page.locator('[data-wiz-close]').click();
}

// 11d. Rotating Hero Banner Carousel & Peruvian Calendar checks
async function readHeroBanner(pg) {
  return await pg.evaluate(async () => {
    const img = document.getElementById('hero-banner-img');
    if (img && !img.complete) {
      await new Promise((res, rej) => { img.addEventListener('load', res, { once: true }); img.addEventListener('error', rej, { once: true }); });
    }
    return {
      src: img?.getAttribute('src') || '',
      naturalWidth: img?.naturalWidth || 0,
      badge: document.getElementById('seasonal-campaign-badge')?.textContent || '',
      dotsCount: document.querySelectorAll('#banner-carousel-dots .banner-dot-btn').length,
    };
  });
}

// Late Dec & Jan 1–15: Slide 1 = Verano 2027 (priority #1), Slide 2 = Feliz Año Nuevo 2027
for (const nyDate of ['2026-12-31', '2027-01-01']) {
  await page.goto(`${BASE_URL}/?fecha=${nyDate}`);
  await page.waitForSelector('#hero-banner-img');
  const s1 = await readHeroBanner(page);
  assert(s1.src.includes('banner_verano_2027.webp'), `${nyDate} Slide 1 expected banner_verano_2027.webp, got ${s1.src}`);
  assert(s1.naturalWidth > 0, `banner_verano_2027.webp failed to load`);
  assert(s1.dotsCount >= 2, `Expected rotating carousel dots on ${nyDate}`);

  await page.locator('#hero-banner-next').click();
  await page.waitForTimeout(100);
  const s2 = await readHeroBanner(page);
  assert(s2.src.includes('banner_ano_nuevo_2027.webp'), `${nyDate} Slide 2 expected banner_ano_nuevo_2027.webp, got ${s2.src}`);
  assert(s2.naturalWidth > 0, `banner_ano_nuevo_2027.webp failed to load`);
  assert.match(s2.badge, /A[ñn]o Nuevo 2027/i, `${nyDate} Slide 2 badge mismatch: ${s2.badge}`);
}

// Feb 14: Slide 1 = Verano 2027 (Enero y Febrero priority #1), Slide 2 = Amor y la Amistad
await page.goto(`${BASE_URL}/?fecha=2027-02-14`);
await page.waitForSelector('#hero-banner-img');
const feb1 = await readHeroBanner(page);
assert(feb1.src.includes('banner_verano_2027.webp'), `2027-02-14 Slide 1 expected banner_verano_2027.webp, got ${feb1.src}`);
await page.locator('#hero-banner-next').click();
await page.waitForTimeout(100);
const feb2 = await readHeroBanner(page);
assert(feb2.src.includes('banner_02_febrero_amor.webp'), `2027-02-14 Slide 2 expected banner_02_febrero_amor.webp, got ${feb2.src}`);
assert(feb2.naturalWidth > 0, 'banner_02_febrero_amor.webp failed to load');
assert.match(feb2.badge, /Amor y la Amistad|San Valent[ií]n/i, `2027-02-14 Slide 2 badge mismatch: ${feb2.badge}`);

const bannerChecks = [
  { fecha: '2027-03-21', file: 'banner_03_marzo_flores_amarillas.webp', badge: /Flores Amarillas/i, note: /sin descuento/i },
  { fecha: '2027-07-28', file: 'banner_07_julio_fiestas_patrias.webp', badge: /Fiestas Patrias/i, note: /sin descuento/i },
  { fecha: '2027-10-31', file: 'banner_10_octubre_cancion_criolla.webp', badge: /Canci[oó]n Criolla/i, note: /sin descuento/i },
  { fecha: '2027-12-25', file: 'banner_12_diciembre_navidad.webp', badge: /Navidad/i, note: /Navidad/i },
];
for (const chk of bannerChecks) {
  await page.goto(`${BASE_URL}/?fecha=${chk.fecha}`);
  await page.waitForSelector('#hero-banner-img');
  const info = await readHeroBanner(page);
  assert(info.src.includes(chk.file), `Date ${chk.fecha} expected ${chk.file}, got ${info.src}`);
  assert(info.naturalWidth > 0, `Banner ${chk.file} failed to load (naturalWidth=0)`);
  assert.match(info.badge, chk.badge, `Date ${chk.fecha} badge mismatch: ${info.badge}`);
  const noteText = await page.locator('#seasonal-campaign-note').innerText();
  assert.match(noteText, chk.note, `Date ${chk.fecha} note mismatch: ${noteText}`);
}

// Verify March switches swim 2-month cards to habitual x2 pricing (S/ 540 / S/ 660, no PROMO VERANO discount)
await page.goto(`${BASE_URL}/?fecha=2027-03-21#verano-2026`);
await page.waitForSelector('#panel-verano-2026.active [data-flyer="veranoNinos"]');
const marchNinosText = await page.locator('#panel-verano-2026 [data-flyer="veranoNinos"]').innerText();
assert.match(marchNinosText, /S\/\s*160/);
assert.match(marchNinosText, /S\/\s*270/);
assert.match(marchNinosText, /S\/\s*330/);
assert.match(marchNinosText, /S\/\s*540/);
assert.match(marchNinosText, /S\/\s*660/);
assert.doesNotMatch(marchNinosText, /PROMO VERANO/i, 'March must NOT show PROMO VERANO discount badge');

// 12. Service Worker dynamic kallpa-v10+ cache, TikTok lite facade, offline reload, screenshots & installability
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${BASE_URL}/`);
await page.waitForSelector('#tiktok-reels-grid .tiktok-lite-trigger');
assert.equal(await page.locator('#tiktok-reels-grid iframe').count(), 0, 'TikTok iframes must NOT load upfront before click');
assert.equal(await page.locator('#tiktok-reels-grid .tiktok-lite-trigger').count(), 3, 'Expected 3 click-to-play TikTok cover cards');
const tiktokCoversOk = await page.evaluate(async () => {
  const imgs = [...document.querySelectorAll('#tiktok-reels-grid .tiktok-lite-cover')];
  for (const img of imgs) {
    img.loading = 'eager';
    if (!img.complete) {
      await new Promise((res, rej) => { img.addEventListener('load', res, { once: true }); img.addEventListener('error', rej, { once: true }); });
    }
  }
  return imgs.every(img => img.naturalWidth > 0);
});
assert.equal(tiktokCoversOk, true, 'All 3 TikTok WebP cover images must load cleanly');

await page.goto(`${BASE_URL}/#muay-thai`);
await page.evaluate(async () => { await navigator.serviceWorker.ready; await document.fonts.ready; });
await page.waitForFunction(() => !!navigator.serviceWorker.controller);
const cacheNames = await page.evaluate(async () => await caches.keys());
const swCacheName = cacheNames.find(name => /^kallpa-v([1-9]\d+)$/.test(name));
assert(swCacheName, `Expected kallpa-v10+ SW cache, found: ${JSON.stringify(cacheNames)}`);
const cached = await page.evaluate(async name => (await (await caches.open(name)).keys()).map(r => r.url), swCacheName);
assert(cached.some(url => url.endsWith('/wizard.js')));
assert(cached.some(url => url.endsWith('/stylex-generated.css')));

await context.setOffline(true);
await page.reload();
await page.waitForSelector('#panel-muay-thai.active');
await page.locator('#panel-muay-thai img').evaluate(img => img.decode());
assert.equal(await page.locator('#offline-status').isVisible(), true);
await context.setOffline(false);

await page.setViewportSize({ width: 390, height: 844 });
await page.locator('#panel-muay-thai').scrollIntoViewIfNeeded();
await page.screenshot({ path: 'test-results/mobile-muay-thai.png', fullPage: true });
await page.waitForSelector('#install-app');

await page.setViewportSize({ width: 1440, height: 1000 });
await page.goto(`${BASE_URL}/#muay-thai`);
await page.locator('#panel-muay-thai img').evaluate(img => img.decode());
await page.screenshot({ path: 'test-results/desktop-muay-thai.png', fullPage: true });

const client = await context.newCDPSession(page);
const manifest = await client.send('Page.getAppManifest');
const installability = await client.send('Page.getInstallabilityErrors');
assert.equal(manifest.errors.length, 0);
assert.equal(installability.installabilityErrors.length, 0, JSON.stringify(installability));
assert.equal(errors.length, 0, errors.join('\n'));
assert.equal(pushCalls.length, 0);

console.log(JSON.stringify({
  passed: true,
  widths: VIEWPORT_WIDTHS,
  tabs: tabCount,
  swCacheName,
  cachedAssets: cached.length,
  manifestErrors: manifest.errors,
  installabilityErrors: installability.installabilityErrors,
  jsErrors: errors,
  pushApiCalls: pushCalls.length,
}));
await context.close();
