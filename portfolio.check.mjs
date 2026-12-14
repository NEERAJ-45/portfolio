// Run with `node portfolio.check.mjs` after installing Playwright and starting Next on port 3117.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
try {
  for (const width of [375, 768, 1440]) {
    const page = await browser.newPage({ viewport: {width, height: 900}, hasTouch: width < 1000, reducedMotion: width === 375 ? 'reduce' : 'no-preference' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if(m.text().includes('Shader Error')) errors.push(m.text()); });
    await page.goto('http://127.0.0.1:3117');
    assert.match(await page.locator('h1').innerText(), /Neeraj\s+Surnis/i);
    assert.equal(await page.locator('#projects figure').count(), 4);
    const cards = page.locator('#projects article');
    assert.equal(await cards.count(), 4);
    assert.deepEqual(await page.locator('#projects h3').allInnerTexts(), [
      'RevPay', 'Document Workflow Manager', 'Hustle.ai', 'LMS',
    ]);
    if (width === 1440) {
      const scene = page.locator('canvas');
      await scene.waitFor();
      assert.ok(await scene.evaluate(c => !!c.getContext('webgl2')));
      await page.mouse.move(1200, 350);
      await page.getByRole('button',{name:'Pause motion'}).click();
      await page.getByRole('button',{name:'Resume motion'}).click();
      await page.emulateMedia({reducedMotion:'reduce'});
      await scene.waitFor({state:'detached'});
      assert.ok(await page.locator('h1').isVisible());
      await page.emulateMedia({reducedMotion:'no-preference'});
    }
    await page.getByRole('link', {name:'View projects'}).click();
    assert.equal(await page.locator('#projects a[href*="github.com"]').count(), 4);
    assert.equal(await page.locator('#projects figure:visible').count(), 4);
    await cards.nth(1).scrollIntoViewIfNeeded();
    assert.ok(await page.getByRole('heading',{name:'Document Workflow Manager'}).isVisible());
    const approve = page.getByRole('button',{name:'Approve document'});
    await approve.click();
    await page.getByText('Ready to archive').waitFor();
    if (width === 1440) {
      await cards.nth(2).evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}));
      await page.waitForTimeout(100);
      assert.ok(Math.abs(await cards.nth(2).evaluate(el=>el.getBoundingClientRect().top)) < 4);
    }
    await page.evaluate(()=>scrollTo({top:document.querySelector('.stack').getBoundingClientRect().top+scrollY, behavior:'instant'}));
    await page.waitForTimeout(100);
    const retry = page.getByRole('button',{name:'Retry payment'});
    await retry.click();
    assert.ok(await page.getByText('Duplicate blocked').isVisible());
    await cards.first().getByText('Engineering notes',{exact:true}).click();
    assert.ok(await page.getByText(/Redis Idempotency Keys/i).first().isVisible());
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    let requests = 0;
    await page.route('**/api/contact', route => route.fulfill(++requests === 1 ? {status: 500, json: {error:'Failed'}} : {json:{success:true}}));
    await page.getByLabel('Name',{exact:true}).fill('Test');
    await page.getByLabel('Email',{exact:true}).fill('test@example.com');
    const message = page.getByLabel('Message',{exact:true});
    await message.fill('Hello');
    const send = page.getByRole('button',{name:'Send message'});
    await send.click();
    await page.getByText(/try again/i).waitFor();
    assert.equal(await message.inputValue(),'Hello');
    await send.click();
    await page.getByText(/message sent/i).waitFor();
    assert.equal(await message.inputValue(),'');
    assert.deepEqual(errors, []);
    console.log(width,'passed');
    await page.close();
  }
} finally { await browser.close(); }
