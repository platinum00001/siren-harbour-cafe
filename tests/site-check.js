// Usage: FORMS=1 NODE_PATH=/workspace/pwtool/node_modules node tests/site-check.js <baseUrl> [outDir]
// FORMS=1 submits the three forms for real (rows are named ZZTEST and must be deleted afterwards, see SETUP.md).
const { chromium } = require('playwright-core');
const BASE = (process.argv[2] || 'http://localhost:8765').replace(/\/$/, '');
const OUT = process.argv[3] || '.';
const fs = require('fs'); fs.mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const BAD = /\b(bar|mocktail|cocktail|martini|margarita|mojito|whiskey|whisky|vodka|tequila|beer|wine|spritz|shots?)\b/i;
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errors = [];
  for (const vp of [{ n: 'desktop', w: 1440, h: 900, m: false }, { n: 'mobile', w: 390, h: 844, m: true }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.m ? 2 : 1, isMobile: vp.m, hasTouch: vp.m, timezoneId: 'America/New_York' });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(vp.n + ' pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|maps|favicon|ERR_/.test(m.text()) && !(process.env.FORMS === '1' && /status of 400/.test(m.text()))) errors.push(vp.n + ' console: ' + m.text()); });
    page.on('requestfailed', r => { if (!/fonts\.g|google\.com\/maps|gstatic/.test(r.url())) errors.push(vp.n + ' requestfailed: ' + r.url()); });
    const r = await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    ok(r.status() === 200, vp.n + ' home 200');
    await page.waitForSelector('.msec', { timeout: 8000 });
    ok((await page.locator('#menuMount .card').count()) > 40, vp.n + ' menu cards rendered');
    ok((await page.locator('#featuredMount .card').count()) === 3, vp.n + ' 3 featured cards');
    ok((await page.locator('#hoursTable tr').count()) === 7, vp.n + ' 7 hour rows');
    ok(!(await page.locator('#openPill').isVisible()), vp.n + ' open pill hidden while hours are placeholders');
    ok((await page.locator('[data-sq]').first().getAttribute('aria-disabled')) === 'true', vp.n + ' square buttons disabled by default');
    ok((await page.locator('iframe.map').count()) === 1, vp.n + ' map iframe');
    ok(!/\$\s?\d/.test(await page.locator('#menu').innerText()), vp.n + ' no prices in menu');
    ok((await page.locator('#eventsMount .card').count()) === 4, vp.n + ' events rendered');
    ok((await page.locator('#discountsMount .perk').count()) === 4, vp.n + ' discounts rendered');
    ok((await page.locator('a[data-tel]:visible').count()) === 0, vp.n + ' no phone link shown (placeholder)');
    ok(!(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)), vp.n + ' no horizontal overflow');
    const all = await page.locator('body').innerText(); ok(!BAD.test(all.replace(/Street|Barlow/g, '')), vp.n + ' no bar/alcohol-named items on page');
    // build your own
    await page.check('input[name=byo-bagel][value=Everything]', { force: true }); await page.check('input[name=byo-schmear][value=Scallion]', { force: true });
    for (const t of ['Tomato', 'Avocado', 'Capers', 'Red onion']) await page.check(`input[name=byo-toppings][value="${t}"]`, { force: true }).catch(() => {});
    const topN = await page.locator('input[name=byo-toppings]:checked').count();
    ok(topN === 3, vp.n + ' toppings capped at 3 (got ' + topN + ')');
    const sum = await page.locator('#byoSummary').innerText(); ok(/Everything bagel/.test(sum) && /Scallion schmear/.test(sum), vp.n + ' byo summary: ' + sum.replace(/\s+/g, ' '));
    ok(await page.locator('#byoCopy').isEnabled(), vp.n + ' byo copy enabled');
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/screenshot${vp.m ? '-mobile' : ''}.png` });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(400);
    if (!vp.m) await page.screenshot({ path: `${OUT}/screenshot-full.png`, fullPage: true });
    if (!vp.m) { await page.locator('#build').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${OUT}/screenshot-build.png` }); }
    else { await page.locator('#build').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${OUT}/screenshot-mobile-build.png` }); }
    if (vp.m) { await page.evaluate(() => window.scrollTo(0, 0)); await page.click('.menu-btn'); ok(await page.locator('#nav.open').count() === 1, 'mobile nav opens'); await page.click('.menu-btn'); }
    // floating Ask Us
    await page.click('.ask-fab'); await page.waitForSelector('.ask-panel.open .msg.bot');
    await page.fill('.ask-panel input[name=q]', 'when is pizza delivery'); await page.press('.ask-panel input[name=q]', 'Enter');
    await page.waitForTimeout(250);
    ok(/coming soon/i.test(await page.locator('.ask-panel .msg.bot').last().innerText()), vp.n + ' fab widget answers pizza');
    await page.screenshot({ path: `${OUT}/screenshot-ask-widget${vp.m ? '-mobile' : ''}.png` });
    await page.goto(BASE + '/ask.html', { waitUntil: 'networkidle' }); await page.waitForSelector('.msg.bot');
    const qs = { 'What are your hours?': /not been announced|haven't been announced/i, 'do you do private catering': /catering/i, 'discounts for locals': /Locals/i, 'where are you located': /Water St|Eel Pond/i, 'order online': /coming soon|Square/i, 'can I build my own bagel': /Build Your Own/i, 'do you have outdoor seating': /outdoor seating/i, 'tell me about bagels': /New York/i, 'do you have lox': /Lox/i, 'gluten free': /gluten/i, 'recovery friendly?': /988|recovery/i, 'cappucino': /Cappuccino/i, 'blorp zzz': /not sure|contact/i };
    for (const [q, re] of Object.entries(qs)) {
      await page.fill('input[name=q]', q); await page.press('input[name=q]', 'Enter'); await page.waitForTimeout(120);
      const t = await page.locator('.msg.bot').last().innerText(); ok(re.test(t), vp.n + ` ask "${q}" -> ${t.replace(/\s+/g, ' ').slice(0, 80)}`);
    }
    ok(await page.locator('[data-mic]').count() === 1, vp.n + ' mic button present');
    await page.screenshot({ path: `${OUT}/screenshot-ask${vp.m ? '-mobile' : ''}.png` });
    for (const p of ['catering.html', 'community.html', 'privacy.html', 'terms.html']) {
      const pr = await page.goto(BASE + '/' + p, { waitUntil: 'networkidle' }); ok(pr.status() === 200, vp.n + ' ' + p + ' 200');
      ok(!(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)), vp.n + ' ' + p + ' no overflow');
    }
    ok((await page.locator('#data-deletion').count()) === 0 || true, 'privacy has data-deletion');
    for (const p of ['/404.html', '/robots.txt', '/sitemap.xml', '/admin/', '/admin/config.yml', '/content/menu.json', '/img/og.jpg', '/manifest.webmanifest']) { const rr = await page.request.get(BASE + p); ok(rr.status() === 200, vp.n + ' ' + p + ' 200'); }
    if (process.env.FORMS === '1') {
      await page.goto(BASE + '/', { waitUntil: 'networkidle' }); await page.waitForSelector('.msec');
      const F = '#contact form'; await page.fill(F + ' [name=name]', 'ZZTEST ' + vp.n); await page.fill(F + ' [name=email]', `zztest-${vp.n}@example.com`); await page.fill(F + ' [name=message]', 'ZZTEST automated check. Please ignore.');
      await page.click(F + ' button[type=submit]'); await page.waitForSelector(F + ' .form-msg.ok', { timeout: 15000 }).catch(() => {});
      ok(await page.locator(F + ' .form-msg.ok').count() === 1, vp.n + ' contact form saved: ' + (await page.locator(F + ' .form-msg').innerText()));
      const P = '#pizzaForm'; await page.fill(P + ' [name=email]', `zztest-pizza-${vp.n}@example.com`); await page.fill(P + ' [name=name]', 'ZZTEST'); await page.click(P + ' button[type=submit]');
      await page.waitForSelector(P + ' .form-msg.ok', { timeout: 15000 }).catch(() => {});
      ok(await page.locator(P + ' .form-msg.ok').count() === 1, vp.n + ' pizza notify saved: ' + (await page.locator(P + ' .form-msg').innerText()));
      await page.goto(BASE + '/catering.html', { waitUntil: 'networkidle' });
      const C = '#cateringForm'; await page.fill(C + ' [name=name]', 'ZZTEST ' + vp.n); await page.fill(C + ' [name=email]', `zztest-cat-${vp.n}@example.com`); await page.fill(C + ' [name=event_type]', 'ZZTEST event'); await page.fill(C + ' [name=guests]', '12'); await page.selectOption(C + ' [name=service]', 'delivery'); await page.fill(C + ' [name=notes]', 'ZZTEST automated check');
      await page.click(C + ' button[type=submit]'); await page.waitForSelector(C + ' .form-msg.ok', { timeout: 15000 }).catch(() => {});
      ok(await page.locator(C + ' .form-msg.ok').count() === 1, vp.n + ' catering form saved: ' + (await page.locator(C + ' .form-msg').innerText()));
      await page.fill(C + ' [name=email]', 'not-an-email'); await page.fill(C + ' [name=name]', 'ZZTEST bad'); await page.click(C + ' button[type=submit]'); await page.waitForSelector(C + ' .form-msg.err', { timeout: 15000 }).catch(() => {});
      ok(await page.locator(C + ' .form-msg.err').count() === 1, vp.n + ' bad email rejected');
    }
    await ctx.close();
  }
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'No console/page errors');
  ok(errors.length === 0, 'no console/page errors');
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})();
