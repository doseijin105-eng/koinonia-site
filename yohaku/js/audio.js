/* 帰り道の余白 — 音。環境音はWeb Audioでその場で合成。効果音は sfx/ の音声(読めないときは合成の音)。曲は bgm/ の音声(Geminiで作成、tools/cut_bgm.py でくり返し用に整えた)。
   曲が読めないときは、これまでの合成の曲(SONG)を鳴らす。
   環境音: train rain station room cafe river insects fire / v1.3.0 から night church ward kitchen library backroom car   曲: dusk / night / rain / hope / table
   効果音: chime(発車。旅じたくで選んだ旋律) buzz(着信。同じく) pop send tap punch(切符) door soft
           page pen drop bell gate step latch glass clack simmer purr chirp jingle breathIn breathOut
           v1.3.0: shut open bridge bag switch hang call water pour creak reji lastcall car cardoor key umbrella wet chair dishes doorbell curtain stamp
           (どの文で鳴るかは js/season.js の CUE) / A.note(番号)=五音の一音 / A.tick()=文字送り */
(function(){
'use strict';
const A = K.audio = { ctx: null, on: false, cur: { amb: null, bgm: null } };
let master, gB, gA, gS, noiseBuf, ambNodes = [], bgmTimer = null, verb, cur = null, turn = 0, turnA = 0;
/* 三つの系統(曲・環境音・効果音)の基本の大きさ。tools/test_audio.py で測って、曲が環境音に埋もれないように決めた */
const BG = 1.25, AG = .5, SG = 1;

A.init = function(){
  if (A.ctx || K.T.auto) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = A.ctx = new C();
    master = c.createGain();
    /* 効果音が重なったときに音が割れないよう、出口に軽い圧縮をかける */
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = .004; comp.release.value = .2;
    master.connect(comp); comp.connect(c.destination);
    gB = c.createGain(); gA = c.createGain(); gS = c.createGain();
    verb = c.createDelay(1); verb.delayTime.value = .29;
    const fb = c.createGain(); fb.gain.value = .38; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
    verb.connect(lp); lp.connect(fb); fb.connect(verb); lp.connect(gB);
    gB.connect(master); gA.connect(master); gS.connect(master);
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++){ const w = Math.random() * 2 - 1; last = (last + .04 * w) / 1.04; d[i] = w * .35 + last * 6; }
    /* 音量は最初から設定値にしておく(初期値1のまま鳴り始めて、最初の一音だけ大きくなるのを防ぐ) */
    gB.gain.value = K.S.set.bgm * BG; gA.gain.value = K.S.set.amb * AG; gS.gain.value = K.S.set.sfx * SG;
    A.on = true; A.vol(); loadFiles();
    if (A.cur.amb) A.amb(A.cur.amb, true);
    if (A.cur.bgm) A.bgm(A.cur.bgm, true);
  } catch(e){ A.on = false; }
};
A.resume = () => { if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume().catch(()=>{}); };
A.vol = function(){
  if (!A.on) return; const s = K.S.set, t = A.ctx.currentTime;
  gB.gain.setTargetAtTime(s.bgm * BG, t, .1); gA.gain.setTargetAtTime(s.amb * AG, t, .1); gS.gain.setTargetAtTime(s.sfx * SG, t, .05);
};

function tone(f, t0, dur, type, vol, dest, slide){
  const c = A.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g); g.connect(dest || gS); o.start(t0); o.stop(t0 + dur + .05);
  return g;
}
function burst(t0, dur, freq, q, vol, dest){
  const c = A.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(dest || gS); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
}

/* 効果音の音声(sfx/*.mp3。ChatGPTで作成)。[大きさ]。読めないとき・まだ読みこめていないときは、下の合成の音で鳴らす。
   発車の旋律・旅じたくで選ぶ着信音・画面を押す小さな音・呼吸の音は、合成のまま */
