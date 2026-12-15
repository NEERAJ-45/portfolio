import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const width of [1440,375,320]) {
    const page = await browser.newPage({viewport:{width,height:840},hasTouch:width<600,reducedMotion:width===320?'reduce':'no-preference'});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    const response = await page.goto('http://127.0.0.1:3117/ideas?__variant=reel');
    assert.equal(response.status(),200);
    const button = name=>page.getByRole('button',{name,exact:true});
    const reel = page.locator('[aria-live="polite"]');
    assert.equal(await reel.getByRole('heading').textContent(),'RevPay');
    for (const [direction,name,counter] of [
      ['Previous','HustleAI','03 / 03'],
      ['Next','RevPay','01 / 03'],
      ['Next','ProdigyOS','02 / 03'],
      ['Next','HustleAI','03 / 03'],
      ['Next','RevPay','01 / 03'],
    ]) {
      await button(`${direction} project`).click();
      assert.equal(await reel.getByRole('heading').textContent(),name);
      assert.equal(await reel.locator('small').textContent(),counter);
    }
    await page.keyboard.press('ArrowRight');
    await page.waitForURL('**/ideas?__variant=playground');
    for (const [name,repo] of [['RevPay','RevPay-Distributed-Payment-System'],['ProdigyOS','ProdigyOS'],['HustleAI','Hustle.ai']]) {
      const card = button(`Open ${name}`);
      if(width<600) await card.tap(); else await card.click();
      const dialog = page.getByRole('dialog',{name,exact:true});
      assert.equal(await dialog.getByRole('link',{name:/GitHub/}).getAttribute('href'),`https://github.com/NEERAJ-45/${repo}`);
      await page.keyboard.press('Escape');
    }
    await page.keyboard.press('ArrowRight');
    await page.waitForURL('**/ideas?__variant=stack');
    await page.reload();
    const stack = page.getByRole('region',{name:'Cinematic Stack'});
    assert.deepEqual(await stack.getByRole('heading').allTextContents(),['RevPay','ProdigyOS','HustleAI']);
    assert.deepEqual(await stack.locator('article div > div > small').allTextContents(),['01 / 03','02 / 03','03 / 03']);
    await stack.focus();
    await page.keyboard.press('PageDown');
    await page.waitForFunction(()=>document.querySelector('[aria-label="Cinematic Stack"]').scrollTop>0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    console.log(width,'passed');
    await page.close();
  }
} finally { await browser.close(); }
