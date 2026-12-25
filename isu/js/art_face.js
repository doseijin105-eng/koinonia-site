/* 最後の椅子 ― art_face.js  会話に出る顔の絵(SVG)。K.art.face(だれ, 表情)
   表情: n ふつう / s ほほえむ / l 笑う / w 困る / h うつむく / o おどろく / d 心を決める / m とりつくろう笑顔 / t 考える */
'use strict';
(function () {
  const K = window.K, A = K.art, INK = '#4b3a30';
  const EX = {
    n: ['open', 'flat', 'soft'], s: ['open', 'flat', 'smile'], l: ['arc', 'flat', 'laugh'], w: ['half', 'worry', 'frown'],
    h: ['down', 'sad', 'down'], o: ['wide', 'up', 'o'], d: ['open', 'firm', 'firm'], m: ['arc', 'worry', 'smile'], t: ['side', 'flat', 'flat']
  };
  const BG = { rin: '#fbeec2', wataru: '#d9e3f0', kanade: '#dcefe0', megumi: '#f6d9d2', yuzuki: '#e3ecf7', pastor: '#e8e4dc', tomi: '#eadff0' };

  function eye(x, k) {
    const st = `stroke="${INK}" stroke-width="1.7" fill="none" stroke-linecap="round"`;
    if (k === 'arc') return `<path d="M${x - 5} 54 q5 -6.5 10 0" ${st}/>`;
    if (k === 'down') return `<path d="M${x - 5} 52 q5 4.6 10 0" ${st}/>`;
    const ry = k === 'wide' ? 5.6 : k === 'half' ? 3.3 : 4.5, rx = k === 'wide' ? 4 : 3.5, dx = k === 'side' ? 1.8 : 0;
    let s = `<ellipse cx="${x + dx}" cy="52.5" rx="${rx}" ry="${ry}" fill="${INK}"/><circle cx="${x + dx + 1.2}" cy="${51}" r="1.25" fill="#fff"/>`;
    if (k === 'half') s += `<path d="M${x - 5} 49.6 q5 -1.6 10 0" ${st}/>`;
    return s;
  }
  function brow(x, k) {
    const inn = x < 50 ? 1 : -1;   // 顔の内側の向き
    const y = k === 'up' ? 41 : 43.5, a = k === 'worry' || k === 'sad' ? -3.2 : k === 'firm' ? 2.4 : 0, b = k === 'worry' || k === 'sad' ? 1.2 : k === 'firm' ? -1 : 0;
    return `<path d="M${x - inn * 6} ${y + b} Q${x} ${y - 1.2 + (a + b) / 2} ${x + inn * 6} ${y + a}" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  }
  function mouth(k) {
    const st = `stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"`;
    return ({
      soft: `<path d="M45.5 66.5 q4.5 2.4 9 0" ${st}/>`, smile: `<path d="M44 65.2 q6 6 12 0" ${st}/>`,
      laugh: `<path d="M43 64.2 q7 9.5 14 0z" fill="#a8483f" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`,
      frown: `<path d="M46 68.4 q4 -3 8 0" ${st}/>`, flat: `<path d="M46 67 h8" ${st}/>`, down: `<path d="M45.5 68 q4.5 -2 9 0" ${st}/>`,
      o: `<ellipse cx="50" cy="67.4" rx="2.8" ry="3.6" fill="#a8483f" stroke="${INK}" stroke-width="1.2"/>`, firm: `<path d="M45 67 h10" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`
    })[k];
  }
  function hairBack(c) {
    const h = c.hair;
    if (c.style === 'bob') return `<path d="M23 50 q-3 -32 27 -33 q30 1 27 33 q1 18 -4 27 h-46 q-5 -9 -4 -27z" fill="${h}" stroke="${INK}" stroke-width="1.3"/>`;
    if (c.style === 'pony') return `<path d="M70 30 q16 6 12 34 q-2 14 -9 22 q3 -22 -6 -40z" fill="${h}" stroke="${INK}" stroke-width="1.3"/><path d="M24 50 q-2 -31 26 -32 q28 1 26 32z" fill="${h}" stroke="${INK}" stroke-width="1.3"/>`;
    if (c.style === 'bun') return `<circle cx="50" cy="14" r="9" fill="${h}" stroke="${INK}" stroke-width="1.3"/><path d="M24 50 q-2 -31 26 -32 q28 1 26 32z" fill="${h}" stroke="${INK}" stroke-width="1.3"/>`;
    return `<path d="M25 49 q-3 -30 25 -31 q28 1 25 31z" fill="${h}" stroke="${INK}" stroke-width="1.3"/>`;
  }
  function hairFront(c) {
    const h = c.hair, st = `fill="${h}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`;
    if (c.style === 'bob') return `<path d="M25.5 47 q0 -25 24.5 -25.5 q24.5 .5 24.5 25.5 q-6 -9 -12 -10.5 q-5 6 -18 6.5 q-12 0 -19 4z" ${st}/>`;
    if (c.style === 'pony') return `<path d="M25.5 48 q-1 -26 24.5 -26.5 q25.5 .5 24.5 26.5 q-4 -12 -15 -15 q-9 9 -34 15z" ${st}/><circle cx="71" cy="31" r="2.6" fill="#e9d38b" stroke="${INK}" stroke-width=".9"/>`;
    if (c.style === 'bun') return `<path d="M25.5 47 q0 -25 24.5 -25.5 q24.5 .5 24.5 25.5 q-5 -13 -24.5 -14.5 q-19.5 1.5 -24.5 14.5z" ${st}/><path d="M27 46 q-2 8 0 14" stroke="${h}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    return `<path d="M25.5 46 q0 -24 24.5 -24.5 q24.5 .5 24.5 24.5 q-5 -10 -11 -11 q-12 4 -27 0 q-8 2 -11 11z" ${st}/>`;
  }
  function wear(who, c) {
    let s = `<path d="M43 72 v12 q7 6 14 0 v-12z" fill="${c.skin}" stroke="${INK}" stroke-width="1.2"/>` +
      `<path d="M12 113 q3 -25 27 -28 q11 7 22 0 q24 3 27 28z" fill="${c.cl}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    if (who === 'rin') s += `<path d="M35 87 q15 13 30 0" stroke="#4a4f58" stroke-width="3.6" fill="none" stroke-linecap="round"/><rect x="29" y="84" width="8" height="11" rx="3" fill="#5a606b" stroke="${INK}" stroke-width="1"/><rect x="63" y="84" width="8" height="11" rx="3" fill="#5a606b" stroke="${INK}" stroke-width="1"/>`;
    if (who === 'wataru' || who === 'pastor') s += `<path d="M39 85 l11 10 l11 -10 l-4 -2 l-7 6 l-7 -6z" fill="#fdfaf2" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
    if (who === 'kanade') s += `<path d="M44 88 v12 M56 88 v12" stroke="#fdfaf2" stroke-width="1.8" stroke-linecap="round"/><path d="M39 86 q11 9 22 0" stroke="#5f8f72" stroke-width="2" fill="none"/>`;
    if (who === 'megumi' || who === 'tomi') s += `<path d="M33 88 q17 14 34 0 q2 6 -2 11 q-15 9 -30 0 q-4 -5 -2 -11z" fill="#f3e2c6" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
    return s;
  }
  A.face = function (who, ex) {
    const c = A.cast[who]; if (!c || c.face === false) return A.seatIcon();
    const e = EX[ex] || EX.n;
    let s = `<circle cx="50" cy="56" r="49" fill="${BG[who] || '#efe6d6'}"/>`;
    s += hairBack(c) + wear(who, c);
    s += `<ellipse cx="25.5" cy="54" rx="3.4" ry="5" fill="${c.skin}" stroke="${INK}" stroke-width="1.1"/><ellipse cx="74.5" cy="54" rx="3.4" ry="5" fill="${c.skin}" stroke="${INK}" stroke-width="1.1"/>`;
    s += `<path d="M26 47 q0 -23 24 -23 q24 0 24 23 q0 16 -9 24 q-7 6 -15 6 q-8 0 -15 -6 q-9 -8 -9 -24z" fill="${c.skin}" stroke="${INK}" stroke-width="1.3"/>`;
    if (ex === 's' || ex === 'l' || ex === 'm') s += `<ellipse cx="34" cy="60.5" rx="5" ry="3" fill="#f2a092" opacity=".45"/><ellipse cx="66" cy="60.5" rx="5" ry="3" fill="#f2a092" opacity=".45"/>`;
    s += brow(40, e[1]) + brow(60, e[1]) + eye(40, e[0]) + eye(60, e[0]) + mouth(e[2]);
    if (c.glass) s += `<rect x="32.5" y="46.5" width="14.5" height="12" rx="4.5" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="1.4"/><rect x="53" y="46.5" width="14.5" height="12" rx="4.5" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="1.4"/><path d="M47 52 h6" stroke="${INK}" stroke-width="1.3"/>`;
    s += hairFront(c);
    if (ex === 'w' || ex === 'm') s += `<path d="M77 36 q5 7 0 10.5 q-5 -3.5 0 -10.5z" fill="#9fd0ea" stroke="${INK}" stroke-width="1"/>`;
    if (ex === 'h') s += `<path d="M30 40 q-3 3 -4 8" stroke="${INK}" stroke-width=".9" fill="none" opacity=".5"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 112" class="face" role="img" aria-label="${K.esc(c.name)}">${s}</svg>`;
  };
  /* 主人公には顔を描かない。かわりに椅子の印 */
  A.seatIcon = function (c) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 112" class="face" role="img" aria-label="椅子"><circle cx="50" cy="56" r="49" fill="${c || '#ece3d2'}"/>` +
      `<path d="M30 26 h40 v34 h-40z" fill="#c79a6b" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M26 60 h48 l4 9 h-56z" fill="#d7b07c" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M27 69 v24 M73 69 v24 M35 69 v15 M65 69 v15" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  };
  A.foldIcon = function () {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 112" class="face" role="img" aria-label="折り畳み椅子"><circle cx="50" cy="56" r="49" fill="#e4efe8"/>` +
      `<path d="M32 24 h36 v30 h-36z" fill="#8fb09e" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M27 58 h46 l4 8 h-54z" fill="#a9c6b6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M30 66 L70 95 M70 66 L30 95" stroke="#8a9198" stroke-width="3" stroke-linecap="round"/></svg>`;
  };
})();
