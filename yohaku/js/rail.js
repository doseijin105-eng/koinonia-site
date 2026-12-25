/* 帰り道の余白 — 線路つなぎ(v1.4.0)
   線路をたたいて回し、駅から家々へつなぐと、窓に灯りがつく。番号から線路を組み立てるので、同じ番号なら、だれが開いても同じ形になる。
   時間切れ・手数・点数・連続記録はない。わからないときは「ひとつ直してもらう」が何度でも使える。 */
(function(){
'use strict';
const el = K.el, img = f => K.art.url('img/' + f + '.webp');
const SZ = K.RAILSZ = [['こみち', 4, 5], ['町なか', 5, 6], ['とおり雨の丘', 6, 8]];
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], HOUSE = ['aka', 'ao', 'pan', 'hon', 'hana', 'gakko', 'shokudo', 'sento', 'todai', 'kyokai'], POND = ['ki', 'momi', 'sakura', 'kaede', 'hanabatake'];
const rot = (m, r) => { for (r &= 3; r--;) m = ((m << 1) | (m >> 3)) & 15; return m; };

/* 番号 → 線路。まず全部つながった形を作り、そのあとで回す。だから必ず解ける */
K.railMake = function(size, seed, again){
  again = again || 0; const [, w, h] = SZ[size], n = w * h, r = K.rng((seed * 2654435761 + size * 97531 + 11 + again * 7919) >>> 0), ri = k => Math.floor(r() * k); for (let i = 0; i < 9; i++) r();
  const m = Array(n).fill(0), used = Array(n).fill(false), st = (1 + ri(w - 2)) + w * (1 + ri(h - 2)), act = [st]; used[st] = true;
  const nb = (i, d) => { const x = i % w + DX[d], y = Math.floor(i / w) + DY[d]; return x < 0 || y < 0 || x >= w || y >= h ? -1 : x + y * w; }, deg = q => (q & 1) + (q >> 1 & 1) + (q >> 2 & 1) + (q >> 3 & 1);
  const bend = .35 + r() * .5;   // 線路の気分。まっすぐ伸びるか、枝分かれするか
  while (act.length){
    const k = r() < bend ? act.length - 1 : ri(act.length), i = act[k], ds = [0, 1, 2, 3].filter(d => { const j = nb(i, d); return j >= 0 && !used[j]; });
    if (!ds.length || (deg(m[i]) >= 3)){ act.splice(k, 1); continue; }
    const d = ds[ri(ds.length)], j = nb(i, d); m[i] |= 1 << d; m[j] |= 1 << ((d + 2) & 3); used[j] = true; act.push(j);
  }
  /* 行き止まりをいくつか木立や池にして、形に変化をつける */
  for (let c = ri(2) + size * 2; c > 0; c--){ const lv = m.map((q, i) => i).filter(i => i !== st && deg(m[i]) === 1 && (() => { const d = [0, 1, 2, 3].find(e => m[i] >> e & 1), j = nb(i, d); return deg(m[j]) > 2; })()); if (!lv.length) break;
    const i = lv[ri(lv.length)], d = [0, 1, 2, 3].find(e => m[i] >> e & 1), j = nb(i, d); m[i] = 0; m[j] &= ~(1 << ((d + 2) & 3)); }
  const start = m.map((q, i) => (i === st || !q || q === 15) ? 0 : ri(4)), pic = m.map((q, i) => i === st ? 'eki' : !q ? POND[ri(POND.length)] : deg(q) === 1 ? HOUSE[ri(HOUSE.length)] : '');
  const g = { w, h, st, m, start, pic, size, seed, nb, houses: m.map((q, i) => i).filter(i => i !== st && deg(m[i]) === 1) };
  if (g.houses.length < 4 + size && again < 40) return K.railMake(size, seed, again + 1);   // 家が少なすぎるときは、同じ番号のまま組み直す(だれが開いても同じ組み直しになる)
  if (K.railLit(g, start).done){ const i = g.houses[0]; start[i] = (start[i] + 1) & 3; }   // はじめから完成していたら、ひとつ回しておく
  return g;
};
/* 駅からたどれる所 */
K.railLit = function(g, rs){
  const M = g.m.map((q, i) => rot(q, rs[i])), on = Array(g.m.length).fill(false), q = [g.st]; on[g.st] = true;
  while (q.length){ const i = q.pop(); for (let d = 0; d < 4; d++) if (M[i] >> d & 1){ const j = g.nb(i, d); if (j >= 0 && !on[j] && M[j] >> ((d + 2) & 3) & 1){ on[j] = true; q.push(j); } } }
  return { on, done: g.houses.every(i => on[i]) };
};
K.railNo = (size, seed) => (size + 1) + '-' + String(seed).padStart(5, '0');
K.railParse = s => { const t = String(s).replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/[ー－―‐−–]/g, '-').match(/([1-3])\s*-\s*(\d{1,5})(?!\d)/); return t ? [t[1] - 1, +t[2]] : null; };
K.railDaily = (day) => { let h = 7; for (const c of day || K.today()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return [1, (Math.imul(h, 2654435761) >>> 0) % 100000]; };

const E = ['50,0', '100,50', '50,100', '0,50'];
function track(m){
  const ds = [0, 1, 2, 3].filter(d => m >> d & 1); if (!ds.length) return '';
  const p = ds.length === 2 ? 'M' + E[ds[0]] + 'Q50,50 ' + E[ds[1]] : ds.map(d => 'M50,50L' + E[d]).join('');
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="r0" d="' + p + '"/><path class="r1" d="' + p + '"/><path class="r2" d="' + p + '"/><path class="r3" d="' + p + '"/><path class="r1 in" d="' + p + '"/></svg>';
}
/* 遊びの画面。done(続きの処理) は全部の灯りがついたあとに呼ぶ */
K.rail = function(size, seed, opt){
  const g = K.railMake(size, seed), rs = g.start.slice(), turn = g.start.map(r => r), W = ['駅から、まだ灯りのついていない家へ。', 'ひとつ、窓が明るくなった。', 'だれかが帰ってきたらしい。', '湯気の見える窓がある。', 'カーテンのむこうで、影が動いた。', '犬の鳴く声がした。', 'ラジオの音が、小さく聞こえる。'];
  const pad = el('div', { class: 'pad railp' }), say = el('div', { class: 'say', 'aria-live': 'polite', text: W[0] }); let won = false, lit = 0;
  K.backTo = opt.back; pad.append(...K.topBar(opt.title || '線路つなぎ', '町へ'));
  pad.append(el('p', { class: 'note', text: '線路をたたくと、向きがかわります。駅から家へつなぐと、灯りがつきます。' }));
  const bd = el('div', { class: 'rgrid', style: 'grid-template-columns:repeat(' + g.w + ',1fr);--w:' + g.w + ';--h:' + g.h + ';background-image:linear-gradient(rgba(12,20,34,.34),rgba(12,20,34,.34)),url(' + img('bg_ground') + ')' });
  const cells = g.m.map((q, i) => {
    const pic = g.pic[i] ? el('img', { alt: '', src: img('tw_' + g.pic[i]), class: i === g.st ? 'stn' : !q ? 'wood' : 'hs' }) : null;
    if (!q || i === g.st || q === 15) { const e = el('div', { class: 'rc', html: track(q) }, pic); bd.append(e); return e; }
    const b = el('button', { class: 'rc', 'data-c': i, 'aria-label': (Math.floor(i / g.w) + 1) + '段目 ' + (i % g.w + 1) + 'つ目の線路' + (g.pic[i] ? '（家）' : ''), html: track(q), on: { click: () => tap(i) } }, pic); bd.append(b); return b; });
  const draw = first => {
    const L = K.railLit(g, rs); cells.forEach((c, i) => { const s = c.querySelector('svg'); if (s) s.style.transform = 'rotate(' + turn[i] * 90 + 'deg)'; c.classList.toggle('on', L.on[i]); });
    const n = g.houses.filter(i => L.on[i]).length; if (!first){ if (n > lit){ K.audio.note((n * 2) % 12); say.textContent = W[1 + (n + seed) % (W.length - 1)]; } }
    lit = n; if (L.done && !won) win();
  };
  function tap(i){ if (won) return; rs[i] = (rs[i] + 1) & 3; turn[i]++; K.audio.sfx('clack'); draw(); }
  function hint(){ const bad = rs.map((r, i) => i).filter(i => rot(g.m[i], rs[i]) !== g.m[i]); if (!bad.length || won) return; const L = K.railLit(g, rs).on, near = bad.filter(i => [0, 1, 2, 3].some(d => { const j = g.nb(i, d); return j >= 0 && L[j]; })), i = (near.length ? near : bad)[0];
    let k = 0; while (rot(g.m[i], rs[i]) !== g.m[i] && k++ < 4){ rs[i] = (rs[i] + 1) & 3; turn[i]++; } cells[i].classList.add('fixd'); setTimeout(() => cells[i].classList.remove('fixd'), 1200); say.textContent = '保線係の人が、ひとつ直してくれた。'; K.audio.sfx('place'); draw(); }
  const foot = el('div', { class: 'row railf' }, el('button', { class: 'btn ghost', 'data-hint': 1, text: 'ひとつ直してもらう', on: { click: hint } }), el('button', { class: 'btn ghost', text: 'べつの線路にする', on: { click: () => { K.audio.sfx('page'); K.rail(size, 1 + Math.floor(Math.random() * 99999), Object.assign({}, opt, { title: '', daily: false })); } } }));
  function win(){ won = true; bd.classList.add('won'); K.audio.sfx('chime'); say.textContent = 'ぜんぶの家に、灯りがついた。';
    foot.innerHTML = ''; const no = K.railNo(size, seed); foot.append(el('button', { class: 'btn', 'data-next': 1, text: '町へ持って帰るものをえらぶ', on: { click: () => { K.audio.sfx('tap'); opt.done(opt); } } }), el('button', { class: 'btn ghost', text: 'この線路を友だちに', on: { click: () => K.copyText('『帰り道の余白』の線路 ' + no + '\n「灯りの町」の「番号で遊ぶ」に入れると、同じ線路で遊べます。', '線路の番号をコピーしました') } }));
    setTimeout(() => foot.scrollIntoView && foot.scrollIntoView({ block: 'nearest', behavior: K.art.calm ? 'auto' : 'smooth' }), 60); }
  pad.append(bd, say, foot, el('p', { class: 'note', text: 'この線路の番号：' + K.railNo(size, seed) + '（' + SZ[size][0] + '）。同じ番号なら、だれでも同じ線路です。' }));
  K.screen(pad, true); draw(true);
  K.railNow = { g, rs, tap, hint };   // 点検用
};
})();
