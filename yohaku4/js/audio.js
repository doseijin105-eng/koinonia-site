/* 帰り道の余白 Ⅳ — 音(曲・環境音・効果音)。音声ファイルは使わず、すべてブラウザの中で合成する。
   しかけ: どの曲にも「レ」の音がない。終章で、はじめて「レ」が鳴る(ミ・レ・ド)。 */
(function(){
'use strict';
const A = K.audio = {};
let ctx = null, master, music, sfxBus, rev, revIn, cur = null, curName = '', timer = null, ambNodes = [], ambName = '', lastTick = 0;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
A.init = function(){
  if (ctx || K.T.auto) return;
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { ctx = new C(); } catch(e){ ctx = null; return; }
  master = ctx.createGain(); let out = ctx.destination;
  try { const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -12; lim.knee.value = 10; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .22; lim.connect(ctx.destination); out = lim; A._lim = lim; } catch(e){}
  master.connect(out);
  music = ctx.createGain(); music.gain.value = .9; music.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = .9; sfxBus.connect(master);
  // 残響(合成した響き)
  const len = Math.floor(ctx.sampleRate * 2.4), buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++){ const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  rev = ctx.createConvolver(); rev.buffer = buf; revIn = ctx.createGain(); revIn.gain.value = .22; revIn.connect(rev); rev.connect(master);
  A.vol();
  if (A._want){ const w = A._want; A._want = null; curName = ''; A.bgm(w); }
  if (A._wantAmb){ const w = A._wantAmb; A._wantAmb = null; ambName = ''; A.amb(w); }
};
A.resume = () => { if (ctx && ctx.state === 'suspended') ctx.resume(); };
A.vol = function(){ if (!ctx) return; const s = K.S.set; master.gain.setTargetAtTime(s.mute ? 0 : s.vol * .9, ctx.currentTime, .05); };
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });

/* ---------- 楽器 ---------- */
function piano(t, m, dur, vel, out){
  const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400 + vel * 5200; lp.Q.value = .3;
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
  o1.type = 'triangle'; o1.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.002; g2.gain.value = .28;
  const rel = Math.max(.5, dur * .9 + .7);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .008); g.gain.exponentialRampToValueAtTime(vel * .45, t + .16); g.gain.exponentialRampToValueAtTime(.0008, t + rel);
  o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(out || music); g.connect(revIn);
  o1.start(t); o2.start(t); o1.stop(t + rel + .05); o2.stop(t + rel + .05);
}
function bell(t, m, dur, vel){
  const f = mtof(m), g = ctx.createGain(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
  o1.type = 'sine'; o1.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2.76; g2.gain.value = .22;
  const rel = Math.max(.9, dur + 1.2);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .004); g.gain.exponentialRampToValueAtTime(.0006, t + rel);
  o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(music); g.connect(revIn);
  o1.start(t); o2.start(t); o1.stop(t + rel + .05); o2.stop(t + rel + .05);
}
function pad(t, notes, dur, vel){
  const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 620; lp.Q.value = .4;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + Math.min(.9, dur * .4)); g.gain.setValueAtTime(vel, t + dur - .3); g.gain.linearRampToValueAtTime(0, t + dur + .9);
  notes.forEach((m, i) => { [-5, 6].forEach(dt => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt + i; o.connect(lp); o.start(t); o.stop(t + dur + 1); }); });
  lp.connect(g); g.connect(music); g.connect(revIn);
}
function bass(t, m, dur, vel){
  const g = ctx.createGain(), o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .03); g.gain.exponentialRampToValueAtTime(vel * .5, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0008, t + dur + .3);
  o.connect(g); g.connect(music); o.start(t); o.stop(t + dur + .4);
}
const INST = { p: piano, b: bell, s: bass };

/* ---------- 曲 ----------
   n: [拍, 音, 長さ, 強さ] の並び。ch: [拍, [和音], 長さ]。ドレミの「レ(D)」は、finale 以外に出てこない。 */
