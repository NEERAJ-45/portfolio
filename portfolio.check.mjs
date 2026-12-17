// Run with `node portfolio.check.mjs` after installing Playwright and starting Next on port 3117.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
try {
  for (const width of [375, 768, 1366, 1440]) {
    const page = await browser.newPage({ viewport: {width, height: width===1366 ? 768 : 900}, hasTouch: width < 1000, reducedMotion: width === 375 ? 'reduce' : 'no-preference' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if(m.text().includes('Shader Error')) errors.push(m.text()); });
    const response=await page.goto('http://127.0.0.1:3117');
    assert.equal(response.status(),200);
    assert.match(await page.locator('h1').innerText(), /Neeraj\s+Surnis/i);
    const cards = page.locator('#projects article');
    assert.equal(await cards.count(), 3);
    assert.deepEqual(await page.locator('#projects h3').allInnerTexts(), [
      'RevPay', 'ProdigyOS', 'HustleAI',
    ]);
    const backgrounds = await page.evaluate(() => {
      const rgb = el => getComputedStyle(el).backgroundColor;
      return {
        cards: [...document.querySelectorAll('#projects .stack-card')].map(rgb),
        journey: rgb(document.querySelector('#journey')),
        currents: rgb(document.querySelector('#background').parentElement),
        contact: rgb(document.querySelector('#contact')),
        footer: rgb(document.querySelector('footer')),
      };
    });
    for (const [name, value] of Object.entries(backgrounds)) {
      const values = Array.isArray(value) ? value : [value];
      assert.ok(values.every(v => v === 'rgb(14, 16, 15)'), `${name} background mismatch: ${values.join(', ')}`);
    }
    if (width === 1440) {
      const scene = page.locator('canvas');
      await scene.waitFor();
      assert.ok(await scene.evaluate(c => !!c.getContext('webgl2')));
      await page.mouse.move(1200, 350);
      await page.getByRole('button',{name:'Pause motion'}).click();
      await page.getByRole('button',{name:'Resume motion'}).click();
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.getByRole('button',{name:'Pause motion'}).waitFor({state:'hidden'});
      await scene.waitFor();
      assert.ok(await page.locator('h1').isVisible());
      await page.emulateMedia({reducedMotion:'no-preference'});
    }
    await page.getByRole('link', {name:'View projects'}).click();
    assert.equal(await page.locator('#projects a[href*="github.com"]').count(), 3);
    await page.evaluate(()=>document.fonts.ready);
    for(const [i,name] of ['Transaction Rush','Memory Grid','Match Engine'].entries()) {
      const card=cards.nth(i);
      await card.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}));
      if(width>800) assert.ok(Math.abs(await card.evaluate(el=>el.getBoundingClientRect().top))<4);
      const game=card.getByRole('group',{name});
      const play=async name=>{
        const b=game.getByRole('button',{name,exact:true});
        if(width<800) await b.tap(); else await b.click();
      };
      const position=()=>card.evaluate(el=>el.querySelector('p').getBoundingClientRect().top-el.getBoundingClientRect().top);
      const before=await position();
      await play('Play');
      if(i===1){
        const tiles=game.locator('.keypad button');
        assert.equal(await tiles.count(),9);
        const digits=[];
        for(let step=1;step<=3;step++){
          await game.getByText(`Watch ${step} / 3`,{exact:true}).waitFor();
          digits.push(await game.locator('.keypad .lit').innerText());
        }
        await game.getByText('Your turn').waitFor();
        for(const digit of digits) await play(digit);
        await game.getByText('Score 1').waitFor();
        await game.getByText('Watch 1 / 4').waitFor();
        await game.getByText('Your turn').waitFor();
        await play(digits[0]==='1'?'2':'1');
      }else{
        const lanes=game.locator('.lanes button');
        assert.equal(await lanes.count(),3);
        await play('Pause');
        await play('Resume');
        for(let turn=1;turn<=6;turn++){
          await game.getByText(`Wave ${turn} / 6`,{exact:true}).waitFor();
          const labels=await game.locator('.drop').allInnerTexts();
          const target=i===0?['INR','USD','EUR'].indexOf(labels[0]):labels.findIndex(label=>['Java','Kafka','Redis'].includes(label));
          assert.ok(target>=0);
          if(width<800) await lanes.nth(target).tap();
          else await lanes.nth(target).click();
          assert.equal(await lanes.nth(target).getAttribute('aria-pressed'),'true');
        }
        await game.getByText('Score 6').waitFor();
      }
      assert.equal(await position(),before);
      await play('Replay');
      await game.getByText('Score 0').waitFor();
      assert.equal(await position(),before);
      assert.ok(await game.evaluate(el=>el.scrollHeight<=el.clientHeight+1 && el.scrollWidth<=el.clientWidth+1));
    }
    await page.evaluate(()=>scrollTo({top:document.querySelector('.stack').getBoundingClientRect().top+scrollY, behavior:'instant'}));
    await cards.first().getByText('Engineering notes',{exact:true}).click();
    assert.ok(await page.getByText(/no second wallet call/i).first().isVisible());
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
