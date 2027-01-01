/* 終章「写真の外にいた君へ」 — 最初の写真にもどり、枠を広げる。どの結末にも、続きがある。
   結末: reconcile(話して、歩きなおす) / time(時間をかける) / distance(距離をたもち、別の友と歩く) */
(function(){
'use strict';
const el = K.el;
/* 千尋が、だれから何を聞いたか。通った駅の選択から組み立てなおす(巻き戻しで道を変えても、知識がまざらないように) */
K.syncKnow = function(){
  const L = K.learned(), f = K.flag, dn = K.done; L.chihiro = L.chihiro || {}; L.haruka = L.haruka || {}; const C = L.chihiro;
  ['f_promise', 'f_knew', 'f_said', 'f_reason', 'f_kept', 'f_means', 'f_yui'].forEach(id => { delete C[id]; });
  delete L.haruka.f_said; delete L.haruka.f_reason;
  if (dn(5)){ const h = f(5, 'hreply', 'none'); if (f(5, 'ask18') === 'talk'){ L.haruka.f_said = 1; L.haruka.f_reason = 1; } if (h !== 'none') C.f_promise = 1; if (h === 'long') C.f_knew = 1; if (h === 'tell') C.f_said = 1; }
  if (dn(6) && f(6, 'send', 'none') === 'msg'){ if (K.apology.names(f(6, 'cards', []))) C.f_said = 1; if ((f(6, 'cards', []) || []).some(x => 'SEY'.includes(x))) C.f_reason = 1; }
  if (dn(7) && f(7, 'sent', false) && f(7, 'path') === 'now'){ C.f_promise = 1; C.f_knew = 1; }
  if (dn(8)) C.f_means = 1;
  if (K.store().fin){ C.f_yui = 1; if (f(6, 'send', 'none') === 'meet' && K.store().fin !== 'distance' && K.apology.names(f(6, 'cards', []))) C.f_said = 1; if (K.store().fin === 'reconcile' && f(5, 'plate', 'keep') === 'keep') C.f_kept = 1; }
};
K.ending = function(){
  const f = K.flag, path = f(7, 'path', 'later'), sent = f(7, 'sent', true);
  if (!sent || path === 'distance') return 'distance';
  if (path === 'third' || (f(6, 'send', 'none') !== 'none' && f(6, 'core', 0) >= 3 && !f(6, 'trap', 0))) return 'reconcile';
  return 'time';
};
const END = { reconcile: '歩きなおす', time: '時間をかける', distance: '距離をたもつ' };

K.finale = async function(){
  K.dead = false; K.tidy(); K.closeScreen(); K.app.classList.remove('pz'); K.syncKnow(); K.pov = '千尋';
  const f = K.flag, E = K.ending(), yui = f(8, 'yui', 'left'), shot = f(8, 'shot', 'none'), plate = f(5, 'plate', 'keep'), send = f(6, 'send', 'none'), path = f(7, 'path', 'later'), saw = f(1, 'sawyui', false);
  try {
    await K.scene('train', { amb: 'train', bgm: 'yohaku' }); K.chip('余白線 下り', '日曜 19:05');
    await K.n('日曜の夜の、下り電車。一週間前と、同じ時刻。');
    await K.n('スマホには、あの写真が残っている。「今日も、いつもの全員集合！」');
    await K.t('この一週間、私はずっと、この枠の中だけを見ていた。');
    await K.widen({ src: 'ph_pano', W: 3000, H: 1200, start: { x: 1400, w: 900 }, title: '先週の写真', lead: '写真の両はしを引いて、枠を広げる。', alt: '先週の集合写真。左右に広げられる', cap: '今日も、いつもの全員集合！',
      head: el('div', { class: 'phd', html: K.art.avatar('hinata') + '<div><b>日向</b><span>先週の日曜・19:03</span></div>' }),
      text: op => '先週の写真。洋食屋のテーブルをかこむ六人。' + (op.l ? '左には、夜の街。高架の上を、余白線の電車が走っている。二両めと三両めの窓に、ひとりずつ、人の姿がある。' : '') + (op.r ? '右には、厨房の受け渡し口。オムライスが二皿、運ばれるのを待っている。' : ''),
      spots: [{ id: 'me', side: 'l', x: 506, y: 422, w: 104, h: 104, label: '二両めの窓の人', tag: '私', text: '二両めの窓に、うつむいてスマホを見ている人。——私だ。みんなの写真のすぐ外に、私はいた。' },
        { id: 'yui', side: 'l', x: 874, y: 422, w: 104, h: 104, label: '三両めの窓の人', tag: 'だれか', text: '三両めの窓にも、ひとり。紺の服。同じ電車に、もうひとり、乗っていた。' },
        { id: 'pass', side: 'r', x: 2690, y: 300, w: 290, h: 430, label: '厨房の受け渡し口', tag: '受け渡し口', text: '受け渡し口に、オムライスが二皿。写真の一分前まで、遥は、ここを行ったり来たりしていた。' }],
      need: ['me', 'yui', 'pass'], say: '枠の外にも、夜はつづいていたはずだ。',
      hints: ['写真の左右のはしに、赤いつまみがあるよ。', '広げた先の、電車の窓と、厨房の受け渡し口を見て。', 'つまみをたたくか、外へ引くと、枠が広がる。広がったら、指で左右にすべらせて、気になる所をたたいてね。'],
      onOpen(side, Z){ Z.say(side === 'l' ? '枠の左。店の外、高架の上を、余白線が走っていく。19時05分の下り。' : '枠の右。店の奥、厨房のほうまで見える。'); } });
    await K.t('三両めの窓の、紺の服。');
    await K.n('カメラロールを、さかのぼる。先週の夜、電車の窓を撮った一枚。');
    await K.P(res => {
      const Z = K.pz({ cls: 'photop' });
      const stage = K.photo.stage({ src: 'ph_mado', W: 900, H: 1200, alt: '先週、千尋が撮った夜の窓', crop: { x: 0, y: 150, w: 900, h: 700 }, full: { x: 0, y: 150, w: 900, h: 700 },
        text: { thumb: '夜の電車の窓。ガラスに、スマホをかまえた自分が映っている。そのうしろ、二つ離れた席に、紺のコートの人が小さく映っている。ひざの上に、二つ折りの紙。' },
        spots: [{ id: 'yui', x: 560, y: 440, w: 160, h: 200, where: '窓に映る、うしろの席', label: 'うしろの席の人', tag: '結さん' }],
        onFind(){ Z.say(saw ? 'あのとき、気づいてはいた。うしろの席の、紺のコート。ひざの上にあるのは——うちの教会の、週報だ。' : 'あのときは、自分の顔しか見ていなかった。うしろの席に、紺のコート。ひざの上にあるのは——うちの教会の、週報だ。'); nb.disabled = false; if (K.T.auto) setTimeout(() => nb.click(), 0); else nb.focus({ preventScroll: true }); } });
      const nb = el('button', { class: 'btn sm', disabled: true, 'data-act': 'next', on: { click: () => { Z.close(); res(); } } }, 'つぎへ');
      Z.body.append(el('div', { class: 'print' }, stage.root, el('p', { class: 'cap', text: '先週の日曜 19:20　撮ったもの' }))); Z.foot.append(el('span'), nb);
      Z.say('私が撮った写真。写したかったのは、たぶん、自分のさみしさだった。');
      K.hint.set(['窓ガラスに映っているものを、よく見て。', '自分のうしろ。二つ離れた席。', 'その席のあたりをたたいてね。小さいときは「＋」で大きく。']);
      if (K.T.auto) setTimeout(() => stage.auto(), 0);
    });
    K.chk(); K.gain('chihiro', ['f_yui']);
    K.audio.bgm('finale'); K.audio.sfx('re');
    await K.t('私の撮った写真の外にも、だれかが、いたのかな。');
    if (yui === 'stay'){ await K.n('今日の昼、テーブルのはしで、ちらし寿司を食べていた人だ。結さん。先週が、はじめての礼拝だったという。'); await K.t('私が「どうして私だけ」と思っていた、同じ電車で。この人は、だれにも気づかれずに帰っていた。'); }
    else if (yui === 'pushed'){ await K.n('今日の昼、写真のはしで、かたい顔をしていた人だ。結さん。先週が、はじめての礼拝だったという。'); await K.t('枠に入れることと、迎えることは、ちがった。来週は、先に聞こう。名前を呼んで。'); }
    else { await K.n('今日の昼、戸口でコートを着ていた人だ。気づいたときには、もういなかった。'); await K.t('来週は、戸口に立っていよう。今度は、私が。'); }
    await K.t('外にいるさみしさを、私は知っている。知っている者にしか、見えない戸口がある。');

    /* ---- それぞれの道 ---- */
    if (send === 'meet' && E !== 'distance' && K.apology.names(f(6, 'cards', []))) K.gain('chihiro', ['f_said']);
    const why = K.knows('chihiro', 'f_said');
    if (E === 'reconcile'){
      await K.scene('akaneya', { amb: 'diner', bgm: 'finale' }); K.chip('洋食 茜屋', '次の金曜の夜');
      await K.n('次の金曜。千尋と遥は、茜屋のまんなかのテーブルにいた。' + (path === 'third' ? '日曜に、里見さんのとなりで、長い話をしたあとのことだ。' : ''));
      await K.say('haruka', 'n', plate === 'keep' ? 'これ。……先週のぶん。包んで、冷凍してたの。' : '佐和おばさんに、焼いてもらったの。もう一回。');
      await K.n('小皿に、小さなオムレツ。ケチャップで、「れ」。');
      if (plate === 'keep') K.gain('chihiro', ['f_kept']);
      await K.me('「おつか」だけじゃ、読めないもんね。');
      await K.say('haruka', 's', '「れ」がないと、ね。');
      await K.me('……まだ、ちょっと怒ってる。');
      await K.say('haruka', 'n', 'うん。怒ってて。私、ここにいるから。');
      K.hide();
      await K.t(send === 'none' ? '湊くんとは、まだ話せていない。それは、これからだ。' : (send === 'meet' ? '日曜に手わたされた湊くんの手紙は、三回読んだ。' : '湊くんの文は、三回読んだ。') + '返事は、次の日曜に、自分の口で言うつもりだ。「聞いてくれて、ありがとう。次は、先に聞いて」。');
      await K.t('元どおりになったのではない。聞き合える二人に、なりはじめた。');
    } else if (E === 'time'){
      await K.scene('street', { amb: 'night', bgm: 'finale' }); K.chip('川ぞいの道', '次の金曜の夜');
      await K.n('次の金曜。千尋と遥は、川ぞいを並んで歩いた。茜屋には、寄らなかった。');
      await K.say('haruka', 'c', '金曜のごはん、また、行ける？');
      await K.me('月に一回から、でもいい？ 毎週は、まだ、むずかしい。');
      await K.say('haruka', 'n', 'うん。月に一回。……待ってる、って言うと、重い？');
      await K.me('重い。でも、うれしい。');
      K.hide();
      await K.t(send === 'none' ? '湊くんからは、まだ何も聞いていない。' + (why ? '' : 'どうして私だけ、の答えは、まだ分からない。聞く日を、私は選べる。') : (send === 'meet' ? '日曜に受け取った湊くんの手紙は、' : '湊くんの文は、') + 'かばんの中にある。読むたびに、引っかかる所がある。それを、いつか本人に言えるだろうか。「『でも』のない文を、もう一度ください」と。');
      await K.t('赦すことと、すぐに元の距離へ戻ることは、ちがう。時間は、敵ではない。');
    } else {
      await K.scene('street', { amb: 'night', bgm: 'finale' }); K.chip('駅前の道', '次の金曜の夜');
      await K.n('次の金曜。千尋は、真帆と歩いていた。夜勤明けの真帆は、コンビニの肉まんを半分くれた。');
      await K.say('maho', 'n', 'で、教会は？ やめんの？');
      await K.me('やめない。礼拝には行く。あの集まりからは、しばらく離れる。');
      await K.say('maho', 's', 'ふうん。離れるのと、切るのは、ちがうもんね。');
      K.hide();
      await K.n(yui === 'stay' ? 'スマホが光る。結さんから。「来週も、行ってみます。となり、空いてますか」' : '遥からは、約束どおり、何も来ない。日曜に目が合うと、小さく会釈をする。それだけが、続いている。');
      await K.t(why ? 'どうして私だけ、の答えは、もう知っている。知っていても、今は、近づけない。それでいい、と祈りの中で思えた。' : 'どうして私だけ、の答えは、まだ分からない。聞いていないからだ。聞く日を、私は選べる。');
      await K.t('扉は、閉めていない。今は開けられない、と伝えてある。主は、離れているあいだも、両方を養ってくださる。');
    }

    /* ---- わっか写真店 ---- */
    await K.scene('shop', { amb: 'night', bgm: 'finale' }); K.chip('灯町駅　わっか写真店', '');
    await K.n('改札の横の、小さな写真店。店番は、今日も、土星にのったうさぎだ。');
    K.layer.append(el('div', { class: 'cookbig', html: K.art.cook(shot === 'none' ? 'write' : 'joy') }));
    if (shot === 'none'){
      await K.voice('クック', '今日は、写真を撮らなかったんだね。それなら、これをどうぞ。絵はがきだよ。');
      await K.card({ id: 'fin.card', tag: 'わっか写真店より', title: '小皿の「れ」', html: '<img class="pcard" src="' + K.img('ph_card_re') + '" alt="小皿にのった小さなオムレツ。ケチャップで「れ」と書いてある絵はがき"><p>写真は、枠の中を残すもの。絵はがきは、枠の外へ送るもの。</p>', btn: '受け取る' });
      await K.voice('クック', 'だれに出すかは、きみが決めてね。');
    } else {
      await K.voice('クック', shot === 'timer' ? '走りこんだ人が、すこしぶれてるね。いい写真だよ。枠の中に、撮った人がいる。' : 'よく撮れているね。写っていない人が、ひとりいる。シャッターを押した人だ。');
      await K.voice('クック', 'ぼくもね、セルフタイマーに、いつも間に合わないんだ。だから、お客さんの写真の外にいる人のことが、気になる。');
    }
    K.$$('.cookbig').forEach(n => n.remove());
    await K.n('店を出ると、ホームに電車が入ってくる。');
    await K.t('写真の外にいた君へ。——それは、遥であり、結さんであり、先週の私だった。');
    K.store().fin = E; K.save();
  } catch(e){ K.$$('.cookbig').forEach(n => n.remove()); if (e && e.abort){ K.dead = false; K.tidy(); K.map(); return; } K.T.errors.push('finale: ' + (e && e.stack || e)); console.error(e); K.tidy(); K.map(); return; }
  K._trk = 0; window.kTrack && window.kTrack('game/yohaku4/end');
  K.tidy(); K.finaleEnd(E);
};
K.finaleEnd = function(E){
  const root = el('div', { class: 'fin' });
  root.append(el('p', { class: 'ftag', text: '終章　' + END[E] }), el('h1', { text: '写真の外にいた君へ' }));
  const v = el('div', { class: 'verse' }, el('div', { class: 'ref', text: 'ヘブル人への手紙 13章12節' }), el('p', { class: 'vt', html: '<b>12</b>　それでイエスも、ご自分の血によって民を聖なるものとするために、門の外で苦しみを受けられました。' }), el('div', { class: 'src', text: '聖書 新改訳2017 ©2017 新日本聖書刊行会' }),
    el('p', { class: 'gist', html: '<b>エペソ 2章13節（要旨）</b>　遠く離れていた者が、キリストの血によって、近い者とされた。' }));
  root.append(v);
  root.append(el('p', { text: '主イエスは、都の門の外、だれの集合写真にも入らない場所で、十字架にかかられました。枠の外にいた私たちを、神の家族の中に迎えるためです。' }),
    el('p', { text: '外にいるさみしさを知っておられる方が、あなたの戸口にも立っておられます。そして、あなたを、だれかの戸口へ送り出されます。' }),
    el('div', { class: 'q' }, el('span', { class: 'tag', text: '最後の問い' }), el('p', { text: '今週、あなたの「写真」の外にいるのは、だれでしょう。その人に、どんなひと言を、どんな順番でかけますか。' })),
    el('p', { class: 'note', text: E === 'reconcile' ? 'この結末では、千尋と遥は、もう一度歩きはじめました。ほかの道では、時間をかける結末、距離をたもつ結末があります。どの道にも、続きがあります。' : E === 'time' ? 'この結末では、二人は時間をかけることを選びました。赦しと、信頼の回復は、同じ速さでは進みません。ほかの道にも、それぞれの続きがあります。' : 'この結末では、千尋は距離をたもつことを選びました。離れることは、愛を捨てることではありません。ほかの道にも、それぞれの続きがあります。' }));
  const row = el('div', { class: 'row col' });
  row.append(el('button', { class: 'btn', 'data-act': 'map', on: { click: () => K.map() } }, '路線図へ', el('small', { text: 'ひと駅戻って、別の道を見る' })));
  if (K.mode === 'solo') row.append(el('button', { class: 'btn ghost', 'data-act': 'shop', on: { click: () => K.cookShop() } }, 'わっか写真店へ'));
  row.append(el('button', { class: 'btn ghost', 'data-act': 'title', on: { click: () => K.title() } }, '題字へ'));
  root.append(row, el('p', { class: 'note', text: '音楽について：この物語の曲には、終章まで「レ」の音がひとつもありません。入りきらなかった一文字が、最後に戻ってきます。' }));
  K.screen(root, 'fins'); K.audio.bgm('finale');
};
})();
