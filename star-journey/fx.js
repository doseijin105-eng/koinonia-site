/* 星をたどって ― 絵・音・演出の部品(画面の本体 index.html から使う)
   絵や音が読みこめないときは null / false を返すので、本体は今までの図形の絵と電子音で動く */
(function (root) {
  'use strict';
  const A = 'assets/';

  /* ---------- 絵 ---------- */
  const IMG = {};
  function load(n) {
    if (IMG[n]) return IMG[n];
    const i = new Image(); i.decoding = 'async'; i.src = A + n + '.webp'; IMG[n] = i; return i;
  }
  // 読みこみが終わっていれば絵を、まだなら null を返す(呼ぶと読みこみが始まる)
  function img(n) { const i = IMG[n] || load(n); return i.complete && i.naturalWidth > 0 ? i : null; }
  function preload(list) { list.forEach(load); }

  /* ---------- 音 ---------- */
  let AC = null, on = true, master = null;
  const bufs = {}, asked = {};
  function ctx() {
    if (!AC) {
      try { AC = new (root.AudioContext || root.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.9; master.connect(AC.destination); } catch (e) { AC = null; }
    }
    if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
    return AC;
  }
  function loadSfx(n) {
    if (asked[n] || !AC) return; asked[n] = 1;
    fetch(A + 'sfx/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b => new Promise((res, rej) => AC.decodeAudioData(b, res, rej)))
      .then(buf => { bufs[n] = buf; }).catch(() => {});
  }
  const SFX = ['tap', 'link1', 'link2', 'link3', 'link4', 'link5', 'link6', 'link7', 'link8', 'back', 'hint', 'ng', 'walk', 'gift', 'appear', 'wind', 'clear', 'star', 'offer', 'shooting'];
  // 効果音を鳴らす。鳴らせたら true(false のとき、本体は電子音を鳴らす)
  function play(n, vol, when) {
    if (!on || !AC) return !on;
    const b = bufs[n]; if (!b) { loadSfx(n); return false; }
    const s = AC.createBufferSource(), g = AC.createGain();
    s.buffer = b; g.gain.value = vol == null ? 0.8 : vol; s.connect(g); g.connect(master);
    s.start(AC.currentTime + (when || 0)); return true;
  }

  // 曲(<audio> をつかう。切りかえはフェード)
  const tracks = {}; let curName = '', hidden = false; const BGM_VOL = 0.42;
  function track(n) {
    if (tracks[n]) return tracks[n];
    const el = new Audio(); el.src = A + 'music/' + n + '.mp3'; el.loop = true; el.preload = 'auto'; el.volume = 0;
    tracks[n] = { el, target: 0 }; return tracks[n];
  }
  function bgm(n) {
    if (n === curName) { if (n && on && !hidden) { const t = track(n); t.target = BGM_VOL; if (t.el.paused) t.el.play().catch(() => {}); } return; }
    if (curName && tracks[curName]) tracks[curName].target = 0;
    curName = n || '';
    if (!n) return;
    const t = track(n); t.target = BGM_VOL;
    if (on && !hidden) t.el.play().catch(() => {});
  }
  setInterval(() => {
    for (const k in tracks) {
      const t = tracks[k], goal = (on && !hidden && k === curName) ? t.target : 0, v = t.el.volume;
      if (Math.abs(v - goal) < 0.02) { if (t.el.volume !== goal) t.el.volume = goal; if (goal === 0 && !t.el.paused) t.el.pause(); }
      else t.el.volume = Math.max(0, Math.min(1, v + (goal > v ? 0.03 : -0.04)));
    }
  }, 60);
  function setOn(v) {
    on = !!v;
    if (on && curName && !hidden) { const t = track(curName); t.target = BGM_VOL; t.el.play().catch(() => {}); }
  }
  function unlock() { // さいしょのタップで呼ぶ
    if (!ctx()) return; SFX.forEach(loadSfx);
    if (on && curName && !hidden) { const t = track(curName); if (t.el.paused) t.el.play().catch(() => {}); }
  }
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    if (hidden) { for (const k in tracks) tracks[k].el.pause(); }
    else if (on && curName) track(curName).el.play().catch(() => {});
  });
  addEventListener('pagehide', () => { for (const k in tracks) tracks[k].el.pause(); });

  /* ---------- 光のつぶ ---------- */
  const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let P = [], SH = [], FLY = [], nextShoot = 3;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function burst(x, y, n, col, spd, life) {
    if (reduce) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * (spd || 120); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, t: 0, life: rnd(.5, 1) * (life || .8), r: rnd(1.5, 3.5), col: col || '255,236,170', star: Math.random() < .4 }); }
  }
  function dust(x, y, dir) {
    if (reduce) return;
    for (let i = 0; i < 3; i++) P.push({ x: x + rnd(-6, 6), y: y + rnd(-2, 2), vx: -dir * rnd(10, 30), vy: rnd(-22, -6), g: 20, t: 0, life: rnd(.4, .8), r: rnd(3, 6), col: '214,180,130', puff: 1 });
  }
  function rain(W, n) { // クリアのとき、上から星がふる
    for (let i = 0; i < (reduce ? n / 4 : n); i++) P.push({ x: rnd(0, W), y: rnd(-260, -10), vx: rnd(-18, 18), vy: rnd(90, 210), g: 30, t: 0, life: rnd(2, 3.4), r: rnd(3, 7), col: ['255,226,120', '255,255,240', '255,190,120', '190,210,255'][i % 4], star: 1, spin: rnd(-3, 3) });
  }
  function fly(im, x0, y0, x1, y1, size, done) { FLY.push({ im, x0, y0, x1, y1, size, t: 0, done }); }
  function starPath(c, x, y, r, rot) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
  function update(dt, W, H, quiet) {
    for (const p of P) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }
    P = P.filter(p => p.t < p.life); if (P.length > 500) P.splice(0, P.length - 500);
    for (const s of SH) { s.t += dt; }
    SH = SH.filter(s => s.t < s.life);
    for (const f of FLY) { f.t += dt; if (f.t >= .7 && !f.fin) { f.fin = 1; f.done && f.done(); } }
    FLY = FLY.filter(f => f.t < .7);
    nextShoot -= dt;
    if (nextShoot <= 0 && !reduce) {
      nextShoot = rnd(5, 11);
      const x = rnd(.15, .95) * W, y = rnd(.04, .3) * H, a = rnd(2.5, 2.9), len = rnd(.18, .3) * Math.max(W, H);
      SH.push({ x, y, dx: Math.cos(a) * len, dy: Math.sin(a) * len, t: 0, life: rnd(.7, 1.1) });
      if (!quiet) play('shooting', .25);
    }
  }
  function drawBack(c) { // 夜空のうしろ:流れ星
    for (const s of SH) {
      const q = s.t / s.life, hx = s.x + s.dx * q, hy = s.y + s.dy * q, tl = Math.max(0, q - .28), tx = s.x + s.dx * tl, ty = s.y + s.dy * tl;
      const g = c.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,250,220,' + (1 - q * q).toFixed(3) + ')');
      c.strokeStyle = g; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, hy); c.stroke();
      c.fillStyle = 'rgba(255,255,240,' + (1 - q * q).toFixed(3) + ')'; c.beginPath(); c.arc(hx, hy, 2.2, 0, 7); c.fill();
    }
  }
  function drawFront(c) { // いちばん手前:光のつぶ、飛んでいく物
    for (const p of P) {
      const a = Math.max(0, 1 - p.t / p.life);
      if (p.puff) { c.fillStyle = 'rgba(' + p.col + ',' + (a * .45).toFixed(3) + ')'; c.beginPath(); c.arc(p.x, p.y, p.r * (1 + p.t * 2), 0, 7); c.fill(); continue; }
      c.fillStyle = 'rgba(' + p.col + ',' + a.toFixed(3) + ')';
      if (p.star) { starPath(c, p.x, p.y, p.r * 1.6, (p.spin || 2) * p.t); c.fill(); } else { c.beginPath(); c.arc(p.x, p.y, p.r * a, 0, 7); c.fill(); }
    }
    for (const f of FLY) {
      const q = Math.min(1, f.t / .7), e = 1 - Math.pow(1 - q, 3), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(q * Math.PI) * 50, s = f.size * (1.3 - .5 * q);
      if (f.im) c.drawImage(f.im, x - s / 2, y - s / 2, s, s);
      c.fillStyle = 'rgba(255,240,170,' + (.5 * (1 - q)).toFixed(3) + ')'; c.beginPath(); c.arc(x, y, s * .7, 0, 7); c.fill();
    }
  }
  function clearFx() { P = []; FLY = []; }

  root.STAR_FX = { img, preload, ctx, play, bgm, setOn, unlock, burst, dust, rain, fly, update, drawBack, drawFront, clearFx, starPath };
})(window);
