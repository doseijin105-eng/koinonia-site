/* 最後の椅子 ― art_room.js  部屋を斜め上から見た絵(SVGの文字列を作る)
   ・K.art.room(cfg) … cfg = {kind:'church'|'lodge'|'home', rot:0-3(見る向き), light:'sun'|'dusk'|'rain'|'night',
                              items:[…置く物…], hot:[{id,x,y,z,label}] }
   ・rot を変えると、同じ部屋を別の席の側から見た絵になる(視点交代で使う)
   ・絵はすべてこのファイルの図形。画像ファイルは使っていない */
'use strict';
(function () {
  const K = window.K, A = K.art = K.art || {};
  const TW = 46, TH = 23, ZH = 24, INK = '#5a4030';
  const f1 = n => Math.round(n * 10) / 10;

  A.cast = {
    me: { name: 'あなた', cl: '#8d9199', hair: '#3a332f', skin: '#f1d3b8', style: 'short', face: false },
    rin: { name: '凛', cl: '#e6bd52', hair: '#2f2a2b', skin: '#f6dcc4', style: 'bob' },
    wataru: { name: '航', cl: '#44608a', hair: '#3b2f2a', skin: '#efcfae', style: 'short', glass: true },
    kanade: { name: '奏', cl: '#7fae8f', hair: '#8a5a3c', skin: '#f7dfca', style: 'pony' },
    megumi: { name: '恵', cl: '#c9675a', hair: '#5d4536', skin: '#f3d6ba', style: 'bun' },
    yuzuki: { name: '柚木', cl: '#9fb6d9', hair: '#4a3b35', skin: '#f5dac2', style: 'bob' },
    pastor: { name: '篠宮牧師', cl: '#6f6a64', hair: '#b9b3aa', skin: '#eccfb2', style: 'short', glass: true },
    tomi: { name: 'トミさん', cl: '#b48fb5', hair: '#d9d5cf', skin: '#f0d4ba', style: 'bun' },
    kin: { name: '父', cl: '#b9a48a', hair: '#9a9088', skin: '#f0d2b6', style: 'short' },
    kin2: { name: '母', cl: '#93a7a0', hair: '#8f867c', skin: '#f0d2b6', style: 'bun' },
    guest: { name: '参加者', cl: '#c7b89a', hair: '#55473e', skin: '#f2d6bc', style: 'short' },
    guest2: { name: '参加者', cl: '#a9c0b0', hair: '#3d3430', skin: '#f2d6bc', style: 'bob' }
  };

  A.rooms = {
    church: { w: 7, d: 6, vb: [-165, -148, 330, 236], fl: ['#d9ae7c', '#cfa06c', '#d4a775'], wl: ['#f4e8cf', '#eadbbb'], wd: ['#b98757', '#a97747'],
      N: [{ t: 'win', u: 1.0, w: 2.0 }, { t: 'win', u: 4.2, w: 1.8 }, { t: 'clock', u: 3.45 }],
      W: [{ t: 'board', u: 1.1, w: 3.6 }],
      E: [{ t: 'shelf', u: 0.8, w: 2.0 }, { t: 'piano', u: 3.5, w: 1.7 }],
      S: [{ t: 'door', u: 0.5, w: 1.1 }, { t: 'hooks', u: 3.2, w: 2.2 }], hall: [0.6, 6, 1.7, 0.9] },
    lodge: { w: 9, d: 7, vb: [-196, -160, 392, 280], fl: ['#cda679', '#c2996b', '#c8a072'], wl: ['#eee6d3', '#e2d8c1'], wd: ['#aa7d53', '#9a6d44'],
      N: [{ t: 'win', u: 0.8, w: 2.2 }, { t: 'win', u: 3.6, w: 2.2 }, { t: 'win', u: 6.3, w: 2.0 }],
      W: [{ t: 'board', u: 1.6, w: 3.8, txt: ['ようこそ', '青年一泊合宿'] }],
      E: [{ t: 'shelf', u: 1, w: 2.4 }], S: [{ t: 'door', u: 3.6, w: 1.6 }], hall: [3.3, 7, 2.4, 1.5] },
    home: { w: 5, d: 4.4, vb: [-140, -124, 280, 200], fl: ['#cfa678', '#c4996a', '#caa071'], wl: ['#f3e4c8', '#e6d3b0'], wd: ['#b08154', '#a07146'],
      N: [{ t: 'win', u: 1.4, w: 1.8 }], W: [{ t: 'shelf', u: 1, w: 2 }], E: [{ t: 'clock', u: 2.2 }], S: [] }
  };

  A.room = function (cfg) {
    const R = A.rooms[cfg.kind || 'church'], rot = cfg.rot || 0, light = cfg.light || 'sun';
    const cx = R.w / 2, cy = R.d / 2;
    const rt = (x, y) => { const dx = x - cx, dy = y - cy; return rot === 0 ? [dx, dy] : rot === 1 ? [-dy, dx] : rot === 2 ? [-dx, -dy] : [dy, -dx]; };
    const sc = (a, b, z) => [f1((a - b) * TW / 2), f1((a + b) * TH / 2 - (z || 0) * ZH)];
    const P = (x, y, z) => { const r = rt(x, y); return sc(r[0], r[1], z); };
    const pts = a => a.map(p => p[0] + ',' + p[1]).join(' ');
    const poly = (a, fill, extra) => `<polygon points="${pts(a)}" fill="${fill}" ${extra || `stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"`}/>`;
    const sky = { sun: ['#fff8dc', '#ffe9ae', '#cfd79a'], dusk: ['#ffe2b4', '#f6b592', '#c9a07c'], rain: ['#d3dde3', '#b3c3c9', '#8ea596'], night: ['#3c486e', '#28304f', '#222b40'] }[light];
    let o = '', defs = '';
    defs += `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".62" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient><radialGradient id="wash"><stop offset="0" stop-color="#fff6dd" stop-opacity=".42"/><stop offset="1" stop-color="#fff6dd" stop-opacity="0"/></radialGradient><radialGradient id="dark"><stop offset="0" stop-color="#7a4c28" stop-opacity=".20"/><stop offset="1" stop-color="#7a4c28" stop-opacity="0"/></radialGradient>`;
    /* 水彩のにじみ(うすい色のしみ)。場所は決まった数から出すので、毎回同じ */
    const stain = (p, rx, ry, k) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${rx}" ry="${ry}" fill="url(#${k || 'wash'})"/>`;

    /* 廊下・床 */
    if (R.hall) { const h = R.hall; o += poly([P(h[0], h[1]), P(h[0] + h[2], h[1]), P(h[0] + h[2], h[1] + h[3]), P(h[0], h[1] + h[3])], '#c0a27a'); }
    o += poly([P(0, 0), P(R.w, 0), P(R.w, R.d), P(0, R.d)], R.fl[0]);
    const soft = 'stroke="#9a6d43" stroke-width=".45" stroke-opacity=".5"', uid = 'r' + (A.uid = (A.uid || 0) + 1);
    /* 板張りの床:幅をそろえた板に、三つの色をまぜる */
    for (let i = 0, n = Math.round(R.w * 2); i < n; i++) { const x0 = i * R.w / n, x1 = (i + 1) * R.w / n, cut = R.d * [0.42, 0.71, 0.28, 0.6, 0.85][i % 5];
      o += poly([P(x0, 0), P(x1, 0), P(x1, cut), P(x0, cut)], R.fl[i % 3], soft) + poly([P(x0, cut), P(x1, cut), P(x1, R.d), P(x0, R.d)], R.fl[(i + 1) % 3], soft);
      const a = P(x1, 0), b = P(x1, R.d), c = P(x0, cut), d = P(x1, cut); o += `<path d="M${a} L${b} M${c} L${d}" stroke="#9a6d43" stroke-width=".6" opacity=".55" fill="none"/>`; }
    defs += `<clipPath id="${uid}f"><polygon points="${pts([P(0, 0), P(R.w, 0), P(R.w, R.d), P(0, R.d)])}"/></clipPath>`; o += `<g clip-path="url(#${uid}f)">`;
    [[0.3, 0.55], [0.7, 0.35], [0.55, 0.8]].forEach((q, i) => { o += stain(P(R.w * q[0], R.d * q[1]), 62 - i * 10, 26 - i * 4); });
    o += stain(P(R.w * 0.95, R.d * 0.95), 70, 30, 'dark') + stain(P(0.4, R.d * 0.95), 60, 26, 'dark') + '</g>';
    o += `<polygon points="${pts([P(0, 0), P(R.w, 0), P(R.w, R.d), P(0, R.d)])}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;

    /* 奥の二つの壁 */
    const H = 2.15;
    const vis = [['W', 'N'], ['S', 'W'], ['E', 'S'], ['N', 'E']][rot];
    const wp = (side, u, v) => side === 'N' ? P(u, 0, v) : side === 'S' ? P(u, R.d, v) : side === 'W' ? P(0, u, v) : P(R.w, u, v);
    const wlen = s => (s === 'N' || s === 'S') ? R.w : R.d;
    vis.forEach((side, vi) => {
      const L = wlen(side);
      o += poly([wp(side, 0, 0), wp(side, L, 0), wp(side, L, H), wp(side, 0, H)], R.wl[vi]);
      defs += `<clipPath id="${uid}${vi}"><polygon points="${pts([wp(side, 0, 0), wp(side, L, 0), wp(side, L, H), wp(side, 0, H)])}"/></clipPath>`;
      o += `<g clip-path="url(#${uid}${vi})">` + stain(wp(side, L * 0.3, 1.6), 46, 20) + stain(wp(side, L * 0.85, 1.9), 40, 16, 'dark') + '</g>';
      /* 腰板と、太い柱・横木 */
      o += poly(rect(side, 0, L, 0, 0.6), R.wd[vi], soft);
      for (let u = 0.34; u < L; u += 0.34) { const a = wp(side, u, 0), b = wp(side, u, 0.6); o += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#7d5432" stroke-width=".7" opacity=".6"/>`; }
      const beam = ['#8d5f3a', '#7f5433'][vi], bs = `stroke="${INK}" stroke-width=".8"`;
      o += poly(rect(side, 0, L, 0.6, 0.67), beam, bs) + poly(rect(side, 0, L, H - 0.1, H), beam, bs) + poly(rect(side, 0, 0.09, 0, H), beam, bs) + poly(rect(side, L - 0.09, L, 0, H), beam, bs);
      (R[side] || []).forEach(ft => { o += feature(side, ft, vi); });
    });
    function rect(side, u0, u1, v0, v1) { return [wp(side, u0, v0), wp(side, u1, v0), wp(side, u1, v1), wp(side, u0, v1)]; }
    function feature(side, ft, vi) {
      let s = ''; const u = ft.u, w = ft.w || 0;
      if (ft.t === 'win') {
        s += poly(rect(side, u - 0.07, u + w + 0.07, 0.72, 1.92), '#8d5f3a') + poly(rect(side, u, u + w, 0.78, 1.85), 'url(#sky)', 'stroke="#6b4629" stroke-width=".8"');
        [1, 3].forEach(k => { const p = wp(side, u + w * k / 4, 0.79), q = wp(side, u + w * k / 4, 1.85); s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#8d5f3a" stroke-width="1"/>`; });
        const m = (u + u + w) / 2, a = wp(side, m, 0.75), b = wp(side, m, 1.85), c = wp(side, u, 1.3), d = wp(side, u + w, 1.3);
        s += `<path d="M${a} L${b} M${c} L${d}" stroke="#8d5f3a" stroke-width="1.7" fill="none"/>`;
        if (light === 'rain') for (let i = 0; i < 7; i++) { const q = wp(side, u + 0.15 + i * (w - 0.3) / 6, 1.75 - (i % 3) * 0.22); s += `<line class="rain" x1="${q[0]}" y1="${q[1]}" x2="${q[0] - 2}" y2="${q[1] + 9}" stroke="#eef4f8" stroke-width="1" opacity=".8" style="animation-delay:${-i * 0.23}s"/>`; }
        s += poly(rect(side, u - 0.08, u + w + 0.08, 0.67, 0.75), '#a97747');
      } else if (ft.t === 'clock') {
        const c = wp(side, u, 1.72); s += `<ellipse cx="${c[0]}" cy="${c[1]}" rx="6.5" ry="7.5" fill="#fffaf0" stroke="${INK}" stroke-width="1.1"/><path d="M${c[0]} ${c[1]} l0 -5 M${c[0]} ${c[1]} l${cfg.clockH || 3.5} 2" stroke="${INK}" stroke-width="1.1" fill="none"/>`;
      } else if (ft.t === 'board') {
        const r = rect(side, u, u + w, 0.72, 1.82); s += poly(r, '#fdfdf8');
        const xs = r.slice().sort((p, q) => p[0] - q[0]), L = [xs[0], xs[1]].sort((p, q) => q[1] - p[1])[1];   // 左上
        const slope = vi === 0 ? -TH / TW : TH / TW;
        const lines = cfg.board || ft.txt || ['初めての人も、', '居場所がある合宿'];
        s += `<g transform="matrix(1 ${slope} 0 1 ${L[0] + 6} ${L[1] + 8})" font-family="'Yusei Magic','Hiragino Maru Gothic ProN','Klee One',sans-serif" font-size="8.2" fill="#3b5d8a">` +
          lines.map((t, i) => `<text x="0" y="${i * 11}">${K.esc(t)}</text>`).join('') + `</g>`;
        s += poly(rect(side, u, u + w, 0.66, 0.72), '#cdb996');
      } else if (ft.t === 'shelf') {
        s += poly(rect(side, u, u + w, 0, 1.25), '#b98d5f');
        for (let i = 1; i <= 2; i++) { const a = wp(side, u, i * 0.42), b = wp(side, u + w, i * 0.42); s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${INK}" stroke-width="1"/>`; }
        ['#c2504a', '#3f6b8c', '#e2b34d', '#6f9a6a', '#8c6fa8', '#d98c5a'].forEach((c, i) => { const p = rect(side, u + 0.15 + i * 0.26, u + 0.33 + i * 0.26, 0.86, 1.2 - (i % 2) * 0.06); s += poly(p, c, `stroke="${INK}" stroke-width=".7"`); });
      } else if (ft.t === 'piano') {
        s += poly(rect(side, u, u + w, 0, 1.15), '#5c4033'); s += poly(rect(side, u + 0.1, u + w - 0.1, 0.62, 0.74), '#fbf7ee');
      } else if (ft.t === 'door') {
        s += poly(rect(side, u, u + w, 0, 1.9), '#c79a6b'); const k = wp(side, u + w * 0.82, 0.9); s += `<circle cx="${k[0]}" cy="${k[1]}" r="1.8" fill="#f3d27a" stroke="${INK}" stroke-width=".8"/>`;
      } else if (ft.t === 'hooks') {
        const a = wp(side, u, 1.45), b = wp(side, u + w, 1.45); s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#a9895f" stroke-width="2.4" stroke-linecap="round"/>`;
        [0.3, 1.0, 1.7].forEach((d, i) => { const p = wp(side, u + d, 1.42); s += `<path d="M${p[0]} ${p[1]} q-5 12 -3 22 l8 0 q2 -10 -3 -22z" fill="${['#8d9199', '#c9a66b', '#7b8fa6'][i]}" stroke="${INK}" stroke-width="1"/>`; });
      }
      return s;
    }

    /* 日だまり(床) */
    const sunny = light === 'sun' || light === 'dusk';
    if (sunny) (R.N || []).filter(f => f.t === 'win').forEach(f => {
      o += poly([P(f.u + 0.2, 0.15), P(f.u + f.w + 0.2, 0.15), P(f.u + f.w + 1.6, 3.6), P(f.u + 1.6, 3.6)], light === 'sun' ? '#fff0bd' : '#ffd09a', 'opacity=".42"');
    });

    let lampAt = null;
    /* 置く物を奥から順に */
    const list = [];
    const box = (a0, b0, a1, b1, z0, z1, c) => {
      const t = [sc(a0, b0, z1), sc(a1, b0, z1), sc(a1, b1, z1), sc(a0, b1, z1)];
      return poly([sc(a0, b1, z0), sc(a1, b1, z0), sc(a1, b1, z1), sc(a0, b1, z1)], c[1]) + poly([sc(a1, b0, z0), sc(a1, b1, z0), sc(a1, b1, z1), sc(a1, b0, z1)], c[2]) + poly(t, c[0]);
    };
    const wbox = (x0, y0, x1, y1, z0, z1, c) => { const p = rt(x0, y0), q = rt(x1, y1); return box(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), z0, z1, c); };
    const dirv = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
    const rdir = d => { const v = dirv[d] || [0, -1], a = rt(cx + v[0], cy + v[1]); return a; };
    const WOOD = ['#c08b55', '#a16f3f', '#8b5d33'], STEEL = ['#c9cdd2', '#9aa1a8', '#868d95'];

    const seenWall = (x, y) => { const w = y < 0.6 ? 'N' : x < 0.6 ? 'W' : x > R.w - 0.6 ? 'E' : y > R.d - 0.6 ? 'S' : null; return !w || vis.includes(w); };
    (cfg.items || []).forEach(it => {
      if (it.t === 'banana' && !seenWall(it.x, it.y)) return;   // 窓ぎわや棚の上の物は、その壁が見えない向きでは描かない
      const r = rt(it.x, it.y), a = r[0], b = r[1]; let s = '', dep = a + b + (it.dz || 0);
      if (it.t === 'table') {
        s = wbox(it.x - it.w / 2, it.y - it.d / 2, it.x + it.w / 2, it.y + it.d / 2, 0.62, 0.72, it.c || WOOD);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(k => { const q = P(it.x + k[0] * (it.w / 2 - 0.12), it.y + k[1] * (it.d / 2 - 0.12)), q2 = P(it.x + k[0] * (it.w / 2 - 0.12), it.y + k[1] * (it.d / 2 - 0.12), 0.62); s = `<line x1="${q[0]}" y1="${q[1]}" x2="${q2[0]}" y2="${q2[1]}" stroke="#74502f" stroke-width="2.6"/>` + s; });
      } else if (it.t === 'chair' || it.t === 'fchair') {
        s = chair(a, b, rdir(it.dir), it.t === 'fchair', it);
      } else if (it.t === 'person') {
        s = person(a, b, it);
      } else { s = prop(it, a, b); dep += 0.02; }
      if (it.id) s = `<g data-item="${it.id}">${s}</g>`;
      list.push([dep, s]);
    });
    /* 夜と雨の色は、部屋に濃く、人には薄くかける(顔が灰色にくすまないように) */
    { const v = cfg.vb || R.vb, cv = (c, a) => `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="${c}" opacity="${a}" pointer-events="none"/>`; if (light === 'night') o += cv('#263056', .2); if (light === 'rain') o += cv('#7f93a8', .12); }
    list.sort((p, q) => p[0] - q[0]).forEach(x => { o += x[1]; });

    function cparts(a, b, fv, folding) {
      const c = folding ? ['#8fb09e', '#6f927f', '#5f8170'] : ['#b27d4b', '#96653a', '#825631'];
      const seat = box(a - 0.27, b - 0.27, a + 0.27, b + 0.27, 0.36, 0.44, c);
      const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(k => { const p = sc(a + k[0] * 0.22, b + k[1] * 0.22, 0), q = sc(a + k[0] * 0.22, b + k[1] * 0.22, 0.38); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${folding ? '#8a9198' : '#8a6a44'}" stroke-width="1.8"/>`; }).join('');
      const ba = a - fv[0] * 0.27, bb = b - fv[1] * 0.27;
      const back = Math.abs(fv[0]) > 0.5 ? box(ba - 0.04, bb - 0.27, ba + 0.04, bb + 0.27, 0.44, 0.95, c) : box(ba - 0.27, bb - 0.04, ba + 0.27, bb + 0.04, 0.44, 0.95, c);
      return { seat: legs + seat, back, far: (fv[0] + fv[1]) > 0 };   // far=背もたれが奥側
    }
    function chair(a, b, fv, folding, it) {
      if (it.folded) {   // 壁に立てかけた折り畳み椅子
        const p = sc(a, b, 0), q = sc(a, b, 1.05);
        return `<g class="${it.glow ? 'glow' : ''}"><path d="M${p[0] - 6} ${p[1]} L${q[0] - 3} ${q[1]} L${q[0] + 7} ${q[1] + 3} L${p[0] + 6} ${p[1] + 3}z" fill="#8fb09e" stroke="${INK}" stroke-width="1.1"/><path d="M${p[0] - 6} ${p[1]} L${p[0] - 2} ${p[1] - 14} M${p[0] + 6} ${p[1] + 3} L${p[0] + 3} ${p[1] - 11}" stroke="#8a9198" stroke-width="1.6" fill="none"/></g>`;
      }
      const c = cparts(a, b, fv, folding);
      return `<g class="${it.glow ? 'glow' : ''}">` + (c.far ? c.back + c.seat : c.seat + c.back) + (it.tagc ? tag(a, b, 0.98, it.tagc) : '') + `</g>`;
    }
    function tag(a, b, z, txt) { const p = sc(a, b, z); return `<g><rect x="${p[0] - 13}" y="${p[1] - 12}" width="26" height="11" rx="2" fill="#fffdf6" stroke="${INK}" stroke-width=".8"/><text x="${p[0]}" y="${p[1] - 4}" font-size="7" text-anchor="middle" fill="${INK}">${K.esc(txt)}</text></g>`; }

    function person(a, b, it) {
      const c = A.cast[it.who] || A.cast.guest, fv = rdir(it.dir || 'N'), front = (fv[0] + fv[1]) > 0.01, side = (fv[0] - fv[1]);
      const stand = !!it.stand, zb = stand ? 0 : 0.42, zt = stand ? 1.18 : 1.02, zh = stand ? 1.5 : 1.34;
      const ch = (!stand && !it.nochair) ? cparts(a, b, fv, !!it.fold) : null;
      const ft = sc(a, b, zb), tp = sc(a, b, zt), hd = sc(a, b, zh);
      const sh = sc(a, b, 0), shadow = `<ellipse cx="${sh[0]}" cy="${sh[1]}" rx="13" ry="6" fill="#5a4636" opacity=".14"/>`;
      const lean = (it.lean || 0) * 3;
      // からだ
      let body = `<path d="M${tp[0] - 9 + lean} ${tp[1] + 2} Q${tp[0] + lean} ${tp[1] - 7} ${tp[0] + 9 + lean} ${tp[1] + 2} L${ft[0] + 10} ${ft[1] + 1} Q${ft[0]} ${ft[1] + 7} ${ft[0] - 10} ${ft[1] + 1}z" fill="${c.cl}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
      /* 服:そで・えり・フードで、だれか分かるように */
      { const x = tp[0] + lean, y = tp[1], fy = ft[1], dk = `stroke="${INK}" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".55"`;
        body += `<path d="M${x - 6.4} ${y + 6} Q${x - 7.4} ${fy - 6} ${x - 4.2} ${fy - 3.4} M${x + 6.4} ${y + 6} Q${x + 7.4} ${fy - 6} ${x + 4.2} ${fy - 3.4}" ${dk}/><path d="M${x - 7.4} ${y + 1} q2 -5 6 -5 q-4 6 -4.6 ${f1(fy - y - 2)} l-3.4 0z" fill="#fff" opacity=".2"/>`;
        if (front) {
          if (it.who === 'rin' || it.who === 'me' || it.who === 'guest') body += `<path d="M${x - 3} ${y - 3} L${x} ${fy - 1} L${x + 3} ${y - 3}z" fill="#fbf3e2"/>`;
          if (it.who === 'wataru' || it.who === 'pastor') body += `<path d="M${x - 4} ${y - 3.4} l4 5 l4 -5" fill="#fbf7ee" stroke="${INK}" stroke-width=".6"/>`;
          if (it.who === 'kanade') body += `<path d="M${x - 5.6} ${y - 1.6} q5.6 7.4 11.2 0" stroke="#5f8a70" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x - 1.6} ${y + 2.4} v5 M${x + 1.6} ${y + 2.4} v4" stroke="#f3efe0" stroke-width=".8"/>`;
        } else if (it.who === 'kanade') body += `<path d="M${x - 6} ${y - 2} q6 11 12 0z" fill="#6b9a7c" stroke="${INK}" stroke-width=".7"/>`;
        if (it.who === 'rin') body += `<path d="M${x - 5.4} ${y - 2.6} q5.4 6.4 10.8 0" stroke="#4c4b50" stroke-width="2" fill="none"/><circle cx="${x - 5.4}" cy="${y}" r="2.1" fill="#6c6b72" stroke="${INK}" stroke-width=".6"/><circle cx="${x + 5.4}" cy="${y}" r="2.1" fill="#6c6b72" stroke="${INK}" stroke-width=".6"/>`; }
      if (it.who === 'megumi') body += `<path d="M${tp[0] - 7 + lean} ${tp[1]} q7 7 14 0" stroke="#f3e2c6" stroke-width="2.4" fill="none"/>`;
      // あたま
      const hx = hd[0] + lean * 1.3, hy = hd[1];
      let head = `<circle cx="${hx}" cy="${hy}" r="8.2" fill="${c.skin}" stroke="${INK}" stroke-width="1.1"/>`;
      if (front) {
        const ex = side * 1.6;
        head += `<path d="M${hx - 8.4} ${hy - 1} Q${hx - 8} ${hy - 10.5} ${hx} ${hy - 9.6} Q${hx + 8} ${hy - 10.5} ${hx + 8.4} ${hy - 1} Q${hx + 4} ${hy - 6.5} ${hx} ${hy - 5.6} Q${hx - 4} ${hy - 6.5} ${hx - 8.4} ${hy - 1}z" fill="${c.hair}" stroke="${INK}" stroke-width=".9"/>`;
        if (c.style === 'bob') head += `<path d="M${hx - 8.3} ${hy - 2} q-1.4 6 .6 9 M${hx + 8.3} ${hy - 2} q1.4 6 -.6 9" stroke="${c.hair}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
        if (c.style === 'pony') head += `<path d="M${hx + 7 * (side >= 0 ? -1 : 1)} ${hy - 5} q${6 * (side >= 0 ? -1 : 1)} 3 ${4 * (side >= 0 ? -1 : 1)} 12" stroke="${c.hair}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
        if (c.style === 'bun') head += `<circle cx="${hx}" cy="${hy - 10.5}" r="3.4" fill="${c.hair}" stroke="${INK}" stroke-width=".8"/>`;
        if (c.face !== false) {
          const m = it.mood || 'n';
          const eye = m === 's' ? `<path d="M${hx - 4.4 + ex} ${hy + 1} q1.4 -1.8 2.8 0 M${hx + 1.6 + ex} ${hy + 1} q1.4 -1.8 2.8 0" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round"/>` : `<circle cx="${hx - 3 + ex}" cy="${hy + 0.8}" r="1.05" fill="${INK}"/><circle cx="${hx + 3 + ex}" cy="${hy + 0.8}" r="1.05" fill="${INK}"/>`;
          const mo = m === 's' ? `q2 2 4 0` : m === 'w' ? `q2 -1.6 4 0` : `l4 0`;
          head += `<ellipse cx="${hx - 4.9 + ex}" cy="${hy + 3.3}" rx="1.7" ry="1" fill="#e79a86" opacity=".55"/><ellipse cx="${hx + 4.9 + ex}" cy="${hy + 3.3}" rx="1.7" ry="1" fill="#e79a86" opacity=".55"/><path d="M${hx - 5.4} ${hy - 6.6} q3 -2.4 6 -2" stroke="#fff" stroke-width="1.1" opacity=".28" fill="none" stroke-linecap="round"/>`;
          head += eye + `<path d="M${hx - 2 + ex} ${hy + 4.6} ${mo}" stroke="${INK}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
          if (c.glass) head += `<path d="M${hx - 5.6 + ex} ${hy + 0.8} h5 M${hx + 0.6 + ex} ${hy + 0.8} h5" stroke="${INK}" stroke-width=".7"/><rect x="${hx - 5.8 + ex}" y="${hy - 1.2}" width="5" height="4" rx="1.4" fill="none" stroke="${INK}" stroke-width=".8"/><rect x="${hx + 0.8 + ex}" y="${hy - 1.2}" width="5" height="4" rx="1.4" fill="none" stroke="${INK}" stroke-width=".8"/>`;
        }
      } else {
        head = `<circle cx="${hx}" cy="${hy}" r="8.2" fill="${c.hair}" stroke="${INK}" stroke-width="1.1"/>` + `<path d="M${hx - 5} ${hy + 6.6} q5 3 10 0" stroke="${c.skin}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
        if (c.style === 'bob') head += `<path d="M${hx - 8} ${hy + 1} q0 8 3 9 h10 q3 -1 3 -9" fill="${c.hair}" stroke="${INK}" stroke-width=".9"/>`;
        if (c.style === 'pony') head += `<path d="M${hx} ${hy + 2} q3 8 0 15" stroke="${c.hair}" stroke-width="4.2" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy + 1.5}" r="1.6" fill="#e9d38b"/>`;
        if (c.style === 'bun') head += `<circle cx="${hx}" cy="${hy - 2}" r="3.8" fill="${c.hair}" stroke="${INK}" stroke-width=".8"/>`;
      }
      let em = '';
      if (it.emote) {
        const ex = hx + 12, ey = hy - 15;
        em = `<g class="emote"><ellipse cx="${ex}" cy="${ey}" rx="9.5" ry="7.5" fill="#fffdf6" stroke="${INK}" stroke-width="1"/>` + ({
          dots: `<circle cx="${ex - 4}" cy="${ey}" r="1.2" fill="${INK}"/><circle cx="${ex}" cy="${ey}" r="1.2" fill="${INK}"/><circle cx="${ex + 4}" cy="${ey}" r="1.2" fill="${INK}"/>`,
          ex: `<path d="M${ex} ${ey - 4} v5" stroke="#c2504a" stroke-width="2" stroke-linecap="round"/><circle cx="${ex}" cy="${ey + 3.6}" r="1.1" fill="#c2504a"/>`,
          q: `<text x="${ex}" y="${ey + 3.4}" font-size="10" text-anchor="middle" fill="${INK}">?</text>`,
          note: `<text x="${ex}" y="${ey + 3.4}" font-size="10" text-anchor="middle" fill="#3f6b8c">♪</text>`,
          sweat: `<path d="M${ex} ${ey - 4} q4 5 0 7.5 q-4 -2.5 0 -7.5z" fill="#8fc0e0" stroke="${INK}" stroke-width=".7"/>`
        }[it.emote] || '') + `</g>`;
      }
      let out = shadow + (ch ? (ch.far ? ch.back + ch.seat + body + head : ch.seat + body + head + ch.back) : body + head);
      if (it.tag) out += tag(a, b, zh + 0.62, it.tag);
      if (it.me) { out += `<ellipse cx="${sh[0]}" cy="${sh[1] + 1}" rx="17" ry="8.5" fill="none" stroke="#c2504a" stroke-width="1.4" stroke-dasharray="4 3" class="pulse"/>`; }
      return `<g class="psn" data-w="${it.who}">` + out + `<path class="tk" d="M${hx - 6} ${hy - 27} h12 l-6 8z" fill="#c2504a" stroke="#fffdf6" stroke-width="1.2"/></g>` + em;
    }
    function prop(it, a, b) {
      const z = it.z == null ? 0.72 : it.z, p = sc(a, b, z), x = p[0], y = p[1]; let s = '';
      switch (it.t) {
        case 'papers': s = `<path d="M${x - 9} ${y} l9 -4.5 l9 4.5 l-9 4.5z" fill="#fffdf6" stroke="${INK}" stroke-width=".9"/><path d="M${x - 4} ${y - .5} l6 -3 M${x - 2} ${y + 1} l6 -3 M${x} ${y + 2.5} l6 -3" stroke="#9fb0c4" stroke-width=".8"/>`; break;
        case 'minutes': s = `<path d="M${x - 8} ${y} l8 -4 l8 4 l-8 4z" fill="#7d93b5" stroke="${INK}" stroke-width=".9"/><path d="M${x - 8} ${y} v2.2 l8 4 l8 -4 v-2.2" fill="#fdf9ee" stroke="${INK}" stroke-width=".8"/>`; break;
        case 'donut': s = `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="4" fill="#fffdf6" stroke="${INK}" stroke-width=".8"/><path d="M${x - 4} ${y - 1} a4 2.4 0 1 1 7 1.4 l-3 -1.2z" fill="#c98b52" stroke="${INK}" stroke-width=".8"/>`; break;
        case 'cup': s = `<path d="M${x - 3} ${y - 6} l.8 6 q2.2 1.2 4.4 0 l.8 -6z" fill="#fffdf6" stroke="${INK}" stroke-width=".8"/><ellipse cx="${x}" cy="${y - 6}" rx="3" ry="1.3" fill="${it.c || '#d9b98c'}" stroke="${INK}" stroke-width=".7"/>`; break;
        case 'banana': for (let i = 0; i < (it.n || 1); i++) { const bx = x + i * 5 - ((it.n || 1) - 1) * 2.5; s += `<path d="M${bx - 5} ${y - 2} q5 6 11 -1 q-5 2.5 -10 -.4z" fill="#f4d24d" stroke="${INK}" stroke-width=".8"/>`; } break;
        case 'phone': s = `<path d="M${x - 4} ${y} l5 -2.5 l4 2 l-5 2.5z" fill="#39404d" stroke="${INK}" stroke-width=".8"/>`; break;
        case 'dripper': s = `<path d="M${x - 4} ${y - 9} h8 l-2.6 5 h-2.8z" fill="#f3e2c6" stroke="${INK}" stroke-width=".8"/><path d="M${x - 3.4} ${y - 4} h6.8 l-1 4.6 h-4.8z" fill="#cfe0e6" stroke="${INK}" stroke-width=".8"/><path d="M${x} ${y - 13} q2 -3 0 -6" stroke="#b9a48a" stroke-width=".9" fill="none" class="steam"/>`; break;
        case 'tags': (it.at || []).forEach(q => { const r = rt(q[0], q[1]), t = sc(r[0], r[1], z); s += `<path d="M${t[0] - 4} ${t[1]} l4 -2 l4 2 l-4 2z" fill="#fffdf6" stroke="${INK}" stroke-width=".7"/><path d="M${t[0] - 4} ${t[1]} l4 -5 l4 5" fill="#fffdf6" stroke="${INK}" stroke-width=".7"/>`; }); break;
        case 'cashbox': s = box(a - 0.18, b - 0.14, a + 0.18, b + 0.14, z, z + 0.16, ['#8fa8b8', '#73899a', '#62788a']); break;
        case 'bag': s = `<path d="M${x - 9} ${y} q0 -11 9 -11 q9 0 9 11 q-9 5 -18 0z" fill="${it.c || '#b48b5e'}" stroke="${INK}" stroke-width="1"/><path d="M${x - 4} ${y - 10} q4 -7 8 0" fill="none" stroke="${INK}" stroke-width="1.2"/>`; break;
        case 'boxb': s = box(a - 0.3, b - 0.22, a + 0.3, b + 0.22, z, z + 0.3, ['#d9b98c', '#c19f70', '#ad8b5c']) + `<path d="M${x - 5} ${y - 9} q5 5 10 -1" stroke="#f4d24d" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; break;
        case 'desk': s = wbox(it.x - (it.w || 1.6) / 2, it.y - (it.d || 0.6) / 2, it.x + (it.w || 1.6) / 2, it.y + (it.d || 0.6) / 2, 0, 0.72, it.c || ['#f3ead8', '#d9cdb4', '#c7b998']) + (it.label ? `<text x="${sc(a, b, 0.72)[0]}" y="${sc(a, b, 0.72)[1] + 3}" font-size="7.5" text-anchor="middle" fill="${INK}">${K.esc(it.label)}</text>` : ''); break;
        case 'mat': { const w = it.w || 1, d = it.d || 1; s = poly([P(it.x - w / 2, it.y - d / 2), P(it.x + w / 2, it.y - d / 2), P(it.x + w / 2, it.y + d / 2), P(it.x - w / 2, it.y + d / 2)], it.c || '#b9c8d6', `stroke="${INK}" stroke-width=".8" stroke-dasharray="3 2" opacity=".85"`) + (it.label ? `<text x="${sc(a, b, 0)[0]}" y="${sc(a, b, 0)[1] + 3}" font-size="7.5" text-anchor="middle" fill="${INK}">${K.esc(it.label)}</text>` : ''); break; }
        case 'umb': s = `<path d="M${x} ${y - 16} v15" stroke="${INK}" stroke-width="1.2"/><path d="M${x - 8} ${y - 12} q8 -9 16 0z" fill="${it.c || '#7b8fa6'}" stroke="${INK}" stroke-width=".9"/>`; break;
        case 'sign': s = `<path d="M${x - 7} ${y - 14} h14 v9 h-14z" fill="#f6d55c" stroke="${INK}" stroke-width="1"/><path d="M${x} ${y - 5} v6" stroke="${INK}" stroke-width="1.4"/><text x="${x}" y="${y - 7}" font-size="7" text-anchor="middle" fill="${INK}">!</text>`; break;
        case 'mixer': s = box(a - 0.3, b - 0.2, a + 0.3, b + 0.2, z, z + 0.1, ['#4a4f58', '#3a3f47', '#30343b']) + `<circle cx="${x - 3}" cy="${y - 3}" r="1" fill="#e6bd52"/><circle cx="${x + 2}" cy="${y - 2}" r="1" fill="#9fd0a8"/>`; break;
        case 'lamp': s = `<path d="M${x - 9} ${y} q9 -12 18 0z" fill="#f6d98f" stroke="${INK}" stroke-width="1"/>`; lampAt = [x, y]; break;
        case 'dish': s = `<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="#fffdf6" stroke="${INK}" stroke-width=".8"/><ellipse cx="${x}" cy="${y - .6}" rx="3.4" ry="1.6" fill="${it.c || '#d98c5a'}"/>`; break;
        case 'memo': s = `<path d="M${x - 5} ${y} l5 -2.5 l5 2.5 l-5 2.5z" fill="#fbe9a8" stroke="${INK}" stroke-width=".8"/>`; break;
      }
      return it.glow ? `<g class="glow">${s}</g>` : s;
    }

    /* 光と天気の重ね */
    const vb = cfg.vb || R.vb;
    if (sunny) o += `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${light === 'sun' ? '#ffe9b0' : '#ffb98a'}" opacity="${light === 'sun' ? .10 : .16}" pointer-events="none"/>`;
    if (light === 'rain') o += `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#7f93a8" opacity=".05" pointer-events="none"/>`;
    if (light === 'night') o += `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#263056" opacity=".07" pointer-events="none"/>`;
    if (light === 'night' || lampAt) { const q = lampAt ? [lampAt[0], lampAt[1] + 34] : P(cx, cy, 0.6); defs += '<radialGradient id="lampg"><stop offset="0" stop-color="#ffd98a" stop-opacity=".26"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>'; o += `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${lampAt ? 92 : 120}" ry="${lampAt ? 66 : 74}" fill="url(#lampg)" pointer-events="none"/>`; }
    if (sunny) for (let i = 0; i < 7; i++) o += `<circle class="mote" cx="${-60 + i * 22}" cy="${-70 + (i * 37) % 60}" r="1.1" fill="#fff8dc" opacity=".8" style="animation-delay:${-i * 1.1}s"/>`;

    /* さわれる所 */
    (cfg.hot || []).forEach(h => {
      const p = P(h.x, h.y, h.z == null ? 0.8 : h.z);
      o += `<g class="hot${h.quiet ? ' quiet' : ''}" data-hot="${h.id}" tabindex="0" role="button" aria-label="${K.esc(h.label || h.id)}"><circle cx="${p[0]}" cy="${p[1]}" r="21" fill="#fff" fill-opacity="0"/><circle class="ring" cx="${p[0]}" cy="${p[1]}" r="10"/></g>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" class="room lt-${light}" role="img" aria-label="${K.esc(cfg.alt || '部屋を斜め上から見た絵')}"><defs>${defs}</defs>${o}</svg>`;
  };

  /* ── 集会室の並べ方(荷坂教会)。seat の名前 → 位置と向き ── */
  A.SEAT = { N1: [2.6, 1.75, 'S'], N2: [3.5, 1.75, 'S'], N3: [4.4, 1.75, 'S'], S1: [2.6, 4.25, 'N'], S2: [3.5, 4.25, 'N'], S3: [4.4, 4.25, 'N'], W: [1.45, 3, 'E'], E: [5.55, 3, 'W'], wall: [6.35, 1.0, 'S'], door: [1.05, 5.4, 'N'] };
  /* o = {seats:{who:seat}, fold:'hall'|seat名|null, me:席を光らせる人, moods:{}, emotes:{}, props:[…], tags:[seat…], banana:[x,y,z,n]} */
  A.church = function (o) {
    const items = [{ t: 'table', x: 3.5, y: 3, w: 3.2, d: 1.5 }], S = A.SEAT, seats = o.seats || {};
    const used = {};
    Object.keys(seats).forEach(w => {
      const k = seats[w], s = S[k]; if (!s) return; used[k] = 1;
      items.push({ t: 'person', who: w, x: s[0], y: s[1], dir: s[2], stand: k === 'wall' || k === 'door', fold: o.fold === k, mood: (o.moods || {})[w], emote: (o.emotes || {})[w], me: o.me === w, lean: (o.lean || {})[w], id: 'p-' + w });
    });
    (o.empty || []).forEach(k => { if (!used[k]) { const s = S[k]; items.push({ t: k === o.fold ? 'fchair' : 'chair', x: s[0], y: s[1], dir: s[2], glow: k === o.glow }); } });
    if (o.fold === 'hall') items.push({ t: 'fchair', x: 1.75, y: 6.45, folded: true, glow: o.glow === 'hall', id: 'fold' });
    else if (o.fold && !used[o.fold] && !(o.empty || []).includes(o.fold)) { const s = S[o.fold]; items.push({ t: 'fchair', x: s[0], y: s[1], dir: s[2], glow: o.glow === o.fold, id: 'fold' }); }
    const tg = o.tags || []; if (tg.length) items.push({ t: 'tags', x: 3.5, y: 3, at: tg.map(k => { const s = S[k]; return [s[0] + (3.5 - s[0]) * 0.42, s[1] + (3 - s[1]) * 0.42]; }) });
    (o.props || []).forEach(p => items.push(p));
    if (o.banana) items.push({ t: 'banana', x: o.banana[0], y: o.banana[1], z: o.banana[2], n: o.banana[3] || 1 });
    return A.room({ kind: 'church', rot: o.rot || 0, light: o.light || 'sun', items, hot: o.hot, board: o.board, alt: o.alt });
  };
  /* だれの席から見るか → 見る向き */
  A.rotOf = seat => ({ S1: 0, S2: 0, S3: 0, N1: 2, N2: 2, N3: 2, W: 3, E: 1, wall: 2, door: 0 }[seat] || 0);

  /* 題字用の小さな絵:日だまりの折り畳み椅子 */
  A.titleArt = () => A.room({ kind: 'church', rot: 0, light: 'dusk', items: [{ t: 'table', x: 3.5, y: 3, w: 3.2, d: 1.5 }, { t: 'chair', x: 2.6, y: 1.75, dir: 'S' }, { t: 'chair', x: 4.4, y: 1.75, dir: 'S' }, { t: 'chair', x: 1.45, y: 3, dir: 'E' }, { t: 'chair', x: 3.5, y: 4.25, dir: 'N' }, { t: 'fchair', x: 4.6, y: 4.3, dir: 'N', glow: true }, { t: 'papers', x: 3.3, y: 3 }, { t: 'cup', x: 4.1, y: 2.8 }, { t: 'banana', x: 2.6, y: 3.2, n: 2 }], alt: '夕方の集会室。机のそばに、折り畳み椅子がひとつ' });
})();

/* ── 合宿当日:雨待の森・青年の家 多目的室 ── o={rec,drink,lug,chairs, people:[{who,x,y,dir,stand,mood,emote,fold}], fold:{x,y,dir,folded,glow}, sign, box, umb, rot, light, hot} */
(function () {
  const K = window.K, A = K.art;
  A.LODGE = { rec: { out: [4.4, 7.75], door: [4.4, 6.2], side: [2.0, 5.75] }, drink: { near: [6.9, 5.85], far: [7.9, 1.15] }, lug: { door: [6.25, 6.45], wall: [8.3, 3.5] } };
  A.lodge = function (o) {
    const L = A.LODGE, it = [];
    it.push({ t: 'desk', x: 1.1, y: 1.35, w: 1.2, d: 0.6, c: ['#cfc4b0', '#b3a78f', '#a09379'] }, { t: 'mixer', x: 1.1, y: 1.35, z: 0.72 });
    const rc = L.rec[o.rec || 'door']; it.push({ t: 'desk', x: rc[0], y: rc[1], w: 1.5, d: 0.55, label: '受付' }, { t: 'papers', x: rc[0] - 0.3, y: rc[1], z: 0.73 });
    if (o.cash) it.push({ t: 'cashbox', x: rc[0] + 0.35, y: rc[1], z: 0.72 });
    if (o.memo) it.push({ t: 'memo', x: rc[0], y: rc[1] + 0.05, z: 0.73, glow: true });
    const dr = L.drink[o.drink || 'far']; it.push({ t: 'desk', x: dr[0], y: dr[1], w: 1.1, d: 0.5, c: ['#e8d9b8', '#cdbb94', '#b9a67f'], label: 'お茶' }, { t: 'cup', x: dr[0] - 0.25, y: dr[1], z: 0.72 }, { t: 'cup', x: dr[0] + 0.2, y: dr[1], z: 0.72, c: '#7a5236' });
    const lg = L.lug[o.lug || 'wall']; it.push({ t: 'mat', x: lg[0], y: lg[1], w: 1.2, d: 0.9, label: '荷物' }, { t: 'bag', x: lg[0] - 0.2, y: lg[1], z: 0 }, { t: 'bag', x: lg[0] + 0.3, y: lg[1] + 0.1, z: 0, c: '#7b8fa6' });
    if (o.chairs === 'circle') { const c = [4.5, 3.1], r = 1.7; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r; it.push({ t: 'chair', x, y, dir: Math.abs(Math.cos(a)) > 0.7 ? (Math.cos(a) > 0 ? 'W' : 'E') : (Math.sin(a) > 0 ? 'N' : 'S') }); } }
    else if (o.chairs !== 'none') [3.1, 4.3].forEach(x => [1.5, 2.4, 3.3, 4.2].forEach(y => it.push({ t: 'chair', x, y, dir: 'W' })));
    (o.people || []).forEach(p => it.push(Object.assign({ t: 'person', id: 'p-' + p.who }, p)));
    if (o.fold) it.push(Object.assign({ t: 'fchair', id: 'fold' }, o.fold));
    if (o.sign) it.push({ t: 'sign', x: 4.4, y: 7.45, z: 0 }, { t: 'mat', x: 4.4, y: 8.05, w: 1.6, d: 0.5, c: '#8a9a8f' });
    if (o.box) it.push({ t: 'boxb', x: 8.0, y: 6.3, z: 0 });
    if (o.umb) [0, 1, 2].forEach(i => it.push({ t: 'umb', x: 3.2 + i * 0.25, y: 6.6, z: 0, c: ['#7b8fa6', '#c9675a', '#6f9a80'][i] }));
    (o.extra || []).forEach(x => it.push(x));
    return A.room({ kind: 'lodge', rot: o.rot || 0, light: o.light || 'rain', items: it, hot: o.hot, board: o.board, alt: o.alt || '雨の日の青年の家。多目的室で開会の準備' });
  };
  /* 家の食卓(第5話) */
  A.home = function (o) {
    const it = [{ t: 'table', x: 2.5, y: 2.3, w: 1.9, d: 1.3 }, { t: 'lamp', x: 2.5, y: 2.3, z: 2.2 }];
    if (o.desk) it.push({ t: 'papers', x: 2.3, y: 2.35, z: 0.73 }, { t: 'phone', x: 2.85, y: 2.5, z: 0.73, glow: o.desk === 'phone' }, { t: 'cup', x: 2.9, y: 2.0, z: 0.72, c: '#7a5236' });
    else it.push({ t: 'dish', x: 2.2, y: 2.1, z: 0.73 }, { t: 'dish', x: 2.9, y: 2.2, z: 0.73, c: '#9fb37a' }, { t: 'dish', x: 2.5, y: 2.6, z: 0.73, c: '#e8c98f' });
    (o.props || []).forEach(p => it.push(p));
    if (o.banana) it.push({ t: 'banana', x: o.banana[0], y: o.banana[1], z: o.banana[2], n: o.banana[3] || 1 });
    (o.people || []).forEach(p => it.push(Object.assign({ t: 'person' }, p)));
    (o.empty || []).forEach(c => it.push(Object.assign({ t: 'chair' }, c)));
    return A.room({ kind: 'home', rot: o.rot || 0, light: o.light || 'night', items: it, hot: o.hot, alt: o.alt || (o.desk ? '夜の部屋。机の上にスマホと書類' : '夜の食卓') });
  };
})();
