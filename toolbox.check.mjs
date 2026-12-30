import assert from 'node:assert/strict';

const response = await fetch(process.argv[2] || 'http://127.0.0.1:3077/');
assert.equal(response.status, 200);
const board = (await response.text()).split('id="skills"')[1]?.split('</section>')[0];
assert.ok(board, 'Toolbox remains reachable at #skills');
const modules = board.split('<article').slice(1);
const counts = {'Frontend':3, Backend:10, Languages:7, 'Data & Platform':6, 'QA & Security':6, 'Engineering Practices':5};
assert.equal(modules.length, 6, 'Three categories per side');
const stones = [...board.split('<article')[0].matchAll(/data-stone="([a-z]+)"/g)].map(match=>match[1]);
assert.equal(new Set(stones).size, 6, 'Six distinct armor stones');
assert.deepEqual(modules.map(group=>group.match(/data-stone="([a-z]+)"/)?.[1]), stones);
assert.ok(!board.includes('aria-pressed'), 'Chip actions must not latch');
const labels = modules.flatMap(group => {
  const name = group.split('</small>')[1].split('</h3>')[0].replaceAll('&amp;', '&').trim();
  const chips = [...group.matchAll(/<button[^>]*type="button"[^>]*>(.*?)<\/button>/gs)];
  assert.equal(chips.length, counts[name], name);
  return chips.map(([,content]) => content.replace(/<[^>]*>/g,'').trim());
});
assert.equal(new Set(labels).size, 37, 'All skills readable before interaction');
assert.ok(labels.includes('certificate-based authentication'));
const {wirePoints} = await import('./src/app/toolboxWire.ts');
for (const mobile of [true,false]) {
  const lanes = new Set();
  for (let i=0;i<6;i++) {
    const right = i%2===1;
    const edge = mobile ? (right?280:40) : (right?640:360);
    const stone = [mobile ? (right?200:120) : (right?550:450), mobile ? 200-55*Math.floor(i/2) : 250+55*Math.floor(i/2)];
    const item = mobile ? {left:40,right:280} : right ? {left:640,right:970} : {left:30,right:360};
    const points = wirePoints(i,mobile,{...item,y:mobile?400+i*180:100+Math.floor(i/2)*210},...stone);
    assert.equal(points[0][0],edge);
    assert.deepEqual(points.at(-1),stone);
    const lane = points[2][0];
    assert.ok(lane<item.left || lane>item.right, 'Lane stays outside the module');
    lanes.add(lane);
  }
  assert.equal(lanes.size,6,'Independent lanes');
}
