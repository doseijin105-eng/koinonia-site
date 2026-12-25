/* 帰り道の余白 — 駅の一覧、駅を走らせる係、駅のあとの「ふりかえり」
   ふりかえり = 読む(聖書) → 問いと祈り → 明日の一歩 → 切符の裏
   各駅の中身は K.EP[n](脚本)・K.REF[n](聖書と問い)・K.OTHER[n](もう一つの車窓) にある。 */
(function(){
'use strict';
const el = K.el;
K.EP = {}; K.REF = {}; K.OTHER = {};
K.CR = '聖書 新改訳2017 ©2017 新日本聖書刊行会';
K.ST = [null,
  { n: 1, name: '夕凪', kana: 'ゆうなぎ', title: '祝えない夜', pov: '湊', when: '6月 22:18', th: 'SNS・就活・比べてしまう心' },
  { n: 2, name: '二俣', kana: 'ふたまた', title: 'ふたり分の家賃', pov: '千尋', when: '10月 19:04', th: '仕事・お金・家族への責任' },
  { n: 3, name: '待宵', kana: 'まつよい', title: '「まだ一人？」', pov: '千尋', when: '11月 16:42', th: '独身・孤独・友情' },
  { n: 4, name: '境橋', kana: 'さかいばし', title: '終電まで、あと12分', pov: '湊', when: '12月 23:26', th: '交際・性・境界線', heavy: '交際相手から「泊まっていけば」と求められる場面があります。性的な描写はありません。' },
  { n: 5, name: '硯川', kana: 'すずりがわ', title: '提出まで、あと一晩', pov: '湊', when: '1月 21:10', th: '正直さ・仲間・生成AI' },
  { n: 6, name: '荷坂', kana: 'にざか', title: '空いているのは日曜だけ', pov: '千尋', when: '2月 21:52', th: '残業・奉仕疲れ・助けてと言うこと' },
  { n: 7, name: '雨待', kana: 'あままち', title: '祈れない帰り道', pov: '千尋', when: '2月 20:31', th: '聞かれない祈り・疑い・病', heavy: '大切な友人の重い病気と、祈りが聞かれない痛みを扱います。病気は物語の中で治りません。' },
  { n: 8, name: '灯町', kana: 'あかりまち', title: 'もう一度、同じ食卓で', pov: '湊', when: '3月 17:40', th: '伝道と友情・聞くこと・和解' }
];

/* ---------- 駅を走らせる ---------- */
K.abortRun = function(){ K.dead = true; K.release(); Array.from(K.pend).forEach(r => r(K.ABORT)); K.pend.clear(); };

K.play = async function(n, what){
  window.kTrack&&kTrack('game/yohaku/start');
  let failed = false;
  const st = K.ST[n]; K.dead = false; K.closeScreen(); K.tidy(); K.logs = []; K.pov = st.pov; K.playing = n;
  K.audio.init(); K.audio.resume();
  try {
    if (what === 'other'){ await K.OTHER[n](); K.ep(n).other = true; K.save(); }
    else {
      if (st.heavy){
        const v = await K.card({ id: 'heavy' + n, tag: 'この駅について', title: '第' + n + '駅「' + st.title + '」', body: [st.heavy, '読むのがつらいときは、通過して先へ進めます。あとから戻ることもできます。'], btns: [{ t: '乗る', v: 'go' }, { t: '通過する', v: 'pass', ghost: true }] });
        if (v === 'pass'){ K.ep(n).passed = true; K.save(); throw K.ABORT; }
      }
      await K.plate(st);
      window.kTrack && window.kTrack('game/kaerimichi/start');
      const r = await K.EP[n]();
      await K.reflect(n, r);
      window.kTrack && window.kTrack('game/kaerimichi/end');
    }
  } catch(e){ if (e !== K.ABORT){ failed = true; K.T.errors.push(String(e && e.stack || e)); console.error(e); } }
  K.playing = 0; K.dead = false; K.tidy(); K.audio.amb(null); K.audio.bgm('dusk'); K.art.scene('title'); K.map();
  if (failed) K.toast('うまく進めませんでした。路線図にもどりました');   // 片づけ(tidy)のあとに出す。先に出すと一緒に消えてしまう
};

/* いちばん大きかった「声」を一つ選ぶ(心の動機に気づく)。分かち合いモードでは話し合いの札になる */
K.motive = async function(id, q, opts){
  if (K.mode === 'group'){ await K.pause([q + '（湊や千尋の立場で考えてみましょう）']); return ''; }
  return K.choose(opts.map(o => ({ t: o, v: o })), { id, hd: q });
};

/* 駅の結果を記録する。同じ道(branch)は上書き、ちがう道は「別の未来」として並べて残す(3つまで) */
K.keep = function(n, r){
  const e = K.ep(n); const run = { at: Date.now(), branch: r.branch, label: r.label, flags: r.flags || {}, kept: r.kept, carry: r.carry, motive: r.motive || '' };
  const i = e.runs.findIndex(x => x.branch === r.branch);
  let other = null;
  if (i >= 0){ e.runs[i] = run; e.canon = i; }
  else { if (e.runs.length) other = e.runs[Math.min(e.canon || 0, e.runs.length - 1)]; e.runs.push(run); if (e.runs.length > 3) e.runs.shift(); e.canon = e.runs.length - 1; }
  e.done = true; e.passed = false; K.save(); return other;
};

function page(title, tag){
  const pad = el('div', { class: 'pad' }); const s = K.screen(pad, true); K.audio.sfx('page');
  if (tag) pad.append(el('span', { class: 'note', text: tag }));
  if (K.seaNo()) pad.append(K.flower(K.seaNo(), 'cn'));
  pad.append(el('h2', { class: 'sec', text: title })); return pad;
}
const nextBtn = (pad, label, id) => K.P(res => {
  const b = el('button', { class: 'btn wide', text: label || 'つぎへ', on: { click: () => { K.audio.sfx('tap'); res(); } } });
  pad.append(el('div', { class: 'row' }, b)); if (K.T.auto) setTimeout(() => b.click(), 0);
});

K.verseHTML = function(ref){
  let h = '';
  (ref.read || []).forEach(v => { h += '<blockquote class="verse">' + K.esc(v.q) + '<cite>' + K.esc(v.ref) + '</cite></blockquote>'; });
  (ref.gist || []).forEach(g => { h += '<div class="gist"><b>' + K.esc(g.ref) + '(本文の引用ではなく、要旨です)</b>' + K.esc(g.x) + '</div>'; });
  return h;
};

K.reflect = async function(n, r){
  const ref = K.REF[n], st = K.ST[n], group = K.mode === 'group';
  K.tidy(); K.art.scene('platform', { time: 'night', station: st.name }); K.audio.amb('station'); K.audio.bgm('hope');
  const other = K.keep(n, r);

  /* 1. 読む */
  let pad = page('読む', '第' + n + '駅 ' + st.name + '　ふりかえり 1/4');
  pad.append(el('div', { html: K.verseHTML(ref) }));
  ref.think.forEach(t => pad.append(el('p', { text: t })));
  const lab = ['前後の文脈と、語られた相手', 'この言葉が伝えていること', 'キリストの福音とのつながり', '今の生活に当てはめるときの限界', '小さな実践'];
  ref.deep.forEach((d, i) => pad.append(el('details', { class: 'deep' }, el('summary', { text: 'もう少し深く ' + (i + 1) + '　' + lab[i] }), el('p', { text: d }))));
  pad.append(el('p', { class: 'note', text: 'できれば自分の聖書を開いて、' + ref.open + 'を前後ごと読んでみてください。' }));
  if ((ref.read || []).length) pad.append(el('div', { class: 'cr', text: K.CR }));
  await nextBtn(pad);

  /* 2. 問いと祈り */
  pad = page('問いと祈り', 'ふりかえり 2/4');
  if (group){
    pad.append(el('p', { class: 'note', text: '分かち合いの問い。全部でなくてかまいません。登場人物の話として答えてもよく、パスもできます。' }));
    pad.append(el('ul', { class: 'plain', html: ref.group.concat([ref.ask]).map(q => '<li>' + K.esc(q) + '</li>').join('') }));
  } else pad.append(el('blockquote', { class: 'verse', text: ref.ask }));
  if (r.motive && !group) pad.append(el('p', { class: 'note', text: 'あのとき、いちばん大きかった声：「' + r.motive + '」' }));
  pad.append(el('div', { class: 'lbl', text: group ? 'むすびの祈り(だれか一人が読んでも、黙って祈っても)' : '祈りの例(自分の言葉に変えて、あるいは黙ったままで)' }));
  pad.append(el('div', { class: 'preview pray', text: ref.pray }));
  await nextBtn(pad, group ? 'つぎへ' : 'アーメン／今は祈らない');

  /* 3. 明日の一歩 */
  pad = page('明日の一歩', 'ふりかえり 3/4');
  if (group){
    pad.append(el('p', { text: 'この一週間でできそうな小さな一歩を、言いたい人だけ一言ずつ。例：' }));
    pad.append(el('ul', { class: 'plain', html: ref.steps.map(s => '<li>' + K.esc(s) + '</li>').join('') }));
    pad.append(el('p', { class: 'note', text: 'ここで話されたことは、この場にとどめましょう。個人の記録は残りません。' }));
    await nextBtn(pad, '路線図へもどる');
    return;
  }
  pad.append(el('p', { class: 'note', text: 'できたかどうかで、あなたの値打ちは変わりません。次に開いたとき、どうだったかをたずねます。' }));
  const stepV = await K.P(res => {
    const mk = (t, v) => el('button', { class: 'ch', 'data-v': v, text: t, on: { click: () => res(v) } });
    const box = el('div', { style: 'display:flex;flex-direction:column;gap:.5rem;margin-top:.6rem' });
    ref.steps.forEach((s, i) => box.append(mk(s, 's' + i)));
    const ta = el('textarea', { class: 'memo', id: 'ownstep', placeholder: '自分で考えた一歩を書く', 'aria-label': '自分で考えた一歩' });
    box.append(ta, mk('↑ 書いた一歩にする', 'own'), mk('今回は保留にする', 'none'));
    pad.append(box);
    if (K.T.auto) setTimeout(() => K.$('[data-v="' + K.T.want('step', 's0') + '"]', box).click(), 0);
  });
  const e = K.ep(n);
  const own = (K.$('#ownstep') || {}).value || '';
  if (stepV === 'none' || (stepV === 'own' && !own.trim())) e.step = null;
  else { const i = stepV === 'own' ? -1 : +stepV.slice(1); e.step = { text: i < 0 ? own.trim().slice(0, 120) : ref.steps[i], small: i < 0 ? '' : ref.small[i], at: Date.now(), sess: K.session, check: null }; }
  K.save();

  /* 4. 切符の裏 */
  pad = page('切符の裏', 'ふりかえり 4/4');
  pad.append(el('p', { text: 'この駅で気づいたことを、ひとこと。書かなくてもかまいません。' }));
  const memo = el('textarea', { class: 'memo', id: 'memo', maxlength: 200, placeholder: '例：泣いていることを、知らせてよかった。', 'aria-label': '切符の裏のメモ' }); memo.value = e.note || '';
  pad.append(memo, el('p', { class: 'note', text: K.S.set.nosave ? '「保存しない」設定なので、このメモはアプリを閉じると消えます。' : 'メモはこの端末の中だけに残ります。どこにも送られません。' }));
  await nextBtn(pad, '切符を切る');
  e.note = memo.value.trim().slice(0, 200); K.save(); K.audio.sfx('punch');

  pad = page('第' + n + '駅　' + st.name, '');
  const tk = K.ticket(n); tk.classList.add('cut'); const sp = K.stamp(n, 'press'); pad.append(el('div', { class: 'tkrow' }, tk, sp)); if (!K.T.auto) setTimeout(() => K.audio.sfx('stamp'), K.art.calm ? 0 : 900); pad.append( el('p', { text: r.kept ? '守れたもの：' + r.kept : '' }), el('p', { text: r.carry ? '引き受けること：' + r.carry : '' }));
  if (K.OTHER[n]) pad.append(el('p', { class: 'note', text: '路線図から「もう一つの車窓」を開くと、同じ夜を相手の側から読めます。' }));
  await nextBtn(pad, other ? '二つの未来を見くらべる' : '路線図へ');
  if (other) await K.compare(n);
};

/* ひと駅戻ったあと: 二つの未来を並べ、どちらで先へ進むか選ぶ */
K.compare = async function(n){
  const e = K.ep(n), pad = page('二つの未来', '第' + n + '駅　ひと駅戻って、もう一度');
  pad.append(el('p', { class: 'note', text: 'どちらが正しいかではなく、どちらにも守れたものと、引き受けることがあります。これから先の駅は、選んだほうの続きになります。' }));
  const grid = el('div', { class: 'cmp' }); pad.append(grid);
  await K.P(res => {
    e.runs.slice(-2).forEach(run => { const i = e.runs.indexOf(run);
      grid.append(el('div', {}, el('h4', { text: run.label || run.branch }), el('b', { text: '守れたもの' }), run.kept || '—', el('b', { text: '引き受けること' }), run.carry || '—',
        el('button', { class: 'btn pick', 'data-i': i, text: 'この未来で進む', on: { click: () => { e.canon = i; K.save(); res(); } } }))); });
    if (K.T.auto) setTimeout(() => K.$$('.pick', grid).pop().click(), 0);
  });
};

K.ticket = function(n, back){
  const st = K.ST[n], e = K.store().eps[n] || {}, done = !!e.done;
  if (back) return el('div', { class: 'ticket back', text: (e.note || '（まだ何も書いていない）') });
  return el('div', { class: 'ticket' + (done ? '' : ' blank') },
    el('div', { class: 'art', style: 'background-image:url(' + K.art.pano() + ');background-position:' + (-11.25 * (n - 1)) + 'rem 0' }),
    el('div', { class: 'band' }), done ? el('div', { class: 'hole', html: K.hole(K.S.set.deco.hole) }) : null,
    el('div', { class: 'tx' }, el('span', {}, el('b', { text: st.name }), ' 第' + n + '駅'), el('span', { text: done ? '余白線' : '未乗車' })));
};

/* ---------- 次に開いたときの振り返り ---------- */
K.checkin = async function(){
  if (K.mode === 'group') return;
  const list = Object.keys(K.S.eps).map(n => ({ n: +n, s: K.S.eps[n].step })).filter(x => x.s && x.s.check == null && x.s.sess !== K.session).sort((a, b) => b.s.at - a.s.at);
  if (!list.length) return;
  const { n, s } = list[0]; list.slice(1).forEach(x => x.s.check = 'skip');
  const v = await K.card({ id: 'checkin', tag: 'おかえりなさい', title: 'この前の一歩、どうでしたか', body: ['第' + n + '駅で選んだ一歩：', '「' + s.text + '」'],
    btns: [{ t: 'できた', v: 'done' }, { t: '難しかった', v: 'hard', ghost: true }, { t: '状況が変わった', v: 'changed', ghost: true }, { t: '答えない', v: 'skip', ghost: true }] });
  s.check = v;
  if (v === 'done') await K.card({ title: 'よかった', body: ['小さな一歩を、覚えておきます。記録や点数にはなりません。あなたの歩みは、あなたと主のものです。'], btn: '路線図へ' });
  if (v === 'hard'){
    const small = s.small || 'その一歩のために、30秒だけ祈る';
    const w = await K.card({ id: 'checkin2', title: 'そういう週もあります', body: ['できなかったことで、何かを失うことはありません。', 'もう一段小さくするなら：「' + small + '」'], btns: [{ t: 'これならできそう', v: 'y' }, { t: '今はやめておく', v: 'n', ghost: true }] });
    if (w === 'y') K.S.eps[n].step = { text: small, small: '', at: Date.now(), sess: K.session, check: null };
  }
  if (v === 'changed') await K.card({ title: '状況は変わるものです', body: ['その一歩は、ここで終わりにしておきましょう。次の駅のあとで、今の暮らしに合う一歩を選び直せます。'], btn: '路線図へ' });
  K.save();
};
})();
