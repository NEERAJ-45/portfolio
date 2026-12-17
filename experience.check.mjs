import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const URL = 'http://127.0.0.1:3117';
const planetColors = ['#72adff', '#5fe0a0', '#ffcf5c'];

const waitForOpacity = (planet, expected) => planet.locator('span').evaluate((el, expected) => new Promise((resolve, reject) => {
  const start = performance.now();
  const check = () => {
    if (getComputedStyle(el).opacity === expected) return resolve(true);
    if (performance.now() - start > 3000) return reject(new Error(`opacity stayed ${getComputedStyle(el).opacity}`));
    requestAnimationFrame(check);
  };
  check();
}), expected);

const readAngle = page => page.evaluate(() => {
  const planets = [...document.querySelectorAll('#journey button[aria-controls="experience-detail"]')];
  const orbit = planets[0]?.parentElement;
  if (!planets[0] || !orbit) throw new Error('orbit missing');
  const size = planets[0].offsetWidth;
  const rx = Math.max(0, orbit.clientWidth / 2 - size / 2 - 8);
  const ry = Math.max(0, orbit.clientHeight / 2 - size / 2 - 8);
  const match = planets[0].style.transform.match(/translate3d\((-?[\d.]+)px, (-?[\d.]+)px/);
  if (!match) throw new Error('transform missing');
  return Math.atan2(Number(match[1]) / rx, -Number(match[2]) / ry) * 180 / Math.PI;
});

const turn = (from, to) => ((to - from + 540) % 360) - 180;

const centerOf = async (page, locator) => {
  await locator.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
  await page.waitForTimeout(800);
  return locator.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
};

const emptyPath = page => page.evaluate(() => {
  const planets = [...document.querySelectorAll('#journey button[aria-controls="experience-detail"]')];
  const orbit = planets[0]?.parentElement;
  if (!orbit) return null;
  const rect = orbit.getBoundingClientRect();
  for (const fy of [.5, .35, .65, .25, .75]) {
    const y = rect.top + rect.height * fy;
    let best = null;
    let run = null;
    for (let x = rect.left + rect.width * .12; x <= rect.right - rect.width * .12; x += 8) {
      if (document.elementFromPoint(x, y) === orbit) {
        if (!run) run = { start: x, end: x };
        else run.end = x;
        if (!best || run.end - run.start > best.end - best.start) best = { ...run };
      } else run = null;
    }
    if (best && best.end - best.start >= 100) return { x1: best.start, x2: best.end, y };
  }
  return null;
});

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const width of [1440, 768, 375, 320]) {
    const mobile = width < 860;
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch: mobile,
      reducedMotion: width === 375 ? 'reduce' : 'no-preference',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const response = await page.goto(URL, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);

    const planets = page.locator('#journey button[aria-controls="experience-detail"]');
    const card = page.locator('#experience-detail');
    assert.equal(await planets.count(), 3);
    assert.match(await planets.nth(0).getAttribute('aria-label'), /Maximus Infoware/);
    assert.match(await planets.nth(1).getAttribute('aria-label'), /Sainisoft Infotech/);
    assert.match(await planets.nth(2).getAttribute('aria-label'), /Tiyara Innovations/);

    const colors = [];
    for (let index = 0; index < 3; index++) {
      const style = await planets.nth(index).evaluate(el => {
        const css = getComputedStyle(el);
        return {
          color: css.getPropertyValue('--planet').trim().toLowerCase(),
          background: css.backgroundImage,
          shadow: css.boxShadow,
        };
      });
      assert.equal(style.color, planetColors[index], `planet ${index} color`);
      colors.push(style);
    }
    assert.equal(new Set(colors.map(style => style.background)).size, 3, 'planet gradients should differ');
    assert.equal(new Set(colors.map(style => style.shadow)).size, 3, 'planet glows should differ');

    assert.equal(await planets.nth(0).getAttribute('aria-pressed'), 'true');
    assert.match(await card.innerText(), /Maximus Infoware/);
    assert.match(await card.innerText(), /Dec 2025 – Present/i);
    assert.equal(await planets.nth(0).locator('span').evaluate(el => getComputedStyle(el).opacity), '1');
    assert.equal(await planets.nth(1).locator('span').evaluate(el => getComputedStyle(el).opacity), '0');

    if (mobile) {
      const point = await centerOf(page, planets.nth(1));
      await page.touchscreen.tap(point.x, point.y);
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(1).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Sainisoft Infotech/);
      await waitForOpacity(planets.nth(1), '1');
    } else {
      const point = await centerOf(page, planets.nth(1));
      await page.mouse.move(point.x, point.y);
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(1).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Sainisoft Infotech/);
      await waitForOpacity(planets.nth(1), '1');
      await planets.nth(2).focus();
      await page.waitForTimeout(250);
      assert.equal(await planets.nth(2).getAttribute('aria-pressed'), 'true');
      assert.match(await card.innerText(), /Tiyara Innovations/);
    }

    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} overflows`);
    assert.deepEqual(errors, []);
    console.log(width, 'passed');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const planets = page.locator('#journey button[aria-controls="experience-detail"]');
    const card = page.locator('#experience-detail');
    const sectionTop = await page.locator('#journey').evaluate(el => el.getBoundingClientRect().top + scrollY);
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), sectionTop - 60);
    await page.waitForTimeout(1200);

    const first = await readAngle(page);
    await page.waitForTimeout(800);
    const idleDelta = turn(first, await readAngle(page));
    assert.ok(idleDelta > 3 && idleDelta < 18, `idle auto-spin should advance clockwise: ${idleDelta}`);
    const second = await readAngle(page);
    await page.waitForTimeout(400);
    const secondDelta = turn(second, await readAngle(page));
    assert.ok(secondDelta > 1.5, `auto-spin should keep advancing: ${secondDelta}`);
    assert.equal(await planets.nth(0).getAttribute('aria-pressed'), 'true');
    assert.match(await card.innerText(), /Maximus Infoware/);

    const path = await emptyPath(page);
    assert.ok(path, 'empty orbit path should exist');
    const beforeCursor = await readAngle(page);
    await page.mouse.move(path.x1, path.y);
    await page.mouse.move(path.x2, path.y, { steps: 15 });
    await page.waitForTimeout(700);
    const cursorDelta = turn(beforeCursor, await readAngle(page));
    assert.ok(cursorDelta > idleDelta + 10, `cursor should add spin beyond auto-spin: ${cursorDelta}`);
    assert.equal(await planets.nth(0).getAttribute('aria-pressed'), 'true');
    assert.match(await card.innerText(), /Maximus Infoware/);
    assert.deepEqual(errors, []);
    console.log('auto-spin and cursor boost passed');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const planets = page.locator('#journey button[aria-controls="experience-detail"]');
    const card = page.locator('#experience-detail');
    const sectionTop = await page.locator('#journey').evaluate(el => el.getBoundingClientRect().top + scrollY);
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), sectionTop - 900 * 0.6);
    await page.waitForTimeout(1200);

    const beforeScroll = await readAngle(page);
    await page.evaluate(() => scrollBy({ top: 320, behavior: 'instant' }));
    await page.waitForTimeout(1000);
    const downDelta = turn(beforeScroll, await readAngle(page));
    assert.ok(downDelta > 20, `scrolling down should advance the orbit: ${downDelta}`);

    await page.waitForTimeout(300);
    const beforeUp = await readAngle(page);
    await page.evaluate(() => scrollBy({ top: -240, behavior: 'instant' }));
    await page.waitForTimeout(1000);
    const upDelta = turn(beforeUp, await readAngle(page));
    assert.ok(upDelta < 0, `scrolling up should reduce the orbit angle: ${upDelta}`);
    assert.equal(await planets.nth(0).getAttribute('aria-pressed'), 'true');
    assert.match(await card.innerText(), /Maximus Infoware/);

    await planets.nth(1).focus();
    await page.waitForTimeout(700);
    const frozen = await planets.nth(0).evaluate(el => el.style.transform);
    await page.evaluate(() => scrollBy({ top: 300, behavior: 'instant' }));
    await page.waitForTimeout(700);
    assert.equal(await planets.nth(0).evaluate(el => el.style.transform), frozen, 'focus should pause the orbit');
    await page.evaluate(() => { document.activeElement?.blur?.(); });
    await page.waitForTimeout(1000);
    assert.notEqual(await planets.nth(0).evaluate(el => el.style.transform), frozen, 'blur should resume eased orbit movement');

    await page.getByRole('button', { name: 'Pause motion' }).click();
    await page.waitForTimeout(150);
    const paused = await planets.nth(0).evaluate(el => el.style.transform);
    await page.evaluate(() => scrollBy({ top: 280, behavior: 'instant' }));
    await page.waitForTimeout(700);
    assert.equal(await planets.nth(0).evaluate(el => el.style.transform), paused, 'global pause should pause the orbit');
    await page.getByRole('button', { name: 'Resume motion' }).click();
    await page.waitForTimeout(1000);
    assert.notEqual(await planets.nth(0).evaluate(el => el.style.transform), paused, 'global resume should restart orbit movement');
    assert.deepEqual(errors, []);
    console.log('scroll and pause motion passed');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const planets = page.locator('#journey button[aria-controls="experience-detail"]');
    const card = page.locator('#experience-detail');
    const sectionTop = await page.locator('#journey').evaluate(el => el.getBoundingClientRect().top + scrollY);
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), sectionTop - 900 * 0.6);
    await page.waitForTimeout(500);
    const fixed = await planets.nth(0).evaluate(el => el.style.transform);
    await page.waitForTimeout(500);
    assert.equal(await planets.nth(0).evaluate(el => el.style.transform), fixed, 'reduced motion should not auto-spin');
    await page.evaluate(() => scrollBy({ top: 500, behavior: 'instant' }));
    await page.waitForTimeout(700);
    assert.equal(await planets.nth(0).evaluate(el => el.style.transform), fixed, 'reduced motion should not rotate');
    await planets.nth(1).focus();
    await page.waitForTimeout(250);
    assert.equal(await planets.nth(1).getAttribute('aria-pressed'), 'true');
    assert.match(await card.innerText(), /Sainisoft Infotech/);
    assert.deepEqual(errors, []);
    console.log('reduced motion passed');
    await page.close();
  }
} finally {
  await browser.close();
}
