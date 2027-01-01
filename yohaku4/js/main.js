/* 帰り道の余白 Ⅳ — 題字・設定・このゲームについて・はじまり */
(function(){
'use strict';
const el = K.el;
/* まだ無い部品の受け皿(読みこみ順のため) */
K.board = K.board || { open(){ K.toast('手帳は、まだ白紙です。'); } };
K.cookShop = K.cookShop || function(){ K.toast('準備中'); };
K.coop = K.coop || { menu(){ K.toast('準備中'); } };
K.finale = K.finale || function(){ K.map(); };

K.title = function(){
  K.dead = false; K.tidy(); K.closeScreen(); K.app.classList.remove('pz'); K.art.scene('dawn', {});
  const has = K.mode === 'solo' && K.count() > 0;
  const root = el('div', { class: 'title', id: 'screen' });
  root.innerHTML = '<div class="art" style="background-image:url(' + K.img('ph_bg_title') + ')"></div><div class="hd">' + K.art.cook('hello') +
    '<h1><small>帰り道の余白　Ⅳ</small>写真の外に<br>いた君へ</h1><p class="sub">どうして、私だけ誘われなかったの？</p></div>';
  const row = el('div', { class: 'row col' });
  row.append(el('button', { class: 'btn', 'data-act': 'start', on: { click: async () => { K.audio.init(); K.audio.resume(); K.mode = 'solo'; K.mem = null; if (K.S.set.keep == null) await askKeep(); if (!K.count()) K.play(1); else K.map(); } } }, has ? 'つづきから' : 'はじめる', el('small', { text: '一人で　1駅 5〜8分' })));
  row.append(el('button', { class: 'btn ghost', 'data-act': 'group', on: { click: async () => { K.audio.init(); K.audio.resume(); const ok = await K.card({ id: 'group.in', tag: '青年会で遊ぶ', title: '記録を残さずに、みんなで', body: ['一台のスマホを回しながら、または画面を映して使います。1駅と話し合いで20〜30分。二人で別々の写真を見て、言葉だけで伝え合う「ふたりの写真」もあります。', '選んだことは、どこにも残りません。物語の人物について話すだけで十分です。自分の経験を言う必要はありません。'], btns: [{ t: 'はじめる', v: 1 }, { t: 'やめる', v: 0, ghost: true }] }); if (ok){ K.mode = 'group'; K.mem = K.fresh(); K.map(); } } } }, '青年会で遊ぶ', el('small', { text: '記録を残さない　20〜30分' })));
  const r2 = el('div', { class: 'row' });
  r2.append(el('button', { class: 'btn ghost sm', 'data-act': 'set', on: { click: () => K.settings(K.title) } }, '設定'), el('button', { class: 'btn ghost sm', 'data-act': 'about', on: { click: () => K.about(K.title) } }, 'このゲームについて'));
  root.append(row, r2, el('div', { class: 'ver', text: '版 ' + K.VERSION + '　登場する人物・団体・店は、すべて架空です。' }));
  K.ui.append(root); K.app.classList.add('scr'); K.audio.bgm('yohaku');
};
async function askKeep(){
  const v = await K.card({ id: 'keep', tag: 'はじめに', title: '続きを、この端末に残しますか', body: ['残すと、通った駅と切符を、次に開いたときも見られます。残すのはこの端末の中だけで、選んだことや記録を外へ送ることはありません。名前などの入力も、カメラや写真へのアクセスもありません。', 'あとから「設定」で変えられます。'], btns: [{ t: '残す', v: 1 }, { t: '残さない', v: 0, ghost: true }] });
  K.S.set.keep = !!v; K.save();
}

function setRows(root, redo, full){
  const S = K.S.set;
  const vol = el('input', { type: 'range', min: 0, max: 1, step: .05, value: S.vol, 'aria-label': '音の大きさ' }); vol.addEventListener('input', () => { S.vol = Number(vol.value); K.applySet(); K.save(); });
  root.append(el('div', { class: 'set' }, el('span', {}, '音の大きさ'), vol));
  const tg = (label, sub, key, cb) => { const b = el('button', { class: 'tgl' + (S[key] ? ' on' : ''), 'data-set': key, 'aria-pressed': S[key] ? 'true' : 'false', on: { click: async () => { if (cb && !(await cb(!S[key]))) return; S[key] = !S[key]; K.applySet(); K.save(); K.audio.sfx('tap'); redo(); } } }, S[key] ? 'する' : 'しない'); root.append(el('div', { class: 'set' }, el('span', {}, label, sub ? el('small', { text: sub }) : null), b)); };
  tg('音を消す', '曲・効果音・電車の音をすべて止めます', 'mute');
  const seg = el('div', { class: 'seg', role: 'group', 'aria-label': '文字の大きさ' });
  [[1, '標準'], [1.15, '大'], [1.3, '特大']].forEach(x => seg.append(el('button', { class: S.fs === x[0] ? 'on' : '', 'data-fs': x[0], 'aria-pressed': S.fs === x[0] ? 'true' : 'false', on: { click: () => { S.fs = x[0]; K.applySet(); K.save(); redo(); } } }, x[1])));
  root.append(el('div', { class: 'set' }, el('span', {}, '文字の大きさ'), seg));
  tg('動きを減らす', 'ゆれ・すべり・文字送りを止めます', 'calm');
  tg('絵を文章で読む', '写真を言葉で説明し、ボタンだけで同じ推理ができます', 'text');
  if (full) tg('続きをこの端末に残す', '「しない」にすると、いま残っている記録も消えます', 'keep', async nv => { if (nv) return true; if (!K.count()) return true; const ok = await K.card({ id: 'keep.off', title: '残っている記録も、消えます', body: ['通った駅・切符・足あとの記録が、この端末から消えます。よろしいですか。'], btns: [{ t: '消して、残さない', v: 1 }, { t: 'やめる', v: 0, ghost: true }] }); if (ok){ const s = K.S.set; K.S = K.fresh(); K.S.set = s; } return !!ok; });
}
K.settings = function(back){
  const root = el('div', {}), redo = () => K.settings(back);
  root.append(el('button', { class: 'back', 'data-act': 'back', on: { click: () => back() } }, '← もどる'), el('h1', { text: '設定' }));
  setRows(root, redo, K.mode === 'solo');
  if (K.mode === 'solo') root.append(el('div', { class: 'row' }, el('button', { class: 'btn ghost sm', 'data-act': 'wipe', on: { click: async () => { const ok = await K.card({ id: 'wipe', title: '履歴をぜんぶ消しますか', body: ['通った駅・切符・手帳・足あとの記録を、この端末から消します。設定は残ります。もとには戻せません。'], btns: [{ t: '消す', v: 1 }, { t: 'やめる', v: 0, ghost: true }] }); if (ok){ K.wipe(); K.toast('消しました。'); redo(); } } } }, '履歴をぜんぶ消す')));
  root.append(el('p', { class: 'note', text: '保存はこの端末の中だけです(前作『帰り道の余白』の記録とは別)。選んだことを外へ送ること、名前や連絡先の入力、端末の写真・カメラ・SNSへの接続は、ありません。青年会用では、何も保存しません。' }));
  K.screen(root, 'sets');
};

K.about = function(back){
  const root = el('div', {});
  root.append(el('button', { class: 'back', 'data-act': 'back', on: { click: () => back() } }, '← もどる'), el('h1', { text: 'このゲームについて' }));
  root.append(el('div', { html:
    '<p>『帰り道の余白』の第4作です。前の作品を遊んでいなくても、この作品だけで遊べます。一枚の写真から始まる、友情・孤独・思いこみ・謝罪・赦しと和解の物語を、写真を動かしながらたどります。</p>' +
    '<h2>大切にしていること</h2><ul class="plain"><li>写真で確かめられるのは、その瞬間の事実だけです。人の気持ちや理由は、本人の言葉で、はじめて分かります。分からないままの道では、「まだ分からない」としています。</li><li>傷ついた人に、すぐ赦すこと、会うこと、元どおりになることを迫りません。距離を置く道にも、希望を描きました。</li><li>さびしさや怒りを、信仰が足りないしるしとして扱いません。点数も、信仰の段位もありません。</li><li>赦しの土台は、私たちの努力ではなく、十字架と復活のキリストにある神の恵みです。悔い改めは言葉だけで終わらず、具体的な償いと、やり方を改めることへ進みます。</li></ul>' +
    '<h2>聖書</h2><p>引用は、新日本聖書刊行会の聖句検索(新改訳2017)で本文を一字ずつ確かめた節だけです。ほかは「要旨」と書きました。当てはめには限界があります。それぞれの教会で、聖書を開いて確かめてください。</p><p class="note">聖書 新改訳2017 ©2017 新日本聖書刊行会</p>' +
    '<h2>くり返し外されている、こわい、と感じるとき</h2><p>この物語は、一度きりの行きちがいを描いています。現実に、何度も仲間外れにされる、からかわれる、こわい思いをする、ということが続いているなら、それは「自分が赦せば済むこと」ではありません。ひとりで会いに行かず、信頼できる大人や牧師、相談窓口に話してください。距離を置くことは、不信仰ではありません。</p><ul class="plain"><li>よりそいホットライン(一般社団法人 社会的包摂サポートセンター・無料・24時間)：0120-279-338　※050で始まるIP電話からは 050-3655-0279</li></ul><p class="note">番号は 2027年1月1日に厚生労働省の案内ページで確かめました。変わることがあります。眠れない、食べられない日が続くときは、医療機関にも相談してください。</p>' +
    '<h2>絵と音</h2><p>写真の絵(洋食 茜屋・夜の車内・料理・教会のホールなど)は、この作品のために描きました。背景と人物の立ち絵は第1作のもの、土星うさぎのクックは共通素材集の正式な絵です(いずれも Gemini で作成)。音楽と効果音は、このゲームの中で合成しています。</p>' +
    '<h2>記録</h2><p>記録はこの端末の中だけに残ります(残さない設定もできます)。選んだことは、外へ送られません。サイトの訪問者数を知るため、開いた・始めた・終えた、という回数だけを、名前のわからない形で数えています。</p>' +
    '<p class="note">登場する人物・教会・店・駅は、すべて架空です。　版 ' + K.VERSION + '</p>' }));
  K.screen(root, 'abouts');
};

/* 駅の途中のメニュー */
async function menu(){
  if (K.$('.modal') || K.$('#screen')) return;
  let v; try { v = await K.card({ id: 'menu', title: 'メニュー', col: true, btns: [{ t: 'つづける', v: 'c' }, { t: '設定', v: 's', ghost: true }, { t: 'この駅をやめて、路線図へ', v: 'q', ghost: true }] }); } catch(e){ return; }
  if (v === 's'){
    const hold = el('div', { class: 'screen sets', id: 'screen2' });   // 物語を止めずに、設定を上に重ねる
    const draw = () => { hold.innerHTML = ''; hold.append(el('button', { class: 'back', on: { click: () => hold.remove() } }, '← 物語にもどる'), el('h1', { text: '設定' })); setRows(hold, draw, false); hold.append(el('p', { class: 'note', text: '「絵を文章で読む」は、つぎの写真から切りかわります。' })); };
    draw(); K.ui.append(hold);
  } else if (v === 'q'){ K.abortAll(); }
}

addEventListener('DOMContentLoaded', () => {
  K.load(); K.dom();
  K.$('#bmenu').addEventListener('click', () => { K.audio.init(); menu(); });
  K.$('#bcook').addEventListener('click', () => { K.audio.init(); K.hint.ask(); });
  const q = new URLSearchParams(location.search);
  if (q.get('test')){ K.T.auto = true; return; }   // 試験のときは、題字を出さずに待つ
  K.title();
});
})();
