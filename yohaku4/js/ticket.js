/* 帰り道の余白 Ⅳ — 駅の一覧・路線図・切符の裏・ひと駅戻る・もう一つの車窓 */
(function(){
'use strict';
const el = K.el;
K.ST = [null,
  { n: 1, name: '端見', kana: 'はしみ', title: '全員集合', pov: '千尋', when: '日曜 19:05', play: '写真の端を引く・二枚を重ねる' },
  { n: 2, name: '小皿橋', kana: 'こざらばし', title: '小皿の「れ」', pov: '千尋', when: '日曜 21:10', play: '料理の写真を、運ばれた順に' },
  { n: 3, name: '折戸', kana: 'おりど', title: '先週の「今日は」', pov: '湊', when: '日曜 21:30', play: '折れた紙をひらく' },
  { n: 4, name: '伏野', kana: 'ふしの', title: '転送する前に', pov: '千尋', when: '月曜の夜', play: '画像の、要らない所を隠す' },
  { n: 5, name: '青前', kana: 'あおまえ', title: '青いエプロン', pov: '遥', when: '日曜 17:00', play: '皿を運ぶ・返事を打つ' },
  { n: 6, name: '詫び沢', kana: 'わびさわ', title: '呼ばなかったのは僕です', pov: '湊', when: '火曜の夜', play: '謝る言葉を、順に並べる' },
  { n: 7, name: '間ノ瀬', kana: 'あいのせ', title: '今日は会わない', pov: '千尋', when: '木曜の夜', play: 'いつ・どこで・だれと' },
  { n: 8, name: '灯町', kana: 'あかりまち', title: 'シャッターを押す人', pov: '千尋', when: '次の日曜', play: 'カメラを動かす・聞く・撮る／撮らない' }
];
K.EP = {}; K.TK = {}; K.REW = {}; K.OTHER = {};
K.open = n => K.mode === 'group' || n === 1 || K.done(n - 1) || K.done(n);

/* 駅を走らせる */
K.play = async function(n){
  K.dead = false; K.tidy(); K.closeScreen(); K.app.classList.remove('pz'); K.syncKnow && K.syncKnow();
  const st = K.ST[n]; K.pov = st.pov;
  try {
    if (!K._trk){ K._trk = 1; window.kTrack && window.kTrack('game/yohaku4/start'); }
    await K.plate(st);
    const F = await K.EP[n]();
    const r = K.rec(n); Object.assign(r.flags, F || {}); r.done = true; K.save();
    K.tidy(); K.app.classList.remove('pz');
    K.ticket(n, true);
  } catch(e){
    K.app.classList.remove('pz');
    if (e && e.abort){ K.dead = false; K.tidy(); K.map(); return; }
    K.T.errors.push('ep' + n + ': ' + (e && e.stack || e)); console.error(e); K.tidy(); K.map();
  }
};

/* ---------- 切符 ---------- */
function verseNode(v){
  const d = el('div', { class: 'verse' });
  d.append(el('div', { class: 'ref', text: v.ref }));
  if (v.text) d.append(el('p', { class: 'vt', html: v.text }), el('div', { class: 'src', text: '聖書 新改訳2017 ©2017 新日本聖書刊行会' }));
  (v.gist || []).forEach(g => d.append(el('p', { class: 'gist', html: '<b>' + K.esc(g[0]) + '（要旨）</b>　' + K.esc(g[1]) })));
  if (v.more){ const dt = el('details', {}, el('summary', { text: 'もう少し深く（前後の文脈・福音・当てはめの限界）' })); v.more.forEach(p => dt.append(el('p', { text: p }))); d.append(dt); }
  return d;
}
K.ticket = function(n, fresh){
  const st = K.ST[n], T = K.TK[n], r = K.rec(n), F = r.flags || {};
  const root = el('div', {});
  root.append(el('button', { class: 'back', 'data-act': 'back', on: { click: () => K.map() } }, '← 路線図へ'));
  const sum = T.sum ? T.sum(F) : [];
  const tk = el('div', { class: 'tk' }, el('div', { class: 'tkh' }, el('span', { text: '余白線　第' + n + '駅' }), el('b', { text: st.name }), el('i', { text: st.kana })),
    el('div', { class: 'tkb' }, el('h2', { text: st.title }), ...sum.map(s => el('p', { text: s }))), el('div', { class: 'tkp', 'aria-hidden': 'true' }));
  root.append(tk);
  const back = el('div', { class: 'tkback' });
  back.append(el('h2', { text: '切符の裏' }), el('div', { class: 'q' }, el('span', { class: 'tag', text: '問い' }), el('p', { text: T.q })));
  back.append(el('span', { class: 'tag', text: '聖書を開く' }), verseNode(T.verse));
  back.append(el('span', { class: 'tag', text: '祈りの例' }), el('p', { class: 'pray', text: T.pray }));
  back.append(el('span', { class: 'tag', text: '明日、使えるひと言' }), el('p', { class: 'word', text: T.word }));
  if (K.mode === 'group' && T.group){ back.append(el('span', { class: 'tag', text: '話し合いの問い' }), el('ul', { class: 'plain' }, ...T.group.map(q => el('li', { text: q }))), el('p', { class: 'note', text: '物語の人物について話すだけで十分です。自分の経験を言う必要はありません。「パス」もできます。' })); }
  root.append(back);
  const row = el('div', { class: 'row col' });
  if (K.REW[n]) row.append(el('button', { class: 'btn ghost', 'data-act': 'rewind', on: { click: () => K.rewind(n) } }, 'ひと駅戻る', el('small', { text: '一言だけ変えて、次の日を比べる' })));
  if (K.OTHER[n]) row.append(el('button', { class: 'btn ghost', 'data-act': 'other', on: { click: () => K.other(n) } }, 'もう一つの車窓', el('small', { text: K.OTHER[n].name })));
  const nx = n < 8 ? n + 1 : 0;
  row.append(el('button', { class: 'btn', 'data-act': 'next', on: { click: () => { if (nx && !K.done(nx)) K.play(nx); else if (!nx && K.count() >= 8) K.finale(); else K.map(); } } }, nx && !K.done(nx) ? '次の駅へ' : (!nx ? '終章へ' : '路線図へ'), nx && !K.done(nx) ? el('small', { text: '第' + nx + '駅 ' + K.ST[nx].name + '　' + K.ST[nx].title }) : null));
  root.append(row);
  K.screen(root, 'tks'); if (fresh){ K.audio.sfx('chime'); K.audio.bgm('yohaku'); }
};

/* ---------- ひと駅戻る: 一言だけ変えて、次の日を比べる ---------- */
K.rewind = function(n){
  const R0 = K.REW[n], r = K.rec(n), F = r.flags || {};
  const R = Object.assign({}, R0, { vars: R0.vars.filter(x => !x.if || x.if(F) || F[R0.key] === x.v) });
  const curV = F[R.key] != null ? F[R.key] : R.vars[0].v;
  const root = el('div', {});
  root.append(el('button', { class: 'back', 'data-act': 'back', on: { click: () => K.ticket(n) } }, '← 切符へ'), el('h1', { text: 'ひと駅戻る' }), el('p', { class: 'lead', text: R.ask }));
  const cmp = el('div', { class: 'cmp' });
  const win = (v, label) => { const V = R.vars.find(x => x.v === v); return el('div', { class: 'cwin' + (v === curV ? ' cur' : ''), 'data-v': v }, el('span', { class: 'tag', text: label }), el('b', { text: V.t }), el('div', { class: 'cday', text: R.day || '次の日' }), ...V.next(F).map(l => el('p', { text: l }))); };
  const draw = other => { cmp.innerHTML = ''; cmp.append(win(curV, '選んだひと言')); if (other != null) cmp.append(win(other, 'もしも、こちらなら')); };
  const pick = el('div', { class: 'spotlist' });
  R.vars.filter(x => x.v !== curV).forEach(x => pick.append(el('button', { class: 'chipb', 'data-v': x.v, on: { click: () => { K.audio.sfx('page'); K.$$('.chipb', pick).forEach(b => b.classList.toggle('on', b.dataset.v === String(x.v))); draw(x.v); sel = x.v; sw.hidden = !R.canon; } } }, x.t)));
  let sel = null;
  const sw = el('button', { class: 'btn ghost sm', hidden: true, 'data-act': 'switch', on: { click: () => { if (sel == null) return; K.setFlag(n, R.key, sel); if (R.apply) R.apply(sel, K.rec(n).flags); K.syncKnow && K.syncKnow(); K.save(); K.toast('こちらの道に、乗りかえました。'); K.rewind(n); } } }, 'この道に乗りかえる');
  root.append(pick, cmp, el('div', { class: 'row' }, sw), el('p', { class: 'note', text: R.canon ? '乗りかえると、このあとの駅や終章に出る場面が変わります。どちらの道にも、続きがあります。' : 'この駅で起きたことは、もう変わりません。「もしも」を見るための窓です。' }));
  draw(null); K.screen(root, 'rews');
  if (K.T.auto){ const o = R.vars.find(x => x.v !== curV); if (o){ draw(o.v); K.T.log.push(['rew' + n, o.v]); } }
};

/* ---------- もう一つの車窓: 別の人の側に、少しだけ立つ ---------- */
K.other = async function(n){
  const O = K.OTHER[n], keepPov = K.pov;
  K.dead = false; K.closeScreen(); K.tidy();
  try {
    K.pov = O.pov; await K.card({ id: 'other.in', tag: 'もう一つの車窓', title: O.name, body: [O.lead, 'ここで知ったことは、' + K.ST[n].pov + 'は知りません。元の物語の言葉には、まざりません。'], btn: 'のぞいてみる' });
    await O.run(); K.rec(n).other = true; K.save();
  } catch(e){ if (!(e && e.abort)){ K.T.errors.push('other' + n + ': ' + (e && e.stack || e)); console.error(e); } }
  K.pov = keepPov; K.dead = false; K.tidy(); K.ticket(n);
};

/* ---------- 路線図 ---------- */
K.map = function(){
  K.dead = false; K.tidy(); K.closeScreen(); K.app.classList.remove('pz'); K.art.scene('train', {}); K.audio.bgm('yohaku'); K.audio.amb(null);
  const root = el('div', {});
  root.append(el('button', { class: 'back', 'data-act': 'title', on: { click: () => K.title() } }, '← 題字へ'), el('h1', { text: '余白線　路線図' }));
  if (K.mode === 'group') root.append(el('p', { class: 'note', text: '青年会用：記録は残りません。どの駅からでも乗れます。前の駅を通っていないときは、物語の標準の道で進みます。' }));
  const line = el('div', { class: 'line' });
  for (let n = 1; n <= 8; n++){
    const st = K.ST[n], ok = K.open(n), dn = K.done(n);
    const b = el('button', { class: 'stn' + (dn ? ' done' : '') + (ok ? '' : ' lock'), 'data-st': n, disabled: !ok, 'aria-label': '第' + n + '駅 ' + st.name + ' ' + st.title + (dn ? '(通った)' : ok ? '' : '(まだ乗れない)'),
      on: { click: () => { if (dn) K.ticket(n); else K.play(n); } } },
      el('span', { class: 'dot', text: dn ? '✓' : String(n) }), el('span', { class: 'nm' }, el('b', { text: st.name }), el('i', { text: st.kana })), el('span', { class: 'tt' }, st.title, el('small', { text: st.pov + '　' + st.when })), dn && K.rec(n).foot ? el('span', { class: 'paw', 'aria-label': '足あと', text: '🐾' }) : null);
    line.append(b);
    if (dn) line.append(el('button', { class: 'again', 'data-again': n, on: { click: () => K.play(n) } }, 'もう一度この駅に乗る'));
  }
  const fin = el('button', { class: 'stn fin' + (K.count() >= 8 ? '' : ' lock'), 'data-st': 'fin', disabled: K.count() < 8, on: { click: () => K.finale() } }, el('span', { class: 'dot', text: '終' }), el('span', { class: 'nm' }, el('b', { text: '終章' })), el('span', { class: 'tt' }, '写真の外にいた君へ', el('small', { text: K.count() >= 8 ? '枠を、もう一度広げる' : '八つの駅を通ると開きます（' + K.count() + ' / 8）' })));
  line.append(fin); root.append(line);
  const row = el('div', { class: 'row' });
  row.append(el('button', { class: 'btn ghost sm', 'data-act': 'board', on: { click: () => K.board.open() } }, '車窓の手帳'));
  if (K.mode === 'solo') row.append(el('button', { class: 'btn ghost sm', 'data-act': 'shop', on: { click: () => K.cookShop() } }, 'わっか写真店'));
  if (K.mode === 'group') row.append(el('button', { class: 'btn ghost sm', 'data-act': 'coop', on: { click: () => K.coop.menu() } }, 'ふたりの写真（協力）'));
  row.append(el('button', { class: 'btn ghost sm', 'data-act': 'set', on: { click: () => K.settings(K.map) } }, '設定'));
  root.append(row);
  K.screen(root, 'maps');
};
})();