const arp = (bar, root, ns, len, v) => { const o = []; ns.forEach((m, i) => o.push([bar * len + .5 + i * (len === 3 ? 1 : 1), m, .9, v || .07])); o.push([bar * len, root, len - .2, 0, 's']); return o; };
const SONGS = {
  /* 主題「余白」: ミ ソ ラ ソ… 最後は「ミ」で止まり、「レ・ド」が来ない */
  yohaku: { bpm: 70, len: 32, mel: [[0, 76, 1, .2], [1, 79, 1, .18], [2, 81, 1.5, .2], [3.5, 79, .5, .15], [4, 76, 2, .2], [6, 72, 2, .17], [8, 69, 1, .17], [9, 72, 1, .17], [10, 76, 1.5, .2], [11.5, 72, .5, .14], [12, 71, 3, .17],
      [16, 76, 1, .2], [17, 79, 1, .19], [18, 81, 1, .2], [19, 84, 1, .2], [20, 81, 1.5, .19], [21.5, 79, .5, .15], [22, 76, 2, .18], [24, 79, 1, .18], [25, 76, 1, .17], [26, 72, 1, .16], [27, 76, 1, .17], [28, 76, 2.5, .19]],
    ch: [[0, [48, 55, 59, 64], 4], [4, [45, 52, 55, 60], 4], [8, [41, 48, 52, 57], 4], [12, [43, 52, 55, 59], 4], [16, [45, 52, 55, 60], 4], [20, [41, 48, 53, 57], 4], [24, [40, 48, 55, 60], 4], [28, [43, 48, 55, 60], 4]],
    arps: [[60, 64, 67], [57, 60, 64], [57, 60, 65], [55, 59, 64], [57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 60, 65]], roots: [36, 33, 29, 31, 33, 29, 28, 31] },
  /* 考えるとき */
  nazo: { bpm: 84, len: 16, mel: [[0, 69, 1.5, .13, 'b'], [2, 76, 1.5, .12, 'b'], [4, 72, 1.5, .12, 'b'], [6, 69, 1.5, .11, 'b'], [8, 67, 1.5, .12, 'b'], [10, 72, 1.5, .12, 'b'], [12, 71, 3, .12, 'b']],
    ch: [[0, [45, 52, 57, 60], 4], [4, [41, 48, 53, 57], 4], [8, [40, 48, 55, 60], 4], [12, [40, 47, 52, 57], 4]],
    arps: [[57, 60, 64, 60, 57, 64, 60], [53, 57, 60, 57, 53, 60, 57], [52, 55, 60, 55, 52, 60, 55], [52, 57, 59, 57, 52, 59, 57]], roots: [33, 29, 28, 28], eighth: 1 },
  /* 洋食 茜屋(三拍子) */
  akane: { bpm: 104, len: 24, beats: 3, mel: [[0, 67, 1, .17], [1, 76, 1, .17], [2, 72, 1, .16], [3, 69, 2, .17], [5, 72, 1, .15], [6, 65, 1, .16], [7, 69, 1, .16], [8, 72, 1, .17], [9, 71, 2, .17], [11, 67, 1, .14],
      [12, 76, 1, .18], [13, 79, 1, .18], [14, 76, 1, .17], [15, 72, 1, .17], [16, 69, 1, .16], [17, 72, 1, .16], [18, 77, 1, .17], [19, 76, 1, .17], [20, 71, 1, .16], [21, 72, 2.6, .18]],
    ch: [], waltz: [[48, [60, 64, 67]], [45, [60, 64, 69]], [41, [57, 60, 65]], [43, [59, 64, 67]], [48, [60, 64, 67]], [45, [57, 60, 64]], [41, [57, 60, 65]], [48, [55, 60, 64]]] },
  /* 夜の部屋・手紙を書くとき */
  shizuka: { bpm: 58, len: 32, mel: [[0, 64, 2, .17], [2, 67, 2, .16], [4, 69, 3.5, .17], [8, 67, 2, .16], [10, 64, 2, .15], [12, 60, 3.5, .16], [16, 64, 2, .17], [18, 67, 2, .16], [20, 72, 3, .17], [24, 71, 2, .15], [26, 67, 2, .15], [28, 64, 3.5, .17]],
    ch: [[0, [48, 55, 64], 8], [8, [45, 52, 60], 8], [16, [41, 48, 57], 8], [24, [43, 52, 59], 8]], arps: [], roots: [] },
  /* 終章: 同じ主題に、はじめて「レ」(74/62)が入る */
  finale: { bpm: 72, len: 32, mel: [[0, 76, 1, .22], [1, 79, 1, .2], [2, 81, 1.5, .22], [3.5, 79, .5, .17], [4, 76, 2, .22], [6, 72, 2, .19], [8, 69, 1, .19], [9, 72, 1, .19], [10, 76, 1.5, .22], [11.5, 74, .5, .17], [12, 72, 3, .2],
      [16, 76, 1, .22], [17, 79, 1, .21], [18, 81, 1, .22], [19, 84, 1, .22], [20, 81, 1.5, .21], [21.5, 79, .5, .17], [22, 76, 2, .2], [24, 79, 1, .2], [25, 76, 1, .19], [26, 72, 1, .18], [27, 74, 1, .2], [28, 76, 1, .2], [29, 74, 1, .2], [30, 72, 2.4, .22],
      [0, 88, 2, .06, 'b'], [8, 84, 2, .06, 'b'], [16, 91, 2, .06, 'b'], [29, 86, 1, .09, 'b'], [30, 84, 2, .09, 'b']],
    ch: [[0, [48, 55, 59, 64], 4], [4, [45, 52, 55, 60], 4], [8, [41, 48, 52, 57], 4], [12, [43, 50, 55, 59], 4], [16, [45, 52, 55, 60], 4], [20, [41, 48, 53, 57], 4], [24, [43, 50, 55, 59], 4], [28, [48, 55, 60, 64], 4]],
    arps: [[60, 64, 67], [57, 60, 64], [57, 60, 65], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 59, 62], [55, 60, 64]], roots: [36, 33, 29, 31, 33, 29, 31, 36] }
};
/* 曲の音を、時刻順の一覧にする */
function build(S){
  const ev = [], bt = S.beats || 4;
  S.mel.forEach(n => ev.push({ b: n[0], m: n[1], d: n[2], v: n[3], i: n[4] || 'p' }));
  S.ch.forEach(c => ev.push({ b: c[0], pad: c[1], d: c[2] }));
  (S.arps || []).forEach((ns, bar) => {
    const step = S.eighth ? .5 : 1, start = S.eighth ? .5 : .5;
    ns.forEach((m, i) => ev.push({ b: bar * bt + start + i * step, m, d: .8, v: S.eighth ? .05 : .065, i: 'p' }));
    if (S.roots && S.roots[bar] != null) ev.push({ b: bar * bt, m: S.roots[bar], d: bt - .3, v: .13, i: 's' });
  });
  (S.waltz || []).forEach((w, bar) => { ev.push({ b: bar * 3, m: w[0], d: 1.2, v: .15, i: 's' }); [1, 2].forEach(k => w[1].forEach(m => ev.push({ b: bar * 3 + k, m, d: .5, v: .05, i: 'p' }))); });
  ev.sort((a, b) => a.b - b.b); return ev;
}
A.bgm = function(name){
  if (name === curName) return; curName = name || '';
  if (!ctx){ A._want = name; return; }
  if (timer){ clearInterval(timer); timer = null; }
  const old = music; old.gain.setTargetAtTime(0, ctx.currentTime, .35); setTimeout(() => { try { old.disconnect(); } catch(e){} }, 2500);
  music = ctx.createGain(); music.gain.value = 0; music.connect(master); music.gain.setTargetAtTime(.9, ctx.currentTime + .3, .5);
  if (!name || !SONGS[name]) { cur = null; return; }
  const S = SONGS[name], ev = build(S), spb = 60 / S.bpm; let t0 = ctx.currentTime + .5, idx = 0, loop = 0;
  const tickFn = () => {
    if (!ctx || curName !== name) return;
    const horizon = ctx.currentTime + .5;
    for (;;){
      if (idx >= ev.length){ idx = 0; loop++; t0 += S.len * spb; }
      const e = ev[idx], t = t0 + e.b * spb; if (t > horizon) break;
      if (t >= ctx.currentTime - .05){ if (e.pad) pad(t, e.pad, e.d * spb, .016); else INST[e.i](t, e.m, e.d * spb, e.v); }
      idx++;
    }
  };
  tickFn(); timer = setInterval(tickFn, 120);
};

