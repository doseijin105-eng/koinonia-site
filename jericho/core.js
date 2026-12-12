/* エリコの城壁 〜七日目のラッパ〜 ― 譜面・判定・スコア(画面や音を使わない部分。node でも動く)
   node --test jericho/core.test.js で確かめられます */
(function (root) {
  'use strict';

  /* 1小節 = 4拍。x = 拍でタップ、w = 8分音符2つ(拍と その半分でタップ)、- = 🤫 しずかに(たたかない) */
  const DAYS = [
    { laps: 1, bpm: [84], bars: ['xxxx', 'xxxx', 'xxxx', 'xxx-', 'xxxx', 'xxxx', 'xxxx', 'xxx-', 'xxxx', 'xx-x', 'xxxx', 'xxx-'] },
    { laps: 1, bpm: [88], bars: ['xxxx', 'xxx-', 'xxxx', 'x-x-', 'xxxx', 'xxx-', 'xx-x', 'x-x-', 'xxxx', 'x-xx', 'xxxx', 'xx--'] },
    { laps: 1, bpm: [92], bars: ['xxxx', 'xwxx', 'xxxx', 'xx--', 'xwxw', 'xxx-', 'xwxx', 'x-x-', 'xxxw', 'xxx-', 'xwxw', 'xx--'] },
    { laps: 1, bpm: [96], bars: ['xwxw', 'xxx-', '--xx', 'xwx-', 'xxxx', '----', 'xwxw', 'xx--', 'x-xw', 'x-x-', 'xwxx', 'xx--'] },
    { laps: 1, bpm: [100], bars: ['xxxx', '----', 'xwxw', 'x-x-', 'wxwx', 'xxx-', '----', 'xwxw', 'xwx-', '-x-x', 'xwxw', 'x---'] },
    { laps: 1, bpm: [104], bars: ['xwxw', 'xwx-', '-x-x', 'wwx-', 'xwxw', '----', 'x-wx', 'wwx-', '-xwx', 'xw--', 'wwww', 'x---'] },
    { laps: 7, bpm: [100, 106, 112, 118, 124, 130, 136], horn: true,
      lapBars: [
        ['xxxx', 'xxx-', 'xwxx', 'xx--', 'xxxx', 'xxx-'],
        ['xwxw', 'xxx-', 'xxxx', 'x-x-', 'xwxx', 'xx--'],
        ['xxxx', '----', 'xwxw', 'xxx-', 'xxxx', 'xx--'],
        ['xwxx', 'x-x-', 'xxxw', 'xxx-', 'xwxw', 'xx--'],
        ['xxxx', 'xxx-', '----', 'xxxx', 'xwxx', 'xx--'],
        ['xxxx', 'x-x-', 'xxxx', 'x-x-', 'xxxx', 'xx--'],
        ['xxxx', 'xxxx', 'xxx-', '----', 'xxxx', 'x---']
      ] }
  ];
  const COUNT_IN = 4;          // はじまる前の かぞえ(拍)
  const SHOUT_SEC = 3.2;       // ときの声の時間(秒)
  const SHOUT_FULL = [16, 24]; // ときの声ゲージが いっぱいになる タップの かず [やさしい, ふつう]

  const WIN = { // 判定のはば(秒)。[やさしい, ふつう]
    perfect: [0.10, 0.07],
    good: [0.19, 0.14],
    hush: [0.10, 0.12]
  };
  const PTS = { perfect: 100, good: 50, hush: 30, combo: 2, comboCap: 30, horn: [300, 150], shout: 10, shoutCap: 300 };

  /* 譜面を作る。easy=true のときは ゆっくり(0.9倍)、8分音符なし */
  function chart(day, easy) {
    const d = DAYS[day];
    if (!d) return null;
    const k = easy ? 0.9 : 1;
    const notes = [], laps = [], beats = [];
    let t = 0;
    const bpm0 = d.bpm[0] * k, spb0 = 60 / bpm0;
    for (let i = COUNT_IN; i > 0; i--) beats.push({ t: -i * spb0, count: COUNT_IN - i + 1, lap: 0 });
    for (let L = 0; L < d.laps; L++) {
      const bars = d.lapBars ? d.lapBars[L] : d.bars;
      const bpm = d.bpm[Math.min(L, d.bpm.length - 1)] * k, spb = 60 / bpm;
      const start = t;
      bars.forEach((bar, bi) => {
        for (let b = 0; b < 4; b++) {
          const ch = bar[b], bt = t + b * spb;
          const hush = ch === '-';
          beats.push({ t: bt, lap: L, bar: bi, beat: b, hush });
          if (ch === 'x' || (ch === 'w' && easy)) notes.push({ t: bt, kind: 'tap', lap: L });
          else if (ch === 'w') { notes.push({ t: bt, kind: 'tap', lap: L }); notes.push({ t: bt + spb / 2, kind: 'tap', lap: L, half: true }); }
          else if (hush) notes.push({ t: bt, kind: 'hush', lap: L });
        }
        t += 4 * spb;
      });
      laps.push({ start, end: t, bpm, spb });
    }
    let horn = null, end = t;
    if (d.horn) {
      const spb = laps[laps.length - 1].spb;
      horn = { t: t + 2 * spb, spb };                 // 7周のあと 2拍で 角笛
      notes.push({ t: horn.t, kind: 'horn', lap: d.laps - 1 });
      end = horn.t + 0.4 + SHOUT_SEC;
    } else end = t + 0.6;
    notes.sort((a, b) => a.t - b.t);
    notes.forEach((n, i) => n.i = i);
    return { day, easy: !!easy, notes, laps, beats, horn, end, songEnd: t, shoutFull: SHOUT_FULL[easy ? 0 : 1] };
  }

  /* いま 何周目の どのあたりか(0〜1) */
  function lapAt(c, t) {
    if (t <= 0) return { lap: 0, frac: 0 };
    for (let i = 0; i < c.laps.length; i++) {
      const L = c.laps[i];
      if (t < L.end) return { lap: i, frac: (t - L.start) / (L.end - L.start) };
    }
    return { lap: c.laps.length - 1, frac: 1 };
  }

  /* 遊んでいる間の 判定とスコア */
  function run(c) {
    const e = c.easy ? 0 : 1;
    const S = {
      c, judged: new Array(c.notes.length).fill(null),
      perfect: 0, good: 0, miss: 0, hushKept: 0, hushBroken: 0, combo: 0, maxCombo: 0,
      score: 0, horn: null, shout: 0, shouting: false, next: 0, events: []
    };
    const win = n => n.kind === 'hush' ? WIN.hush[e] : WIN.good[e];
    function hit(n, kind, dt) {
      S.judged[n.i] = kind;
      if (kind === 'perfect' || kind === 'good') {
        S[kind]++; S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
        S.score += PTS[kind] + PTS.combo * Math.min(S.combo, PTS.comboCap);
      } else if (kind === 'miss') { S.miss++; S.combo = 0; }
      else if (kind === 'kept') { S.hushKept++; S.score += PTS.hush; }
      else if (kind === 'broken') { S.hushBroken++; S.combo = 0; }
      else if (kind === 'hornP' || kind === 'hornG') { S.horn = kind; S.score += PTS.horn[kind === 'hornP' ? 0 : 1]; }
      else if (kind === 'hornM') S.horn = kind;
      S.events.push({ i: n.i, kind, dt: dt || 0, t: n.t });
      return { note: n, kind, dt: dt || 0 };
    }
    /* t までに 過ぎた音符を しめる */
    S.update = function (t) {
      const out = [];
      while (S.next < c.notes.length) {
        const n = c.notes[S.next];
        if (S.judged[n.i]) { S.next++; continue; }
        const w = n.kind === 'horn' ? WIN.good[e] * 1.5 : win(n);
        if (t <= n.t + w) break;
        out.push(hit(n, n.kind === 'hush' ? 'kept' : n.kind === 'horn' ? 'hornM' : 'miss'));
        S.next++;
      }
      if (c.horn && !S.shouting && S.horn && t >= c.horn.t) S.shouting = true;
      if (S.shouting && t > c.horn.t + 0.4 + SHOUT_SEC) S.shouting = false;
      return out;
    };
    /* タップ。いちばん近い まだの音符で 判定する。近くに なければ null */
    S.tap = function (t) {
      if (S.shouting || (c.horn && S.horn && t >= c.horn.t)) {
        if (t <= c.horn.t + 0.4 + SHOUT_SEC) {
          S.shout++;
          if (S.shout * PTS.shout <= PTS.shoutCap) S.score += PTS.shout;
          return { kind: 'shout' };
        }
        return null;
      }
      let best = null, bd = 1e9;
      for (let i = S.next; i < c.notes.length; i++) {
        const n = c.notes[i];
        if (n.t - t > 0.5) break;
        if (S.judged[n.i]) continue;
        const w = n.kind === 'horn' ? WIN.good[e] * 1.5 : win(n);
        const d = Math.abs(t - n.t);
        if (d <= w && d < bd) { bd = d; best = n; }
      }
      if (!best) return null;
      const dt = t - best.t;
      if (best.kind === 'hush') return hit(best, 'broken', dt);
      if (best.kind === 'horn') return hit(best, bd <= WIN.perfect[e] * 1.5 ? 'hornP' : 'hornG', dt);
      return hit(best, bd <= WIN.perfect[e] ? 'perfect' : 'good', dt);
    };
    S.done = t => t >= c.end;
    S.result = function () { return result(c, S); };
    return S;
  }

  function counts(c) {
    let taps = 0, hush = 0;
    c.notes.forEach(n => { if (n.kind === 'tap') taps++; else if (n.kind === 'hush') hush++; });
    return { taps, hush };
  }

  /* ★: 1 = さいごまで 行進した、2 = そろい度 70%以上、3 = そろい度 90%以上で 🤫を 1回も たたかない */
  function result(c, S) {
    const k = counts(c);
    const rate = (S.perfect + 0.5 * S.good + S.hushKept) / Math.max(1, k.taps + k.hush);
    let stars = 1;
    if (rate >= 0.7) stars = 2;
    if (rate >= 0.9 && S.hushBroken === 0) stars = 3;
    return { score: S.score, rate, stars, perfect: S.perfect, good: S.good, miss: S.miss, hushKept: S.hushKept, hushBroken: S.hushBroken, maxCombo: S.maxCombo, horn: S.horn, shout: S.shout, taps: k.taps, hush: k.hush };
  }

  /* ぜんぶ ぴったりで たたいたときの スコア(ランキングの上限を決めるのに使う) */
  function maxScore(day, easy) {
    const c = chart(day, easy), S = run(c);
    c.notes.forEach(n => { S.update(n.t - 0.001); if (n.kind !== 'hush') S.tap(n.t); });
    if (c.horn) for (let i = 0; i < 60; i++) S.tap(c.horn.t + 0.05 + i * 0.05);
    S.update(c.end + 1);
    return S.result().score;
  }

  const API = { DAYS, WIN, PTS, COUNT_IN, SHOUT_SEC, SHOUT_FULL, chart, lapAt, run, counts, maxScore };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.JERICHO_CORE = API;
})(typeof window !== 'undefined' ? window : this);
