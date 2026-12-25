/* 帰り道の余白 — 寄り道(小さな遊び8つ)
   1 川の灯り  2 明日のお弁当  3 冬の星つなぎ  4 ひと息  5 本を返す棚  6 ふたりで持つ  7 くもった窓  8 鍋の具えらび
   どれもいつでもやめられる。点数・時間切れ・失敗はない。物語の中では「寄っていく/先へ進む」を選べる。
   作ったもの(星座・お弁当・鍋)は K.store().side に残り、題字の空や終章に出てくる。 */
(function(){
'use strict';
const el = K.el, calm = () => K.S.set.calm || K.T.auto;
const img = f => K.art.url('img/' + f + '.webp');
const dead = () => { if (K.dead) throw K.ABORT; };
const save = (k, v) => { const s = K.store(); (s.side = s.side || {})[k] = v; K.save(); };
const NAMES = [null, ['川の灯り', '窓に、灯りをともす'], ['明日のお弁当', '好きなおかずを詰める'], ['冬の星つなぎ', '自分の星座をつくる'], ['ひと息', '息をゆっくり、三回'], ['本を返す棚', '番号の順にならべる'], ['ふたりで持つ', '荷物を分け合う'], ['くもった窓', '指でなぞって、外を見る'], ['鍋の具えらび', '好きなものを鍋へ']];

/* 遊びの面。どれも下に「おわる」ボタンがある */
function open(n, desc, ok){
  const p = K.panel(NAMES[n][0], desc); p.root.classList.add('sidep', 's' + n);
  p.say = el('div', { class: 'say', 'aria-live': 'polite' }); p.ok = el('button', { class: 'btn', text: ok || 'ここまでにする' }); p.foot.append(p.ok); return p;
}
const run = (p, res, val) => p.ok.addEventListener('click', () => { p.dead = true; K.audio.sfx('tap'); p.close(); res(val ? val() : null); });
const autoEnd = (p, fn) => K.auto(() => { fn && fn(); p.ok.click(); });

const G = [];
/* 1 ---- 川の灯り */
const WINS = ['皿を洗う音がする。', '子どもが、宿題をひろげている。', '夜勤から帰った人が、靴を脱いだところ。', '電話で笑っている声。', '猫が、カーテンのすきまから外を見ている。', '面接の練習をしている人がいる。', 'だれかが、味噌汁をあたためている。', '洗濯物を、今ごろたたんでいる。', 'ギターの、同じところを何度も。', '泣いている人がいる。となりに、もう一人。', '荷造りの途中の部屋。', '小さな声で、寝る前の祈り。', 'テレビの野球中継。', '本を読みながら、眠ってしまった人。', '誕生日のろうそくが、消えたところ。', '来週の手帳を書いている。', '湯のみが、ふたつ。', 'だれかの帰りを、待っている部屋。', '花に水をやっている。', 'ただ、ぼんやりしている人。'];
G[1] = () => K.P(res => {
  const p = open(1, '窓をたたくと、灯りがともります。もう一度で消えます。'); let lit = 0;
  const b = el('div', { class: 'bldg' }); p.body.append(b, p.say); p.say.textContent = '川の向こうの、どこかの部屋。';
  WINS.forEach((x, i) => b.append(el('button', { class: 'win', 'aria-label': '窓' + (i + 1), 'aria-pressed': 'false', on: { click: e => { const on = e.currentTarget.classList.toggle('on'); e.currentTarget.setAttribute('aria-pressed', String(on)); lit += on ? 1 : -1;
    if (on){ K.audio.note((i * 5) % 12); p.say.textContent = lit === WINS.length ? 'ぜんぶの窓に、灯りがついた。どの窓も、ここからは同じ大きさに見える。' : x; } else K.audio.sfx('tap'); } } })));
  run(p, res, () => ({ lit })); autoEnd(p, () => K.$$('.win', b).slice(0, 5).forEach(x => x.click()));
});

/* 2 ---- 明日のお弁当 */
const OKAZU = [['onigiri', 'おにぎり'], ['tamago', '卵焼き'], ['kara', '唐揚げ'], ['broc', 'ブロッコリー'], ['tomato', 'ミニトマト'], ['sake', '焼き鮭'], ['kinpira', 'きんぴら'], ['wiener', 'ウインナー'], ['hijiki', 'ひじき'], ['ringo', 'うさぎりんご'], ['ume', '梅干し'], ['horen', 'おひたし']];
function bentoName(a){
  const has = k => a.includes(k), n = k => a.filter(x => x === k).length, green = ['broc', 'horen'].some(has), old = ['kinpira', 'hijiki', 'horen', 'ume', 'sake'].filter(has).length;
  if (!a.length) return 'からっぽの弁当箱'; const top = a.find(k => n(k) >= 4); if (top) return OKAZU.find(o => o[0] === top)[1] + '、だいすき弁当';
  if (old >= 4) return 'おばあちゃんの味弁当'; if (has('kara') && has('wiener') && has('tamago')) return '運動会の朝弁当'; if (n('onigiri') >= 2) return '腹ごしらえ弁当'; if (has('ringo') && has('wiener')) return '遠足の日弁当';
  if (green && has('tomato') && has('tamago')) return '信号みたいな三色弁当'; if (has('ringo')) return 'ふたを開けるのが楽しみ弁当'; if (has('ume') && has('sake')) return 'まじめな水曜日弁当'; return a.length < 6 ? '余白のある弁当' : 'いつもの私弁当';
}
/* 箱や鍋に、札から選んだものを入れる(2と8で使う) */
function pickBoard(p, list, pre, max, board, opt){
  const items = (opt.init || []).slice(0, max), tray = el('div', { class: 'tray' });
  const put = () => { K.$$('.it', board).forEach(e => e.remove()); items.forEach((k, i) => { const [x, y, r] = opt.at(i); board.append(el('button', { class: 'it' + (i === opt.last ? ' new' : ''), 'aria-label': list.find(o => o[0] === k)[1] + 'を戻す', style: 'left:' + x + '%;top:' + y + '%;--r:' + r + 'deg;--d:' + (i * .37 % 2) + 's', on: { click: () => { items.splice(i, 1); opt.last = -1; K.audio.sfx('tap'); put(); } } }, el('img', { alt: '', src: img(pre + '_' + k) }))); }); opt.say(items); };
  list.forEach(([k, n]) => tray.append(el('button', { class: 'titem', 'data-it': k, on: { click: () => { if (items.length >= max){ K.audio.sfx('no'); p.say.textContent = opt.full; return; } items.push(k); opt.last = items.length - 1; K.audio.sfx(opt.sfx); put(); } } }, el('img', { alt: '', src: img(pre + '_' + k) }), el('span', { text: n }))));
  put(); return { items, tray };
}
G[2] = () => K.P(res => {
  const p = open(2, 'おかずをたたくと入ります。入れたものをたたくと戻ります。', 'ふたをする'), old = ((K.store().side || {}).bento || {}).items;
  const box = el('div', { class: 'board bento', style: 'background-image:url(' + img('pl_bento') + ')' });
  const pb = pickBoard(p, OKAZU, 'bt', 6, box, { init: old, last: -1, sfx: 'clack', full: 'もういっぱい。どれかを戻すと、入れかえられます。', at: i => [24 + (i % 3) * 25.5, 32.500 + Math.floor(i / 3) * 34, [-6, 4, -3, 5, -4, 7][i]], say: a => { p.say.innerHTML = a.length ? '<b>' + K.esc(bentoName(a)) + '</b>' : '六つまで入ります。同じものばかりでも、だれも困りません。'; } });
  p.body.append(box, p.say, pb.tray);
  run(p, res, () => { const v = { items: pb.items.slice(), name: bentoName(pb.items) }; save('bento', v); return v; }); autoEnd(p, () => { if (!pb.items.length) ['onigiri', 'tamago', 'ringo'].forEach(k => K.$('[data-it="' + k + '"]', p.root).click()); });
});

/* 3 ---- 冬の星つなぎ */
const PTS = K.PTS = (() => { const r = K.rng(2026), a = []; let g = 900; while (a.length < 26 && g--){ const q = [.07 + r() * .86, .07 + r() * .86]; if (a.every(z => Math.hypot(z[0] - q[0], (z[1] - q[1])) > .135)) a.push(q); } return a; })();
const SN = [['ちいさな', '帰り道の', 'ねむたい', '冬の', 'わらう', '待っている'], ['うさぎ', 'やかん', '自転車', '椅子', '手紙', 'くじら', '灯り', '長靴']];
G[3] = () => K.P(res => {
  const p = open(3, '星を順にたたくと、線でつながります。同じ星をもう一度で、線がいったん切れます。', 'この星座にする'), prev = (K.store().side || {}).stars;
  const st = { lines: prev ? prev.lines.map(l => l.slice()) : [], cur: -1, name: prev ? prev.name : '' };
  const svg = el('div', { class: 'sky3' }), inp = el('input', { class: 'nm', type: 'text', maxlength: 14, placeholder: '星座の名前', 'aria-label': '星座の名前', value: st.name });
  const lines = () => st.lines.map(([a, b]) => '<line x1="' + PTS[a][0] * 100 + '" y1="' + PTS[a][1] * 100 + '" x2="' + PTS[b][0] * 100 + '" y2="' + PTS[b][1] * 100 + '"/>').join('');
  svg.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>';
  const draw = () => { K.$('svg', svg).innerHTML = lines(); K.$$('.star', svg).forEach((s, i) => { s.classList.toggle('on', st.lines.some(l => l.includes(i))); s.classList.toggle('cur', st.cur === i); }); undo.disabled = !st.lines.length;
    p.say.textContent = !st.lines.length ? 'どこから始めても、かまいません。' : st.name ? '「' + st.name + '」。題字の空に、うかびます。' : '名前をつけると、題字の空にうかびます。'; };
  const tap = i => { if (st.cur === i) st.cur = -1; else { if (st.cur >= 0){ const a = Math.min(st.cur, i), b = Math.max(st.cur, i); if (!st.lines.some(l => l[0] === a && l[1] === b)) st.lines.push([a, b]); } st.cur = i; } K.audio.note(11 - Math.floor(PTS[i][1] * 11.9)); draw(); };
  PTS.forEach((q, i) => svg.append(el('button', { class: 'star', 'aria-label': '星' + (i + 1), style: 'left:' + q[0] * 100 + '%;top:' + q[1] * 100 + '%;--z:' + (.7 + (i * 7 % 5) * .16) + ';--d:' + (i * .43 % 3) + 's', on: { click: () => tap(i) } }, el('i'))));
  const undo = el('button', { class: 'btn ghost', text: '一本もどす', on: { click: () => { st.lines.pop(); st.cur = -1; K.audio.sfx('tap'); draw(); } } }), clr = el('button', { class: 'btn ghost', text: 'ぜんぶ消す', on: { click: () => { st.lines = []; st.cur = -1; K.audio.sfx('pen'); draw(); } } });
  const nm = el('button', { class: 'btn ghost', text: '名前をまかせる', on: { click: () => { const r = a => a[Math.floor(Math.random() * a.length)]; st.name = inp.value = r(SN[0]) + r(SN[1]) + '座'; K.audio.sfx('pen'); draw(); } } });
  inp.addEventListener('input', () => { st.name = inp.value.trim(); draw(); });
  p.body.append(svg, el('div', { class: 'row s3r' }, undo, clr), el('div', { class: 'nmr' }, inp, nm), p.say); draw();
  run(p, res, () => { const v = st.lines.length ? { pts: PTS, lines: st.lines, name: st.name || '名前のない星座' } : null; if (v) save('stars', v); else if (prev) save('stars', null); return v; });
  autoEnd(p, () => { [0, 3, 7, 11].forEach(tap); nm.click(); });
});

/* 4 ---- ひと息 */
G[4] = () => K.P(res => {
  const p = open(4, '丸がふくらむあいだ吸って、しぼむあいだ吐く。合わせなくても、眺めるだけでもかまいません。', '先へ進む');
  const w = el('div', { class: 'breath' }, el('div', { class: 'orb' }), el('span', { class: 'bt', text: 'いつでも' })), orb = K.$('.orb', w), tx = K.$('.bt', w);
  const go = el('button', { class: 'btn ghost', text: 'はじめる', on: { click: () => cycle() } }); p.body.append(w, el('div', { class: 'row' }, go), p.say); p.say.textContent = '息が苦しいときや、めまいがするときは、いつもの息にもどしてください。';
  const wait = ms => new Promise(r => setTimeout(r, K.T.auto ? 0 : ms));
  async function cycle(){ go.disabled = true;
    for (let i = 1; i <= 3 && !p.dead; i++){
      tx.textContent = '吸って'; K.audio.sfx('breathIn'); orb.style.transitionDuration = calm() ? '0s' : '3.8s'; orb.style.transform = 'scale(1)'; await wait(4000); if (p.dead) return;
      tx.textContent = '吐いて'; K.audio.sfx('breathOut'); orb.style.transitionDuration = calm() ? '0s' : '5.6s'; orb.style.transform = 'scale(.42)'; await wait(6000); if (p.dead) return;
      p.say.textContent = ['', '一回。', '二回。肩が、少し下がったかもしれない。', '三回。急がなくていい。'][i]; }
    if (p.dead) return; tx.textContent = 'ここにいる'; K.audio.sfx('soft'); go.disabled = false; go.textContent = 'もう三回'; }
  run(p, res); autoEnd(p, () => go.click());
});

/* 5 ---- 本を返す棚 */
const BOOKS = [['147 ネ', '猫背の哲学', '#7a5a4a'], ['331 ハ', '橋の下の経済学', '#8a7a52'], ['361 ヒ', 'ひとり鍋の社会史', '#a0564a'], ['369 ア', '雨の日の相談室', '#56698a'], ['596 エ', '駅弁のしくみ', '#b0843e'], ['911 チ', '沈黙の練習', '#3f6f7c']];
G[5] = () => K.P(res => {
  const p = open(5, '背の番号が小さい順に、棚へ戻します。次の一冊をたたいてください。'), cart = el('div', { class: 'cart' }), shelf = el('div', { class: 'shelf' }); let next = 0, off = 0;
  const spine = (b, i, tag) => el(tag, { class: 'book', 'data-i': i, style: '--c:' + b[2] + ';--h:' + (76 + (i * 13 % 20)) + '%' }, el('span', { class: 'bt2', text: b[1] }), el('b', { text: b[0] }));
  const ord = BOOKS.map((_, i) => i).sort(() => Math.random() - .5);
  ord.forEach(i => { const b = spine(BOOKS[i], i, 'button'); b.setAttribute('aria-label', BOOKS[i][0] + ' ' + BOOKS[i][1]); b.addEventListener('click', () => {
    if (i === next){ b.remove(); shelf.append(spine(BOOKS[i], i, 'div')); next++; K.audio.sfx('clack'); p.say.textContent = next === BOOKS.length ? 'ぜんぶ、もとの場所に戻った。次に探す人が、ちゃんと見つけられる。' : '『' + BOOKS[i][1] + '』を戻した。'; if (next === BOOKS.length){ K.audio.sfx('soft'); p.ok.textContent = '図書館を出る'; cart.append(el('p', { class: 'note', text: '返却台は、からになりました。' })); } }
    else { off++; K.audio.sfx('page'); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); p.say.textContent = 'もう少し小さい番号が、まだ台に残っています。' + (off > 2 ? '（次は ' + BOOKS[next][0] + '）' : ''); } }); cart.append(b); });
  p.body.append(el('div', { class: 'lbl', text: '棚' }), shelf, el('div', { class: 'lbl', text: '返却台' }), cart, p.say); p.say.textContent = '借りた本は、だれかの次の一冊になる。';
  run(p, res, () => ({ n: next })); autoEnd(p, () => { for (let i = 0; i < BOOKS.length; i++) K.$('.cart [data-i="' + i + '"]', p.root).click(); });
});

/* 6 ---- ふたりで持つ */
const LOAD = [['米 5kg', 5], ['お茶 2本', 4], ['みかんの箱', 3], ['紙皿と箸', 1], ['折り紙', 1], ['紙コップ', 1], ['名簿の束', 1]];
G[6] = () => K.P(res => {
  const p = open(6, '荷物をたたくと、もう一人の手に移ります。'), side = LOAD.map(() => 0);
  const beam = el('div', { class: 'beam' }, el('i')), L = el('div', { class: 'hold' }), R = el('div', { class: 'hold' });
  p.body.append(el('div', { class: 'duo' }, el('div', { class: 'who6', html: K.art.avatar('chihiro') + '<b>千尋</b>' }), el('div', { class: 'who6 r', html: '<b>岳先輩</b>' + K.art.avatar('gaku') })), beam, el('div', { class: 'duo' }, L, R), p.say);
  const draw = () => { L.innerHTML = ''; R.innerHTML = ''; let a = 0, b = 0;
    LOAD.forEach(([n, w], i) => { if (side[i]) b += w; else a += w; (side[i] ? R : L).append(el('button', { class: 'load', 'data-l': i, on: { click: () => { side[i] ^= 1; K.audio.sfx('clack'); draw(); K.$('[data-l="' + i + '"]', p.root).focus({ preventScroll: true }); } } }, n, el('small', { text: '●'.repeat(w) }))); });
    beam.firstChild.style.transform = 'rotate(' + Math.max(-9, Math.min(9, (b - a) * .9)) + 'deg)'; const df = Math.abs(a - b);
    p.say.innerHTML = b === 0 ? '<b>千尋</b>　……ぜんぶ、持てます。たぶん。' : a === 0 ? '<b>岳</b>　おい、手ぶらで帰る気か。' : df <= 1 ? '<b>岳</b>　ちょうどいいな。これなら、しゃべりながら歩ける。' : a > b ? '<b>岳</b>　まだ、そっちが重いだろ。もう少し貸せ。' : '<b>千尋</b>　先輩、去年倒れたんですから。それは私が。';
    p.lv = df <= 1; };
  draw(); run(p, res, () => ({ level: p.lv })); autoEnd(p, () => { [0, 2].forEach(i => K.$('[data-l="' + i + '"]', p.root).click()); });
});

/* 7 ---- くもった窓 */
G[7] = () => K.P(res => {
  const p = open(7, '指でなぞると、くもりが晴れます。絵や字を書いても、だれにも見えません。どこにも残りません。'), w = el('div', { class: 'glass7', style: 'background-image:url(' + img('pl_mado') + ')' }), cv = el('canvas', { 'aria-label': 'くもった窓' }); w.append(cv); p.body.append(w);
  let c, W, H, last = null, dist = 0, said = 0; const fog = () => { const r = w.getBoundingClientRect(); W = cv.width = Math.round(r.width * 1.5); H = cv.height = Math.round(r.height * 1.5); c = cv.getContext('2d'); c.globalCompositeOperation = 'source-over'; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(168,182,202,.80)'); g.addColorStop(1, 'rgba(190,200,214,.93)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const q = K.rng(77); for (let i = 0; i < 260; i++){ c.fillStyle = 'rgba(255,255,255,' + (.05 + q() * .13) + ')'; c.beginPath(); c.arc(q() * W, q() * H, 1 + q() * 3, 0, 7); c.fill(); } dist = 0; };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const wipe = (a, b) => { c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineJoin = 'round'; [[34, .35], [22, 1]].forEach(([lw, al]) => { c.globalAlpha = al; c.lineWidth = lw; c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + .1, b[1]); c.stroke(); }); c.globalAlpha = 1;
    const dd = Math.hypot(b[0] - a[0], b[1] - a[1]); dist += dd; p.acc = (p.acc || 0) + dd; if (p.acc > 85){ p.acc = 0; K.audio.note(11 - Math.floor(b[1] / H * 11.9), true); }
    const lv = dist > W * 9 ? 3 : dist > W * 4 ? 2 : dist > W ? 1 : 0; if (lv > said){ said = lv; p.say.textContent = ['', '信号の赤が、にじんで見える。', '線路が、雨に光っている。この先にも、駅がある。', 'だれかの部屋の灯りが、いくつも見える。'][lv]; } };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch(x){} last = at(e); wipe(last, last); K.audio.sfx('drop'); });
  cv.addEventListener('pointermove', e => { if (!last) return; const q = at(e); wipe(last, q); last = q; }); ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { last = null; }));
  p.body.append(el('div', { class: 'row' }, el('button', { class: 'btn ghost', text: 'もう一度、くもらせる', on: { click: () => { fog(); said = 0; K.audio.sfx('breathOut'); p.say.textContent = '息を吹きかけると、窓はまた白くなった。'; } } })), p.say); p.say.textContent = '外は、雨。';
  fog(); run(p, res); autoEnd(p, () => wipe([10, 10], [W - 10, H - 10]));
});

