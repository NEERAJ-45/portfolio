import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try {
  for (const width of [1440,768,375,320]) {
    const page=await browser.newPage({viewport:{width,height:840},hasTouch:width<800});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
    await page.goto('http://127.0.0.1:3117/?__variant=metal');
    const picker=page.getByRole('combobox',{name:'Hero shape'});
    const frames=new Set();
    for(const mode of ['metal','ocean','dust']) {
      if(mode!=='metal') {
        if(width<800) await picker.selectOption(mode);
        else await page.keyboard.press('ArrowRight');
      }
      await page.waitForURL(`**/?__variant=${mode}`);
      await page.locator(`.world[data-shape="${mode}"] canvas`).waitFor({timeout:15000});
      if(width<800) await page.touchscreen.tap(width*.52,300);
      else {
        await page.mouse.move(610,310); await page.mouse.down();
        await page.mouse.move(840,350,{steps:8}); await page.mouse.up();
        await page.mouse.click(770,270);
      }
      await page.waitForFunction(()=>document.querySelector('canvas')?.width>1);
      const shot=await page.screenshot({clip:{x:0,y:160,width,height:300}});
      frames.add(shot.toString('base64'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.deepEqual(errors,[]);
    }
    assert.equal(frames.size,3);
    await page.getByRole('button',{name:'Pause motion'}).click();
    await page.getByRole('button',{name:'Resume motion'}).click();
    await page.locator(`.world[data-shape="dust"] canvas`).waitFor({timeout:15000});
    await page.locator('h1').click();
    await page.keyboard.press('h');
    await page.getByRole('button',{name:'Show picker'}).waitFor();
    await page.keyboard.press('h');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('.world canvas').waitFor();
    await page.getByRole('button',{name:'Pause motion'}).waitFor({state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log(width,'passed'); await page.close();
  }
} finally {await browser.close();}
