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
    await button('Previous project').click();
    await page.getByRole('heading',{name:'LMS'}).waitFor();
    await button('Next project').click();
    await page.getByRole('heading',{name:'RevPay'}).waitFor();
    await page.keyboard.press('ArrowRight');
    await page.waitForURL('**/ideas?__variant=playground');
    const card = button('Open RevPay');
    if(width<600) await card.tap(); else await card.click();
    await page.getByRole('dialog').getByRole('link',{name:/GitHub/}).waitFor();
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowRight');
    await page.waitForURL('**/ideas?__variant=stack');
    await page.reload();
    const stack = page.getByRole('region',{name:'Cinematic Stack'});
    await stack.focus();
    await page.keyboard.press('PageDown');
    await page.waitForFunction(()=>document.querySelector('[aria-label="Cinematic Stack"]').scrollTop>0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    console.log(width,'passed');
    await page.close();
  }
} finally { await browser.close(); }