/* 8 ---- 鍋の具えらび */
const GU = [['hakusai', '白菜'], ['negi', '長ねぎ'], ['tofu', '豆腐'], ['shiitake', 'しいたけ'], ['enoki', 'えのき'], ['dango', '鶏だんご'], ['tara', '鱈'], ['shungiku', '春菊'], ['ninjin', '花にんじん'], ['shirataki', 'しらたき'], ['kinchaku', 'もち巾着'], ['udon', 'うどん']];
const SOUP = [['dashi', 'だし', 'transparent'], ['miso', '味噌', 'rgba(150,88,30,.55)'], ['tomato', 'トマト', 'rgba(200,52,28,.50)'], ['tonyu', '豆乳', 'rgba(250,240,218,.62)']];
G[8] = () => K.P(res => {
  const p = open(8, '味を決めて、具を七つまで。入れたものをたたくと戻ります。', 'これでリクエストする'), old = (K.store().side || {}).pot; let soup = old ? old.soup : 'dashi';
  const pot = el('div', { class: 'board pot', style: 'background-image:url(' + img('pl_nabe') + ')' }, el('i', { class: 'soup' })), sw = el('div', { class: 'chips' });
  const setS = v => { soup = v; K.$('.soup', pot).style.background = SOUP.find(s => s[0] === v)[2]; K.$$('.chip', sw).forEach(b => b.classList.toggle('on', b.dataset.s === v)); };
  SOUP.forEach(s => sw.append(el('button', { class: 'chip', 'data-s': s[0], text: s[1], on: { click: () => { setS(s[0]); K.audio.sfx('simmer'); } } })));
  const P8 = [[50, 33], [34, 44], [66, 44], [41, 61], [59, 61], [50, 48], [50, 71]];
  const pb = pickBoard(p, GU, 'nb', 7, pot, { init: old && old.items, last: -1, sfx: 'simmer', full: 'ふたが閉まらなくなりそう。どれかを戻すと、入れかえられます。', at: i => [...P8[i], [-8, 6, -4, 10, -10, 3, 5][i]], say: a => { p.say.textContent = !a.length ? 'なにから入れよう。' : a.length < 4 ? 'ぐつぐつ、いいはじめた。' : a.length < 7 ? 'いいにおいが、してきた気がする。' : '七人ぶんでも足りそう。'; } });
  p.body.append(pot, el('div', { class: 'lbl', text: '味' }), sw, el('div', { class: 'lbl', text: '具' }), pb.tray, p.say); setS(soup);
  run(p, res, () => { const v = pb.items.length ? { items: pb.items.slice(), soup } : null; save('pot', v); return v; }); autoEnd(p, () => { if (!pb.items.length) ['hakusai', 'dango', 'tofu', 'udon'].forEach(k => K.$('[data-it="' + k + '"]', p.root).click()); });
});

