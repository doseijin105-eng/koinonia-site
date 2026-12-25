/* 第2話 答えを言うまでの七秒 ― 聖書を開く会の司会(ルカ24:13-35)
   遊び:始める前の一言 → 問いの札を三つ並べる → 問いのあと、沈黙を一秒ずつ進める(待つ／自分で答える／奏を指名する)
        → 奏の席から同じ時間 → 一言だけ言い直す
   持ち越す事実:megumiWait 恵が待つと約束 / kanadeSpoke 奏が質問できた / qAnswer 質問への応じ方 / qPromise 「調べて返す」の約束 */
'use strict';
(function () {
  const K = window.K;
  const room = (f, x) => Object.assign(K.room1(f), { tags: ['N1', 'N3', 'W', 'S2'].concat(f.tag && f.chair ? [f.chair] : []), props: K.baseProps().concat([{ t: 'minutes', x: 3.6, y: 3.3 }]), banana: K.BANANA[2] }, x || {});
  const QS = [
    { id: 'o1', k: '観察', t: '二人は、どんな様子で歩いていましたか' }, { id: 'o2', k: '観察', t: 'イエスは二人に、何をたずねておられますか' },
    { id: 'i1', k: '解釈', t: 'なぜイエスは、すぐに名のられなかったのでしょう' }, { id: 'a1', k: '適用', t: '合宿に来る人は、どんな道を歩いてくるでしょう' },
    { id: 'l1', k: '誘導', t: '結局、イエスさまはいつも一緒にいてくださる、ということですよね？' }, { id: 'c1', k: '知識', t: 'エマオは、エルサレムからどのくらい離れていますか' }];

  K.EP[2] = {
    A: async function () {
      const S = K.S, f = S.f, V = S.variant;
      ['megumiWait', 'kanadeSpoke', 'qAnswer', 'qPromise', 'concluded', 'kanadeCalled', 'redo2'].forEach(k => delete f[k]);
      K.audio.bgm('room'); K.hud({ title: '第2話 ' + K.EPS[2].left, clock: '16:20' }); K.room(room(f));
      if (f.draft === 'blank') {
        await K.say('megumi', 'o', 'あら、航くんも名札ケースを頼んだの？ 私も昨日……'); await K.say('wataru', 'w', '……取り消しの電話、してきます');
        await K.n('仮の担当表には、だれが決めるのかを書いていなかった。'); K.note('記録', '名札ケースの二重注文(寸前で取り消し)。仮の表に、決める人と期限がなかった');
      }
      if (f.consent === 'late') { await K.msg('凛(水曜の夜)', V === 'A' ? '受付は、できれば半分にしてほしいです。それと、音響をやってみたいです。言ってもいいと言われたので、書きました。' : '受付は続けたいです。会計補助だけ、外していただけたら。言ってもいいと言われたので、書きました。'); K.note('同意', '凛：' + (V === 'A' ? '受付は半分に。音響に挑戦したい' : '受付は続けたい。会計補助は手放したい') + '(水曜に本人から)'); }
      if (f.tag === 'late') { await K.n('奏の席に、名札が立っている。金曜の夜に、あなたが書いた。'); K.note('記録', '奏の名札を用意した(先週の約束)'); }
      await K.n('準備会のはじめの15分は、聖書を開く。今日は、合宿の主題にした箇所。\nルカの福音書24章、エマオへの道。司会は、あなた。');
      await K.observe({
        id: 'e2obs', q: '始める前に、机の上を見る', done: '聖書を開く', spots: [
          { id: 'bib', label: '開いた聖書', title: 'ルカの福音書 24章13〜35節', x: 3.25, y: 3.0, z: 0.8, body: '二人の弟子が、エルサレムからエマオへ歩いている。イエスが近づいて、ともに歩かれる。けれど二人には、それがイエスだと分からない(16節)。<br><br><b>見えたこと</b>　イエスは二人に、まず問いかけておられる(17節、19節)。' },
          { id: 'meg', label: '恵さんの聖書', title: '恵さんの聖書', x: 2.2, y: 3.1, z: 0.8, body: '付箋でいっぱいの聖書。答えを、たくさん知っている人だ。<br><br><b>見えたこと</b>　先週、あなたが問いを出すたびに、最初に答えたのは恵さんだった。二秒もかからなかった。' },
          { id: 'kan', label: '奏のノート', title: '奏のノート', x: { S3: 4.3, N2: 3.55, E: 5.0 }[f.chair] || 4.3, y: { S3: 3.55, N2: 2.5, E: 3.0 }[f.chair] || 3.5, z: 0.8, body: '鉛筆で、小さく、文がひとつ。その下に、消した跡。<br><br><b>見えたこと</b>　何かを書いて、消している。何を書いたのかは、ここからは読めない。' },
          K.bananaSpot(2, '窓ぎわに、バナナが二房。先週より増えている。<br>だれも、心当たりがないと言う。')]
      });
      const pre = await K.choose([{ id: 'meg', t: '恵さんに頼む', sub: '「今日は問いのあと、七つ数えてから話してもらえますか」' }, { id: 'kan', t: '奏に声をかける', sub: '「分からないことがあったら、途中で止めていいからね」' }, { id: 'no', t: 'そのまま始める' }], { id: 'e2pre', q: '始める前に、一言だけ' });
      if (pre === 'meg') { await K.say('megumi', 'o', 'え、私、そんなにしゃべってる？'); await K.say('megumi', 't', '……沈黙がね、こわいのよ。だれも答えないと、司会の人がかわいそうで。うん、数えてみる'); f.megumiWait = true; K.note('記録', '恵さん：問いのあと、七つ数えてから話す'); }
      else if (pre === 'kan') { await K.say('kanade', 'o', '……はい'); f.kanadeInvite = true; }
      await K.think('どの問いを、どの順で出すか');
      const pick = await K.compose({ id: 'e2cards', q: '問いの札を三つ、出す順にえらぶ', pool: QS.map(q => ({ id: q.id, t: '【' + q.k + '】' + q.t })), min: 3, max: 3, join: '<br>↓<br>', done: 'この三つで始める' });
      let closedBy = null;
      for (let qi = 0; qi < pick.length; qi++) {
        const q = QS.find(x => x.id === pick[qi]);
        await K.me(q.t);
        if (q.id === 'l1') { await K.say('megumi', 'l', 'そうそう、それよ！'); await K.n('全員が、うなずいた。奏も、うなずいて、ノートを閉じた。'); f.concluded = true; if (!f.kanadeSpoke) closedBy = 'lead'; continue; }
        if (q.id === 'c1') { await K.n('一秒。二秒。'); await K.say('wataru', 'n', '13節に、六十スタディオンあまり、とあります。一スタディオンは百八十五メートルほどですから、十一キロくらいです'); await K.n('正解が出た。話は、そこで終わった。'); continue; }
        const open = !f.kanadeSpoke && !f.kanadeCalled && (q.k === '観察' || q.k === '解釈'), last = open ? 7 : 5;
        let megDone = false, stop = false;
        for (let b = 1; b <= last && !stop; b++) {
          if (b === 2 && !f.megumiWait && !megDone) {
            megDone = true;
            await K.say('megumi', 's', q.k === '適用' ? 'それはもう、不安な道よね。だから私たちが迎えるのよ' : 'それはね、信仰の目が閉じていたからよ。だからイエスさまが聖書を説き明かされたの');
            const c = await K.choose([{ id: 'open', t: '「ありがとうございます。……ほかの人は、どう読みましたか」' }, { id: 'wait', t: '「恵さん、次は少しだけ、待ってみませんか」', sub: 'みんなの前で頼む' }, { id: 'next', t: '「さすが恵さん。では次へ」' }], { id: 'e2meg' + qi });
            if (c === 'next') { stop = true; if (open) closedBy = 'megumi'; continue; }
            if (c === 'wait') { await K.say('megumi', 'm', 'あら。……ごめんなさい、またやっちゃった'); f.megumiWait = true; }
            continue;
          }
          if (b === 4 && q.k === '観察') { await K.say('wataru', 'n', q.id === 'o1' ? '17節です。二人は暗い顔つきになって、足を止めています' : '17節と19節で、二度たずねておられますね。二人に、自分の口で話させている'); continue; }
          if (b === 5 && q.k !== '観察') { await K.say('rin', 't', q.k === '適用' ? '初めての場所に行くときは……帰り道のことまで、先に調べます。帰れるかどうかが、不安で' : '……すぐに名のったら、二人は、自分の話をしなかったかもしれません'); if (!open) continue; }
          if (b === 7 && open) {
            K.reroom({ emotes: { kanade: 'dots' } });
            await K.say('kanade', 'w', S.run % 2 ? '……あの。どうして二人は、イエスさまだと分からなかったんですか。16節に、二人の目はさえぎられていた、とあります。だれが、さえぎったんですか' : '……あの。28節で、イエスさまは、もっと先へ行かれそうだった、とあります。どうしてですか。泊まるおつもりが、なかったんでしょうか');
            K.reroom({ emotes: {} }); f.kanadeSpoke = true;
            await K.think('奏の質問に、どう応じるか');
            const r = await K.choose([
              { id: 'promise', t: '「……分からない。調べて、来週返す」', sub: 'ノートに書きとめる' },
              { id: 'back', t: '「いい質問。みんなは、どう読む？」', sub: '本文にもどる' },
              { id: 'bluff', t: S.run % 2 ? '「それは、弟子たちの信仰が足りなかったからだよ」' : '「それは、二人の信仰を試すためだよ」', sub: 'その場で言い切る' },
              { id: 'park', t: '「それは今日の話から外れるから、また今度ね」' }], { id: 'e2q', q: '奏の質問に' });
            f.qAnswer = r;
            if (r === 'promise') { await K.say('kanade', 'o', '……来週まで、消さずに、とっておきます'); await K.say('megumi', 't', '真木さんでも、分からないことがあるのねえ'); f.qPromise = true; K.note('約束', '奏の質問(ルカ24章' + (S.run % 2 ? '16節' : '28節') + ')を調べて、来週返す'); }
            else if (r === 'back') { await K.say('wataru', 'n', S.run % 2 ? '16節は、さえぎられていた、と受け身で書かれていますね。だれが、とは書いていない' : '29節では、二人が、一緒に泊まってくださいと強く願ったので、イエスは中に入られた、とあります'); await K.say('rin', 't', S.run % 2 ? '31節で、二人の目が開かれるところも、受け身です' : '……招かれるのを、待っておられたんでしょうか'); await K.n('全員が、聖書に目を落としている。奏の質問で。'); }
            else if (r === 'bluff') { await K.say('megumi', 's', 'そうそう'); await K.say('kanade', 'n', '……はい'); await K.n('奏は、ノートに書いた。'); }
            else { await K.say('kanade', 'm', 'あ、すみません……'); }
            stop = true; continue;
          }
          const act = await K.beats({ id: 'e2beat', q: '「' + q.t + '」', n: b, total: last, note: '沈黙　' + b + '秒め。だれも、まだ話さない。', acts: [{ id: 'wait', t: '待つ' }, { id: 'ans', t: '自分で答える' }].concat(open ? [{ id: 'call', t: '奏を指名する' }] : []) });
          if (act === 'ans') { await K.me('つまり、こういうことだと思うんです。' + (q.k === '適用' ? '初めての人は不安だから、私たちが先に声をかけよう、と' : 'イエスさまは、二人に寄りそってくださった、と')); await K.n('うなずきが返ってきた。次の問いへ。'); stop = true; f.concluded = true; if (open) closedBy = 'lead'; }
          else if (act === 'call') { await K.me('奏は、どう思う？'); K.reroom({ emotes: { kanade: 'sweat' } }); await K.say('kanade', 'm', 'え……あ、すみません。特には……'); K.reroom({ emotes: {} }); f.kanadeCalled = true; stop = true; closedBy = 'called'; }
        }
      }
      f.closedBy = closedBy; if (!f.kanadeSpoke) f.kanadeSpoke = false; if (!f.qPromise) f.qPromise = false;
      await K.say('megumi', 's', 'はい、じゃあ本題。担当の確認ね');
      if (!f.kanadeSpoke) await K.n('奏のノートは、最後まで、開かれなかった。');
    },

    B: async function () {
      const S = K.S, f = S.f;
      K.room(room(f)); K.hud({ title: '第2話 会のあと', clock: '17:05' });
      let who = 'kanade';
      if (S.run > 1 || K.mode !== 'story') who = await K.choose([{ id: 'kanade', t: '奏の席', sub: 'ノートを開いたまま' }, { id: 'megumi', t: '恵の席', sub: '沈黙のあいだ' }], { id: 'e2seat', q: 'だれの席から、同じ時間を見る？' });
      S.seat[2] = who; await K.handPhone('経験のある人');
      if (who === 'kanade') {
        await K.toSeat('kanade');
        await K.n('ノートに、鉛筆で一文。「' + (S.run % 2 ? 'どうして、分からなかったんだろう' : 'どうして、先へ行きそうだったんだろう') + '」。\n聞いていいのか分からなくて、いちど消した。');
        const qt = S.run % 2 ? 'どうして二人は、分からなかったんですか' : 'どうして、先へ行きそうな様子だったんですか';
        if (f.kanadeSpoke) {
          await K.n('一、二、三……。数えているあいだ、自分の心臓の音がしていた。\n七つめ。だれも、口をはさまなかった。');
          await K.bubbles({ id: 'e2bub', who: '奏', q: '奏が言いかけた言葉に、さわる', lines: [{ id: 'q', t: qt, ok: true, why: '七秒、待ってもらえた' }, { id: 'k2', t: 'こんなこと聞いて、変じゃないですか', ok: false, alt: '(言わなかった)', why: '聞いたあとで、少しこわくなった' }] });
          await K.n({ promise: '「分からない。調べて、来週返す」。\n責任者でも、分からないことがある。それを、みんなの前で言っていい。\n奏は、ノートの質問に、丸をつけた。', back: '航さんと凛さんが、指で節をたどっている。\n私の質問で、みんなが聖書を見ている。', bluff: '答えは、すぐに返ってきた。ノートに書いた。\n……本文に、そう書いてあっただろうか。確かめる勇気は、なかった。', park: '「また今度」。ノートを閉じた。\n質問は、しないほうがいい場なのかもしれない。' }[f.qAnswer]);
        } else {
          await K.far(f.closedBy === 'called' ? '奏は、どう思う？' : f.closedBy === 'megumi' ? 'さすが恵さん。では次へ' : f.closedBy === 'lead' ? 'つまり、こういうことだと思うんです' : 'では、次の問いです');
          await K.bubbles({ id: 'e2bub', who: '奏', q: '奏が言いかけた言葉に、さわる', lines: [{ id: 'q', t: qt, ok: false, alt: '(ノートを閉じる)', why: { megumi: '恵さんが、もう答えを言った', lead: '司会の人が、もうまとめた', called: '急に名前を呼ばれて、頭がまっ白になった' }[f.closedBy] || '言う間が、なかった' }, { id: 'k3', t: 'みなさん、よくご存じなんですね', ok: true, why: 'それなら、言えた' }] });
          await K.n('帰りの電車で、スマホで調べてみた。よく分からなかった。\n来週は、質問を書くのを、やめておこう。');
        }
      } else {
        await K.toSeat('megumi');
        await K.n('問いが出る。だれも答えない。一秒。二秒。\n沈黙が、責任者を責めているように見える。去年までの三年間、そこに座っていたのは自分だ。');
        await K.bubbles({ id: 'e2bubm', who: '恵', q: '恵が言いかけた言葉に、さわる', lines: [{ id: 'm1', t: 'それはね、こういうことよ', ok: !f.megumiWait, alt: '(七つ、数える)', why: f.megumiWait ? '「数えてみる」と、約束した' : '助け舟のつもりだった' }, { id: 'm2', t: '沈黙が、こわいの', ok: !!f.megumiWait, alt: '(お茶をつぐ)', why: f.megumiWait ? '聞かれたから、言えた' : 'だれにも、聞かれたことがない' }] });
        await K.n(f.megumiWait ? '七つ数えるあいだに、奏ちゃんの口が、少しあいたのが見えた。\n……私が黙ると、聞こえる声があるのね。' : '答えを言うと、場がほっとする。それが、自分の役目だと思ってきた。');
      }
      await K.backSeat();
      const o = [];
      if (!f.kanadeSpoke) o.push({ id: 'kan', t: '奏に ―「さっき、何か言いかけた？ ノートに書いていたこと、よかったら聞かせて」' });
      if (f.qAnswer === 'bluff') o.push({ id: 'fix', t: '奏に ―「さっきは言い切ったけど、自信がない。調べ直して、来週返す」' });
      if (f.qAnswer === 'park') o.push({ id: 'fix', t: '奏に ―「『また今度』と言って、ごめん。あの質問、調べて来週返す」' });
      if (!f.megumiWait) o.push({ id: 'meg', t: '恵さんに ―「来週から、問いのあと七つ数えてみませんか。私も数えます」' });
      o.push({ id: 'none', t: '何も言わずに、帰る' });
      const r = await K.choose(o, { id: 'e2redo', q: '言い直せるのは、一言だけ' }); f.redo2 = r;
      if (r === 'kan') { await K.say('kanade', 'o', '……見えてましたか'); await K.say('kanade', 't', S.run % 2 ? 'これ、です。どうして分からなかったのか、って' : 'これ、です。どうして先へ行きそうだったのか、って'); await K.me('……分からない。調べて、来週返す'); f.kanadeSpoke = 'late'; f.qPromise = true; K.note('約束', '奏の質問(会のあとで聞いた)を調べて、来週返す'); }
      else if (r === 'fix') { await K.say('kanade', 'o', 'え。……はい'); await K.n('奏は少し笑った。言い切った答えを、取り下げてもらったのは、初めてだったかもしれない。'); f.qAnswer = 'fixed'; f.qPromise = true; K.note('約束', '奏の質問を調べ直して、来週返す'); }
      else if (r === 'meg') { await K.say('megumi', 'o', '私も数えるの？'); await K.say('megumi', 's', '……いいわよ。声に出して数えちゃいそうだけど'); f.megumiWait = true; K.note('記録', '恵さんと：問いのあと、七つ数える'); }
      else await K.n('集会室の電気を消す。机の上に、聖書が一冊、開いたままだった。');
    },

    recap(f) {
      const o = [];
      o.push(f.megumiWait ? '恵さんに、七つ数えてから話すよう頼んだ' : '恵さんが先に答える流れは、そのままだった');
      o.push(f.kanadeSpoke === true ? '七秒待って、奏が質問した' : f.kanadeSpoke === 'late' ? '会のあとで、奏の質問を聞いた' : '奏は質問できなかった(' + ({ megumi: '恵さんが先に答えた', lead: '自分でまとめた', called: '指名した' }[f.closedBy] || '問いが早く閉じた') + ')');
      if (f.qAnswer) o.push('質問への応じ方：' + ({ promise: '「分からない。調べて返す」', back: 'みんなで本文にもどった', bluff: 'その場で言い切った', park: '「また今度」と流した', fixed: '言い切ったあとで、取り下げて調べ直すと伝えた' }[f.qAnswer]));
      o.push(f.qPromise ? '約束：奏の質問を、来週までに調べて返す' : '「調べて返す」約束は、していない');
      return o;
    },
    views(f) {
      return [
        ['奏', f.qPromise ? '「分からない」と言ってもらえた。分からないままで、ここにいていい気がした。' : f.kanadeSpoke ? '質問は、できた。答えは……もう一度、自分でも読んでみる。' : 'ノートは閉じた。みんな、よく知っている人たちだ。'],
        ['恵', f.redo2 === 'meg' ? '来週から、七つ数える。真木さんも数えるらしい。……沈黙って、二人で数えるものだったのね。' : f.megumiWait ? '七つ数えるのは、長い。でも、数えているあいだに、ほかの人の顔が見えた。' : '答えが出ないと、会が止まるでしょ。止まらないようにするのが、年長の役目だと思うのよ。'],
        ['航', '欄外の注を読むのが好きだ。答えが一つに決まる問いなら、答えやすい。'],
        ['凛', f.concluded ? '先生がまとめてくれると、安心する。……自分で読む前に、終わるけれど。' : '沈黙のあいだ、初めて、自分で本文を読んだ。']];
    }
  };
})();
