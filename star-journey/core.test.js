// node --test star-journey/core.test.js
const test = require('node:test'), assert = require('node:assert');
const C = require('./core.js');

test('全ステージが解けて、星のかけらは 別の道にあり、歩数のきまりの中で取れる', () => {
  assert.strictEqual(C.STAGES.length, 7);
  C.STAGES.forEach((st, i) => {
    const g = C.build(st), main = C.solve(g, [g.start], 30), L = C.stepLimit(g);
    assert.ok(main, 'ステージ' + (i + 1) + ' が解けない');
    assert.ok(g.nodes.length <= 30, '星が多すぎる(道さがしは30個まで)');
    assert.ok(g.shard >= 0, 'ステージ' + (i + 1) + ' に星のかけらがない');
    assert.ok(!main.includes(g.shard), 'かけらが いちばん短い道の上にある');
    assert.ok(L.via > L.opt && L.via <= L.limit, 'かけらの道が歩数のきまりをこえる');
  });
});

test('ステージ7:宮殿のそばの星は通れない', () => {
  const g = C.build(C.STAGES[6]), main = C.solve(g, [g.start], 30);
  assert.ok(g.herod && g.nodes.some(n => n.t === 'x'));
  main.forEach(i => assert.notStrictEqual(g.nodes[i].t, 'x'));
  const x = g.nodes.find(n => n.t === 'x');
  assert.strictEqual(C.canStep(g, [g.start], 0, true, x.i), false);
});

test('きょうの星空:1年ぶん、毎日かならず解ける。同じ日は同じ問題', () => {
  for (let d = 0; d < 366; d++) {
    const dt = new Date(2026, 11, 1 + d), seed = dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate();
    const st = C.daily(seed); assert.ok(st, seed + ' の問題が作れない');
    const g = C.build(st), L = C.stepLimit(g);
    assert.ok(L.opt >= 4 && L.opt <= 8 && L.via > 0 && L.via <= L.limit, String(seed));
    assert.deepStrictEqual(C.daily(seed).map, st.map);
  }
});