const FV = {
  page: .17, pen: .14, punch: .3, stamp: .3, gate: .18, step: .41, wet: .23, latch: .27, shut: .36, open: .22, bridge: .28,
  bag: .22, switch: .5, water: .15, pour: .16, simmer: .18, creak: .32, chair: .34, clack: .72, dishes: .16, glass: .19, drop: .28,
  umbrella: .23, curtain: .18, car: .38, cardoor: .68, key: .32, reji: .17, doorbell: .28, purr: .2, chirp: .12, buzz: .29
};
const FB = {};
function loadFiles(){
  if (location.protocol === 'file:' || !window.fetch) return;
  Object.keys(FV).forEach(n => { fetch('sfx/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => A.ctx.decodeAudioData(b)).then(b => { FB[n] = b; }).catch(() => {}); });
}
function playSfx(n){
  if (!FB[n]) return false; const c = A.ctx, s = c.createBufferSource(), g = c.createGain();
  s.buffer = FB[n]; s.playbackRate.value = 1 + (Math.random() - .5) * .05; g.gain.value = FV[n]; s.connect(g); g.connect(gS); s.start(); A.last = n; return true;
}
const RINGS = ['suzu', 'mokkin', 'shizuku', 'kotori'];

A.sfx = function(name){
  if (!A.on || !K.S.set.sfx) return; A.resume();
  if (!(name === 'buzz' && RINGS.includes(D('ring'))) && playSfx(name)) return;
  const t = A.ctx.currentTime + .01;
  switch (name){
    case 'chime': MEL[D('mel')] && MEL[D('mel')].forEach(([f, at], i) => { tone(f, t + at, 1, 'sine', .15); tone(f * 2, t + at, .4, 'sine', .025); }); break;
    case 'door': tone(784, t, .5, 'triangle', .14); tone(622, t + .32, .7, 'triangle', .14); break;
    case 'buzz': switch (D('ring')){
      case 'suzu': [0, .16, .42, .58].forEach(a => { tone(2093, t + a, .5, 'sine', .08); tone(3136, t + a, .3, 'sine', .035); }); break;
      case 'mokkin': [523.3, 659.3, 784, 1046.5].forEach((f, i) => { tone(f, t + i * .12, .3, 'sine', .2); tone(f * 4, t + i * .12, .07, 'sine', .04); }); break;
      case 'shizuku': [0, .2, .33].forEach((a, i) => tone(700 + i * 180, t + a, .16, 'sine', .2, null, 1500 + i * 260)); break;
      case 'kotori': [0, .14, .5, .64].forEach((a, i) => tone(2500 + (i % 2) * 500, t + a, .11, 'sine', .1, null, 3500 - (i % 2) * 600)); break;
      default: for (let i = 0; i < 2; i++){ const g = tone(92, t + i * .36, .24, 'square', .1); g.gain.setValueAtTime(.1, t + i * .36 + .2); }
    } break;
    case 'page': burst(t, .16, 3200, .6, .22); burst(t + .07, .2, 1900, .6, .16); break;
    case 'pen': burst(t, .1, 4200, 1.4, .16); burst(t + .12, .14, 3600, 1.4, .13); break;
    case 'drop': tone(620, t, .14, 'sine', .2, null, 1500); break;
    case 'bell': tone(523.3, t, 3, 'sine', .11); tone(1244.5, t, 1.8, 'sine', .035); tone(1568, t, 1.2, 'sine', .025); break;
    case 'gate': tone(1760, t, .09, 'square', .035); tone(2217, t + .1, .14, 'square', .035); break;
    case 'step': [0, .34, .68].forEach((a, i) => { burst(t + a, .07, 420 + (i % 2) * 90, 1.2, .26); burst(t + a + .05, .04, 1500, 1, .06); }); break;
    case 'latch': burst(t, .05, 1700, 2, .24); tone(150, t + .05, .14, 'sine', .2, null, 80); burst(t + .16, .05, 1100, 2, .16); break;
    case 'glass': tone(1864.7, t, .5, 'sine', .08); tone(2793.8, t, .3, 'sine', .04); tone(1661.2, t + .13, .45, 'sine', .06); break;
    case 'clack': burst(t, .05, 900, 1.6, .4); tone(210, t, .08, 'triangle', .2, null, 130); break;
    case 'simmer': for (let i = 0; i < 9; i++) tone(170 + Math.random() * 190, t + i * .09 + Math.random() * .05, .09, 'sine', .11, null, 360 + Math.random() * 200); break;
    case 'purr': { const g = tone(430, t, .5, 'triangle', .11, null, 640); g.gain.setValueAtTime(.09, t + .18); tone(860, t + .04, .4, 'sine', .035, null, 1150); break; }
    case 'chirp': [0, .12, .3].forEach(a => tone(3000, t + a, .08, 'sine', .1, null, 4100)); break;
    case 'jingle': [1568, 2093, 1760, 2637].forEach((f, i) => tone(f, t + i * .06, .35, 'sine', .055)); break;
    case 'breathIn': swell(t, 3.6, 500, 1300); break;
    case 'breathOut': swell(t, 5.4, 1200, 380); break;
    /* 物語の中の音(js/season.js の合図で鳴る) */
    case 'shut': swell(t, .55, 2600, 900, .13); burst(t + .5, .09, 260, 1, .5); tone(95, t + .5, .16, 'sine', .22, null, 55); break;
    case 'open': tone(1046.5, t, .3, 'sine', .06); tone(784, t + .2, .4, 'sine', .06); swell(t + .3, .5, 900, 2400, .12); burst(t + .75, .08, 300, 1, .3); break;
    case 'bridge': for (let i = 0; i < 7; i++){ burst(t + i * .3, .16, 130, 1.4, .5); burst(t + i * .3 + .1, .16, 105, 1.4, .42); tone(330, t + i * .3, .25, 'sine', .018); } break;
    case 'bag': [0, .09, .2, .34].forEach((a, i) => burst(t + a, .1 + i * .02, 3400 - i * 500, .7, .15)); break;
    case 'switch': burst(t, .025, 2600, 2, .34); burst(t + .05, .03, 1300, 2, .22); break;
    case 'hang': [0, .5, 1].forEach(a => { const g = tone(400, t + a, .3, 'sine', .07); g.gain.setValueAtTime(.07, t + a + .22); }); break;
    case 'call': [0, 1.7].forEach(a => { for (let i = 0; i < 8; i++) tone(410, t + a + i * .1, .11, 'sine', .055); }); break;
    case 'water': swell(t, 1.7, 1500, 2300, .1); for (let i = 0; i < 6; i++) tone(700 + Math.random() * 500, t + .2 + i * .22, .07, 'sine', .035, null, 1300); break;
    case 'pour': swell(t, 1.9, 700, 1500, .11); for (let i = 0; i < 10; i++) tone(380 + i * 45, t + .1 + i * .16, .1, 'sine', .035, null, 560 + i * 60); break;
    case 'creak': tone(190, t, .28, 'sawtooth', .028, null, 240); tone(230, t + .3, .2, 'sawtooth', .02, null, 180); burst(t + .05, .3, 700, 3, .06); break;
    case 'reji': tone(1975.5, t, .11, 'sine', .1); tone(1975.5, t + .5, .11, 'sine', .1); burst(t + 1, .14, 2400, 1, .13); tone(2637, t + 1.1, .4, 'sine', .035); break;
    case 'lastcall': [0, .42, .84].forEach(a => { tone(880, t + a, .5, 'sine', .07); tone(1108.7, t + a, .4, 'sine', .035); }); break;
    case 'car': swell(t, 2.4, 160, 420, .3); swell(t + 1.7, 1.2, 420, 150, .2); break;
    case 'cardoor': burst(t, .05, 900, 1, .3); tone(110, t + .02, .2, 'sine', .32, null, 55); burst(t + .05, .16, 240, 1, .4); break;
    case 'key': { let a = 0; for (let i = 0; i < 13; i++){ burst(t + a, .022, 1900 + Math.random() * 1300, 1.8, .1 + Math.random() * .07); a += .07 + Math.random() * .1; } burst(t + a + .12, .04, 1100, 1.4, .22); break; }
    case 'umbrella': swell(t, .22, 500, 1500, .22); burst(t + .2, .13, 700, .8, .4); [.5, .68, .8, 1].forEach(a => tone(900 + Math.random() * 500, t + a, .05, 'sine', .05, null, 1700)); break;
    case 'wet': [0, .42, .84].forEach((a, i) => { burst(t + a, .1, 900 + (i % 2) * 200, .8, .16); burst(t + a + .06, .12, 2600, .8, .07); }); break;
    case 'chair': burst(t, .24, 480, 2.4, .3); tone(170, t, .2, 'sawtooth', .02, null, 140); burst(t + .32, .06, 1500, 1.5, .16); break;
    case 'dishes': [[1864, 0], [2489, .17], [2093, .52], [2794, .66]].forEach(([f, a]) => { tone(f, t + a, .3, 'sine', .035); burst(t + a, .03, 3000, 2, .08); }); break;
    case 'doorbell': tone(784, t, .9, 'sine', .15); tone(1568, t, .4, 'sine', .03); tone(622.3, t + .48, 1.3, 'sine', .15); tone(1244.5, t + .48, .5, 'sine', .03); break;
    case 'curtain': for (let i = 0; i < 7; i++) burst(t + i * .05, .04, 3600 + i * 120, 2, .07); swell(t, .5, 1200, 2000, .07); break;
    case 'stamp': burst(t, .05, 500, 1, .5); tone(130, t, .13, 'sine', .34, null, 62); burst(t + .2, .1, 1500, .7, .07); break;
    case 'pop': tone(880, t, .16, 'sine', .22, null, 1320); break;
    case 'send': tone(520, t, .2, 'triangle', .18, null, 1040); break;
    case 'tap': tone(1400, t, .06, 'sine', .08); break;
    case 'punch': burst(t, .07, 2400, 1, .5); tone(120, t, .12, 'sine', .3, null, 60); break;
    case 'soft': [523.3, 659.3, 784].forEach((f, i) => tone(f, t + i * .05, 1.4, 'sine', .07)); break;
    case 'place': tone(440, t, .11, 'triangle', .18, null, 660); break;
    case 'no': tone(240, t, .18, 'triangle', .15, null, 180); break;
  }
};

/* 旅じたくで選んだ音 */
const D = k => (K.S.set.deco || {})[k];
/* 発車の旋律(どれもこのゲームのために作った短い音型)。[高さ, 何秒目] */
const MEL = {
  yoi:  [659.3, 830.6, 987.8, 1318.5, 987.8, 1318.5].map((f, i) => [f, i * .17]),
  kawa: [784, 880, 1046.5, 880, 784, 1174.7, 1046.5].map((f, i) => [f, i * .2]),
  hoshi: [[1318.5, 0], [1568, .14], [2093, .28], [1760, .62], [1568, .76], [2349.3, 1.04]],
  asa:  [[523.3, 0], [659.3, .22], [784, .44], [1046.5, .66], [784, .88], [1318.5, 1.1]],
  oto:  [[587.3, 0], [880, .3], [1174.7, .6]]
};
function swell(t, dur, f0, f1, v, dest){
  const c = A.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noiseBuf; s.loop = true;
  f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v || .17, t + dur * .5); g.gain.linearRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(dest || gS); s.start(t, Math.random()); s.stop(t + dur + .05);
}
/* 五音の音階の一音(寄り道で、触れたところに合わせて鳴らす) */
const PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7];
A.note = function(i, soft){ if (!A.on || !K.S.set.sfx) return; A.resume(); const t = A.ctx.currentTime + .01, f = PENTA[((i % 12) + 12) % 12]; tone(f, t, 1.6, 'sine', soft ? .09 : .14); tone(f * 2, t, .6, 'sine', .02); };
/* 文字送りの音。選んだときだけ、とても小さく */
let lastTick = 0;
A.tick = function(){
  const k = D('type'); if (!k || k === 'none' || !A.on || !K.S.set.sfx) return; const t = A.ctx.currentTime + .005; if (t - lastTick < .085) return; lastTick = t;
  if (k === 'pen') burst(t, .045, 3600 + Math.random() * 1200, 1.4, .055); else if (k === 'type'){ burst(t, .025, 2100, 1.6, .11); tone(240, t, .03, 'triangle', .04); } else tone(760 + Math.random() * 420, t, .07, 'sine', .035, null, 1300);
};

A.amb = function(name, force){
  if (A.cur.amb === name && !force) return; A.cur.amb = name; const my = ++turnA;
  if (!A.on) return;
  const c = A.ctx, t = c.currentTime;
  ambNodes.forEach(n => { try { n.g.gain.setTargetAtTime(0, t, .4); n.stop && setTimeout(n.stop, 1600); } catch(e){} });
  ambNodes = [];
  if (!name) return;
  const loop = (type, freq, q, vol) => {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q || .7;
    g.gain.value = 0; g.gain.setTargetAtTime(vol, t, .8);
    s.connect(f); f.connect(g); g.connect(gA); s.start(t, Math.random() * 1.5);
    const n = { g, stop: () => { try { s.stop(); } catch(e){} } }; ambNodes.push(n); return n;
  };
  const every = (nm, ms, fn) => { const id = setInterval(() => { if (A.cur.amb !== nm || !A.on || turnA !== my){ clearInterval(id); return; } fn(c.currentTime + .05); }, ms); };
  const now = (ms, fn) => every(name, ms, fn), P = p => Math.random() < p;                                // ときどき鳴る音
  const steps = (tt, n, v) => { const far = .5 + Math.random() * .5; for (let i = 0; i < n; i++) burst(tt + i * .52, .06, 380 + (i % 2) * 70, 1.2, v * far * (1 - i / n * .6), gA); };
  const clock = v => { let k = 0; now(1000, tt => { burst(tt, .018, k++ % 2 ? 2300 : 2900, 3, v, gA); }); };
  /* 夜の外の音は、その駅の月に合わせる。夏は蛙、秋は虫、冬は風だけ */
  const season = () => { const m = K.seaMonth(); if (m >= 6 && m <= 8) now(1500, tt => { if (P(.6)) for (let i = 0; i < 4; i++) tone(620 + Math.random() * 60, tt + i * .11, .07, 'triangle', .016, gA, 520); });
    else if (m >= 9 && m <= 11) now(1300, tt => { if (P(.7)) for (let i = 0; i < 5; i++) tone(4100, tt + i * .075, .05, 'sine', .016, gA); }); else now(6000, tt => { if (P(.6)) swell(tt, 4.5, 260, 620, .08, gA); }); };
  if (name === 'train'){
    loop('lowpass', 210, .8, .4); loop('bandpass', 900, .6, .05);
    const id = setInterval(() => { if (A.cur.amb !== 'train' || !A.on){ clearInterval(id); return; }
      const tt = c.currentTime + .05; burst(tt, .09, 95, 1.2, .3, gA); burst(tt + .17, .09, 80, 1.2, .25, gA); }, 1350);
  } else if (name === 'rain'){ loop('highpass', 1800, .5, .12); loop('lowpass', 300, .7, .2); }
  else if (name === 'station'){ loop('lowpass', 700, .5, .22); loop('bandpass', 2600, 2, .015);
    now(7000, tt => { if (P(.5)) steps(tt, 5, .05); else if (P(.4)){ tone(1318.5, tt, .8, 'sine', .016, gA); tone(1046.5, tt + .4, 1, 'sine', .016, gA); } }); }   // 遠い足音、となりのホームの合図
  else if (name === 'cafe'){ loop('bandpass', 520, .5, .17); now(2600, tt => { if (P(.55)){ const f = 1900 + Math.random() * 900; tone(f, tt, .25, 'sine', .022, gA); if (P(.5)) tone(f * 1.19, tt + .13, .2, 'sine', .016, gA); } }); }
  else if (name === 'room'){ loop('lowpass', 120, .9, .16); clock(.05); }
  else if (name === 'night'){ loop('lowpass', 320, .6, .16); season(); now(16000, tt => { if (P(.6)) swell(tt, 5, 180, 420, .1, gA); }); }          // 夜道。遠くを電車が行く
  else if (name === 'church'){ loop('lowpass', 160, .8, .14); loop('bandpass', 480, .6, .018); now(9000, tt => { if (P(.5)) burst(tt, .05, 380, 3, .12, gA); }); }   // 古い木のきしみ
  else if (name === 'ward'){ loop('lowpass', 200, .8, .15); loop('bandpass', 1200, .7, .012); if (K.art.o.time === 'rain') loop('highpass', 2000, .5, .045); now(11000, tt => { if (P(.6)) steps(tt, 6, .03); }); }   // 空調と、廊下の遠い足音
  else if (name === 'kitchen'){ loop('lowpass', 130, 1.4, .24); clock(.045); now(5200, tt => { if (P(.6)) tone(900, tt, .06, 'sine', .035, gA, 1700); }); }   // 冷蔵庫、時計、蛇口のしずく
  else if (name === 'library'){ loop('lowpass', 150, .8, .13); now(4600, tt => { const r = Math.random(); if (r < .4){ burst(tt, .16, 3000, .6, .055, gA); burst(tt + .08, .18, 1900, .6, .04, gA); } else if (r < .65) for (let i = 0; i < 5; i++) burst(tt + i * .13, .07, 4000, 1.4, .025, gA); }); }
  else if (name === 'backroom'){ loop('lowpass', 125, 1.6, .26); loop('bandpass', 1900, .8, .01); clock(.04); now(17000, tt => { if (P(.5)){ swell(tt, 4, 160, 380, .16, gA); for (let i = 0; i < 5; i++) burst(tt + 1.2 + i * .42, .1, 110, 1.3, .14, gA); } else if (P(.5)){ tone(1568, tt, .5, 'sine', .014, gA); tone(1318.5, tt + .25, .6, 'sine', .014, gA); } }); }   // 冷蔵機、線路、店の入口の音
  else if (name === 'car'){ loop('lowpass', 95, 1.8, .42); loop('lowpass', 420, .5, .05); }
  /* ここから下は「ただ乗っている時間」で選べる音 */
  else if (name === 'river'){ season(); const a = loop('bandpass', 700, .5, .16), b = loop('highpass', 2400, .4, .035); loop('lowpass', 260, .7, .14);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .13; lg.gain.value = .05; lfo.connect(lg); lg.connect(a.g.gain); lfo.start(); ambNodes.push({ g: lg, stop: () => { try { lfo.stop(); } catch(e){} } }); }
  else if (name === 'insects'){ loop('lowpass', 180, .8, .1); every(name, 760, tt => { const f = 3900 + Math.random() * 500, n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone(f, tt + i * .07, .05, 'sine', .055, gA); }); }
  else if (name === 'fire'){ loop('lowpass', 240, .8, .24); every(name, 240, tt => { if (Math.random() < .6) burst(tt + Math.random() * .2, .03 + Math.random() * .04, 900 + Math.random() * 2600, 2, .1 + Math.random() * .22, gA); }); }
};

/* 曲: 4小節の和音を静かにくり返す。和音=[根音からの周波数...] */
const N = { C3:130.8, D3:146.8, E3:164.8, F3:174.6, G3:196, A3:220, Bb3:233.1, B3:246.9, C4:261.6, D4:293.7, E4:329.6, F4:349.2, G4:392, A4:440, Bb4:466.2, B4:493.9, C5:523.3, D5:587.3, E5:659.3, F5:698.5, G5:784, A5:880 };
const SONG = {
  dusk:  { bpm: 62, ch: [['F3','A3','C4','E4'], ['A3','C4','E4','G4'], ['D3','F3','A3','C4'], ['Bb3','D4','F4','A4']], top: ['C5','E5','G5','A5','F5'] },
  night: { bpm: 56, ch: [['A3','C4','E4','B4'], ['F3','A3','C4','E4'], ['C3','E3','G3','D4'], ['G3','B3','D4','A4']], top: ['E5','B4','D5','G5','A4'] },
  rain:  { bpm: 50, ch: [['D3','F3','A3','E4'], ['Bb3','D4','F4','A4'], ['G3','Bb3','D4','F4'], ['A3','D4','E4','G4']], top: ['A4','D5','F5','E5'] },
  hope:  { bpm: 68, ch: [['C3','E3','G3','D4'], ['G3','B3','D4','G4'], ['A3','C4','E4','G4'], ['F3','A3','C4','G4']], top: ['G5','E5','C5','D5','A5'] },
  table: { bpm: 72, ch: [['F3','A3','C4','G4'], ['C3','E3','G3','E4'], ['D3','F3','A3','F4'], ['Bb3','D4','F4','C5']], top: ['A4','C5','F5','G5','D5'] },
  town:  { bpm: 64, ch: [['F3','C4','E4','A4'], ['D3','A3','C4','F4'], ['G3','B3','D4','F4'], ['C3','G3','B3','E4']], top: ['C5','A4','G5','E5','D5'] }
};
A.bgm = function(name, force){
  if (A.cur.bgm === name && !force) return; A.cur.bgm = name; const my = ++turn;
  if (bgmTimer){ clearInterval(bgmTimer); bgmTimer = null; }
  if (!A.on) return;
  if (cur){ const o = cur, t = A.ctx.currentTime; cur = null; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, .5); try { o.s.stop(t + 3); } catch(e){} }
  if (!name || !SONG[name]) return;
  song(name).then(buf => { if (my === turn) playFile(buf); }, () => { if (my === turn) synth(name); });
};
/* 曲のファイル。前後に0.5秒ずつ「くり返しの続き」が入っているので、その内側をくり返せば、つなぎ目がずれても切れない */
const PADS = .5, bufs = {};
function song(name){
  if (bufs[name]) return bufs[name];
  const f = 'bgm/' + name + '.mp3', u = K.art.url(f);
  const raw = u.startsWith('data:') ? Promise.resolve(u).then(d => Uint8Array.from(atob(d.slice(d.indexOf(',') + 1)), x => x.charCodeAt(0)).buffer) 
    : location.protocol === 'file:' ? Promise.reject(0)   // ファイルを直接開いたときは読めない(一枚版は中に入っているので鳴る)
    : fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
  const p = raw.then(b => new Promise((ok, ng) => A.ctx.decodeAudioData(b, ok, ng)));
  /* ほどいた音は1曲で25MBほどになるので、2曲ぶんだけ手もとに置く */
  Object.keys(bufs).slice(0, -1).forEach(k => delete bufs[k]); bufs[name] = p; p.catch(() => { delete bufs[name]; }); return p;
}
A.ready = n => (n && A.on ? song(n).then(() => true, () => false) : Promise.resolve(false));   // 先に読んでおく(点検用にも使う)
function playFile(buf){
  const c = A.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + .05;
  s.buffer = buf; s.loop = true; s.loopStart = PADS; s.loopEnd = PADS + LOOP(buf); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(FG, t + 2.2);
  s.connect(g); g.connect(gB); s.start(t, PADS); cur = { s, g };
}
/* くり返しの長さは0.1秒きざみに作ってある。mp3の前後の余白ぶんを切り捨てて求める */
const LOOP = buf => Math.floor((buf.duration - PADS * 2 + .02) * 10) / 10;
const FG = 1.3;   // 合成の曲と同じくらいの大きさに聞こえる値(tools/test_audio.py で測った)
document.addEventListener('visibilitychange', () => { if (!A.ctx) return; if (document.hidden) A.ctx.suspend().catch(() => {}); else A.resume(); });
function synth(name){
  const c = A.ctx, sg = SONG[name], beat = 60 / sg.bpm, bar = beat * 4;
  let next = c.currentTime + .3, i = 0;
  const rnd = K.rng(name.length * 977 + 5);
  bgmTimer = setInterval(() => {
    if (A.cur.bgm !== name){ clearInterval(bgmTimer); return; }
    while (next < c.currentTime + .6){
      const ch = sg.ch[i % sg.ch.length];
      ch.forEach((n, k) => {           // やわらかい持続音
        const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = N[n] * (k % 2 ? 1.003 : .997);
        g.gain.setValueAtTime(0, next); g.gain.linearRampToValueAtTime(.05, next + bar * .35); g.gain.linearRampToValueAtTime(0, next + bar * 1.05);
        o.connect(g); g.connect(gB); g.connect(verb); o.start(next); o.stop(next + bar * 1.1);
      });
      for (let b = 0; b < 4; b++){     // ぽつぽつと鳴るピアノふうの音
        if (rnd() < .62){
          const f = N[b === 0 ? ch[2] : sg.top[Math.floor(rnd() * sg.top.length)]] * (b === 0 ? 2 : 1);
          const tt = next + b * beat + (rnd() < .3 ? beat / 2 : 0);
          const g1 = tone(f, tt, 2.2, 'sine', .08, gB); g1.connect(verb); tone(f * 2, tt, .7, 'triangle', .014, gB);
        }
      }
      next += bar; i++;
    }
  }, 200);
};
A.stopAll = () => { A.amb(null); A.bgm(null); };
})();
