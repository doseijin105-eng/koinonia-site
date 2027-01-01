/* 第8駅 灯町「シャッターを押す人」 視点:千尋 次の日曜 12:20 教会の集会室
   遊び: カメラの枠を動かす・一歩さがる・枠の中の人に聞く → 撮る／セルフタイマー／撮らずに食べる
   持ち越し: shot(shot/timer/none) yui(stay/pushed/left) asked inside post → 終章 */
(function(){
'use strict';
const PEOPLE = [
  { id: 'yui', x: 140, y: 240, w: 150, h: 470, label: '戸口の人', tag: '戸口の人', where: '左の戸口。紺のコートを着て、かばんを持っている' },
  { id: 'minato', x: 560, y: 240, w: 160, h: 480, label: '湊', where: '掲示板の前。椅子を運んでいる' },
  { id: 'group', x: 930, y: 300, w: 720, h: 300, label: '日向たち', where: 'まんなかのテーブル。朔、帆花、日向、岳先輩' },
  { id: 'haruka', x: 1730, y: 240, w: 160, h: 480, label: '遥', where: 'テーブルの右。お盆にお茶をのせている' },
  { id: 'satomi', x: 1935, y: 250, w: 150, h: 470, label: '里見さん', where: '右のピアノのそば。楽譜を閉じている' }
];
K.EP[8] = async function(){
  const F = { shot: 'none', yui: 'left', asked: 0, inside: [], post: 'no', swap: false };
  const path = K.flag(7, 'path', 'later'), sent = K.flag(7, 'sent', true), custom = K.flag(6, 'custom', false), to = K.flag(4, 'to', 'none'), away = !sent || path === 'distance';
  await K.scene('church_day', { amb: 'hall', bgm: 'akane' }); K.chip('灯町教会 集会室', '次の日曜 12:20');
  await K.n('次の日曜。礼拝のあとは、月に一度の、持ちよりの昼食会だ。');
  await K.n(away ? '千尋は、礼拝だけ出て帰るつもりだった。出口で、日向に呼びとめられた。' : '千尋は、集会室のすみで、紙コップを並べていた。日向が、まっすぐ歩いてくる。');
  await K.voice('日向', '千尋さん。……先週は、ごめんなさい。「全員集合」って書いたの、私です。あのとき店にいた全員、のつもりでした。千尋さんがどう読むか、考えてなかった。');
  if (to === 'peers') await K.voice('日向', '帆花から聞いて、ずっと言わなきゃと思ってて……。直接聞きに来てくれたら、って思ったけど、それは私が行くべきでした。');
  K.gain('chihiro', ['f_means']);
  await K.voice('日向', 'それで、その……今日の写真、千尋さんに撮ってもらえませんか。だれを入れるか、千尋さんに決めてほしくて。' + (away ? 'いやなら、ほんとうに、断ってください。' : ''));
  await K.t('カメラを渡された。先週、枠の外にいた私が、今日は、枠を決める。');
  if (custom) await K.n('壁に、新しい貼り紙があった。「集まるときは、その日いた全員に声を。行くかどうかは、本人が決める」。湊くんの字だ。');

  const asked = {}; let st = { fx: 880, zoom: 0 }, talked = {}, res;
  const HINT = ['カメラの枠は、部屋の一部しか写さないよ。左右の矢印で、枠を動かせる。', '部屋のはしっこにも、人がいるね。戸口と、ピアノのそば。枠の中に入れると、声をかけられる。', '「一歩さがる」と、枠が広くなる。枠の中の人をたたくと、写っていいか聞けるよ。撮らない、という道もある。'];
  for (;;){
    res = await K.finder({ src: 'ph_hall', W: 2400, H: 900, people: PEOPLE, state: st, asked, paw: 8, title: 'カメラ', lead: '枠を動かす。人をたたくと、声をかけられる。',
      say: Object.keys(talked).length ? '次は、だれに聞こう。それとも、もう撮る？' : '枠の中には、テーブルの四人。……部屋には、ほかにも人がいる。',
      hints: HINT,
      onFrame(Z, ins, S){ if (ins.includes('yui') && !talked.yui) Z.say('戸口に、紺のコートの人。もう、帰るところらしい。'); else if (S.zoom === 2) Z.say('いちばん後ろまでさがると、部屋のぜんぶが入る。——撮る私だけが、入らない。'); },
      autoStep(){ const plan = K.T.want('s8.plan', 'askall'), order = plan === 'askall' ? ['yui', 'satomi', 'haruka', 'minato', 'group'] : plan === 'none' || plan === 'quick' ? [] : ['group'];
        const nx = order.find(id => !talked[id]); if (nx) return { act: 'talk', id: nx, zoom: 2, fx: 0 };
        return { act: K.T.want('s8.act', plan === 'none' ? 'none' : plan === 'quick' ? 'shot' : 'timer'), zoom: plan === 'quick' ? 0 : 2, fx: plan === 'quick' ? 880 : 0 }; } });
    st = { fx: res.fx, zoom: res.zoom };
    if (res.act !== 'talk') break;
    const id = res.id; talked[id] = 1;
    if (id === 'yui'){
      await K.me('あの。よかったら、一緒に食べていきませんか。');
      await K.voice('戸口の人', '……いいんですか。先週も来たんですけど、どこに座ればいいのか、分からなくて。');
      await K.voice('戸口の人', '結、といいます。');
      const c = await K.choose([{ t: '「写真は、入っても入らなくても。ごはんだけでも、どうぞ」', v: 'stay' }, { t: '「さあ、みんな待ってますよ。入って入って」', v: 'pushed' }], { id: 's8.yui', who: 'chihiro', hd: '結さんに' });
      F.yui = c;
      if (c === 'stay'){ await K.voice('結', '写真は、まだ……。でも、ごはんは、いただきます。ありがとうございます。'); await K.t('「まだ」。——その言葉を、今日は聞きのがさない。'); }
      else { await K.voice('結', 'えっと……じゃあ。'); await K.t('押してしまった。彼女の足が、半歩さがったのが見えた。'); asked.yui = 1; }
    } else if (id === 'satomi'){
      await K.me('里見さん、写真、入りますか。');
      await K.say('satomi', 's', '私は、写真が苦手でね。でも、撮る係なら代わるよ。千尋ちゃんが入ったら？');
      K.hide(); F.swap = true; await K.t('入らない、という返事も、ちゃんと返事だ。');
    } else if (id === 'haruka'){
      if (away) await K.n('目が合う。遥は、小さく会釈だけした。約束どおり、それ以上は近づかない。');
      else await K.say('haruka', 'n', path === 'now' ? '……電話、ありがとう。まだ、続きがあるよね。' : path === 'third' ? '里見さんには、私からもお願いしたよ。' : 'このあと、だよね。逃げないで、待ってる。');
      await K.me('遥。写真、入る？ お盆、置いてからでいいよ。');
      await K.say('haruka', 'c', '……入って、いいの？'); await K.me('聞いてるの。決めるのは、遥。'); await K.say('haruka', 's', '……入る。ありがとう。');
      K.hide(); asked.haruka = 1;
    } else if (id === 'minato'){
      await K.me('湊くん。写真、入る？');
      await K.say('minato', 'a', '僕が撮ります。千尋さんが、入ってください。……あ、いえ。決めるのは、千尋さんですね。すみません。入れてもらえるなら、入ります。');
      K.hide(); asked.minato = 1; await K.t('決めつけかけて、言い直した。……変わろうと、しているのだ。');
    } else {
      await K.me('みんな、写真撮るよ。写りたくない人は、言ってね。アルバムにのせるかどうかは、あとで、もう一回聞く。');
      await K.voice('日向', 'はーい！'); await K.voice('帆花', '聞いてもらえると、安心しますね。');
      asked.group = 1;
    }
    F.asked = Object.keys(talked).length;
  }
  F.shot = res.act === 'shot' ? 'shot' : res.act; F.inside = res.inside; F.asked = Object.keys(talked).length;
  if (!talked.yui){ F.yui = 'left'; }
  const inY = res.inside.includes('yui') && F.yui !== 'left', names = res.inside.filter(x => x !== 'satomi' || !talked.satomi).map(x => PEOPLE.find(p => p.id === x).label.replace('戸口の人', '結さん'));
  if (F.shot === 'none'){
    await K.n('千尋は、カメラをテーブルに置いた。');
    await K.me('今日は、撮らない。冷めないうちに、食べよう。');
    await K.voice('日向', 'えっ。……はい。そうですね。食べましょう！');
    await K.t('残らない昼ごはんも、ある。写真がなくても、ここにいたことは、なくならない。');
  } else {
    if (F.shot === 'timer'){
      await K.n('カメラを、ピアノの上に置く。セルフタイマー、十秒。');
      K.audio.sfx('timer'); await K.n('千尋は走って、列のはしに入った。' + (F.swap ? '里見さんが、ファインダーの向こうで笑っている。' : ''));
      await K.t('撮る人も、枠の中に入れる。少し、工夫すれば。');
    } else {
      await K.n('千尋は、ファインダーをのぞいた。枠の中に、' + (names.length ? names.join('、') : 'だれもいないテーブル') + '。');
      await K.t('私は、写らない。今日は、それを自分で選んだ。先週とは、ちがう。');
    }
    K.audio.sfx('shutter'); await K.n('シャッターの音。');
    if (inY && F.yui === 'pushed') await K.t('枠のはしで、結さんの笑顔が、かたい。');
    const p = await K.choose([{ t: 'のせる前に、もう一度みんなに聞く', v: 'ask' }, { t: 'アルバムには、のせない', sub: '写っている人にだけ、送る', v: 'no' }, { t: 'すぐ、アルバムにのせる', v: 'post' }], { id: 's8.post', who: 'chihiro', hd: '撮った一枚を' });
    F.post = p;
    if (p === 'post'){ await K.voice('日向', 'あ、千尋さん。のせる前に、聞きませんか。……先週、私が飛ばしたところなので。'); await K.t('先週の日向と、同じことをしかけていた。枠の外にいた私でも、枠を持つと、忘れる。'); }
    if (p !== 'no'){
      await K.me('この写真、アルバムにのせてもいい？ いやな人は、言って。理由は、いらないから。');
      if (inY){ await K.voice('結', 'あの……のせるのは、まだ。ごめんなさい。'); await K.me('あやまらなくて、いいです。じゃあ、これは、写っている人にだけ送るね。'); }
      else await K.n('だれも、手をあげなかった。千尋は、写真にひと言そえた。「今日、ここにいた人たち。写っていない人も、いました」');
    } else await K.t('のせない写真にも、意味はある。写っている人の手もとに、あればいい。');
  }
  if (F.yui === 'left') await K.n('ふと戸口を見ると、紺のコートの人は、もういなかった。');
  else if (F.yui === 'stay') await K.n('結さんは、テーブルのはしで、ちらし寿司を食べている。帆花が、お茶をついでいる。');
  await K.t('枠は、いつも何かを外に出す。だから、枠を持つ人は、外を見る。');
  return F;
};
K.TK[8] = {
  sum: F => [{ shot: '千尋がシャッターを押した。千尋は、写っていない。自分で、そう選んだ。', timer: 'セルフタイマーで、千尋も一緒に写った。', none: '写真は撮らず、みんなで食べた。' }[F.shot],
    { stay: '戸口にいた結さんは、残って昼ごはんを食べた。', pushed: '戸口にいた結さんを、写真に入れた。笑顔は、かたかった。', left: '戸口にいた人には、声をかけなかった。気づくと、いなくなっていた。' }[F.yui], F.asked + '人に、声をかけた。'],
  q: 'あなたが「枠」を決める側に立つとき(誘う、写す、席を決める)、外にいるのはだれでしょう。',
  verse: { ref: 'ローマ人への手紙 12章15節',
    text: '<b>15</b>　喜んでいる者たちとともに喜び、泣いている者たちとともに泣きなさい。',
    gist: [['ローマ 12章9〜16節', '愛には偽りがあってはならない。兄弟愛をもって互いに愛し合い、旅人をもてなし、身分の低い人たちと交わる。自分を知恵のある者と考えてはならない。']],
    more: ['【文脈】ローマ12章は「神のあわれみによって」(1節)始まります。ここに並ぶ愛の姿は、救われるための条件ではなく、あわれみを受けた者の生き方です。', '【福音とのつながり】キリストが私たちを受け入れてくださったように、互いに受け入れ合う(15章7節・要旨)。枠の外にいた私たちを、神はご自分の民の中に迎えてくださいました。', '【当てはめの限界】「ともに喜ぶ」は、全員を同じ写真に押しこむことではありません。写りたくない人、まだ輪に入れない人の「いいえ」や「まだ」を尊重することも、愛です。'] },
  pray: '主よ。あなたは、外にいた私を迎えてくださいました。私が枠を持つとき、戸口に立つ人に、気づかせてください。',
  word: '「入っても、入らなくても。決めるのは、あなた。でも、来てくれてうれしい」',
  group: ['集会室には、枠に入りにくい人が、何人いましたか。それぞれ、なぜでしょう。', '「撮っていい？」と「のせていい？」を、分けて聞くのはなぜでしょう。', 'ローマ12章9〜16節を読んで。この昼食会で、だれが、どの言葉を生きていましたか。']
};
K.REW[8] = { key: 'shot', canon: true, ask: '12時40分。カメラを、どうするかを変える。', day: 'その日の午後',
  vars: [
    { v: 'shot', t: '千尋が撮る', next: () => ['写真の中で、みんなが笑っている。千尋は、いない。', '先週と同じ構図。でも今日は、千尋が自分で枠の外を選んだ。選んだ場所は、追い出された場所とは、ちがう。'] },
    { v: 'timer', t: 'セルフタイマーで撮る', next: () => ['写真のはしに、走りこんだ千尋が、すこしぶれて写っている。', '撮る人が入るには、十秒と、走る足が要る。全員が入るには、いつも、ひと工夫が要る。'] },
    { v: 'none', t: '撮らずに、食べる', next: () => ['アルバムには、今日の写真が一枚もない。', 'のちに、わっか写真店から絵はがきが届く。写真のない日にも、残るものがある。'] }
  ] };
K.OTHER[8] = { name: '結の、二度目の日曜', pov: '結', lead: '戸口に立っていた人の側へ。',
  run: async function(){
    const y = K.flag(8, 'yui', 'left');
    await K.scene('church_day', { amb: 'hall', bgm: 'shizuka' }); K.chip('灯町教会 戸口', '次の日曜 12:25');
    await K.n('礼拝に来るのは、二度目だ。先週は、終わったあと、どこにいればいいのか分からなくて、まっすぐ駅へ歩いた。');
    await K.n('前を行く五人づれが、坂の下の洋食屋に入っていった。楽しそうだった。同じ電車の、前のほうの席で、だれかがスマホをじっと見ていた。');
    await K.t('今日も、帰ろう。コートのボタンを、上までとめる。');
    if (y === 'stay'){ await K.n('そのとき、「よかったら」と声がした。カメラを持った人。写真は、入っても入らなくてもいい、と言う。'); await K.t('入らなくていい、と言われて、はじめて、ここにいていい気がした。'); }
    else if (y === 'pushed'){ await K.n('そのとき、「入って入って」と声がした。気づいたら、写真のはしに立っていた。'); await K.t('うれしくないわけじゃない。ただ、だれも、私の名前を、まだ知らない。'); }
    else { await K.n('集会室では、だれかがカメラをかまえている。みんな、そちらを向いている。'); await K.t('じゃまをしないように、そっと戸をしめた。'); }
    const c = await K.choose([{ t: '来週も、来てみる', v: 1 }, { t: 'まだ、分からない', v: 0 }], { id: 'o8.yui', hd: '駅までの道で' });
    await K.t(c ? '来週は、すこし早く着いてみよう。戸口ではなく、席のほうへ。' : '分からない。でも、礼拝の中で聞いた言葉は、まだ耳に残っている。');
  } };
})();
