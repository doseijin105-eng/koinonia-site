/* 第3話 そのアイデア、誰のもの？ ― 成功と、ほめられたい心(Ⅰコリント3:1-9)
   遊び:机の上を調べる → 準備会の前の10分を配る(奏に聞く/紹介文を直す/経緯を聞く/牧師に連絡/説明の練習) → 紹介文を書きかえる
        → 一週間後の説明の場面 → 祈りの言葉を組む → 奏の席 → 一言だけ言い直す
   持ち越す事実:asked3 本人に聞いた / nameOK 名前を出してよい / credit 紹介文の書き方 / kanadeExplain 奏が自分の口で説明した */
'use strict';
(function () {
  const K = window.K;
  const room = (f, x) => Object.assign(K.room1(f), { tags: ['N1', 'N3', 'W', 'S2'].concat(f.chair ? [f.chair] : []), props: K.baseProps().concat([{ t: 'memo', x: 3.7, y: 3.3, z: 0.73 }]), banana: K.BANANA[3] }, x || {});
  const BY = ['責任者・真木さんの発案', '奏さんの発案', '準備会で生まれた案', '新しく加わったメンバーの提案から'], CR = ['self', 'kanade', 'team', 'new'];

  K.EP[3] = {
    A: async function () {
      const S = K.S, f = S.f, odd = S.run % 2 === 1;
      ['asked3', 'nameOK', 'credit', 'kanadeExplain', 'megumiWhy', 'forced3', 'prayer3', 'redo3'].forEach(k => delete f[k]);
      K.audio.bgm('room'); K.hud({ title: '第3話 ' + K.EPS[3].left, clock: '16:35' }); K.room(room(f));
      await K.n('先週の準備会の終わりに、奏が小さな声で出した案が、採用された。\n受付を「関所」にしない。机は入口の正面ではなく横に置いて、先に中へ入ってもらう。名前を聞くのは、お茶を渡してから。');
      await K.msg('篠宮牧師', '真木さん発案の「玄関受付」、灯町教会でも評判です。合同のしおりで紹介しましょう。恵さんが紹介文を下書きしてくれました。来週の準備会で10分、説明もお願いします。');
      await K.t('「真木さん発案の」');
      await K.observe({
        id: 'e3obs', q: '机の上を見る', done: '準備会の前の10分へ', spots: [
          { id: 'draft', label: 'しおりの下書き', title: 'しおりの下書き(恵さん)', x: 3.25, y: 3.0, z: 0.8, body: '<b>玄関受付</b> ― 責任者・真木さんの発案。初めての人をあたたかく迎えます。<br><br><b>見えたこと</b>　奏の名前は、どこにもない。印刷は木曜。' },
          { id: 'sketch', label: '奏のスケッチ', title: '配った資料の裏の、鉛筆の図', x: 3.7, y: 3.3, z: 0.8, body: '入口 →(まず中へ)→ お茶 → 名前。<br><span class="hand">すみに小さく「カフェでは、注文より先に席へ」。</span><br><br><b>見えたこと</b>　先週、奏が帰りぎわに、あなたに渡した紙だ。' },
          { id: 'pastor', label: '牧師からの連絡', title: '篠宮牧師からの連絡', x: 3.95, y: 3.5, z: 0.8, body: '「来週の準備会で10分、説明をお願いします」。<br><br><b>見えたこと</b>　頼まれているのは、あなた。奏がどうしたいかは、まだだれも聞いていない。' },
          K.bananaSpot(3, 'ホワイトボードの受けに、バナナが三房。<br>恵さんは「私じゃないわよ」と言う。')]
      });
      await K.think('準備会の前の10分を、何に使うか');
      const acts = await K.timeline({
        id: 'e3time', q: '準備会が始まるまで10分。何に使う？', budget: 10, minPick: 1, acts: [
          { id: 'ask', t: '奏に聞く', min: 4, sub: '名前を出してよいか。説明は、だれがするか' },
          { id: 'edit', t: '紹介文を直す', min: 3, sub: '恵さんの下書きに手を入れる' },
          { id: 'meg', t: '恵さんに経緯を聞く', min: 3, sub: 'なぜ「真木さん発案」になったのか' },
          { id: 'pas', t: '牧師に連絡する', min: 2, sub: '「説明は、発案した本人に」' },
          { id: 'reh', t: '奏の説明の練習に付き合う', min: 4, sub: '聞き役になる', need: ['ask'], needMsg: '先に「奏に聞く」' }]
      });
      const did = id => acts.includes(id), before = (a, b) => did(a) && (!did(b) || acts.indexOf(a) < acts.indexOf(b));
      f.asked3 = did('ask'); f.credit = 'self'; f.nameOK = !odd; f.megumiWhy = did('meg'); const wantsExplain = true;
      for (const id of acts) {
        if (id === 'ask') {
          await K.me('この案、しおりで紹介される。奏の名前を出してもいい？ それと、来週の説明、奏がする？');
          if (odd) { await K.say('kanade', 'w', '名前は……しおりには、出さないでほしいです。来てひと月の私の名前がのったら、変に思う方もいるかもしれないので'); await K.say('kanade', 't', 'でも、説明は……。となりに、だれかいてくれるなら。やってみたい、です'); }
          else { await K.say('kanade', 's', '名前、出していただけるなら、うれしいです。親に見せたいので'); await K.say('kanade', 'w', '説明は……ひとりでは、こわいです。となりに、だれかいてくれるなら'); }
          K.note('同意', '奏：名前は' + (odd ? 'しおりに出さない' : 'しおりに出してよい') + '。説明は、となりに人がいれば自分でしたい(本人に確認)');
        } else if (id === 'edit') {
          const v = await K.edit({ id: 'e3edit', q: '紹介文を、どう書く？', head: '合同しおり・紹介文', parts: ['玄関受付 ― ', { id: 'by', opts: BY }, '。', { id: 'tail', opts: ['初めての人をあたたかく迎えます', '受付を「関所」にしない工夫です', 'カフェでの接客の経験から生まれました'] }, '。'], done: 'これで印刷に回す' });
          f.credit = CR[v.by];
          if (f.credit === 'kanade' && !before('ask', 'edit')) await K.t('奏に聞く前に、名前を入れた。喜んでくれる、と思う');
        } else if (id === 'meg') {
          await K.me('恵さん、紹介文のこと。どうして私の発案に？');
          await K.say('megumi', 'o', 'え、だめだった？'); await K.say('megumi', 't', 'だって奏ちゃん、来たばかりでしょう。名前を出したら、かえって困るかと思って。責任者の名前のほうが、灯町の人にも通りがいいし');
          await K.say('megumi', 'n', '……本人には、聞いてないわね。そういえば');
        } else if (id === 'pas') {
          await K.n('牧師に返信した。「説明は、発案した本人にお願いしたいと思います」。');
          await K.msg('篠宮牧師', 'それはいい。では奏さんに10分、お願いしましょう。');
          if (!before('ask', 'pas')) { f.forced3 = true; await K.t('送ってから、気づいた。奏には、まだ何も聞いていない'); }
        } else if (id === 'reh') {
          await K.n('集会室のすみで、奏がスケッチを持って立つ。あなたは椅子に座って、聞くだけ。');
          await K.say('kanade', 't', '入口の正面に机があると……人は、そこで止まります。うしろの人は、外で待つことになります'); await K.me('それは、どこで気づいたの？');
          await K.say('kanade', 's', 'アルバイト先です。レジが入口にあったころ、雨の日は、お客さんが外に並んでいたので');
        }
      }
      if (f.forced3 && !did('ask')) { await K.msg('奏(その夜)', 'すみません。来週の説明、牧師先生からご連絡をいただいたのですが、やっぱり真木さんにお願いできますか。'); f.kanadeExplain = false; }
      else f.kanadeExplain = did('ask') && wantsExplain && (did('reh') || did('pas'));
      if (did('ask') && !f.kanadeExplain) await K.t('聞くだけ聞いて、説明の場を用意する時間は、なかった');
      if (!did('edit')) await K.n('紹介文は、恵さんの下書きのまま、印刷に回った。');

      /* 一週間後 */
      await K.banner('一週間後 ― 説明の10分', '', 1500); K.hud({ clock: '16:40' });
      if (f.kanadeExplain) {
        K.reroom({ emotes: { kanade: 'note' } });
        await K.n('ホワイトボードに、スケッチが貼ってある。奏が立って、話している。となりに、あなた。口は出さない。');
        await K.say('kanade', 'd', '……なので、名前を聞くのは、お茶を渡したあとにしたいんです');
        await K.say('wataru', 'n', '受付で参加費を受け取るのは、どの時点になりますか'); await K.say('kanade', 't', 'あ……そこは、考えていませんでした。航さん、一緒に考えていただけますか');
        await K.say('megumi', 'l', '奏ちゃん、すごいじゃない！ 今年の合宿は、奏ちゃんのおかげね'); K.reroom({ emotes: {} });
        await K.t('うれしい。……はずなのに、胸の奥が、少しだけ、ちくりとする');
        K.note('記録', '「玄関受付」の配置図は、奏が自分で説明した');
      } else {
        await K.n('ホワイトボードの前に立って、あなたが説明した。分かりやすい、と言われた。');
        await K.say('megumi', 'l', 'さすが真木さん！'); await K.n('奏は自分の席で、笑って、うなずいていた。');
        await K.t(f.credit === 'self' ? '「さすが」と言われた。訂正は、しなかった' : '説明しながら、何度か奏のほうを見た。奏は、メモをとっていた');
      }
      f.prayer3 = await K.compose({ id: 'e3pray', q: 'その夜の祈り。いまの心に近い言葉を、えらんで並べる(一つでも)', min: 1, max: 3, done: 'アーメン', pool: [{ id: 'p1', t: '主よ、ほめられたかったです。' }, { id: 'p2', t: '訂正しないほうが、楽でした。' }, { id: 'p3', t: '奏が用いられることを、喜べるようにしてください。' }, { id: 'p4', t: '成長させてくださるのは、あなたです。' }, { id: 'p5', t: 'いまは、まだ言葉になりません。' }] });
      await K.n(f.prayer3.length === 1 && f.prayer3[0] === 'p5' ? '言葉にならないまま、しばらく座っていた。それも、祈りだった。' : '言葉にすると、握っていた手が、少しだけひらいた。');
    },

    B: async function () {
      const S = K.S, f = S.f, odd = S.run % 2 === 1;
      K.room(room(f)); K.hud({ title: '第3話 しおりが刷り上がった日', clock: '12:10' });
      S.seat[3] = 'kanade'; await K.handPhone('経験のある人');
      await K.toSeat('kanade');
      await K.n('ある日曜、礼拝のあと。刷り上がった合同しおりが、配られた。\n「玄関受付」のページを開く。');
      const txt = { self: '責任者・真木さんの発案', kanade: '奏さんの発案', team: '準備会で生まれた案', new: '新しく加わったメンバーの提案から' }[f.credit];
      await K.card('合同しおり', '<b>玄関受付</b> ― ' + txt + '。');
      const okName = f.credit !== 'kanade' || f.nameOK, L = [];
      if (f.credit === 'self') L.push({ id: 'b1', t: 'それ、私が描いた図です', ok: false, alt: '(しおりを閉じる)', why: '言えば、手柄をほしがる人に見える' }, { id: 'b2', t: '真木さんの名前のほうが、きっといいんです', ok: true, why: '自分に、そう言い聞かせた' });
      else if (f.credit === 'kanade') L.push({ id: 'b1', t: okName ? '名前、のってる……' : '名前は、出さないでほしかったです', ok: okName, alt: '(笑ってごまかす)', why: okName ? (f.asked3 ? '聞かれて、自分でそう決めた' : '聞かれてはいない。でも、うれしかった') : (f.asked3 ? '出さないでほしいと、伝えたはずだった' : '聞かれなかった。もう刷ってある') }, { id: 'b2', t: 'あなたが奏さん？ と、三人に聞かれました', ok: f.asked3, alt: '……', why: f.asked3 ? '困ったら言って、と言われていた' : '言っていいのか、分からない' });
      else L.push({ id: 'b1', t: 'これなら、だれも変に思わない', ok: true, why: f.asked3 ? '名前のことを、先に聞いてもらえた' : '名前がないことに、ほっとした。……半分は' }, { id: 'b2', t: '図のこと、覚えていてくれたんですね', ok: f.asked3, alt: '(しおりを鞄にしまう)', why: f.asked3 ? '「奏の案だ」と、真木さんは知っている' : 'だれの案か、もう分からなくなっているかもしれない' });
      L.push({ id: 'b3', t: f.kanadeExplain ? '説明、もう一度やってみたいです' : '私にも、説明できたでしょうか', ok: !!f.kanadeExplain, alt: '(スケッチをノートにはさむ)', why: f.kanadeExplain ? '一度、最後まで話せたから' : '試す場は、なかった' });
      await K.bubbles({ id: 'e3bub', who: '奏', q: '奏が言いかけた言葉に、さわる', lines: L });
      await K.backSeat();
      const o = [];
      if (!f.asked3) o.push({ id: 'ask', t: '奏に ―「紹介文、勝手に決めてごめん。名前のこと、いまからでも聞かせて」' });
      if (f.asked3 && !f.kanadeExplain) o.push({ id: 'slot', t: '奏に ―「説明の場を作れなくて、ごめん。次の準備会の最後の5分、奏から補足してほしい」' });
      if (f.credit === 'self') o.push({ id: 'pas', t: '牧師に ―「玄関受付は、私の発案ではありません。訂正をお願いします」' });
      o.push({ id: 'meg', t: '恵さんに ―「紹介文は、出す前に本人に見せるようにしましょう」' }, { id: 'none', t: '何も言わずに、帰る' });
      const r = await K.choose(o, { id: 'e3redo', q: '言い直せるのは、一言だけ' }); f.redo3 = r;
      if (r === 'ask') { await K.say('kanade', 'o', 'あ……いえ'); await K.say('kanade', 't', odd ? '名前は、出なくていいんです。でも、あの図は……合宿の日、受付の人には、私から説明させてください' : '名前、次に出るときは、のせてもらえたら。それと、合宿の日、受付の人には、私から説明させてください'); f.asked3 = 'late'; f.kanadeExplain = true; K.note('同意', '奏：紹介のしかたを、あとから本人に確認した。受付への説明は奏がする'); await K.n('しおりは、もう刷り直せない。けれど、次の準備会で、奏は初めて、自分の図を自分で説明した。'); }
      else if (r === 'slot') { await K.say('kanade', 's', '……はい。5分なら。レジの引き継ぎも、いつも5分なので'); f.kanadeExplain = true; K.note('記録', '配置図の補足を、奏が自分で説明した'); }
      else if (r === 'pas') { await K.msg('篠宮牧師', 'そうでしたか。知らせてくれて、ありがとう。次の週報で訂正します。'); f.credit = f.nameOK && f.asked3 ? 'kanade' : 'new'; K.note('記録', '紹介文の発案者を訂正した'); }
      else if (r === 'meg') { await K.say('megumi', 't', 'そうね。よかれと思って、が、私は多いのよね'); f.megumi3 = true; }
      else await K.n('しおりを鞄に入れる。表紙には、合宿のテーマが刷ってあった。');
    },

    recap(f) {
      const o = [];
      o.push(f.asked3 === true ? '名前を出すか、だれが説明するかを、先に奏に聞いた' : f.asked3 === 'late' ? '刷り上がったあとで、奏に聞いた' : '奏には、聞かなかった');
      o.push('紹介文：「' + ({ self: '責任者・真木さんの発案', kanade: '奏さんの発案', team: '準備会で生まれた案', new: '新しく加わったメンバーの提案から' }[f.credit]) + '」' + (f.redo3 === 'pas' ? '(刷り上がったあとで、訂正を頼んだ)' : ''));
      o.push(f.kanadeExplain ? '説明は、奏が自分の口でした' : '説明は、自分がした');
      if (f.forced3) o.push('奏に聞く前に、牧師に「本人に説明させたい」と伝えた');
      return o;
    },
    views(f) {
      return [
        ['奏', f.kanadeExplain ? '声がふるえた。でも、最後まで話せた。航さんの質問には答えられなかった。それも、言えた。' : f.credit === 'self' ? 'あの図は、真木さんの案になった。そのほうが、うまくいくのだと思う。' : f.credit === 'kanade' && !f.nameOK && f.redo3 !== 'pas' ? '名前が、のっていた。のせないでほしかった、とは、もう言えない。' : f.credit === 'kanade' ? '私の案だと、書いてあった。図の説明は、真木さんのほうが上手だった。' : 'しおりに、私の名前はない。ほっとしたような、少しさびしいような。図の説明は、真木さんのほうが上手だった。'],
        ['恵', f.megumiWhy || f.megumi3 ? '本人に聞いてなかったわね。困るだろうと、私が決めていた。' : '責任者の名前で出したほうが、話が早いのよ。奏ちゃんのためにも。'],
        ['航', f.kanadeExplain ? '参加費の受け取りを、一緒に考えてほしいと言われた。頼られるのは、悪くない。' : '説明は分かりやすかった。参加費をどこで受け取るのかは、聞きそびれた。'],
        ['篠宮牧師', f.credit === 'self' ? '真木さんはよくやっている。来年も、責任者を頼みたい。' : f.credit === 'team' ? '準備会で生まれた案、か。最初に言い出したのは、だれだったのだろう。' : 'だれの案かを、正しく知らせてもらった。こういうことは、あとから効いてくる。']];
    }
  };
})();
