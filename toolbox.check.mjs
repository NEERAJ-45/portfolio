import assert from 'node:assert/strict';

const response = await fetch(process.argv[2] || 'http://127.0.0.1:3077/');
assert.equal(response.status, 200);
const board = (await response.text()).split('id="skills"')[1]?.split('</section>')[0];
assert.ok(board, 'Toolbox remains reachable at #skills');
const modules = board.split('<article').slice(1);
assert.equal(modules.length, 7, 'Every category has its own module');
const labels = modules.flatMap(group => {
  const chips = [...group.matchAll(/<button[^>]*aria-pressed="false"[^>]*>(.*?)<\/button>/gs)];
  assert.ok(chips.length, 'Each module has keyboard-operable chips');
  return chips.map(([,content]) => content.replace(/<[^>]*>/g,'').trim());
});
assert.equal(new Set(labels).size, 37, 'All skills readable before interaction');
assert.ok(labels.includes('certificate-based authentication'));
