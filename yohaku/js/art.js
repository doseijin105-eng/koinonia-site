/* 帰り道の余白 — 絵
   背景と人物は img/ の絵(Geminiで作成。原画の切り分けは tools/cut_art.py)。雨・星・駅名・時計・車窓を過ぎる灯りは、その上にCanvasで描く。
   絵がまだ届いていないとき・読めないときは、これまでどおりCanvasとSVGで描く(下の SC と A.svg)。
   背景: title train platform room campus cafeteria gate church street hospital table
   時間帯 o.time: 'dusk'(夕暮れ) 'night' 'rain' 'day' */
(function(){
'use strict';
const A = K.art = { calm: false, name: 'title', o: {}, t0: performance.now() };
let cv, c, W = 0, H = 0, raf = 0, lastDraw = 0;

const PAL = {
  dusk:  ['#18204f', '#5a3f78', '#d8785f', '#ffcf94'],
  night: ['#050817', '#0c1330', '#1a2452', '#2c3a78'],
  rain:  ['#070b1c', '#101730', '#222b4c', '#343d63'],
  day:   ['#6f9bd8', '#a9c6ea', '#f3d9b8', '#ffe9c9']
};
function sky(x, y, w, h, time){
  const p = PAL[time] || PAL.dusk, g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, p[0]); g.addColorStop(.45, p[1]); g.addColorStop(.82, p[2]); g.addColorStop(1, p[3]);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function glow(x, y, r, col, a){
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalAlpha = a == null ? 1 : a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
}
/* 街並み。tile幅ごとにくり返す。off=横流れ */
function skyline(x0, w, base, maxH, seed, body, lit, litP, off, tile){
  tile = tile || 620; off = ((off || 0) % tile + tile) % tile;
  const r0 = K.rng(seed); const bs = []; let x = 0;
  while (x < tile){ const bw = 22 + r0() * 46, bh = maxH * (.25 + r0() * .75); bs.push([x, bw, bh, r0()]); x += bw + r0() * 6; }
  c.save(); c.beginPath(); c.rect(x0, base - maxH - 4, w, maxH + 6); c.clip();
  for (let k = -1; k * tile - off < w; k++){
    for (const b of bs){
      const bx = x0 + k * tile - off + b[0]; if (bx > x0 + w || bx + b[1] < x0) continue;
      c.fillStyle = body; c.fillRect(bx, base - b[2], b[1], b[2]);
      if (lit){
        const rr = K.rng(Math.floor(b[3] * 1e6)); c.fillStyle = lit;
        for (let wy = base - b[2] + 5; wy < base - 5; wy += 8) for (let wx = bx + 4; wx < bx + b[1] - 5; wx += 7) if (rr() < litP) c.fillRect(wx, wy, 3, 4);
      }
    }
  }
  c.restore();
}
function stars(x, y, w, h, n, seed, t){
  const r = K.rng(seed); c.fillStyle = '#fff';
  for (let i = 0; i < n; i++){ const sx = x + r() * w, sy = y + r() * h, tw = .35 + .45 * Math.sin(t / 900 + i); c.globalAlpha = tw * (.4 + r() * .6); c.fillRect(sx, sy, 1.4, 1.4); }
  c.globalAlpha = 1;
}
function rain(x, y, w, h, t, n, a){
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = 'rgba(190,205,240,' + (a || .35) + ')'; c.lineWidth = 1;
  const r = K.rng(77); c.beginPath();
  for (let i = 0; i < n; i++){ const sp = 520 + r() * 380, px = x + r() * (w + 60), py = y + ((r() * h + t / 1000 * sp) % (h + 40)) - 20; c.moveTo(px, py); c.lineTo(px - 6, py + 16); }
  c.stroke(); c.restore();
}
/* 湯気。x,y=立ちのぼる所、s=大きさ */
function steam(x, y, s, t, a){
  for (let i = 0; i < 5; i++){ const k = ((t / 3400 + i / 5) % 1), px = x + Math.sin(t / 900 + i * 2 + k * 5) * s * (.12 + k * .3), py = y - k * s * 1.7; glow(px, py, s * (.16 + k * .34), 'rgba(238,240,255,.5)', Math.sin(k * Math.PI) * (a || .34)); }
}
/* 窓をつたう雨つぶ */
function drops(x, y, w, h, t, n){
  const r = K.rng(53); c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const px = x + r() * w, st = r(), sp = 7000 + r() * 9000, k = (t / sp + st) % 1, e = k < .55 ? k * .25 : .1375 + (k - .55) * 2.2, py = y + (e * 1.1 - .05 + r() * .25) * h, L = (k < .55 ? 2 : 12) * (h / 220), sw = Math.sin(py / 9 + i) * 1.2;
    c.strokeStyle = 'rgba(205,218,248,.34)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, py - L); c.lineTo(px + sw, py); c.stroke(); c.fillStyle = 'rgba(232,239,255,.6)'; c.beginPath(); c.arc(px + sw, py, 1.7, 0, 7); c.fill(); }
}
const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
function rr(x, y, w, h, r, col){ c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); }

const SC = {};
SC.title = function(t, o){
  sky(0, 0, W, H * .62, 'dusk'); stars(0, 0, W, H * .25, 40, 3, t);
  glow(W * .68, H * .56, H * .34, 'rgba(255,214,150,.75)', .8);
  skyline(0, W, H * .60, H * .16, 11, '#3a2d5c', 'rgba(255,220,160,.55)', .16, t / 400);
  skyline(0, W, H * .62, H * .24, 5, '#161c44', 'rgba(255,217,160,.9)', .22, t / 140);
  R(0, H * .62, W, H * .38, '#0b1026');
  const g = c.createLinearGradient(0, H * .62, 0, H * .8); g.addColorStop(0, 'rgba(240,147,106,.45)'); g.addColorStop(1, 'rgba(8,12,30,0)'); c.fillStyle = g; c.fillRect(0, H * .62, W, H * .2);
  const by = H * .665; R(0, by, W, 3, '#060917');                 // 鉄橋
  for (let x = (-(t / 30) % 40); x < W; x += 40) R(x, by + 3, 3, H * .05, '#060917');
  const tx = ((t / 9) % (W + 520)) - 260;                           // 電車
  for (let k = 0; k < 4; k++){ rr(tx + k * 64, by - 17, 60, 17, 3, '#1a2148'); c.fillStyle = '#ffe2ae'; for (let q = 0; q < 5; q++) c.fillRect(tx + k * 64 + 5 + q * 11, by - 13, 7, 6); }
  glow(tx + 256, by - 8, 30, 'rgba(255,230,180,.6)', .7);
};
SC.train = function(t, o){
  const time = o.time || 'dusk', wy = H * .13, wh = H * .37, wx = W * .06, ww = W * .88;
  R(0, 0, W, H, '#151a36');
  sky(wx, wy, ww, wh, time);
  if (time === 'night' || time === 'rain') stars(wx, wy, ww, wh * .4, 14, 9, t);
  if (o.stop){                                                     // 駅に停車中
    R(wx, wy + wh * .58, ww, wh * .42, '#262c4e'); R(wx, wy + wh * .12, ww, wh * .07, '#1a1f40');
    for (let i = 0; i < 3; i++){ const px = wx + ww * (.18 + i * .32); R(px, wy + wh * .19, 5, wh * .4, '#1a1f40'); glow(px + 2, wy + wh * .24, 46, 'rgba(255,225,170,.55)', .8); }
    rr(wx + ww * .3, wy + wh * .3, ww * .4, wh * .17, 3, '#f1ead8'); c.fillStyle = '#20264a'; c.font = '600 ' + Math.round(wh * .1) + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.station || '', wx + ww * .5, wy + wh * .385);
  } else {
    const sp = time === 'day' ? 0 : 1;
    skyline(wx, ww, wy + wh * .86, wh * .36, 21, time === 'dusk' ? '#4a3566' : '#11173a', sp && 'rgba(255,220,160,.6)', .14, t / 60);
    skyline(wx, ww, wy + wh, wh * .5, 8, time === 'dusk' ? '#221c46' : '#080c22', sp && 'rgba(255,217,160,.95)', .2, t / 18);
    const px = wx + ww - ((t / 2.2) % (ww + 300));                 // 流れる架線柱と灯り
    R(px, wy, 4, wh, 'rgba(8,10,24,.85)'); glow(px + 150, wy + wh * .7, 26, 'rgba(255,214,150,.7)', .7);
  }
  if (time === 'rain'){ rain(wx, wy, ww, wh, t, 60, .4);
    const r = K.rng(31); c.fillStyle = 'rgba(200,215,245,.5)';
    for (let i = 0; i < 16; i++){ const dx = wx + r() * ww, dy = wy + ((r() * wh + t / (60 + r() * 80)) % wh); c.beginPath(); c.ellipse(dx, dy, 1.6, 3, 0, 0, 7); c.fill(); } }
  const gg = c.createLinearGradient(wx, wy, wx + ww, wy + wh); gg.addColorStop(0, 'rgba(255,255,255,.07)'); gg.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(wx, wy, ww, wh);
  c.strokeStyle = '#3b4370'; c.lineWidth = 6; c.strokeRect(wx, wy, ww, wh); R(wx + ww / 2 - 4, wy, 8, wh, '#3b4370'); R(wx, wy + wh * .3, ww, 3, '#3b4370');
  R(0, 0, W, wy - 8, '#1d2346');                                   // 天井と広告
  const ads = ['#c9b79a', '#8fa7c9', '#d6a08a', '#a9c2a4']; for (let i = 0; i < 4; i++) rr(W * .07 + i * W * .22, wy * .34, W * .19, wy * .34, 2, ads[i]);
  R(0, wy - 12, W, 4, '#58608f');
  for (let i = 0; i < 5; i++){ const sx = W * (.14 + i * .18), sw = Math.sin(t / 700 + i) * 3; c.strokeStyle = '#c9cfe6'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, wy - 10); c.lineTo(sx + sw, wy + 18); c.stroke(); c.beginPath(); c.arc(sx + sw, wy + 28, 9, 0, 7); c.stroke(); }
  R(0, wy + wh + 6, W, H, '#232a52'); rr(-10, wy + wh + H * .07, W + 20, H * .5, 18, '#2d4a5a'); R(0, wy + wh + H * .07, W, 5, '#3c6173');
  glow(W / 2, 0, H * .55, 'rgba(255,225,170,.20)');
};
SC.platform = function(t, o){
  const time = o.time || 'dusk'; sky(0, 0, W, H * .6, time);
  if (time !== 'dusk') stars(0, 0, W, H * .3, 30, 4, t);
  skyline(0, W, H * .56, H * .2, 14, time === 'dusk' ? '#3d2f60' : '#0e1434', 'rgba(255,217,160,.8)', .18, 0);
  R(0, H * .56, W, H * .44, '#1a2042'); R(0, H * .56, W, 4, '#d9c36a'); R(0, H * .585, W, 2, 'rgba(217,195,106,.5)');
  R(0, H * .08, W, H * .045, '#141936'); R(0, H * .125, W, 3, '#2c3566');
  for (let i = 0; i < 3; i++){ const px = W * (.12 + i * .38); R(px, H * .125, 8, H * .44, '#232a55'); glow(px + 4, H * .17, H * .16, 'rgba(255,225,170,.5)', .9); }
  rr(W * .27, H * .2, W * .46, H * .085, 4, '#f1ead8'); R(W * .27, H * .268, W * .46, 4, '#f0936a');
  c.fillStyle = '#20264a'; c.font = '600 ' + Math.round(H * .042) + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.station || '余白線', W / 2, H * .24);
  rr(W * .1, H * .49, W * .3, H * .014, 3, '#3b4370'); R(W * .13, H * .5, 4, H * .06, '#3b4370'); R(W * .37, H * .5, 4, H * .06, '#3b4370');
  if (time === 'rain') rain(0, 0, W, H * .56, t, 90, .3);
};
SC.room = function(t, o){
  R(0, 0, W, H, '#11162f'); const wx = W * .52, wy = H * .1, ww = W * .4, wh = H * .3;
  sky(wx, wy, ww, wh, o.time || 'night'); skyline(wx, ww, wy + wh, wh * .55, 17, '#090d24', 'rgba(255,217,160,.9)', .25, 0);
  if (o.time === 'rain') rain(wx, wy, ww, wh, t, 40, .4);
  c.strokeStyle = '#39416e'; c.lineWidth = 5; c.strokeRect(wx, wy, ww, wh); R(wx + ww / 2 - 2, wy, 4, wh, '#39416e');
  R(wx - 16, wy - 8, 16, wh + 30, '#2a3058'); R(wx + ww, wy - 8, 16, wh + 30, '#2a3058');
  R(0, H * .52, W, H * .48, '#1b2144'); rr(W * .06, H * .44, W * .4, H * .02, 3, '#4a3b34'); R(W * .09, H * .46, 5, H * .1, '#4a3b34'); R(W * .42, H * .46, 5, H * .1, '#4a3b34');
  R(W * .16, H * .36, 3, H * .08, '#8a8fa8'); c.fillStyle = '#ffe2ae'; c.beginPath(); c.moveTo(W * .1, H * .37); c.lineTo(W * .23, H * .37); c.lineTo(W * .2, H * .32); c.lineTo(W * .13, H * .32); c.fill();
  glow(W * .165, H * .4, H * .26, 'rgba(255,214,150,.42)', .75 + .05 * Math.sin(t / 1300));
  rr(W * .28, H * .405, W * .1, H * .035, 2, '#cfd6ee');
};
SC.campus = function(t, o){
  R(0, 0, W, H, '#151a38');
  for (let i = 0; i < 3; i++){ const x = W * (.08 + i * .31), w = W * .22; sky(x, H * .1, w, H * .36, o.time || 'dusk'); c.strokeStyle = '#3a4270'; c.lineWidth = 4; c.strokeRect(x, H * .1, w, H * .36); R(x, H * .26, w, 3, '#3a4270'); }
  for (let i = 0; i < 2; i++){ const x = i ? W * .86 : 0; R(x, H * .08, W * .14, H * .46, '#241f36'); const r = K.rng(40 + i); for (let y = H * .1; y < H * .52; y += H * .05) for (let q = x + 3; q < x + W * .14 - 6; q += 7){ c.fillStyle = ['#7a5a4a', '#56698a', '#8a7a52', '#4f7a6a'][Math.floor(r() * 4)]; c.fillRect(q, y, 5, H * .04); } }
  R(0, H * .54, W, H * .46, '#1d2245'); rr(W * .1, H * .5, W * .8, H * .025, 3, '#5a463a');
  glow(W * .5, H * .44, H * .28, 'rgba(255,214,150,.3)');
};
SC.cafeteria = function(t, o){
  const time = o.time || 'day'; R(0, 0, W, H, '#1a1f40'); sky(0, H * .08, W, H * .4, time);
  skyline(0, W, H * .48, H * .12, 23, time === 'day' ? '#7d93b8' : '#2d2a52', time === 'day' ? null : 'rgba(255,217,160,.8)', .2, 0);
  for (let i = 0; i <= 4; i++) R(W * i / 4 - 3, H * .08, 6, H * .4, '#30365e'); R(0, H * .28, W, 4, '#30365e');
  R(0, H * .48, W, H * .52, '#232849');
  for (let i = 0; i < 2; i++){ const x = W * (.1 + i * .45); rr(x, H * .53, W * .34, H * .02, 3, '#c9b89a'); R(x + W * .16, H * .55, 5, H * .08, '#8b8fa5'); rr(x + W * .02, H * .57, W * .09, H * .012, 2, '#4d5a8a'); rr(x + W * .23, H * .57, W * .09, H * .012, 2, '#4d5a8a'); }
  glow(W * .75, H * .2, H * .4, time === 'day' ? 'rgba(255,240,200,.35)' : 'rgba(240,147,106,.35)');
};
SC.gate = function(t, o){
  R(0, 0, W, H, '#0e1330'); sky(0, H * .1, W, H * .3, 'night');
  const r = K.rng(61); for (let i = 0; i < 46; i++){ const x = r() * W, y = H * (.14 + r() * .24), col = ['255,217,160', '240,147,106', '170,190,255', '255,255,255'][Math.floor(r() * 4)]; glow(x, y, 5 + r() * 9, 'rgba(' + col + ',.9)', .35 + .3 * Math.sin(t / 600 + i)); }
  R(0, 0, W, H * .1, '#151a3a'); for (let i = 0; i < 4; i++) glow(W * (.14 + i * .24), H * .1, H * .12, 'rgba(230,236,255,.35)');
  rr(W * .14, H * .13, W * .72, H * .1, 4, '#05070f'); c.fillStyle = '#ffb44a'; c.font = Math.round(H * .024) + 'px monospace'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('余白線 上り', W * .18, H * .162); c.fillText('最終 ' + (o.clock || '23:38') + ' 夕凪ゆき', W * .18, H * .2);
  R(0, H * .46, W, H * .54, '#1a1f44');
  for (let i = 0; i < 4; i++){ const x = W * (.08 + i * .23); rr(x, H * .4, W * .1, H * .16, 4, '#39416f'); R(x + W * .03, H * .415, W * .04, 5, i === 3 ? '#e86a6a' : '#8fe0b0'); }
  glow(W / 2, H * .5, H * .3, 'rgba(200,215,255,.12)');
};
SC.church = function(t, o){
  sky(0, 0, W, H * .62, o.time || 'night'); stars(0, 0, W, H * .4, 46, 12, t);
  R(0, H * .56, W, H * .44, '#0d1128');
  c.fillStyle = '#1c2247'; c.beginPath(); c.moveTo(W * .22, H * .56); c.lineTo(W * .22, H * .34); c.lineTo(W * .5, H * .2); c.lineTo(W * .78, H * .34); c.lineTo(W * .78, H * .56); c.fill();
  R(W * .494, H * .1, W * .012, H * .1, '#cfd6ee'); R(W * .47, H * .13, W * .06, H * .012, '#cfd6ee');
  for (let i = 0; i < 3; i++){ const x = W * (.29 + i * .16); rr(x, H * .38, W * .08, H * .1, 12, '#ffd9a0'); glow(x + W * .04, H * .43, H * .1, 'rgba(255,214,150,.5)', .8 + .08 * Math.sin(t / 1100 + i)); }
  rr(W * .455, H * .47, W * .09, H * .09, 4, '#3a2b25');
  c.fillStyle = '#070a1b'; c.beginPath(); c.arc(W * .1, H * .42, W * .13, 0, 7); c.fill(); R(W * .095, H * .42, W * .012, H * .15, '#070a1b');
  R(W * .88, H * .3, 3, H * .27, '#2a3158'); glow(W * .882, H * .3, H * .1, 'rgba(255,225,170,.6)');
  if (o.time === 'rain') rain(0, 0, W, H * .6, t, 80, .3);
};
SC.street = function(t, o){
  sky(0, 0, W, H * .6, o.time || 'rain');
  skyline(0, W, H * .56, H * .34, 71, '#080b20', 'rgba(255,217,160,.8)', .16, 0);
  R(0, H * .56, W, H * .44, '#0b0f25');
  for (let i = 0; i < 3; i++){ const x = W * (.16 + i * .34); R(x, H * .3, 3, H * .27, '#262d55'); glow(x + 1, H * .3, H * .13, 'rgba(255,225,170,.7)');
    const g = c.createLinearGradient(0, H * .56, 0, H * .8); g.addColorStop(0, 'rgba(255,220,160,.35)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.fillRect(x - 10, H * .56, 22, H * .24); }
  rain(0, 0, W, H, t, 130, .34);
};
SC.hospital = function(t, o){
  R(0, 0, W, H, '#17203a'); c.fillStyle = '#1f2a48'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * .3, H * .5); c.lineTo(W * .7, H * .5); c.lineTo(W, H); c.fill();
  R(W * .3, H * .16, W * .4, H * .34, '#101730'); sky(W * .38, H * .2, W * .24, H * .2, 'rain'); rain(W * .38, H * .2, W * .24, H * .2, t, 30, .45);
  c.strokeStyle = '#3d4a70'; c.lineWidth = 4; c.strokeRect(W * .38, H * .2, W * .24, H * .2);
  for (let i = 0; i < 2; i++){ const x = i ? W * .76 : W * .1; rr(x, H * .24, W * .14, H * .3, 3, '#243052'); }
  rr(W * .44, H * .11, W * .12, H * .03, 3, '#4fb38a'); glow(W * .5, H * .12, H * .1, 'rgba(120,220,170,.25)');
  rr(W * .08, H * .5, W * .26, H * .016, 3, '#52607f'); R(W * .11, H * .51, 4, H * .05, '#52607f'); R(W * .3, H * .51, 4, H * .05, '#52607f');
  glow(W / 2, H * .05, H * .5, 'rgba(210,225,255,.16)');
};
SC.table = function(t, o){
  R(0, 0, W, H, '#1b1730'); const wx = W * .1, ww = W * .8;
  sky(wx, H * .09, ww, H * .22, 'night'); skyline(wx, ww, H * .31, H * .12, 91, '#090d24', 'rgba(255,217,160,.9)', .24, 0);
  c.strokeStyle = '#3d3558'; c.lineWidth = 5; c.strokeRect(wx, H * .09, ww, H * .22);
  R(W * .498, 0, 3, H * .2, '#6b6480'); c.fillStyle = '#ffd9a0'; c.beginPath(); c.moveTo(W * .4, H * .25); c.lineTo(W * .6, H * .25); c.lineTo(W * .55, H * .19); c.lineTo(W * .45, H * .19); c.fill();
  glow(W * .5, H * .3, H * .42, 'rgba(255,205,140,.5)', .9 + .04 * Math.sin(t / 1500));
  R(0, H * .5, W, H * .5, '#231d3a'); c.fillStyle = '#7a5a45'; c.beginPath(); c.ellipse(W * .5, H * .55, W * .46, H * .07, 0, 0, 7); c.fill();
  const n = o.seats == null ? 4 : o.seats;
  for (let i = 0; i < 6; i++){ const x = W * (.17 + i * .132), y = H * (.55 + (i % 2 ? .012 : -.012)); c.fillStyle = i < n ? '#f4ecdb' : 'rgba(244,236,219,.18)'; c.beginPath(); c.ellipse(x, y, W * .045, H * .014, 0, 0, 7); c.fill(); if (i < n) glow(x, y - 6, 16, 'rgba(255,255,255,.25)'); }
};

/* v1.3.0 の場所。絵が読めないときは、近い場所の描き方で代える */
SC.river = (t, o) => SC.street(t, { time: 'night' }); SC.kitchen = (t, o) => SC.table(t, { seats: 2 }); SC.car = (t, o) => SC.street(t, { time: 'night' });
SC.ward = (t, o) => SC.hospital(t, o); SC.backroom = SC.newhome = (t, o) => SC.room(t, { time: 'night' });

/* ---------- 絵のファイル ---------- */
/* 一枚版(tools/build.py)では window.KAERI_FILES に中身が入っている */
A.url = f => (window.KAERI_FILES && window.KAERI_FILES[f]) || f;
const pics = {};
function pic(name){
  let p = pics[name]; if (p) return p;
  p = pics[name] = { im: new Image(), ok: false, bad: false };
  p.im.onload = () => { p.ok = true; if (A.calm || K.T.auto) draw(4000); }; p.im.onerror = () => { p.bad = true; };
  p.im.src = A.url('img/' + name + '.webp'); return p;
}
/* 先に読んでおく(背景 → 人物の順に、2つずつ) */
A.pic = pic; A.stars = stars; A.glow = glow; A.rain = rain; A.redraw = () => draw(4000);
A.preload = function(){
  if (K.T.auto) return;
  pic('pano'); const q = ['title', 'train_night', 'train_dusk', 'platform', 'room_night', 'church_night', 'table_home', 'gate', 'room_day', 'street_night', 'campus', 'table_cafe', 'train_rain', 'street_rain', 'hospital', 'church_day', 'cafeteria', 'table_big', 'river', 'kitchen', 'newhome', 'car', 'backroom', 'ward', 'hill', 'ground', 'desk'].map(n => 'bg_' + n)
    .concat(Object.keys(FILES).flatMap(id => FILES[id].split('').map(f => 'ch_' + id + '_' + f)));
  const step = () => { const n = q.shift(); if (!n) return; const p = pic(n); if (p.ok || p.bad) return step(); p.im.addEventListener('load', step); p.im.addEventListener('error', step); };
  step(); step();
};
/* 場面 → 絵。[ファイル, 横の中心(0〜1)] */
function picOf(name, o){
  const t = o.time;
  switch (name){
    case 'title': return ['title', .52];
    case 'train': return ['train_' + (t === 'rain' ? 'rain' : t === 'night' ? 'night' : 'dusk'), .47];
    case 'platform': return ['platform', .42];
    case 'gate': return ['gate', .5];
    case 'room': return ['room_' + (t === 'day' || t === 'dusk' ? 'day' : 'night'), .55];
    case 'campus': return ['campus', .5];
    case 'cafeteria': return ['cafeteria', .5];
    case 'church': return ['church_' + (t === 'day' ? 'day' : 'night'), .5];
    case 'street': return ['street_' + (t === 'night' ? 'night' : 'rain'), .5];
    case 'hospital': return ['hospital', .5];
    case 'river': return ['river', .5]; case 'kitchen': return ['kitchen', .5]; case 'car': return ['car', .55]; case 'ward': return ['ward', .5]; case 'backroom': return ['backroom', .42]; case 'newhome': return ['newhome', .52];
    case 'hill': return ['hill', .5]; case 'ground': return ['ground', .5]; case 'desk': return ['desk', .5];
    case 'table': return [o.at === 'cafe' ? 'table_cafe' : (o.seats || 0) > 2 ? 'table_big' : 'table_home', .5];
  }
  return null;
}
/* 絵を画面いっぱいに置き、その上に動くものを重ねる。絵がまだなら false */
function painted(t, o){
  const k = picOf(A.name, o); if (!k) return false; const p = pic('bg_' + k[0]); if (!p.ok) return false;
  const iw = p.im.naturalWidth, ih = p.im.naturalHeight, z = A.calm ? 1 : 1 + .011 * (1 - Math.cos(t / 9000)), s = Math.max(W / iw, H / ih) * z, w = iw * s, h = ih * s;
  const x = Math.min(0, Math.max(W - w, W / 2 - w * k[1])), sway = A.name === 'train' && !A.calm ? Math.sin(t / 420) * .8 : 0, y = (H - h) * (h > H && z > 1 ? Math.min(1, H * (z - 1) * .4 / (h - H)) : 0);
  c.fillStyle = '#080c1e'; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high';
  c.drawImage(p.im, x, y + sway - (sway ? 1 : 0), w, h + (sway ? 2 : 0)); A.tf = { k: k[0], x, y, w, h };   // 絵の置き場所(見つけものの当たりに使う)
  const X = v => x + v * w, Y = v => y + v * h;
  const clip = (a, b, d, e, r) => { c.save(); c.beginPath(); c.roundRect ? c.roundRect(X(a), Y(b), d * w, e * h, r || 0) : c.rect(X(a), Y(b), d * w, e * h); c.clip(); };
  if (A.name === 'train'){
    const wins = [[.225, .305, .5, .287], [.774, .305, .25, .287]];
    for (const v of wins){
      clip(v[0], v[1], v[2], v[3], 8);
      if (!A.calm){                                                // 車窓を過ぎる架線柱と街の灯り
        const dusk = k[0] === 'train_dusk', cyc = (t / 1000) % 5.2, px = X(1.15) - cyc / .75 * w * 1.1;
        if (cyc < .85){ const g = c.createLinearGradient(px - w * .05, 0, px + w * .05, 0); g.addColorStop(0, 'rgba(8,10,24,0)'); g.addColorStop(.5, dusk ? 'rgba(50,30,50,.55)' : 'rgba(4,6,16,.75)'); g.addColorStop(1, 'rgba(8,10,24,0)'); c.fillStyle = g; c.fillRect(px - w * .05, Y(v[1]), w * .1, v[3] * h); }
        for (let i = 0; i < 4; i++){ const sp = 1.7 + i * .9, gx = X(1.1) - ((t / 1000 / sp + i * .37) % 1) * w * 1.1; glow(gx, Y(.50 + (i % 2) * .04), w * (.03 + i * .008), 'rgba(255,214,150,.75)', dusk ? .3 : .5); }
      }
      if (o.time === 'rain'){ rain(X(v[0]), Y(v[1]), v[2] * w, v[3] * h, t, 40, .3); drops(X(v[0]), Y(v[1]), v[2] * w, v[3] * h, t, v[2] > .3 ? 16 : 8); }
      c.restore();
    }
    if (o.stop && o.station) sign(X(.475), Y(.43), w * .36, h * .075, o.station);
  }
  else if (A.name === 'platform') label(o.station || '余白線', X(.39), Y(.252), h * .036, '#20264a', w * .36);
  else if (A.name === 'gate'){
    c.fillStyle = '#ffb44a'; c.font = '600 ' + Math.round(h * .0215) + 'px ui-monospace,monospace'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText('余白線 上り', X(.27), Y(.222), w * .46); c.fillText('最終 ' + (o.clock || '23:38') + ' 夕凪ゆき', X(.27), Y(.256), w * .46);
  }
  else if (A.name === 'room'){
    if (o.time === 'rain'){ clip(.48, .215, .455, .275); rain(X(.48), Y(.215), .455 * w, .275 * h, t, 46, .4); drops(X(.48), Y(.215), .455 * w, .275 * h, t, 14); c.restore(); }
    if (k[0] === 'room_night') glow(X(.415), Y(.44), h * .16, 'rgba(255,205,130,.32)', .75 + .12 * Math.sin(t / 1300));
  }
  else if (A.name === 'street' && k[0] === 'street_rain') rain(0, 0, W, H, t, 110, .3);
  else if (A.name === 'church' && k[0] === 'church_night'){
    c.save(); c.beginPath(); c.rect(0, 0, W, Y(.2)); c.clip(); stars(0, 0, W, Y(.2), 26, 12, t); c.restore();
    glow(X(.3), Y(.5), h * .09, 'rgba(255,205,130,.35)', .7 + .15 * Math.sin(t / 1100));
    if (o.time === 'rain') rain(0, 0, W, H, t, 80, .3);
  }
  else if (A.name === 'river'){
    stars(0, 0, W, Y(.24), 24, 21, t); glow(X(.285), Y(.272), h * .085, 'rgba(255,205,130,.4)', .75 + .1 * Math.sin(t / 1500));
    for (let i = 0; i < 9; i++){ const gx = X(.6 + ((i * .137) % .38)), gy = Y(.415 + ((i * .061) % .1)); glow(gx + Math.sin(t / 700 + i) * 3, gy, w * .022, 'rgba(255,214,150,.8)', .16 + .2 * Math.abs(Math.sin(t / 1100 + i * 1.7))); }   // 川面のきらめき
    const q = (t / 1000) % 24; if (q < 7 && !A.calm){ const tx = .33 + q / 7 * .55; c.save(); c.beginPath(); c.rect(X(.385), Y(.35), w * .33, h * .04); c.clip(); for (let i = 0; i < 9; i++) glow(X(tx - i * .017), Y(.3785), w * .011, 'rgba(255,232,180,1)', .9); c.restore(); }   // 鉄橋をわたる電車
  }
  else if (A.name === 'kitchen'){ glow(X(.37), Y(.215), h * .17, 'rgba(255,205,130,.3)', .7 + .08 * Math.sin(t / 1500)); steam(X(.905), Y(.415), h * .05, t, .3); }
  else if (A.name === 'car'){ steam(X(.565), Y(.628), h * .045, t); steam(X(.645), Y(.655), h * .045, t + 900); glow(X(.37), Y(.43), h * .05, 'rgba(255,170,90,.35)', .6 + .1 * Math.sin(t / 1900)); }
  else if (A.name === 'ward'){ if (o.time === 'rain'){ c.save(); c.beginPath(); [[0, .085], [.455, .13], [.455, .44], [0, .47]].forEach(p => c.lineTo(X(p[0]), Y(p[1]))); c.clip(); rain(X(0), Y(.045), .46 * w, .375 * h, t, 26, .22); drops(X(0), Y(.045), .46 * w, .375 * h, t, 14); c.restore(); } glow(X(.705), Y(.337), h * .1, 'rgba(255,205,130,.32)', .75 + .06 * Math.sin(t / 1700)); }
  else if (A.name === 'backroom'){
    const q = (t / 1000) % 17; if (q < 2.4 && !A.calm){ clip(0, .11, .385, .25); for (let i = 0; i < 6; i++) glow(X(.6 - q / 2.4 * 1.1 + i * .075), Y(.292), w * .045, 'rgba(255,230,180,.95)', .7); c.restore(); }   // 窓の外を過ぎる電車
    glow(X(.335), Y(.425), h * .07, 'rgba(170,205,255,.32)', .8 + .08 * Math.sin(t / 420)); glow(X(.46), Y(.365), h * .1, 'rgba(255,205,130,.32)', .75); steam(X(.245), Y(.468), h * .032, t, .26);
  }
  else if (A.name === 'newhome'){ glow(X(.23), Y(.615), h * .13, 'rgba(255,205,130,.34)', .75 + .1 * Math.sin(t / 1300)); clip(.37, .2, .63, .13, 0); stars(X(.37), Y(.2), w * .63, h * .13, 9, 33, t); c.restore(); }
  else if (A.name === 'hospital'){ clip(.31, .315, .4, .157); rain(X(.31), Y(.315), .4 * w, .157 * h, t, 30, .35); c.restore(); }
  else if (A.name === 'table'){ const ly = k[0] === 'table_home' ? .13 : .15; glow(X(.52), Y(ly), h * .2, 'rgba(255,205,130,.3)', .7 + .1 * Math.sin(t / 1500)); }
  else if (A.name === 'title'){ const g = c.createLinearGradient(0, 0, 0, H * .34); g.addColorStop(0, 'rgba(10,14,40,.62)'); g.addColorStop(.7, 'rgba(10,14,40,.42)'); g.addColorStop(1, 'rgba(10,14,40,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * .34); stars(0, 0, W, Y(.16), 22, 3, t); glow(X(.4), Y(.43), h * .16, 'rgba(255,200,130,.3)', .7 + .15 * Math.sin(t / 1700)); }
  return true;
}
function label(s, x, y, size, col, maxW){ c.fillStyle = col; c.font = '600 ' + Math.round(size) + 'px "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y, maxW); }
function sign(x, y, w, h, s){ rr(x - w / 2, y - h / 2, w, h, 3, '#f1ead8'); R(x - w / 2, y + h * .32, w, h * .1, '#f0936a'); label(s, x, y - h * .06, h * .5, '#20264a', w * .9); }

function frame(now){
  raf = requestAnimationFrame(frame);
  if (now - lastDraw < 33) return; lastDraw = now; draw(now - A.t0);
}
function draw(t){
  if (!c || !W) return;
  c.setTransform(A.dpr, 0, 0, A.dpr, 0, 0);
  const tt = A.calm ? 4000 : t;
  A.tf = null; if (!painted(tt, A.o)) (SC[A.name] || SC.title)(tt, A.o); A.extra && A.extra(c, tt, W, H);
}
A.resize = function(){
  const r = cv.getBoundingClientRect(); A.dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * A.dpr); cv.height = Math.round(H * A.dpr); draw(performance.now() - A.t0);
};
A.init = function(canvas){
  cv = canvas; c = cv.getContext('2d'); A.resize(); addEventListener('resize', A.resize);
  A.loop();
};
A.loop = function(){ cancelAnimationFrame(raf); if (!A.calm && !K.T.auto) raf = requestAnimationFrame(frame); else draw(4000); };
A.scene = function(name, o){ A.name = name; A.o = o || {}; if (A.calm || K.T.auto) draw(4000); };

/* ---------- 人物(SVG) ---------- */
const CH = A.CH = {
  mio:     { n: '美緒', skin: '#f6d9c4', hair: '#5b3a2e', hs: 'bob',   cl: '#d9a441', col: '#f2c46a' },
  chihiro: { n: '千尋', skin: '#f3d3bd', hair: '#2b2530', hs: 'pony',  cl: '#44508c', col: '#9db0f0' },
  minato:  { n: '湊',   skin: '#f1d2ba', hair: '#3a3340', hs: 'short', cl: '#6f7f8f', col: '#b9c8d6' },
  riku:    { n: '陸',   skin: '#eecbb0', hair: '#2a2a33', hs: 'crop',  cl: '#3f6a5a', col: '#8fd0b5', gl: 1 },
  rei:     { n: '怜',   sil: 1, hs: 'short', col: '#c9b6e8' },
  haruka:  { n: '遥',   skin: '#f8dccb', hair: '#6a4636', hs: 'long',  cl: '#e9dccb', col: '#f3c7b0' },
  maho:    { n: '真帆', skin: '#f0cfb6', hair: '#3b2b26', hs: 'short', cl: '#5aa3a0', col: '#8fd6d2' },
  gaku:    { n: '岳',   skin: '#eac6aa', hair: '#25232b', hs: 'crop',  cl: '#5a5f7a', col: '#b5bbe0' },
  satomi:  { n: '里見', skin: '#f4d6c2', hair: '#40302c', hs: 'up',    cl: '#8a5a6a', col: '#e3a9bd' },
  miyoshi: { n: '三好', skin: '#efd0ba', hair: '#b9b6c0', hs: 'up',    cl: '#6a6f55', col: '#cfd4a8' },
  mom:     { n: '母',   col: '#e9c39a' }, wataru: { n: '航', col: '#a8c6e6' }, prof: { n: '先生', col: '#d3d3d3' }, sys: { n: '', col: '#aeb9da' }
};
const HAIR = {
  bob:   ['M50 104Q46 36 100 34Q154 36 150 104L152 142Q132 152 126 120L74 120Q68 152 48 142Z', 'M54 96Q58 46 100 44Q142 46 146 96Q132 70 104 68Q98 82 78 78Q62 80 54 96Z'],
  long:  ['M48 104Q44 34 100 32Q156 34 152 104L160 196Q134 206 128 150L72 150Q66 206 40 196Z', 'M54 98Q56 44 100 42Q144 44 146 98Q138 66 112 60Q92 86 54 98Z'],
  short: ['M54 98Q50 40 100 38Q150 40 146 98Q142 78 138 74L62 74Q58 78 54 98Z', 'M56 92Q58 48 100 46Q142 48 144 92Q134 72 118 76Q108 62 92 76Q76 66 66 80Q60 82 56 92Z'],
  crop:  ['M56 94Q54 42 100 40Q146 42 144 94Q140 70 132 66L68 66Q60 70 56 94Z', 'M58 86Q62 50 100 48Q138 50 142 86Q130 66 100 64Q70 66 58 86Z'],
  pony:  ['M54 98Q50 40 100 38Q150 40 146 98Q142 78 138 74L62 74Q58 78 54 98ZM146 70Q176 76 170 130Q166 160 152 150Q160 120 146 100Z', 'M56 94Q58 48 100 46Q142 48 144 94Q136 66 108 64Q84 84 56 94Z'],
  up:    ['M54 98Q50 42 100 40Q150 42 146 98Q142 78 138 74L62 74Q58 78 54 98ZM78 30A22 18 0 1 1 122 30A22 18 0 1 1 78 30Z', 'M56 94Q58 50 100 48Q142 50 144 94Q130 68 100 68Q70 68 56 94Z']
};
const FACE = {   // [目, まゆの傾き, 口, ほお, なみだ]
  n: ['o', 0, 'M90 131Q100 135 110 131', 0], s: ['u', -2, 'M87 127Q100 141 113 127', 1], d: ['l', 5, 'M90 134Q100 128 110 134', 0],
  u: ['O', -5, 'M95 130A5 6 0 1 0 105 130A5 6 0 1 0 95 130Z', 0], t: ['h', 3, 'M91 132L109 132', 0], c: ['l', 6, 'M90 134Q100 127 110 134', 1, 1], a: ['o', 4, 'M90 132Q96 129 100 132Q104 135 110 131', 1]
};
/* 絵がある表情(1文字ずつ)。n=ふつう s=ほほえむ d=しずむ t=つかれ a=思案 u=おどろき c=涙 */
const FILES = { riku: 'nsdtau', chihiro: 'nsd', minato: 'nsa', gaku: 'nsd', maho: 'nsd', satomi: 'nsa', haruka: 'nsc', miyoshi: 'a', mio: 's', mom: 'n', wataru: 'n', prof: 'n', rei: 'nda' };
const NEAR = { d: 'ta', t: 'da', a: 'dt', u: 'a', c: 'd', s: '', n: '' };   // その表情の絵がないときの代わり
A.portrait = function(id, face){
  const fs = FILES[id]; if (!fs) return A.svg(id, face);
  const f = [face || 'n'].concat((NEAR[face] || '').split(''), 'n').find(x => x && fs.includes(x)) || fs[0];
  if (pic('ch_' + id + '_' + f).bad) return A.svg(id, face);
  return '<img alt="" src="' + A.url('img/ch_' + id + '_' + f + '.webp') + '">';
};
A.svg = function(id, face){
  const p = CH[id]; if (!p || !(p.skin || p.sil)) return '';
  const h = HAIR[p.hs || 'short'];
  if (p.sil) return '<svg viewBox="0 0 200 240" aria-hidden="true"><g fill="#0a0e22" stroke="#c9b6e8" stroke-opacity=".55" stroke-width="2"><path d="M18 240Q28 172 82 162L118 162Q172 172 182 240Z"/><ellipse cx="100" cy="100" rx="45" ry="53"/><path d="' + h[0] + '"/></g></svg>';
  const f = FACE[face] || FACE.n, e = f[0];
  const eye = x => e === 'u' ? '<path d="M' + (x - 7) + ' 105Q' + x + ' 97 ' + (x + 7) + ' 105" fill="none" stroke="#2a2230" stroke-width="2.6" stroke-linecap="round"/>'
    : e === 'h' ? '<path d="M' + (x - 7) + ' 104L' + (x + 7) + ' 104" stroke="#2a2230" stroke-width="2.6" stroke-linecap="round"/><path d="M' + (x - 6) + ' 111Q' + x + ' 114 ' + (x + 6) + ' 111" fill="none" stroke="#a88" stroke-width="1.2"/>'
    : '<ellipse cx="' + x + '" cy="' + (e === 'l' ? 106 : 104) + '" rx="' + (e === 'O' ? 6 : 5) + '" ry="' + (e === 'O' ? 7.5 : e === 'l' ? 4.2 : 6) + '" fill="#2a2230"/><circle cx="' + (x + 1.6) + '" cy="' + (e === 'l' ? 104.5 : 102) + '" r="1.5" fill="#fff"/>';
  const brow = (x, s) => '<path d="M' + (x - 8) + ' ' + (91 + s * f[1] * .5) + 'L' + (x + 8) + ' ' + (91 - s * f[1] * .5) + '" stroke="' + p.hair + '" stroke-width="2.4" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 200 240" aria-hidden="true">'
    + '<path d="' + h[0] + '" fill="' + p.hair + '"/>'
    + '<path d="M18 240Q28 172 82 162L118 162Q172 172 182 240Z" fill="' + p.cl + '"/><path d="M82 162Q100 186 118 162" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="3"/>'
    + '<rect x="86" y="132" width="28" height="36" rx="10" fill="' + p.skin + '"/><rect x="86" y="146" width="28" height="10" fill="rgba(120,70,60,.12)"/>'
    + '<ellipse cx="100" cy="100" rx="44" ry="52" fill="' + p.skin + '"/>'
    + '<path d="' + h[1] + '" fill="' + p.hair + '"/>'
    + eye(82) + eye(118) + brow(82, 1) + brow(118, -1)
    + (f[3] ? '<ellipse cx="72" cy="120" rx="8" ry="4.5" fill="#f08a7a" opacity=".32"/><ellipse cx="128" cy="120" rx="8" ry="4.5" fill="#f08a7a" opacity=".32"/>' : '')
    + (f[4] ? '<path d="M124 112Q128 122 124 126Q120 122 124 112Z" fill="#9fd0ff"/>' : '')
    + '<path d="' + f[2] + '" fill="' + (e === 'O' ? '#7a3a3a' : 'none') + '" stroke="#7a3a3a" stroke-width="2.4" stroke-linecap="round"/>'
    + (p.gl ? '<g fill="none" stroke="#2b2b35" stroke-width="2"><rect x="68" y="95" width="27" height="19" rx="6"/><rect x="105" y="95" width="27" height="19" rx="6"/><path d="M95 103L105 103"/></g>' : '')
    + '</svg>';
};
A.avatar = id => { const p = CH[id] || CH.sys; return '<span class="av" style="background:' + p.col + '">' + A.face(id) + '</span>'; };
/* 丸い顔。文字(名前の頭)の上に絵を重ねるので、絵が読めなければ文字が見える */
A.face = id => K.esc((window.KI18N ? KI18N.tr((CH[id] || CH.sys).n || '・') : (CH[id] || CH.sys).n || '・').slice(0, 1)) + (FILES[id] ? '<img alt="" src="' + A.url('img/av_' + id + '.webp') + '">' : '');
A.nameOf = id => (CH[id] ? CH[id].n : id);

/* ---------- 切符の夜景(8枚で1枚の絵) ---------- */
let panoURL = null;
A.pano = function(){
  if (pic('pano').ok) return A.url('img/pano.webp');
  if (panoURL) return panoURL;
  const cc = document.createElement('canvas'); cc.width = 1440; cc.height = 110; const save = [c, W, H];
  c = cc.getContext('2d'); W = 1440; H = 110;
  sky(0, 0, W, 78, 'night'); stars(0, 0, W, 50, 120, 5, 0);
  const g = c.createLinearGradient(0, 40, 0, 78); g.addColorStop(0, 'rgba(240,147,106,0)'); g.addColorStop(1, 'rgba(240,147,106,.45)'); c.fillStyle = g; c.fillRect(0, 40, W, 38);
  skyline(0, W, 78, 34, 311, '#1c2350', 'rgba(255,220,160,.6)', .2, 0, 1440); skyline(0, W, 80, 56, 127, '#0a0e26', 'rgba(255,217,160,.95)', .26, 0, 1440);
  R(0, 80, W, 30, '#070a1c'); R(0, 86, W, 2, '#39416e'); for (let x = 0; x < W; x += 30) R(x, 88, 2, 8, '#39416e');
  for (let i = 0; i < 8; i++) glow(90 + i * 180, 84, 26, 'rgba(255,225,170,.8)', .8);
  c = save[0]; W = save[1]; H = save[2];
  try { panoURL = cc.toDataURL('image/png'); } catch(e){ panoURL = ''; }
  return panoURL;
};
})();
