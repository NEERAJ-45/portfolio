import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try {
  for (const width of [1440,768,375,320]) {
    const page=await browser.newPage({viewport:{width,height:840},hasTouch:width<800});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
    await page.goto('http://127.0.0.1:3117/');
    await page.locator('.world[data-shape="ocean"] canvas').waitFor({timeout:15000});
    assert.equal(new URL(page.url()).searchParams.has('__variant'),false);
    assert.equal(await page.getByRole('combobox').count(),0);
    assert.equal(await page.getByRole('button',{name:/Liquid Metal|Digital Ocean|Cosmic Dust/}).count(),0);
    if(width<800) await page.touchscreen.tap(width*.52,300);
    else {
      await page.mouse.move(610,310); await page.mouse.down();
      await page.mouse.move(840,350,{steps:8}); await page.mouse.up();
      await page.mouse.click(770,270);
    }
    await page.waitForFunction(()=>document.querySelector('canvas')?.width>1);
    await page.keyboard.press('h');
    assert.equal(await page.getByRole('button',{name:/picker/i}).count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.getByRole('button',{name:'Pause motion'}).click();
    await page.getByRole('button',{name:'Resume motion'}).click();
    await page.locator('h1').click();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('.world[data-shape="ocean"] canvas').waitFor();
    await page.getByRole('button',{name:'Pause motion'}).waitFor({state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log(width,'passed'); await page.close();
  }
} finally {await browser.close();}
