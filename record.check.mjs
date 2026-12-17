import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const categories = ['Languages', 'Backend', 'Frontend', 'Data', 'Platform', 'QA & security', 'Practices'];
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const width of [1440, 768, 375, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 1000, reducedMotion: width === 375 ? 'reduce' : 'no-preference' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (/Shader Error|hydration/i.test(m.text())) errors.push(m.text()); });
    const response = await page.goto('http://127.0.0.1:3117', { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(new URL(page.url()).searchParams.has('__record'), false);
    assert.equal(await page.getByRole('navigation', { name: 'Record layout' }).count(), 0);
    assert.equal(await page.getByRole('combobox').count(), 0);
    assert.match(await page.locator('#background h2').innerText(), /Education/i);
    assert.match(await page.locator('#skills h2').innerText(), /Full toolbox/i);
    const edu = (await page.locator('#background').innerText()).replace(/\s+/g, ' ');
    for (const text of ['B.Tech, Computer Science', 'Diploma, Computer Engineering', 'LeetCode', '7.86', '89%', '335']) assert.ok(edu.includes(text), `${width} missing ${text}`);
    const tools = (await page.locator('#skills').innerText()).replace(/\s+/g, ' ').toLowerCase();
    for (const name of categories) assert.ok(tools.includes(name.toLowerCase()), `${width} missing ${name}`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} overflows`);
    assert.ok(await page.locator('#background').isVisible());
    assert.ok(await page.locator('#skills').isVisible());
    await page.keyboard.press('h');
    assert.equal(await page.getByRole('navigation', { name: 'Record layout' }).count(), 0);
    assert.deepEqual(errors, []);
    console.log(width, 'passed');
    await page.close();
  }
} finally { await browser.close(); }
