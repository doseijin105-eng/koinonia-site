/* 第1駅 端見「全員集合」 視点:千尋 日曜 19:05 余白線の車内
   遊び: 写真の端を引いて広げる → 気になる所を調べる → 店の投稿を重ねる → 仕分け → 返信
   持ち越し: reply(ask/send/close) → 第5駅(遥が受け取る言葉)・第7駅・終章 / sawyui(窓の写真で後ろの席に気づいたか) → 終章 */
(function(){
'use strict';
const el = K.el;
const P1 = { src: 'ph_p1', W: 900, H: 1200, crop: { x: 0, y: 384, w: 900, h: 340 }, grips: ['top', 'bottom'], alt: '青年会の集合写真',
  text: { thumb: '横長に切り取られた写真。洋食屋のテーブルを囲んで、六人が笑っている。うしろに朔と湊と岳先輩。前の列に帆花、ピースをする日向、そして右はしに遥。',
    top: '上を広げると、店の壁。黒板に「本日のおすすめ　オムライス」。右上に窓があって、窓辺に赤いランプがさがっている。暗い窓ガラスに、青いエプロンをつけた人が映っている。スマホを構えているようだ。黒板のすみに、小さな足あとの落書き。',
    bottom: '下を広げると、テーブル。まんなかに大きなオムライス。ケチャップで字が書いてある。右どなりの小皿に、小さなオムレツ。そこにも一文字。遥の肩には、青いひもがかかっている。' },
  spots: [
    { id: 'ketchup', x: 262, y: 940, w: 290, h: 136, zone: 'bottom', where: '大きなオムライス', label: 'ケチャップで「おつか」', tag: '「おつか」' },
    { id: 're', x: 636, y: 1000, w: 160, h: 116, zone: 'bottom', where: 'となりの小皿', label: '小皿に「れ」', tag: '「れ」' },
    { id: 'strap', x: 590, y: 700, w: 120, h: 92, zone: 'bottom', where: '遥の肩のあたり', label: '遥の肩に、青いひも', tag: '青いひも' },
    { id: 'refl', x: 648, y: 196, w: 124, h: 178, zone: 'top', where: '窓ガラス', label: '窓に、青いエプロン', tag: '青いエプロン' },
    { id: 'lamp', x: 708, y: 84, w: 104, h: 132, zone: 'top', where: '窓辺のランプ', label: '茜屋の赤いランプ', tag: '赤いランプ' },
    { id: 'paw', x: 276, y: 252, w: 52, h: 52, zone: 'top', where: '黒板のすみ', label: '足あと' }
  ] };
const NEED = ['ketchup', 're', 'strap', 'refl'];
const SAY = {
  ketchup: f => 'ケチャップの字。「おつか」……書きかけ？',
  re: f => f.ketchup ? '小皿に「れ」。入りきらなかった一文字だ。——おつかれ。' : '小皿のオムレツに「れ」。何の「れ」だろう。',
  strap: f => '遥の肩に、青いひも。……エプロン？ ごはんを食べに来た人が？',
  refl: f => '窓に、青いエプロンの人が映っている。スマホを構えて。撮っているのは、店の人だ。',
  lamp: f => '窓辺の赤いランプ。茜屋だ。みんなの、いつもの店。',
  paw: f => '黒板のすみに、小さな足あと。だれかの落書きだろうか。'
};

K.EP[1] = async function(){
  const F = { reply: 'close' };
  await K.scene('train', { amb: 'train', bgm: 'yohaku' }); K.chip('余白線 下り', '日曜 19:05');
  await K.n('日曜の夜の、下り電車。');
  await K.n('窓の外はもう暗くて、ガラスには車内が映っている。');
  await K.n('ポケットの中で、スマホが震えた。青年会のアルバムに、新しい写真。');

  /* ---- 一枚目: 広げる・調べる ---- */
  const found = await K.P(res => {
    const Z = K.pz({ cls: 'photop' });
    const got = {}; let stage;
    const chips = el('div', { class: 'dots', role: 'status' });
    const drawChips = () => { const n = NEED.filter(id => got[id]).length; chips.innerHTML = ''; chips.append('気づいたこと', ...NEED.map((id, i) => el('i', { class: i < n ? 'on' : '' })), el('span', { text: n + ' / ' + NEED.length })); };
    const nextB = el('button', { class: 'btn sm', disabled: true, 'data-act': 'next', on: { click: () => { Z.close(); res(got); } } }, 'つぎへ');
    const upd = () => { const n = NEED.filter(id => got[id]).length; nextB.disabled = !(n >= 3); drawChips(); };
    stage = K.photo.stage(Object.assign({}, P1, {
      onFind(id){ if (id === 'paw'){ K.foot(1); Z.say(SAY.paw(got)); return; } got[id] = 1; Z.say(SAY[id](got)); upd(); },
      onOpen(){ if (!Object.keys(got).length) Z.say('切れていた所が、開いた。テーブルの上。窓。'); }
    }));
    const post = el('div', { class: 'post' }, el('div', { class: 'phd', html: K.art.avatar('hinata') + '<div><b>日向</b><span>灯町教会 青年会アルバム・19:03</span></div>' }), stage.root, el('p', { class: 'cap', text: '今日も、いつもの全員集合！' }));
    Z.body.append(post, chips); Z.foot.append(el('span', { class: 'note', text: '写真の中に、気になるものがある。' }), nextB);
    Z.say('遥がいる。みんなと、笑っている。——夕方、「今日はちょっと難しい、ごめん」と返してきた遥が。');
    drawChips();
    K.hint.set(['写真の上と下に、小さなつまみがあるよ。この写真、まだ全部は見えていないみたい。', 'テーブルの上の文字と、となりの小皿。それから窓ガラスと、遥さんの肩のあたり。', 'つまみを指で引くか、たたくと写真が開くよ。気になる所をたたくと調べられる。小さいときは「＋」で大きくしてね。']);
    if (K.T.auto) setTimeout(() => { stage.auto(); setTimeout(() => nextB.click(), 0); }, 0);
  });
  K.chk();
  K.gain('chihiro', ['f_photo', 'f_apron', 'f_re', 'f_all']);
  await K.t('青いエプロン。茜屋の人が、いつもつけているやつだ。');
  await K.n('アルバムを少しさかのぼると、店の投稿があった。二十分ほど前。');

  /* ---- 二枚目: 重ねる ---- */
  await K.P(res => {
    const Z = K.pz({ cls: 'photop' });
    const st = K.photo.stitch({
      a: { src: 'ph_p1', W: 900, H: 1200, ox: 0, oy: 0 }, b: { src: 'ph_p2', W: 980, H: 830, ox: 620, oy: 170 },
      view0: { x: 500, y: 0, w: 640, h: 600 }, start: { dx: 150, dy: 130 }, snap: 46, union: { x: 260, y: 0, w: 1340, h: 1060 }, seamX: 900,
      anchors: [{ id: 'win', label: '窓のわく', ok: 1 }, { id: 'lamp', label: '赤いランプ', ok: 1 }, { id: 'board', label: '黒板' }, { id: 'clock', label: '壁の時計' }, { id: 'flower', label: 'コスモスの花' }],
      text: { a: '一枚目（日向の写真）：右上に、窓のわくと赤いランプ。左に黒板。テーブルにコスモスの花。', b: '二枚目（店の写真）：左上に、窓のわくと赤いランプ。右に台所の受け渡し口と、壁の時計。まんなかに、皿を二枚運ぶ人。顔は、写真の上に切れている。', joined: '二枚がつながった。窓のすぐ右で、青いエプロンの人が、オムライスを二皿運んでいる。エプロンに「茜」の字。肩にかかる長い髪。時計は、六時四十二分。' },
      onSnap(){ Z.say('同じ窓。同じランプ。——つながった。青いエプロンで、皿を運んでいる。顔は写っていない。でも、この髪。このセーター。'); nextB.disabled = false; nextB.focus({ preventScroll: true }); if (K.T.auto) setTimeout(() => nextB.click(), 0); }
    });
    const nextB = el('button', { class: 'btn sm', disabled: true, 'data-act': 'next', on: { click: () => { Z.close(); res(); } } }, 'つぎへ');
    const post = el('div', { class: 'post' }, el('div', { class: 'phd', html: K.art.avatar('shop') + '<div><b>洋食 茜屋</b><span>18:45</span></div>' }), st.root, el('p', { class: 'cap', text: '本日も満席、ありがとうございます。オムライス、まだあります。' }));
    Z.body.append(post); Z.foot.append(el('span', { class: 'note', text: K.textMode ? '' : '上の一枚を動かして、重なる所をさがす。' }), nextB);
    Z.say('茜屋の写真。さっきの一枚と、同じ店のはずだ。');
    K.hint.set(['二枚の写真には、同じものが写っているよ。', '窓のわくと、赤いランプ。', '上の写真を指で動かして、窓とランプがぴったり重なる所へ。下の矢印ボタンでも動かせるよ。']);
    if (K.T.auto) setTimeout(() => st.auto(), 0);
  });
  K.chk();
  K.gain('chihiro', ['f_carry']);
  await K.t('遥だ。');
  await K.t('時計は、六時四十二分。遊びに来たんじゃない。遥は、店に立っていた。');
  await K.pause(['一枚目の写真だけを見たとき、千尋と同じように思いましたか。', '二枚目が重なって、何が変わり、何が変わりませんでしたか。']);

  /* ---- 下書き ---- */
  K.phone.open('遥', '');
  await K.chat([{ f: 'me', x: '今夜、ごはん行かない？ 話したいことがあって', t: '12:40', w: 0 }, { f: 'haruka', x: '今日はちょっと難しい、ごめん', t: '17:02', w: 0 }, { f: 'me', x: 'そっか。また今度', t: '17:05', w: 0 }]);
  await K.n('写真を見た瞬間に、打ちかけた文がある。');
  await K.phone.add({ f: 'me', cls: 'draft', html: '私の誘いを断って、<u class="guess">遊びに行ったんだ</u>。', x: '私の誘いを断って、遊びに行ったんだ。(下書き)' });
  await K.t('「遊びに行った」。——写真のどこにも、それは写っていなかった。');
  K.phone.close();

  const so = await K.sort({ id: 's1.sort', cards: [
    { x: '遥は19時ごろ、茜屋にいた。', a: 0, fid: 'f_photo', fb: '写真に写っている。たしかなこと。' },
    { x: '遥は、私より、みんなといるほうを選んだ。', a: 1, fid: 'g_chose', fb: '写真に写っていたのは、皿を運ぶ遥。「選んだ」かどうかは、どこにも写っていない。' },
    { x: '「全員」に、私は入っていない。', a: 1, fid: 'g_allme', fb: '「全員」と書いたのは日向。どういうつもりの「全員」なのかは、まだ聞いていない。' },
    { x: 'どうして、私だけ誘われなかったの？', a: 2, fid: 'q_why', fb: 'これは、写真をどれだけ広げても写っていない。だれかに聞かなければ、わからない。' }
  ] });
  await K.t(so.miss ? '見えたことと、思ったことが、いつのまにか一つになっていた。' : '見えたことと、思ったことは、べつの箱だ。わかっていても、胸は痛い。');

  K.phone.open('遥', '');
  await K.phone.add({ f: 'me', cls: 'draft', html: '私の誘いを断って、<u class="guess">遊びに行ったんだ</u>。', x: '(下書き)', w: 0 });
  const v = await K.choose([
    { t: '下書きを消して、聞き直す', sub: '見えたことを伝えて、話せるかを聞く', v: 'ask' },
    { t: 'このまま送る', sub: '今の気持ちは、これだ', v: 'send' },
    { t: '今日は、閉じる', sub: '送らない。スマホを伏せる', v: 'close' }
  ], { id: 's1.reply', who: 'chihiro', hd: '下書きを、どうする？' });
  F.reply = v;
  K.$$('.msg.draft', K.phone.body).forEach(e => e.remove());
  if (v === 'ask'){
    await K.chat([{ f: 'me', x: '遥、今日、茜屋を手伝ってたんだね。写真、見た。', t: '19:12' }, { f: 'me', x: 'わたし、今日みんなが集まること、知らなかった。……あとで、少し話せる？' }]);
    await K.t('送ってから、手がすこし震えているのに気づいた。既読は、つかない。まだ、店に立っているのだろう。');
  } else if (v === 'send'){
    await K.chat([{ f: 'me', x: '私の誘いを断って、遊びに行ったんだ。', t: '19:12' }]);
    await K.t('送信の音がして、文は手を離れた。遊びに行ったのではないと、もう知っているのに。——でも、さびしかったのは本当だ。');
  } else {
    K.phone.close();
    await K.n('下書きを残したまま、スマホを伏せた。');
    await K.t('今夜は、ちゃんとした言葉にならない。ならないまま送るよりは、と思う。怒りは、消えたわけじゃない。');
  }
  K.phone.close();

  /* ---- 千尋の一枚(伏線) ---- */
  await K.n('顔を上げると、暗い窓に自分が映っていた。');
  await K.n('なんとなく、カメラを向けた。');
  K.audio.sfx('shutter');
  F.sawyui = await K.P(res => {
    const Z = K.pz({ cls: 'photop' }); let saw = false;
    const stage = K.photo.stage({ src: 'ph_mado', W: 900, H: 1200, alt: '千尋が撮った、夜の窓', crop: { x: 0, y: 150, w: 900, h: 700 }, full: { x: 0, y: 150, w: 900, h: 700 },
      text: { thumb: '夜の電車の窓。ガラスに、スマホを構えた自分が映っている。外の灯が、横に流れている。自分のうしろ、二つ離れた席に、だれかが小さく映っている。' },
      spots: [{ id: 'yui', x: 560, y: 440, w: 160, h: 200, where: '窓に映る、うしろの席', label: 'うしろの席に、だれか', tag: 'だれか' }],
      onFind(){ saw = true; Z.say('うしろの席に、だれか映っている。紺色の上着。……どこかで見たような。'); } });
    const print = el('div', { class: 'print' }, stage.root, el('p', { class: 'cap', text: '19:20　撮ったもの' }));
    Z.body.append(print); Z.say('何を撮りたかったのか、自分でもわからない。');
    const nextB = el('button', { class: 'btn sm', 'data-act': 'next', on: { click: () => { Z.close(); res(saw); } } }, 'しまう');
    Z.foot.append(el('span'), nextB); nextB.focus({ preventScroll: true });
    if (K.T.auto) setTimeout(() => { if (K.T.want('s1.yui', 0)) stage.auto(); nextB.click(); }, 0);
  });
  K.chk();
  await K.n('電車は、つぎの駅に着く。');
  return F;
};

K.TK[1] = {
  sum: F => [{ ask: '下書きを消して、聞き直した。', send: '下書きを、そのまま送った。', close: '送らずに、スマホを伏せた。' }[F.reply], '写真で分かったこと：遥は、店に立っていた。まだ分からないこと：どうして、私だけ。'],
  q: '一枚の写真や、短いひと言だけで、「きっとこうだ」と決めたことはありますか。あとから、写真の外を知ったことは？',
  verse: { ref: '箴言 18章13節・17節',
    text: '<b>13</b>　よく聞かないで返事をする者は、愚かであり、恥を見る。<br><b>17</b>　最初に訴える者は、相手が来て彼を調べるまでは、正しく見える。',
    more: ['【文脈】箴言18章には、言葉と耳についての格言がならんでいます。13節は、聞き終える前に答えを出す早さを戒め、17節は、片方の話だけを聞くと、それが正しく見えてしまうことを教えます。', '【福音とのつながり】神は、私たちのことを半分だけ聞いて裁く方ではありません。すべてを知ったうえで、キリストにあって近づいてくださいました。だから私たちも、急いで相手を裁かなくてよいのです。', '【当てはめの限界】この箇所は「傷ついたと感じてはいけない」とは言っていません。千尋が誘われなかったことも、さびしかったことも本当です。よく聞いた結果、ほんとうに不当なことが分かる場合もあります。'] },
  pray: '主よ。見えたことと、私が思いこんだことを、分けさせてください。傷ついた気持ちを、あなたはご存じです。聞く勇気を、今日でなくてもいいので、与えてください。',
  word: '「ひとつ聞いてもいい？ わたしの思いちがいかもしれないけど」',
  group: ['千尋の下書き「遊びに行ったんだ」は、どこから出てきた言葉でしょう。', '箴言18章13節と17節を読んで。千尋にとっての「最初に訴える者」は、何だったでしょう。', '「聞き直す」「そのまま送る」「今日は閉じる」。それぞれの良さと、気がかりな点は？']
};
K.REW[1] = { key: 'reply', canon: true, ask: '19時12分。送る前の、ひと言を変える。', day: '月曜の朝',
  vars: [
    { v: 'ask', t: '「少し話せる？」と聞き直す', next: () => ['月曜の朝。遥とのトークを開く前に、千尋は一度、深く息をした。', '千尋は、まだ怒っている。でも、聞く席は、空けてある。'] },
    { v: 'send', t: '「遊びに行ったんだ」を、そのまま送る', next: () => ['月曜の朝。送った一行が、画面のいちばん下に残っている。', '千尋は、自分の文を読み返す。送った言葉は、もう書き直せない。でも、続きは書ける。'] },
    { v: 'close', t: '今日は、何も送らない', next: () => ['月曜の朝。下書きは、まだそこにある。', '千尋は、何も送っていない。怒りも、問いも、まだ手の中にある。寝かせているのか、抱えこんでいるのか。境目は、自分にしかわからない。'] }
  ] };
K.OTHER[1] = { name: '日向の 19:03', pov: '日向', lead: '「全員集合」と書いた人の側へ。',
  run: async function(){
    await K.scene('akaneya', { amb: 'diner', bgm: 'akane' }); K.chip('洋食 茜屋', '日曜 19:03');
    await K.n('佐和さんが返してくれたスマホに、いま撮ってもらった一枚が入っている。');
    await K.n('日向は、青年会の写真係だ。行事のたびに、アルバムに一枚のせる。それが、自分の役目だと思っている。');
    const c = await K.choose([{ t: '「今日も、いつもの全員集合！」', v: 'all' }, { t: '「片付け、おつかれさまでした！」', v: 'otsu' }, { t: '「来られなかった人も、また今度！」', v: 'next' }], { id: 'o1.cap', who: 'hinata', hd: 'ひと言を、そえる' });
    if (c === 'next'){ await K.t('書きかけて、指が止まった。「来られなかった人」って、だれのことだろう。'); await K.t('千尋さんは、来られなかったのか。呼ばれなかったのか。日向は、知らない。'); await K.n('けっきょく消して、いつもの言葉を打った。'); }
    else if (c === 'otsu'){ await K.t('そう書きかけて、消した。なんだか、かたい。いつもの言葉のほうが、青年会らしい。'); }
    await K.n('「今日も、いつもの全員集合！」');
    await K.t('「全員」は、いま、この店にいる全員。それ以外の意味を、日向は考えたことがなかった。');
    await K.n('送信。オムライスが、冷めないうちに。');
    K.learn('hinata', ['f_means']);
  } };
})();
