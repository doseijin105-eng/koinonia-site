// node --test jericho/core.test.js
const test = require('node:test'), assert = require('node:assert');
const C = require('./core.js');

test('7日分の譜面:1〜6日目は1周、7日目は7周で だんだん速くなり、さいごに角笛', () => {
  assert.strictEqual(C.DAYS.length, 7);
  for (let d = 0; d < 7; d++) for (const easy of [false, true]) {
    const c = C.chart(d, easy);
    assert.strictEqual(c.laps.length, d < 6 ? 1 : 7);
    for (let i = 1; i < c.notes.length; i++) assert.ok(c.notes[i].t > c.notes[i - 1].t, '音符が重なっている ' + d);
    assert.ok(c.notes.filter(n => n.kind === 'hush').length >= 2, '🤫が少ない ' + d);
    if (easy) assert.ok(!c.notes.some(n => n.half), 'やさしいに8分音符がある');
  }
  const c7 = C.chart(6, false);
  c7.laps.forEach((L, i) => i && assert.ok(L.bpm > c7.laps[i - 1].bpm));
  assert.ok(c7.horn && c7.notes[c7.notes.length - 1].kind === 'horn');
  for (let d = 0; d < 5; d++) assert.ok(C.chart(d, false).laps[0].bpm < C.chart(d + 1, false).laps[0].bpm);
});

test('1日の長さ:1〜6日目は40秒まで、7日目は2分まで', () => {
  for (let d = 0; d < 7; d++) {
    const c = C.chart(d, true);
    assert.ok(c.end < (d < 6 ? 40 : 120), d + ' ' + c.end);
  }
});

test('ぴったりで たたくと ★3、🤫を たたくと ★3に ならない、なにもしないと ★1', () => {
  for (let d = 0; d < 7; d++) for (const easy of [false, true]) {
    const c = C.chart(d, easy);
    let S = C.run(c);
    c.notes.forEach(n => { S.update(n.t - 0.001); if (n.kind !== 'hush') S.tap(n.t + 0.01); });
    if (c.horn) for (let i = 0; i < 30; i++) S.tap(c.horn.t + 0.1 + i * 0.1);
    S.update(c.end + 1);
    let r = S.result();
    assert.strictEqual(r.stars, 3); assert.strictEqual(r.miss, 0); assert.strictEqual(r.hushBroken, 0);
    if (c.horn) { assert.strictEqual(r.horn, 'hornP'); assert.ok(r.shout >= c.shoutFull); }

    S = C.run(c);
    c.notes.forEach(n => { S.update(n.t - 0.001); S.tap(n.t); });
    S.update(c.end + 1); r = S.result();
    assert.ok(r.hushBroken > 0 && r.stars < 3);

    S = C.run(c); S.update(c.end + 1); r = S.result();
    assert.strictEqual(r.stars, 1); assert.strictEqual(r.score, r.hushKept * C.PTS.hush);
  }
});

test('ずれたタップ:よい / とおすぎると 数えない', () => {
  const c = C.chart(0, false), n = c.notes.find(x => x.kind === 'tap');
  let S = C.run(c);
  assert.strictEqual(S.tap(n.t + 0.1).kind, 'good');
  S = C.run(c);
  assert.strictEqual(S.tap(n.t - 0.3), null);
});

test('ランキングの上限:ふつうで ぜんぶ ぴったりの合計は 関数の上限より小さい', () => {
  let tot = 0;
  for (let d = 0; d < 7; d++) tot += C.maxScore(d, false);
  assert.ok(tot > 20000 && tot <= 65000, String(tot)); // functions/api/jericho-scores.js の上限と同じ
});
