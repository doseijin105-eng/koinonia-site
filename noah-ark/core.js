/* ノアの箱舟パズル ― 画面なしで動く部分(きまり・解きかた・きょうのパズル・ちょうせんステージ)
   ブラウザでは window.ARK_CORE、node では require('./core.js') で使う。テスト:node --test noah-ark/core.test.js */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.ARK_CORE = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // p=肉食 h=草食 n=なかよし(だれのとなりでもよい)
  const TYPE = { lion: 'p', wolf: 'p', bear: 'p', sheep: 'h', rabbit: 'h', cow: 'h', horse: 'h', deer: 'h', goat: 'h', elephant: 'n', giraffe: 'n', camel: 'n', dove: 'n' };
  const ALL = Object.keys(TYPE);
  // 大きくて重い動物。「一階」のきまりがあるステージでは、いちばん下の段(lv.deck 段ぶん)にしか乗れない
  const HEAVY = { elephant: 1, giraffe: 1, camel: 1 };
  const clash = (a, b) => (TYPE[a] === 'p' && TYPE[b] === 'h') || (TYPE[b] === 'p' && TYPE[a] === 'h');
  const inDeck = (lv, r) => r >= lv.rows - lv.deck;
  // その動物を そのマスに置けないわけ(置けるときは null)。'fix'=指定席 'deck'=一階でない
  function cellRule(lv, fixedMap, r, c, a) {
    const f = fixedMap[r + ',' + c];
    if (f && f !== a) return 'fix';
    if (lv.deck && HEAVY[a] && !inDeck(lv, r)) return 'deck';
    return null;
  }
  const fixedOf = lv => { const m = {}; (lv.fixed || []).forEach(([r, c, a]) => { m[r + ',' + c] = a; }); return m; };

  /* 解きかたをさがす。g は いまの箱舟(null=あき '#'=かべ それ以外=動物の名前)、rest は まだ乗っていない動物。
     want=1 なら最初の1つの手順、want>1 なら 解きかたの数(want まで)を返す */
  function search(lv, g, rest, want, cap) {
    const R = lv.rows, C = lv.cols, fm = fixedOf(lv), used = rest.map(() => false), plan = [];
    let steps = 0, found = 0, first = null;
    const ok = (r, c, a) => {
      if (cellRule(lv, fm, r, c, a)) return false;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const y = r + dr, x = c + dc; if (y < 0 || x < 0 || y >= R || x >= C) continue;
        const v = g[y][x]; if (v && v !== '#' && clash(v, a)) return false;
      }
      return true;
    };
    function rec() {
      if (++steps > cap) return true; // 打ち切り
      let pos = -1;
      for (let i = 0; i < R * C; i++) if (!g[Math.floor(i / C)][i % C]) { pos = i; break; }
      if (pos < 0) { found++; if (!first) first = plan.slice(); return found >= want; }
      const r = Math.floor(pos / C), c = pos % C;
      for (let k = 0; k < rest.length; k++) {
        if (used[k]) continue; const a = rest[k];
        for (const h of [true, false]) {
          const y = h ? r : r + 1, x = h ? c + 1 : c; if (y >= R || x >= C || g[y][x]) continue;
          if (!ok(r, c, a)) continue; g[r][c] = a;
          if (ok(y, x, a)) { g[y][x] = a; used[k] = true; plan.push({ a, r, c, h }); if (rec()) return true; plan.pop(); used[k] = false; g[y][x] = null; }
          g[r][c] = null;
        }
      }
      return false;
    }
    rec();
    return { plan: first, count: found, capped: steps > cap };
  }
  const emptyGrid = lv => { const g = Array.from({ length: lv.rows }, () => Array(lv.cols).fill(null)); lv.blocked.forEach(([r, c]) => { g[r][c] = '#'; }); return g; };
  const solveLevel = (lv, cap) => search(lv, emptyGrid(lv), lv.animals.slice(), 1, cap || 600000).plan;
  const countLevel = (lv, max, cap) => search(lv, emptyGrid(lv), lv.animals.slice(), max || 50, cap || 2000000).count;

  /* ちょうせんステージ(8つのお話のあとに ひらく)。箱舟は一階・二階・三階に造られた(創世記6:16)ことから、
     重い動物(ぞう・キリン・ラクダ)は「一階」(下の2段)にしか乗れない。きまりはゲームのオリジナル */
  const CHALLENGES = [
    { rows: 4, cols: 6, deck: 2, blocked: [[2, 0], [2, 5]], fixed: [[0, 0, 'lion']], animals: ['lion', 'wolf', 'sheep', 'rabbit', 'cow', 'horse', 'deer', 'elephant', 'giraffe', 'camel', 'dove'], title: '一階は おもい動物' },
    { rows: 5, cols: 6, deck: 2, blocked: [[1, 1], [2, 5], [2, 4], [0, 3]], fixed: [[1, 3, 'rabbit'], [4, 0, 'goat']], animals: ALL, title: '三階だての 箱舟' },
    { rows: 6, cols: 5, deck: 2, blocked: [[1, 3], [2, 4], [5, 0], [0, 1]], fixed: [[2, 3, 'horse'], [0, 2, 'lion'], [0, 4, 'wolf']], animals: ALL, title: 'みんなで なかよく' },
  ];

  /* きょうのパズル:日づけの数(20261225 など)から、その日の1問をつくる。かならず解ける */
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function daily(seed) {
    for (let k = 0; k < 300; k++) {
      const r = rng(seed * 1000 + k), pick = n => Math.floor(r() * n);
      const [rows, cols] = [[4, 5], [5, 4], [5, 5], [4, 6]][pick(4)];
      let nb = 2 + pick(3); if ((rows * cols - nb) % 2) nb++;
      const np = (rows * cols - nb) / 2; if (np > ALL.length) continue;
      const blocked = []; let guard = 0;
      while (blocked.length < nb && guard++ < 200) { const b = [pick(rows), pick(cols)]; if (!blocked.some(q => q[0] === b[0] && q[1] === b[1])) blocked.push(b); }
      const pool = ALL.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = pick(i + 1);[pool[i], pool[j]] = [pool[j], pool[i]]; }
      const animals = pool.slice(0, np), nP = animals.filter(a => TYPE[a] === 'p').length, nH = animals.filter(a => TYPE[a] === 'h').length;
      if (nP < 2 || nH < 3) continue;
      const deck = animals.some(a => HEAVY[a]) && r() < 0.35 ? 2 : 0;
      const lv = { rows, cols, blocked, fixed: [], animals: ALL.filter(a => animals.includes(a)), deck, daily: true, title: 'きょうの パズル' };
      const plan = solveLevel(lv, 150000); if (!plan) continue;
      // 解きかたの1つから、指定席を1〜2こ えらぶ
      const nf = 1 + pick(2), order = plan.slice(); for (let i = order.length - 1; i > 0; i--) { const j = pick(i + 1);[order[i], order[j]] = [order[j], order[i]]; }
      lv.fixed = order.slice(0, nf).map(s => [s.r, s.c, s.a]);
      if (!solveLevel(lv, 150000)) continue;
      return lv;
    }
    return null;
  }

  return { TYPE, ALL, HEAVY, clash, inDeck, cellRule, fixedOf, search, emptyGrid, solveLevel, countLevel, CHALLENGES, daily };
});