/* ---------- 環境音 ---------- */
function noiseBuf(sec){ const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < len; i++){ const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2; } return b; }
A.amb = function(name){
  if (name === ambName) return; ambName = name || '';
  if (!ctx){ A._wantAmb = name; return; }
  ambNodes.forEach(n => { try { n.g.gain.setTargetAtTime(0, ctx.currentTime, .3); setTimeout(() => { try { n.stop(); } catch(e){} }, 1500); } catch(e){} }); ambNodes = [];
  if (!name) return;
  const mk = (type, freq, q, gain) => { const src = ctx.createBufferSource(); src.buffer = noiseBuf(3); src.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(gain * .34, ctx.currentTime, .6); src.connect(f); f.connect(g); g.connect(master); src.start(); const node = { g, stop: () => src.stop() }; ambNodes.push(node); return node; };
  if (name === 'train'){ mk('lowpass', 170, .5, .5); const id = setInterval(() => { if (ambName !== 'train' || !ctx) return clearInterval(id); A.thump(ctx.currentTime); A.thump(ctx.currentTime + .17); }, 1700); }
  else if (name === 'diner'){ mk('bandpass', 700, .5, .16); const id = setInterval(() => { if (ambName !== 'diner' || !ctx) return clearInterval(id); if (Math.random() < .5) A.sfx('clink', .35); }, 2600); }
  else if (name === 'night'){ mk('lowpass', 300, .4, .12); }
  else if (name === 'hall'){ mk('bandpass', 500, .4, .14); }
};
A.thump = function(t){ const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(74, t); o.frequency.exponentialRampToValueAtTime(40, t + .09); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + .14); o.connect(g); g.connect(master); o.start(t); o.stop(t + .18); };

