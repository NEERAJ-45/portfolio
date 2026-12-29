import assert from 'node:assert/strict';
import {flightAt, brainGeometry, brainSamples} from './src/app/educationScene.ts';

const brain = brainGeometry();
brain.computeBoundingSphere();
assert.ok(brain.boundingSphere.radius < 2, 'Brain fits the camera at rest');
const samples = brainSamples(brain,335);
assert.ok(samples.some(({x,y})=>Math.abs(x)<.035 && y>.6), 'Cortex spans the upper midline');
for (const side of [-1,1]) {
  assert.ok(samples.filter(point=>side*point.x>.1).length>100, 'Galaxy draws particles from both hemispheres');
}
brain.dispose();

// Every chapter should settle before its successor starts, even on reverse scroll.
for (const [index, key] of ['assembly','travel','brain','collapse'].entries()) {
  const end = Math.min(index+.5,3);
  assert.equal(flightAt(end)[key],1);
  assert.equal(flightAt(Math.max(0,index-.5))[key],0);
}
assert.equal(flightAt(1.5).galaxy,1);
assert.equal(flightAt(2.5).galaxy,0);
assert.ok(Math.abs(flightAt(2).galaxy-.5)<.001);

const response = await fetch(process.argv[2] || 'http://127.0.0.1:3077/');
assert.equal(response.status, 200);
const html = (await response.text()).split('id="background"')[1].split('</section>')[0];
const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
assert.match(text, /Diploma, Computer Engineering.*89%.*B.Tech, Computer Science.*7\.86.*LeetCode.*335/);
assert.match(text, /LESP, Kupwad.*DKTE, Ichalkaranji.*76% acceptance/);
assert.equal(html.match(/<canvas aria-hidden="true"/g)?.length, 1, 'Decorative scene must be hidden from screen readers');
for (const [level, count] of [['Easy',121], ['Medium',184], ['Hard',30]]) {
  const group = html.split(`data-level="${level}"`)[1]?.split('</g>')[0];
  assert.equal(group?.match(/<circle /g)?.length, count, level);
}
