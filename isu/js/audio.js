/* 最後の椅子 ― audio.js  曲は bgm/、効果音は sfx/ の音声。読めないときは、その場で合成した音で鳴らす。音がなくても遊べる
   K.audio.bgm('room'|'think'|'seat'|'side'|'ring'|'rain'|'end'|null) / K.audio.se('tap'|'page'|'chair'|'stamp'|'coin'|'buzz'|'pop'|'fade'|'chime'|'door') */
'use strict';
(function () {
  const K = window.K, AU = K.audio = { ctx: null, cur: null };
  let ctx, master, gB, gS, timer = null, nextT = 0, step = 0, rainNode = null, rainGain = null;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  AU.init = function () {
    if (ctx || !K.set.sound) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      ctx = AU.ctx = new C(); master = ctx.createDynamicsCompressor(); master.threshold.value = -16; master.ratio.value = 3; master.connect(ctx.destination);
      gB = ctx.createGain(); gS = ctx.createGain(); gB.connect(master); gS.connect(master); AU.vol(); loadSe();
    } catch (e) { ctx = null; }
  };
  AU.vol = function () { if (!ctx) return; const on = K.set.sound ? 1 : 0; gB.gain.value = on * K.set.bgm / 10 * 0.5; gS.gain.value = on * K.set.se / 10 * 0.6; };
  AU.resume = function () { if (ctx && ctx.state === 'suspended') ctx.resume(); };

  function tone(t, m, dur, vel, kind, out) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    const hz = mtof(m); o.frequency.value = hz; o2.frequency.value = hz * (kind === 'pad' ? 1.003 : 2.001);
    o.type = kind === 'pad' ? 'sine' : 'triangle'; o2.type = 'sine';
    f.type = 'lowpass'; f.frequency.value = kind === 'soft' ? 1400 : kind === 'pad' ? 900 : 2400;
    const a = kind === 'pad' ? 0.6 : 0.012;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = ctx.createGain(); g2.gain.value = kind === 'pad' ? 0.5 : 0.22;
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(out || gB);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  /* 曲:和音の進行と弾き方。8拍で1小節ぶん */
  const PROG = {
    room: { bpm: 66, kind: 'pno', ch: [[53, 57, 60, 65], [50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60]], pat: [0, 2, 1, 3, 2, 1, 3, 2], pad: 0.05 },
    think: { bpm: 54, kind: 'soft', ch: [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 60]], pat: [0, -1, 2, -1, 3, -1, 1, -1], pad: 0.06 },
    seat: { bpm: 60, kind: 'soft', ch: [[65, 60, 57, 53], [62, 57, 53, 50], [58, 53, 50, 46], [60, 55, 52, 48]], pat: [0, 1, 2, 3, -1, 2, 1, -1], pad: 0.07 },
    side: { bpm: 84, kind: 'pno', ch: [[53, 57, 60, 65], [58, 62, 65, 70], [55, 58, 62, 67], [48, 52, 55, 60]], pat: [0, 2, 3, 2, 1, 3, 2, -1], pad: 0.04 },
    ring: { bpm: 63, kind: 'soft', ch: [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]], pat: [0, 1, 2, -1, 3, 2, 1, -1], pad: 0.05 },
    rain: { bpm: 58, kind: 'soft', ch: [[50, 53, 57, 60], [46, 50, 53, 57], [43, 50, 55, 58], [45, 49, 52, 57]], pat: [0, -1, 1, 2, -1, 3, -1, 2], pad: 0.06 },
    end: { bpm: 70, kind: 'pno', ch: [[53, 60, 65, 69], [52, 60, 64, 67], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [53, 60, 65, 69]], pat: [0, 1, 2, 3, 2, 1, 3, 2], pad: 0.05 }
  };
  function sched() {
    const P = PROG[AU.cur]; if (!P || !ctx) return;
    const sp = 60 / P.bpm / 2;
    while (nextT < ctx.currentTime + 0.5) {
      const bar = Math.floor(step / 8) % P.ch.length, i = step % 8, ch = P.ch[bar], k = P.pat[i];
      if (i === 0) { tone(nextT, ch[0] - 12, sp * 8.5, P.pad, 'pad'); tone(nextT, ch[2], sp * 8.5, P.pad * 0.7, 'pad'); }
      if (k >= 0) tone(nextT, ch[k] + (P.kind === 'pno' && i % 4 === 3 ? 12 : 0), sp * 3.4, 0.11 + (i === 0 ? 0.04 : 0), P.kind);
      if (AU.cur === 'end' && i === 4 && bar % 2 === 1) tone(nextT, ch[3] + 12, sp * 5, 0.07, 'soft');
      nextT += sp; step++;
    }
  }
  AU.bgm = function (name) {
    if (!ctx) { AU.cur = name || null; return; }
    if (name === AU.cur && (timer || srcN === name)) return;
    AU.cur = name || null; if (timer) { clearInterval(timer); timer = null; }
    rain(name === 'rain');
    if (!name || !PROG[name]) { stopTrack(); return; }
    if (!noTrack[name]) return track(name);
    synth(name);
  };
  function synth() {
    stopTrack(); if (timer) clearInterval(timer);
    nextT = ctx.currentTime + 0.15; step = 0; timer = setInterval(sched, 120); sched();
  }
  /* 録音の曲(bgm/*.mp3)。その場で読みこみ、直近の2曲だけ覚えておく。読めなければ合成の曲にもどる */
  const noTrack = {}, buf = {}, order = []; let src = null, srcG = null, srcN = null;
  function stopTrack() { if (!src) return; const s = src, g = srcG, t = ctx.currentTime; src = srcG = srcN = null; try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.9); s.stop(t + 1); } catch (e) { } }
  async function bytes(p) {
    const u = K.url(p);
    if (u.slice(0, 5) === 'data:') { const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
    const r = await fetch(u); if (!r.ok) throw new Error('bgm ' + r.status); return r.arrayBuffer();
  }
  async function track(name) {
    if (srcN === name) return;
    try {
      if (!buf[name]) { buf[name] = await ctx.decodeAudioData(await bytes('bgm/' + name + '.mp3')); order.push(name); while (order.length > 2) delete buf[order.shift()]; }
    } catch (e) { noTrack[name] = 1; if (AU.cur === name) synth(); return; }
    if (AU.cur !== name || srcN === name) return;
    stopTrack(); const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = buf[name]; s.loop = true; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 1.2); s.connect(g); g.connect(gB); s.start(); src = s; srcG = g; srcN = name;
  }
  AU.playing = () => srcN || (timer ? 'synth:' + AU.cur : null);
  function noiseBuf(sec) { const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function rain(on) {
    if (!ctx) return;
    if (on && !rainNode) {
      rainNode = ctx.createBufferSource(); rainNode.buffer = noiseBuf(2); rainNode.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.5; rainGain = ctx.createGain(); rainGain.gain.value = 0.0001;
      rainNode.connect(f); f.connect(rainGain); rainGain.connect(gB); rainNode.start(); rainGain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 1.5);
    } else if (!on && rainNode) { try { rainGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.8); rainNode.stop(ctx.currentTime + 0.9); } catch (e) { } rainNode = null; }
  }
  function noise(t, dur, hz, q, vel, type) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf(Math.max(0.1, dur));
    f.type = type || 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(gS); s.start(t); s.stop(t + dur + 0.02);
  }
  /* 効果音の音声(sfx/*.mp3。ChatGPTで作成)と大きさ。読めないとき・まだ読みこめていないときは、下の合成の音で鳴らす。tap と beat は合成のまま */
  const FV = { page: 0.29, chair: 0.48, stamp: 0.6, coin: 0.4, door: 0.53, buzz: 0.42, pop: 0.39, fade: 0.55, chime: 0.36 }, FB = {};
  function loadSe() {
    if (location.protocol === 'file:' || !window.fetch) return;
    Object.keys(FV).forEach(n => { bytes('sfx/' + n + '.mp3').then(b => ctx.decodeAudioData(b)).then(b => { FB[n] = b; }).catch(() => { }); });
  }
  function playSe(n) {
    if (!FB[n]) return false; const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = FB[n]; s.playbackRate.value = 1 + (Math.random() - 0.5) * 0.05; g.gain.value = FV[n]; s.connect(g); g.connect(gS); s.start(); AU.last = n; return true;
  }
  AU.se = function (n) {
    if (!ctx || !K.set.sound || K.auto) return; const t = ctx.currentTime + 0.01;
    try {
      if (playSe(n)) return;
      if (n === 'tap') tone(t, 84, 0.08, 0.12, 'soft', gS);
      else if (n === 'page') noise(t, 0.16, 3200, 0.8, 0.25);
      else if (n === 'chair') { tone(t + 0.12, 38, 0.2, 0.5, 'soft', gS); noise(t, 0.2, 500, 1.2, 0.3); }
      else if (n === 'stamp') { tone(t, 45, 0.16, 0.5, 'soft', gS); noise(t, 0.05, 1500, 1, 0.2); }
      else if (n === 'coin') { tone(t, 88, 0.3, 0.16, 'pno', gS); tone(t + 0.07, 93, 0.4, 0.14, 'pno', gS); }
      else if (n === 'buzz') { [0, 0.16].forEach(d => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 150; g.gain.setValueAtTime(0.09, t + d); g.gain.setValueAtTime(0.0001, t + d + 0.1); o.connect(g); g.connect(gS); o.start(t + d); o.stop(t + d + 0.12); }); }
      else if (n === 'pop') { tone(t, 72, 0.12, 0.2, 'soft', gS); tone(t + 0.06, 79, 0.16, 0.18, 'soft', gS); }
      else if (n === 'fade') { tone(t, 67, 0.25, 0.14, 'soft', gS); tone(t + 0.12, 62, 0.35, 0.12, 'soft', gS); noise(t, 0.3, 900, 0.7, 0.08); }
      else if (n === 'chime') { [72, 76, 79, 84].forEach((m, i) => tone(t + i * 0.09, m, 0.9, 0.13, 'pno', gS)); }
      else if (n === 'door') { noise(t, 0.25, 300, 1, 0.3, 'lowpass'); tone(t + 0.2, 41, 0.18, 0.4, 'soft', gS); }
      else if (n === 'beat') tone(t, 60, 0.18, 0.1, 'soft', gS);
    } catch (e) { }
  };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (K.set.sound) ctx.resume(); });
})();
