import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const variants = ['currents', 'kit', 'signal'];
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
    const picker = page.getByRole('navigation', { name: 'Record layout' });
    await picker.waitFor();
    if (width < 760) assert.equal(await page.getByRole('combobox').inputValue(), 'currents');
    else assert.equal(await page.getByRole('button', { name: 'Currents' }).getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('#background h2').innerText(), /Education/i);
    assert.match(await page.locator('#skills h2').innerText(), /Full toolbox/i);

    if (width < 760) {
      const box = async locator => locator.evaluate(el => { const b = el.getBoundingClientRect(); return { top: b.top, bottom: b.bottom }; });
      const pickerBox = await box(picker);
      const headingBox = await box(page.locator('#background h2'));
      assert.ok(pickerBox.bottom <= headingBox.top + 1, `picker overlaps heading at ${width}`);
    }

    for (const variant of variants) {
      if (width < 760) {
        await page.getByRole('combobox').selectOption(variant);
      } else {
        await page.getByRole('button', { name: variant === 'currents' ? 'Currents' : variant === 'kit' ? 'Field Kit' : 'Signal Map' }).click();
      }
      await page.waitForURL(new RegExp(`__record=${variant}`));
      await page.waitForTimeout(150);
      const edu = (await page.locator('#background').innerText()).replace(/\s+/g, ' ');
      for (const text of ['B.Tech, Computer Science', 'Diploma, Computer Engineering', 'LeetCode', '7.86', '89%', '335']) assert.ok(edu.includes(text), `${variant}${width} missing ${text}`);
      const tools = (await page.locator('#skills').innerText()).replace(/\s+/g, ' ').toLowerCase();
      for (const name of categories) assert.ok(tools.includes(name.toLowerCase()), `${variant}${width} missing ${name}`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${variant}${width} overflows`);
      assert.ok(await page.locator('#background').isVisible());
      assert.ok(await page.locator('#skills').isVisible());
    }

    await page.keyboard.press('h');
    assert.equal(await (width < 760 ? page.getByRole('combobox') : page.getByRole('button', { name: 'Currents' })).count(), 0);
    await page.keyboard.press('h');
    assert.equal(await (width < 760 ? page.getByRole('combobox') : page.getByRole('button', { name: 'Currents' })).count(), 1);

    if (width >= 760) {
      await page.getByRole('button', { name: 'Signal Map' }).focus();
      await page.keyboard.press('ArrowDown');
      await page.waitForURL(/__record=currents/);
      if (width < 760) assert.equal(await page.getByRole('combobox').inputValue(), 'currents');
    else assert.equal(await page.getByRole('button', { name: 'Currents' }).getAttribute('aria-pressed'), 'true');
    }

    assert.deepEqual(errors, []);
    console.log(width, 'passed');
    await page.close();
  }
} finally { await browser.close(); }
