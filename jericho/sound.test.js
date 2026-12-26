// node --test jericho/sound.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const S = require('./sound.js');

test('同じ音は続けて えらばない。3種類とも ほぼ同じ回数 出る', () => {
  const p = S.picker(Math.random), n = [0, 0, 0]; let last = -1;
  for (let i = 0; i < 9000; i++) { const k = p('drum', 3); assert.notStrictEqual(k, last); last = k; n[k]++; }
  n.forEach(c => assert.ok(c > 2700 && c < 3300, n.join()));
  const q = S.picker(() => .999999); for (let i = 0; i < 20; i++) assert.ok(q('a', 3) <= 2);
  assert.strictEqual(S.picker(Math.random)('a', 1), 0);
});

test('音割れ防止:小さい音は変えず、どれだけ重なっても 1 をこえない', () => {
  for (const x of [0, .1, -.5, .7]) assert.strictEqual(S.limit(x), x);
  let prev = -2; for (let x = -4; x <= 4; x += .01) { const y = S.limit(x); assert.ok(Math.abs(y) < 1 && y >= prev); prev = y; }
  S.curve().forEach(v => assert.ok(Math.abs(v) < 1));
});

test('出だしと大きさを はかる。大きさのちがう音も 同じ大きさにそろう', () => {
  const sr = 44100, mk = (a, gap) => Float32Array.from({ length: sr }, (_, i) => i < gap * sr ? 0 : a * Math.sin(i * .05));
  const a = S.measure(mk(.8, .03), sr), b = S.measure(mk(.2, 0), sr);
  assert.ok(Math.abs(a.on - .029) < .002, a.on);
  assert.ok(Math.abs(a.loud * S.gainFor(a, .1) - b.loud * S.gainFor(b, .1)) < 1e-6);
  assert.ok(S.gainFor(S.measure(mk(.01, 0), sr), 5) * .01 <= S.PEAK + 1e-6);
});

test('効果音の組:ファイルが ぜんぶあり、音量の設定もある', () => {
  for (const k in S.SET.files) { assert.ok(S.MIX[k], k); S.SET.files[k].forEach(f => assert.ok(fs.existsSync(path.join(__dirname, S.SET.dir, f + '.mp3')), f)); }
  for (const k of ['step', 'drum', 'drumHalf']) assert.strictEqual(new Set(S.SET.files[k]).size, 3, k + ' は3種類');
  assert.strictEqual(new Set(Object.values(S.SET.files).flat()).size, 15);
  assert.deepStrictEqual(Object.keys(S.SET.files).sort(), Object.keys(S.MIX).sort());
});