/* ---------- 効果音 ---------- */
function tone(type, f0, f1, dur, vel, delay){ const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vel, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + .03); }
function hiss(freq, q, dur, vel, delay, type){ const t = ctx.currentTime + (delay || 0), len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8); const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = vel; s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); }
const SFX = {
  tap: () => tone('sine', 620, 520, .06, .05),
  place: () => { tone('triangle', 392, 0, .09, .07); tone('sine', 784, 0, .12, .03, .02); },
  snap: () => { hiss(2400, 2, .05, .12); tone('triangle', 523, 0, .1, .09, .02); tone('triangle', 784, 0, .2, .08, .09); },
  found: () => { [76, 79, 84].forEach((m, i) => tone('sine', mtof(m), 0, .5, .055, i * .07)); },
  send: () => tone('sine', 520, 880, .14, .05),
  pop: () => tone('sine', 700, 440, .09, .055),
  buzz: () => { tone('sawtooth', 86, 0, .16, .05); tone('sawtooth', 86, 0, .16, .05, .24); },
  chime: () => { [64, 67, 72, 76].forEach((m, i) => tone('sine', mtof(m), 0, 1.1, .06, i * .16)); },
  door: () => { hiss(500, .8, .5, .1); tone('sine', 180, 120, .3, .04, .1); },
  shutter: () => { hiss(3200, 1.2, .04, .2); hiss(1800, 1.5, .07, .16, .07); tone('square', 1500, 900, .03, .03, .07); },
  paper: () => { hiss(3000, .7, .22, .07); hiss(4200, .9, .16, .05, .12); },
  clink: (v) => { tone('sine', 2600 + Math.random() * 700, 0, .25, .03 * (v || 1)); tone('sine', 3900, 0, .18, .015 * (v || 1), .01); },
  soft: () => tone('sine', 300, 240, .2, .05),
  page: () => hiss(2200, .6, .18, .06),
  timer: () => tone('sine', 1320, 0, .09, .05),
  re: () => { [74, 86].forEach((m, i) => { tone('sine', mtof(m), 0, 2.2, .09 - i * .04, i * .02); tone('sine', mtof(m) * 2.76, 0, 1.2, .015, i * .02); }); }
};
A.sfx = function(name, v){ if (!ctx || K.T.auto) return; const f = SFX[name]; if (f) try { f(v); } catch(e){} };
A.tick = function(){ if (!ctx || K.T.auto) return; const n = performance.now(); if (n - lastTick < 70) return; lastTick = n; hiss(2600, 1.2, .02, .012); };
A.songs = () => Object.keys(SONGS);
A._dbg = () => ({ ctx, master });
/* 試験用: 曲に「レ」が入っていないかを調べる */
A.hasRe = name => SONGS[name].mel.concat((SONGS[name].arps || []).flat().map(m => [0, m])).concat(SONGS[name].ch.flatMap(c => c[1].map(m => [0, m]))).concat((SONGS[name].waltz || []).flatMap(w => [[0, w[0]]].concat(w[1].map(m => [0, m])))).concat((SONGS[name].roots || []).map(m => [0, m])).some(n => ((n[1] % 12) + 12) % 12 === 2);
})();