/* 作ったものを、終章の地の文にする */
K.sideLine = function(k){
  const s = K.store().side || {};
  if (k === 'pot' && s.pot && s.pot.items && s.pot.items.length){ const n = [...new Set(s.pot.items)].map(i => GU.find(g => g[0] === i)[1]), sp = SOUP.find(x => x[0] === s.pot.soup)[1]; return sp + '仕立ての鍋に、' + (n.length > 1 ? n.slice(0, 3).join('と、') : n[0]) + (n.length > 3 ? '。ほかにもいろいろ' : '') + '。リクエストは、ちゃんと届いていた。'; }
  if (k === 'stars' && s.stars && s.stars.lines && s.stars.lines.length) return 'その上の空に、いつか自分でつないだ星が見える。「' + s.stars.name + '」。教えると、みんなが空を見上げた。';
  return '';
};

/* ---------- 物語の中から ---------- */
const AFTER = [null, 'どの窓も、同じ大きさの灯りだった。', 'ふたを閉める音を想像したら、明日が少しだけ近くなった。', '名前をつけると、知らない空が、少し自分のものになった。', '息は、ちゃんとここにある。', '棚のすきまが、一つずつ埋まっていくのを見るのは、悪くなかった。', '半分になった荷物は、半分より軽く感じた。', 'ガラスの向こうは、まだ雨だ。けれど、灯りは見えている。', '送信すると、すぐに「了解！」のスタンプが三つ返ってきた。'];
K.side = async function(n, line, o){
  dead(); if (K.mode === 'group') return null; o = o || {};
  if (o.scene) await K.scene(...o.scene); K.phone.close(); K.hide();
  await K.n(line);
  const v = await K.choose([{ t: '寄っていく：' + NAMES[n][0], sub: NAMES[n][1] + '（一、二分）', v: 'go' }, { t: '先へ進む', v: 'no' }], { id: 'side' + n, hd: '小さな寄り道' });
  if (v !== 'go') return null; const r = await G[n](); dead(); await K.n(AFTER[n]); return r;
};

