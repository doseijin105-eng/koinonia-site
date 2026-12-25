/* 最後の椅子 ― assets.js  絵(img/)と曲(bgm/)の置き場所。1枚版では tools/build.py が K.DATA に埋めこむ。
   読めないときは、絵は部屋・顔のプログラム描画に、曲は合成の曲に、自動で切りかわる */
'use strict';
(function () {
  const K = window.K, A = K.art;
  K.DATA = window.K_DATA || null;
  K.url = p => (K.DATA && K.DATA[p]) || p;
  /* 表情 → 絵。m(照れ・気づかい笑い)は、人によって近い表情に汗を足す */
  const EX = { n: 'n', s: 's', l: 'l', w: 'w', h: 'h', o: 'o', d: 'd', t: 't' };
  const MAP = { rin: Object.assign({ m: 's' }, EX), wataru: Object.assign({ m: 'w' }, EX), kanade: Object.assign({ m: 'w' }, EX), megumi: Object.assign({ m: 'w' }, EX),
    yuzuki: { n: 'n', s: 's', l: 's', w: 'w', h: 'w', o: 'o', d: 'n', m: 'w', t: 'n' }, kin: { n: 'n', s: 's', l: 's' }, kin2: { n: 'n', l: 'l', s: 'l' }, pastor: { n: 'n', s: 's', l: 's' }, tomi: { n: 'n', s: 's', l: 's' }, gaku: { n: 'n', s: 's' }, newc: { n: 'n', s: 's' } };
  const drawn = A.face, BG = { rin: '#fbeec2', wataru: '#d9e3f0', kanade: '#dcefe1', megumi: '#f6d9d4', yuzuki: '#e3ecf8', kin: '#efe6d6', kin2: '#efe6d6', pastor: '#e6e3de', tomi: '#ecdff0', gaku: '#dfe9dd', newc: '#f3e8d6' };
  K.noArt = {};
  A.face = function (who, ex) {
    const m = MAP[who]; if (!m || K.noArt.face) return drawn(who, ex);
    const f = m[ex] || 'n', nm = (A.cast[who] || {}).name || '';
    const sweat = ex === 'm' ? '<svg class="sw" viewBox="0 0 12 16" aria-hidden="true"><path d="M6 1 q6 8 0 13 q-6 -5 0 -13z" fill="#9fd0ea" stroke="#5a4636" stroke-width=".8"/></svg>' : '';
    return `<span class="pface" style="background:${BG[who]}"><img src="${K.url('img/f_' + who + '_' + f + '.webp')}" alt="${K.esc(nm)}" data-w="${who}" data-x="${ex || 'n'}" onerror="K.faceFail(this)">${sweat}</span>`;
  };
  K.faceFail = im => { const p = im.closest('.pface'); if (p) p.outerHTML = drawn(im.dataset.w, im.dataset.x); };
  /* 場面の絵(題字・扉絵・終わり)。読めなければ alt の代わりに fallback を出す */
  K.pic = (key, alt, fb) => { K.picFb = K.picFb || {}; if (fb) K.picFb[key] = fb; return `<img class="scn" src="${K.url('img/' + key + '.webp')}" alt="${K.esc(alt)}" data-k="${key}" onerror="K.picFail(this)">`; };
  K.picFail = im => { const f = K.picFb[im.dataset.k]; if (f) im.outerHTML = f(); else im.remove(); };
  K.COVER = [null, '準備会の机。凛が紙を見つめ、奥の壁ぎわに奏が立っている', '聖書を開く会。奏が口を開こうとし、恵が待っている', 'ホワイトボードの前で、奏が配置図を説明している', '夜の机。スマホの上で指が止まっている', '実家の食卓。席がひとつ空いている', '机の上の封筒。奏の手が用紙を一枚差し出している', '廊下。扉の向こうに笑い声の影。奏が立ち止まっている', '雨の玄関。奏が柚木を迎えている'];
  /* 話のはじめの扉絵 */
  K.cover = async function (n) {
    if (K.auto || K.ff) return;
    const E = K.EPS[n], s = K.screen(`<div class="cover"><div class="cpic">${K.pic('ep' + n, K.COVER[n], () => n === 8 ? A.lodge(K.lodge8()) : A.church(K.room1({ chair: 'N2' })))}</div><div class="ctx"><p class="cno">第${n}話　${K.esc(E.left)}</p><h2>${K.esc(E.t)}</h2><p class="note">${K.esc(E.k)}</p><button class="go1">席につく</button></div></div>`, 'cov');
    const g = K.gen; await new Promise(r => { s.querySelector('.go1').onclick = () => { if (g === K.gen) { K.audio.init(); K.audio.resume(); K.audio.se('door'); r(); } }; });
    K.unscreen();
  };
})();
