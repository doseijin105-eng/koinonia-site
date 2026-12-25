/* 帰り道の余白 — 旅じたく(自分で選ぶ飾りと音)・見つけもの・ただ乗っている時間
   どれも最初から全部選べる。ごほうびや、集めないと損をする仕組みにはしない。
   K.S.set.deco に選んだものを残す(「保存しない」でも設定として残る)。見つけものは K.S.found。 */
(function(){
'use strict';
const el = K.el;
const d = () => K.S.set.deco;

/* ---------- 選べるもの ---------- */
const HOLE = {   // 切符の穴の形(24×24)
  maru: '<circle cx="12" cy="12" r="9"/>',
  hoshi: '<path d="M12 1.800l3 6.700 7.300.8-5.400 5 1.500 7.200L12 17.900l-6.400 3.600 1.500-7.200-5.400-5 7.300-.8z"/>',
  happa: '<path d="M21 3C10 2 3 7 3 15c0 2 .5 4 1.500 5.500C8 14 12 10.500 17 8.500 12 12 9 16 7.500 21.500 17 22.500 22 14 21 3z"/>',
  sakana: '<path d="M2 12c4-6.500 11-7.500 15-2l5-4c-1 4-1 8 0 12l-5-4c-4 5.500-11 4.500-15-2z"/>',
  tsuki: '<path d="M15.500 2.500A10 10 0 1 0 21.500 16 8.500 8.500 0 0 1 15.500 2.500z"/>',
  usagi: '<path d="M8.500 1.500c2 0 3 3.500 3.200 7h.6c.2-3.500 1.200-7 3.200-7 2.300 0 2.300 5 .9 8.300 2 1.200 3.100 3.200 3.100 5.500 0 4-3.300 7.200-7.500 7.200s-7.500-3.200-7.500-7.200c0-2.300 1.100-4.300 3.100-5.500-1.400-3.300-1.400-8.300.9-8.300z"/>',
  juji: '<path d="M10 2h4v6h6v4h-6v10h-4V12H4V8h6z"/>'
};
K.hole = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + (HOLE[k] || HOLE.maru) + '</svg>';
const OPT = {
  paper: { n: '切符の柄', s: '切符のふちと裏に使います', o: [['kinari', '生成り'], ['ai', '藍の格子'], ['sakura', '桜'], ['wakaba', '若葉'], ['yuyake', '夕焼け'], ['hoshi', '星の夜'], ['nami', '川の波'], ['yuki', '雪もよう']] },
  hole: { n: '切符を切る形', s: 'はさみの跡の形', o: [['maru', '丸'], ['hoshi', '星'], ['happa', '葉'], ['sakana', '魚'], ['tsuki', '月'], ['usagi', 'うさぎ'], ['juji', '十字']] },
  charm: { n: 'かばんのお守り紐', s: '画面の右上にさがります。たたくと揺れます', o: [['none', 'なし'], ['usagi', '木彫りのうさぎ'], ['sakana', '銀の魚'], ['lantern', 'ランタン'], ['kotori', '青い小鳥'], ['tsuki', '三日月'], ['matsu', '松ぼっくり'], ['hon', '小さな本'], ['suzu', '鈴'], ['wakaba', '若葉'], ['hoshi', '星'], ['kuma', '白いくま'], ['densha', '路面電車']] },
  phone: { n: 'スマホの着せかえ', s: 'トーク画面の色', o: [['ai', '夜の藍'], ['yuyake', '夕焼け'], ['wakaba', '若葉'], ['sakura', '桜'], ['hakuji', '白磁']] },
  frame: { n: '文章の箱の飾り', s: '', o: [['none', 'なし'], ['kippu', '切符のふち'], ['kusa', '草花'], ['hoshi', '星'], ['senro', '線路']] },
  air: { n: '景色に舞うもの', s: '外の景色と、電車の窓の外に', o: [['kisetsu', '駅の季節'], ['none', 'なし'], ['hana', '花びら'], ['hotaru', '蛍'], ['kinmoku', '金木犀'], ['momiji', '落ち葉'], ['yuki', '雪'], ['ume', '梅の花びら'], ['hikari', '光の粒']] },
  touch: { n: '触れたあとの光', s: '画面をたたいたところに、すこしだけ', o: [['hamon', '波紋'], ['hoshi', '星'], ['hana', '花'], ['onpu', '音符'], ['none', 'なし']] },
  ink: { n: 'スタンプのインク', s: '駅スタンプの色', o: [['shu', '朱'], ['ai', '藍'], ['midori', '深緑'], ['murasaki', '紫'], ['sumi', '墨'], ['kin', '金茶']] },
  mel: { n: '発車の旋律', s: '駅の札が出るときの音', snd: 'chime', o: [['yoi', '宵'], ['kawa', '川'], ['hoshi', '星'], ['asa', '朝'], ['oto', '三つの音'], ['none', 'なし']] },
  ring: { n: '着信音', s: 'スマホが鳴るとき', snd: 'buzz', o: [['furue', 'ふるえる'], ['suzu', '鈴'], ['mokkin', '木琴'], ['shizuku', 'しずく'], ['kotori', '小鳥']] },
  type: { n: '文字の音', s: '文章が出るときの小さな音', o: [['none', 'なし'], ['pen', 'ペン'], ['type', 'タイプ'], ['shizuku', 'しずく']] }
};
K.OPT = OPT;

K.applyDeco = function(){
  const a = K.$('#app'), v = d(); if (!a) return;
  ['paper', 'phone', 'frame', 'ink'].forEach(k => a.setAttribute('data-' + k, v[k]));
  const c = K.$('#charm');
  if (c && c.dataset.k !== v.charm){ c.dataset.k = v.charm; c.className = v.charm === 'none' ? 'none' : ''; c.innerHTML = v.charm === 'none' ? '' : '<img alt="" src="' + K.art.url('img/cm_' + v.charm + '.webp') + '">'; }
};
const JING = { suzu: 'jingle', kotori: 'chirp', densha: 'gate', sakana: 'drop', usagi: 'soft', hon: 'page', lantern: 'glass', matsu: 'clack' };
K.initDeco = function(){
  const c = K.$('#charm');
  c.addEventListener('click', () => { K.audio.init(); K.audio.sfx(JING[d().charm] || 'jingle'); c.classList.remove('sw'); void c.offsetWidth; c.classList.add('sw'); });
  K.applyDeco();
};

/* ---------- 旅じたくの画面 ---------- */
const TABS = [['見た目', ['paper', 'hole', 'charm', 'phone', 'frame', 'air', 'touch', 'ink']], ['音', ['mel', 'ring', 'type']]];
K.dress = function(tab){
  tab = tab || 0; K.boxHide(true);
  const pad = el('div', { class: 'pad' }); pad.append(...K.topBar('旅じたく'));
  pad.append(el('p', { class: 'note', text: '自分の帰り道に、好きなものを。最初からぜんぶ選べます。物語の結果は変わりません。' }));
  const prev = el('div', { class: 'dprev' }); pad.append(prev);
  const draw = () => {
    prev.innerHTML = ''; const v = d();
    const tk = el('div', { class: 'ticket' }, el('div', { class: 'art', style: 'background-image:url(' + K.art.pano() + ');background-position:-45rem 0' }), el('div', { class: 'band' }), el('div', { class: 'hole', html: K.hole(v.hole) }), el('div', { class: 'tx' }, el('span', { html: '<b>硯川</b> 第5駅' }), el('span', { text: '余白線' })));
    const ph = el('div', { class: 'minip' }, el('div', { class: 'msg' }, el('div', { class: 'bb', text: 'いま、どの駅？' })), el('div', { class: 'msg me' }, el('div', { class: 'bb', text: 'もうすぐ着く' })));
    prev.append(tk, ph); tk.append(K.stamp(5)); if (v.charm !== 'none') prev.append(el('img', { class: 'cmp0', alt: '', src: K.art.url('img/cm_' + v.charm + '.webp') }));
  };
  const seg = el('div', { class: 'tabs dtabs' }); TABS.forEach((t, i) => seg.append(el('button', { class: 'tab' + (i === tab ? ' on' : ''), text: t[0], on: { click: () => { K.audio.init(); K.audio.sfx('page'); K.dress(i); } } }))); pad.append(seg);
  TABS[tab][1].forEach(k => {
    const o = OPT[k], w = el('div', { class: 'chips dchips', 'data-k': k });
    pad.append(el('div', { class: 'lbl', html: K.esc(o.n) + (o.s ? '<small>' + K.esc(o.s) + '</small>' : '') }), w);
    o.o.forEach(([v, n]) => w.append(el('button', { class: 'chip sw sw-' + k + ' v-' + v + (d()[k] === v ? ' on' : ''), 'data-v': v, 'aria-pressed': String(d()[k] === v), on: { click: () => {
      K.audio.init(); K.audio.resume(); d()[k] = v; K.applySet(); K.save(); draw(); K.$$('.chip', w).forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', String(b.dataset.v === v)); });
      if (o.snd) K.audio.sfx(o.snd); else if (k === 'type'){ for (let i = 0; i < 9; i++) setTimeout(() => K.audio.tick(), i * 95); } else K.audio.sfx(k === 'ink' ? 'stamp' : k === 'hole' ? 'punch' : k === 'charm' ? (JING[v] || 'jingle') : 'place'); if (k === 'air' && (K.art.calm)) K.art.redraw();
    } } }, k === 'hole' ? el('i', { html: K.hole(v) }) : k === 'charm' ? (v === 'none' ? null : el('img', { alt: '', src: K.art.url('img/cm_' + v + '.webp') })) : ['paper', 'phone', 'ink'].includes(k) ? el('i') : null, n)));
  });
  pad.append(el('div', { class: 'row' }, el('button', { class: 'btn ghost', text: 'おまかせで選ぶ', on: { click: () => {
    Object.keys(OPT).filter(k => k !== 'type').forEach(k => { const o = OPT[k].o; d()[k] = o[Math.floor(Math.random() * o.length)][0]; }); K.audio.init(); K.applySet(); K.save(); K.audio.sfx('soft'); K.dress(tab); } } }),
    el('button', { class: 'btn ghost', text: 'はじめの形にもどす', on: { click: () => { K.S.set.deco = K.fresh().set.deco; K.applySet(); K.save(); K.audio.sfx('tap'); K.dress(tab); } } })));
  const at = K.$('#screen') && K.$('#screen .dprev') ? K.$('#screen').scrollTop : 0;
  draw(); const s = K.screen(pad, true); s.scrollTop = Math.min(at, 0);
};

/* ---------- 景色に舞うもの(絵の上、人物の下) ---------- */
const OUT = { title: [0, 0, 1, .6], river: [0, 0, 1, .85], platform: [.0, .1, 1, .8], street: [0, 0, 1, .8], church: [0, 0, 1, .8], train: 1 };
const WIN = [[.225, .305, .5, .287], [.774, .305, .25, .287]];
K.art.extra = function(c, t, W, H){
  let k = d() && d().air; const name = K.art.name, tf = K.art.tf;
  /* 駅の季節: その駅の月に合わせる。静かに見えるよう、数は半分にする */
  const sea = k === 'kisetsu'; if (sea) k = K.seaAir();
  if (k && k !== 'none' && OUT[name] && !(sea && K.art.o.time === 'rain')){
    if (name === 'train'){ if (tf) WIN.forEach((w, i) => { c.save(); c.beginPath(); c.rect(tf.x + w[0] * tf.w, tf.y + w[1] * tf.h, w[2] * tf.w, w[3] * tf.h); c.clip(); air(c, k, t, tf.x + w[0] * tf.w, tf.y + w[1] * tf.h, w[2] * tf.w, w[3] * tf.h, (i ? 5 : 12) >> (sea ? 1 : 0), true); c.restore(); }); }
    else air(c, k, t, 0, 0, W, H * OUT[name][3], sea ? 12 : 24, false);
  }
  myStars(c, t, W, H); hints(c, t);
};
function air(c, k, t, x, y, w, h, n, fast){
  const r = K.rng(k.length * 131 + n);
  for (let i = 0; i < n; i++){
    const a = r(), b = r(), s = .6 + r() * .8, ph = r() * 7, sp = (k === 'yuki' ? 26 : k === 'momiji' ? 34 : k === 'kinmoku' ? 15 : 22) * s;
    if (k === 'hotaru' || k === 'hikari'){
      const px = x + a * w + Math.sin(t / 2300 + ph) * 22, py = y + (.35 + b * .6) * h + Math.cos(t / 1900 + ph * 2) * 16, on = Math.max(0, Math.sin(t / (k === 'hotaru' ? 900 : 1600) + ph));
      K.art.glow(px, py, (k === 'hotaru' ? 11 : 7) * s, k === 'hotaru' ? 'rgba(205,255,150,.95)' : 'rgba(255,226,170,.8)', on * .85); continue;
    }
    const py = y + ((b * h + t / 1000 * sp) % (h + 20)) - 10, drift = fast ? -t / 1000 * 60 * s : t / 1000 * 9 * s, px = x + ((((a * w + drift + Math.sin(t / 1100 + ph) * 14) % (w + 20)) + w + 20) % (w + 20)) - 10;
    c.save(); c.translate(px, py); c.globalAlpha = Math.min(1, (y + h - py) / (h * .18)) * .85; if (c.globalAlpha <= 0){ c.restore(); continue; }
    if (k === 'yuki'){ c.fillStyle = '#f4f7ff'; c.beginPath(); c.arc(0, 0, 1.5 * s + .6, 0, 7); c.fill(); }
    else { c.rotate(t / 900 * (i % 2 ? 1 : -1) + ph); c.scale(1, .45 + .5 * Math.abs(Math.sin(t / 700 + ph))); c.fillStyle = k === 'hana' ? (i % 3 ? '#f7c4d2' : '#fde3ea') : k === 'ume' ? (i % 3 ? '#e58a9c' : '#f3b9c4') : k === 'kinmoku' ? (i % 3 ? '#f0a43c' : '#f7c266') : ['#d9792f', '#c4512d', '#e0a63c'][i % 3];
      const q = (k === 'hana' ? 4.4 : k === 'ume' ? 3.6 : k === 'kinmoku' ? 2.6 : 5.6) * s; c.beginPath(); c.moveTo(0, -q); c.quadraticCurveTo(q, -q * .4, 0, q); c.quadraticCurveTo(-q, -q * .4, 0, -q); c.fill(); }
    c.restore();
  }
}
/* 自分でつないだ星座(第3駅の寄り道)が、題字と夜の教会の空に出る */
function myStars(c, t, W, H){
  const s = K.store().side && K.store().side.stars; if (!s || !s.lines || !s.lines.length) return;
  const nm = K.art.name; if (!(nm === 'title' || (nm === 'church' && K.art.tf && K.art.tf.k === 'church_night'))) return;
  if (nm === 'title' && K.$('#screen') && !K.$('#screen.title') && !K.$('#screen.ride')) return;   // 路線図などの見出しには重ねない
  const bw = Math.min(W * .32, 120), x = W * .62, y = H * (nm === 'title' ? .185 : .045), P = i => [x + s.pts[i][0] * bw, y + s.pts[i][1] * bw * .8];
  c.save(); c.strokeStyle = 'rgba(214,226,255,.42)'; c.lineWidth = 1; c.beginPath(); s.lines.forEach(([a, b]) => { c.moveTo(...P(a)); c.lineTo(...P(b)); }); c.stroke();
  [...new Set(s.lines.flat())].forEach((i, k) => { const [px, py] = P(i); K.art.glow(px, py, 7, 'rgba(255,240,205,.9)', .7 + .3 * Math.sin(t / 800 + k)); c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(px, py, 1.5, 0, 7); c.fill(); }); c.restore();
}

/* ---------- 見つけもの ---------- */
/* [id, 名前, どの絵, 横, 縦(絵の中の割合), 大きさ(絵の幅に対して), 音, ひとこと] */
const FIND = K.FIND = [
  ['neko', '黒猫', 'street_night', .24, .655, .11, 'purr', '塀の下で、だれかの帰りを待っているような顔をしている。'],
  ['tebukuro', '片方の手袋', 'platform', .195, .598, .085, 'soft', 'ベンチに、だれかがそっと置いてくれたらしい。落とした人が、見つけられるように。'],
  ['hikoki', '紙飛行機', 'campus', .30, .30, .11, 'page', '折り目に、消しかけの数式が見える。よく飛びそうだ。'],
  ['can', '缶コーヒー', 'train_night', .28, .655, .05, 'clack', '座席のすみに、まだ少しあたたかい缶。飲みほす時間もなかったのかもしれない。'],
  ['tsuru', '折り鶴', 'ward', .29, .456, .085, 'soft', '窓ぎわに、小さな鶴が一羽。だれが折ってくれたのだろう。'],
  ['ochiba', '落ち葉', 'gate', .60, .665, .07, 'pen', '改札を、切符なしで通ってきた一枚。'],
  ['kasa', '透明の傘', 'street_rain', .80, .62, .13, 'drop', '「ご自由にどうぞ」と、柄に小さな札が結んである。'],
  ['hana', '白い野の花', 'church_night', .17, .665, .09, 'soft', '植えた人はいないらしい。毎年、ここに咲くのだという。'],
  ['mug', '湯気の立つマグカップ', 'room_night', .82, .580, .075, 'glass', '湯のみのとなりに、もう一杯。だれかが来るのを、待っているみたいだ。'],
  ['tokei', '目覚まし時計', 'room_day', .83, .582, .075, 'jingle', '十分だけ進めてある。遅れたくない朝が、あったのだ。'],
  ['sakura', '桜の小枝', 'church_day', .36, .655, .11, 'soft', '風で折れた枝を、だれかが水にさしておいてくれた。'],
  ['suzume', '雀', 'cafeteria', .42, .517, .07, 'chirp', 'パンくずの落ちる席を、ちゃんと知っている。']
];
const itemImg = id => 'fd_' + id;
function here(){ const tf = K.art.tf; if (!tf || K.mode === 'group') return []; return FIND.filter(f => f[2] === tf.k).map(f => ({ f, x: tf.x + f[3] * tf.w, y: tf.y + f[4] * tf.h, s: f[5] * tf.w })); }
function hints(c, t){
  if (K.T.auto || (K.$('#screen') && !K.$('#screen.ride'))) return;
  here().forEach(({ f, x, y, s }) => {
    const p = K.art.pic(itemImg(f[0])); if (!p.ok) return; const im = p.im, h = s * im.naturalHeight / im.naturalWidth;
    c.save(); c.globalAlpha = .9; c.filter = 'none'; c.drawImage(im, x - s / 2, y - h, s, h);
    c.globalAlpha = 1; if (!K.S.found[f[0]] && !K.art.calm){ const k = (t % 3600) / 3600; if (k < .3) K.art.glow(x + s * .3, y - h * .9, 9 + 14 * Math.sin(k / .3 * Math.PI), 'rgba(255,246,214,.95)', Math.sin(k / .3 * Math.PI) * .9); } c.restore();
  });
}
/* 景色をたたいたとき。見つけものに当たったら true */
K.tapScene = function(cx, cy){
  const r = K.$('#bg').getBoundingClientRect(), px = cx - r.left, py = cy - r.top;
  const hit = here().find(({ x, y, s }) => Math.abs(px - x) < Math.max(28, s * .7) && py > y - Math.max(50, s * 1.7) && py < y + 16); if (!hit) return false;
  const f = hit.f, first = !K.S.found[f[0]]; if (first){ K.S.found[f[0]] = Date.now(); K.save(); }
  K.audio.init(); K.audio.sfx(f[6]); K.$$('.foundcard').forEach(e => e.remove());
  const b = el('div', { class: 'foundcard', role: 'status' }, el('img', { alt: '', src: K.art.url('img/' + itemImg(f[0]) + '.webp') }), el('div', {}, el('b', { text: (first ? '見つけた：' : '') + f[1] }), el('p', { text: f[7] })));
  K.app.append(b); setTimeout(() => { b.classList.add('off'); setTimeout(() => b.remove(), 500); }, 4200); return true;
};
K.foundBook = function(){
  const pad = el('div', { class: 'pad' }); pad.append(...K.topBar('見つけもの帳'));
  pad.append(el('p', { class: 'note', text: '景色の中に、小さなものが置いてあります。たたくと、ここに貼られます。物語の途中でも、「ただ乗っている時間」でも見つかります。ぜんぶ集めなくても、何も減りません。' }));
  const g = el('div', { class: 'fbook' }); pad.append(g);
  FIND.forEach(f => { const on = !!K.S.found[f[0]]; g.append(el('button', { class: 'fcell' + (on ? '' : ' un'), 'data-f': f[0], on: { click: () => { K.audio.sfx(on ? f[6] : 'tap'); K.card(on ? { title: f[1], html: '<img class="fbig" alt="" src="' + K.art.url('img/' + itemImg(f[0]) + '.webp') + '"><p>' + K.esc(f[7]) + '</p>', paper: true } : { title: 'まだ見つけていない', body: ['ヒント：「' + PLACE[f[2]] + '」の景色の中'], paper: true }).catch(() => {}); } } },
    el('img', { alt: '', src: K.art.url('img/' + itemImg(f[0]) + '.webp') }), el('span', { text: on ? f[1] : '？' }))); });
  K.screen(pad, true); K.audio.sfx('page');
};

/* ---------- ただ乗っている時間(景色・曲・環境音・舞うものを組み合わせて、眺めるだけ) ---------- */
const VIEW = [['train_dusk', '夕方の電車', 'train', { time: 'dusk' }], ['train_night', '夜の電車', 'train', { time: 'night' }], ['train_rain', '雨の電車', 'train', { time: 'rain' }], ['platform', '夜のホーム', 'platform', { time: 'night', station: '余白' }], ['gate', '改札', 'gate', {}],
  ['title', '夕暮れの鉄橋', 'title', {}], ['street_night', '夜の道', 'street', { time: 'night' }], ['street_rain', '雨の道', 'street', { time: 'rain' }], ['church_night', '夜の教会', 'church', { time: 'night' }], ['church_day', '春の教会', 'church', { time: 'day' }],
  ['room_night', '夜の部屋', 'room', { time: 'night' }], ['room_day', '昼の部屋', 'room', { time: 'day' }], ['campus', '図書室', 'campus', { time: 'dusk' }], ['cafeteria', '学食', 'cafeteria', { time: 'day' }], ['hospital', '病院の廊下', 'hospital', {}], ['ward', '夜の病室', 'ward', {}],
  ['river', '川沿いの道', 'river', {}], ['kitchen', '実家の台所', 'kitchen', {}], ['newhome', '新居の夜', 'newhome', {}], ['backroom', '休憩室', 'backroom', {}], ['car', '車の中', 'car', {}],
  ['table_home', '家の食卓', 'table', { seats: 2 }], ['table_cafe', '喫茶店', 'table', { seats: 2, at: 'cafe' }], ['table_big', '大きな食卓', 'table', { seats: 6 }], ['hill', '町の丘', 'hill', {}], ['desk', '夜の机', 'desk', {}]];
const PLACE = Object.fromEntries(VIEW.map(v => [v[0], v[1]]));
const MUSIC = [['', 'なし'], ['dusk', '夕暮れ'], ['night', '夜'], ['rain', '雨'], ['hope', '光'], ['table', '食卓'], ['town', '町']];
const AMB = [['', 'なし'], ['train', '電車'], ['rain', '雨'], ['station', '駅'], ['cafe', '喫茶'], ['room', '時計の部屋'], ['kitchen', '台所'], ['library', '図書室'], ['church', '静かな礼拝堂'], ['night', '夜道'], ['river', '川'], ['insects', '虫の声'], ['fire', '薪ストーブ']];
let rs = { view: 'train_night', bgm: 'night', amb: 'train' };
K.ride = function(){
  K.boxHide(true); K.audio.init(); K.audio.resume();
  const go = () => { const v = VIEW.find(x => x[0] === rs.view); K.art.scene(v[2], v[3]); K.audio.bgm(rs.bgm || null); K.audio.amb(rs.amb || null); if (K.art.calm) setTimeout(K.art.redraw, 60); };
  const leave = () => { K.audio.amb(null); K.audio.bgm('dusk'); K.art.scene('title'); K.$$('.foundcard').forEach(e => e.remove()); K.sideMenu(); };
  const ctl = el('div', { class: 'rctl', 'data-stop': '' }), open = el('button', { class: 'btn ghost ropen', text: '景色と音をえらぶ', on: { click: () => { root.classList.remove('bare'); K.audio.sfx('tap'); } } });
  const row = (label, list, key) => { const w = el('div', { class: 'chips rstrip' }); ctl.append(el('div', { class: 'lbl', text: label }), w);
    list.forEach(x => w.append(el('button', { class: 'chip' + ((key === 'air' ? d().air : rs[key]) === x[0] ? ' on' : ''), 'data-rv': x[0], text: x[1], on: { click: () => { if (key === 'air'){ d().air = x[0]; K.save(); } else rs[key] = x[0]; K.$$('.chip', w).forEach(b => b.classList.toggle('on', b.dataset.rv === x[0])); K.audio.sfx('place'); go(); } } }))); };
  row('景色', VIEW, 'view'); row('曲', MUSIC, 'bgm'); row('まわりの音', AMB, 'amb'); row('舞うもの', OPT.air.o, 'air');
  ctl.append(el('div', { class: 'row' }, el('button', { class: 'btn ghost', text: 'おりる', on: { click: () => { K.audio.sfx('door'); leave(); } } }), el('button', { class: 'btn', text: '眺める', on: { click: () => { root.classList.add('bare'); K.audio.sfx('soft'); } } })));
  const root = K.screen(el('div', { class: 'rwrap' }, el('div', { class: 'rsky' }, open), ctl)); root.className = 'screen ride';
  root.addEventListener('click', e => { if (e.target.closest('button,.rctl')) return; if (!K.tapScene(e.clientX, e.clientY)) root.classList.toggle('bare'); });
  go();
};
})();