/* ---------- 題字から(寄り道の一覧) ---------- */
const COV = [null, 'bg_street_night', 'pl_bento', 'bg_church_night', 'bg_gate', 'bg_campus', 'bg_platform', 'pl_mado', 'pl_nabe'];
K.sideMenu = function(){
  K.boxHide(true); K.backTo = K.title; const pad = el('div', { class: 'pad' }); pad.append(...K.topBar('寄り道', '題字へ'));
  const big = (t, s, bg, fn) => el('button', { class: 'sidebig', style: 'background-image:linear-gradient(90deg,rgba(8,12,30,.86),rgba(8,12,30,.25)),url(' + img(bg) + ')', on: { click: () => { K.audio.init(); K.audio.sfx('tap'); fn(); } } }, el('b', { text: t }), el('span', { text: s }));
  pad.append(big('灯りの町', '線路をつないで、自分の町をつくる。何度でも', 'bg_hill', () => K.town(K.sideMenu)));
  pad.append(big('ただ乗っている時間', '景色と曲と音を組み合わせて、眺めるだけ', 'bg_train_night', K.ride));
  pad.append(el('h2', { class: 'sec', text: '小さな遊び' }), el('p', { class: 'note', text: '点数も時間切れもありません。いつでもやめられます。' }));
  const g = el('div', { class: 'sgrid' }); for (let n = 1; n <= 8; n++) g.append(el('button', { class: 'scard', 'data-side': n, on: { click: () => K.playSide(n) } }, el('i', { style: 'background-image:url(' + img(COV[n]) + ')' }), el('b', { text: NAMES[n][0] }), el('span', { text: NAMES[n][1] }))); pad.append(g);
  const s = K.S.side || {}, made = [s.stars && 'つないだ星座：' + s.stars.name, s.bento && s.bento.items.length && 'お弁当：' + s.bento.name, s.pot && '鍋：' + SOUP.find(x => x[0] === s.pot.soup)[1] + '味、具は' + s.pot.items.length + 'つ'].filter(Boolean);
  if (made.length) pad.append(el('p', { class: 'note made', text: made.join('　／　') }));
  pad.append(el('h2', { class: 'sec', text: '集めたもの' }), big('見つけもの帳', '景色の中の、小さなもの', 'bg_room_day', () => { K.backTo = K.sideMenu; K.foundBook(); }));
  K.screen(pad, true);
};
const SCN = [null, ['street', { time: 'night' }, 'river'], ['table', { seats: 2 }, 'room'], ['church', { time: 'night' }, 'insects'], ['gate', {}, null], ['campus', { time: 'dusk' }, 'room'], ['street', { time: 'night' }, 'station'], ['street', { time: 'rain' }, 'rain'], ['table', { seats: 6 }, 'fire']];
K.playSide = async function(n){
  K.audio.init(); K.audio.resume(); K.dead = false; K.closeScreen(); K.app.classList.add('side'); const s = SCN[n]; K.art.scene(s[0], s[1]); K.audio.amb(s[2]); K.audio.bgm(['', 'night', 'table', 'night', 'hope', 'dusk', 'dusk', 'rain', 'table'][n]);
  try { await G[n](); } catch(e){ if (e !== K.ABORT) K.T.errors.push(String(e && e.stack || e)); }
  K.app.classList.remove('side'); K.boxHide(true); K.audio.amb(null); K.audio.bgm('dusk'); K.art.scene('title'); K.sideMenu();
};
})();
