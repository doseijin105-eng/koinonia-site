// node --test noah-ark/core.test.js
const test = require('node:test'), assert = require('node:assert');
const C = require('./core.js');

function check(lv, plan) { // 手順が きまりを守って、箱舟をぜんぶうめているか
  const g = C.emptyGrid(lv), fm = C.fixedOf(lv);
  plan.forEach(s => { const cells = [[s.r, s.c], s.h ? [s.r, s.c + 1] : [s.r + 1, s.c]]; cells.forEach(([r, c]) => { assert.strictEqual(g[r][c], null); assert.strictEqual(C.cellRule(lv, fm, r, c, s.a), null); g[r][c] = s.a; }); });
  for (let r = 0; r < lv.rows; r++) for (let c = 0; c < lv.cols; c++) {
    assert.ok(g[r][c], 'あきマスがある');
    [[0, 1], [1, 0]].forEach(([dr, dc]) => { const y = r + dr, x = c + dc; if (y < lv.rows && x < lv.cols && g[r][c] !== '#' && g[y][x] !== '#') assert.ok(!C.clash(g[r][c], g[y][x]), '肉食と草食がとなり'); });
  }
  assert.deepStrictEqual(plan.map(s => s.a).sort(), lv.animals.slice().sort());
}

test('ちょうせんステージ3つが解ける。重い動物は一階だけ', () => {
  assert.strictEqual(C.CHALLENGES.length, 3);
  C.CHALLENGES.forEach(lv => {
    const plan = C.solveLevel(lv); assert.ok(plan, lv.title); check(lv, plan);
    plan.forEach(s => { if (C.HEAVY[s.a]) assert.ok(s.r >= lv.rows - lv.deck); });
  });
});

test('きょうのパズル:1年ぶん、毎日かならず解ける。同じ日は同じ問題', () => {
  for (let d = 0; d < 366; d++) {
    const dt = new Date(2026, 11, 1 + d), seed = dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate();
    const lv = C.daily(seed); assert.ok(lv, seed + ' の問題が作れない');
    assert.strictEqual((lv.rows * lv.cols - lv.blocked.length), lv.animals.length * 2);
    check(lv, C.solveLevel(lv));
    assert.deepStrictEqual(C.daily(seed), lv);
  }
});
