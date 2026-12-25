/* 第4話 祈祷課題の送信ボタン ― 打ち明け話と、力の使い方(Ⅰペテロ5:1-4)　※重い話題を含む(始める前に知らせ、通過もできる)
   遊び:祈祷課題の下書きを一行ずつ仕分ける → 送信までの50分を配る(本人に聞く/自分が話したと認める/経緯を聞く/凛の話を聞く/奏への返事)
        → 航(または凛)の席 → 一言だけ言い直す。上の「安全」ボタンは、いつでも押せる(時間を使わない)
   持ち越す事実:share 航の話の扱い(asked/sent/cut/held) / owned 自分が話したと認めた / safety 凛の相談(route/secret/hold)
                 promiseKept 奏への返事(true/'late'/false) */
'use strict';
(function () {
  const K = window.K, A = K.art;
  const home = (who, x) => A.home(Object.assign({ desk: 'phone', banana: who ? null : K.BANANA[4], people: [{ who: who || 'me', x: 2.5, y: 3.25, dir: 'N', me: !!who }], empty: [{ x: 1.25, y: 2.3, dir: 'E' }], alt: (who ? '夜の部屋。机に向かう' + (who === 'rin' ? '凛' : '航') : '夜の自分の部屋。机の上でスマホが光っている') }, x || {}));
  const LINES = ['合宿の天候と、行き帰りの安全のために', '講師の先生の準備のために', '初めて参加する人が、安心して来られるように', '航くんの転職活動が守られるように(いまの職場には、まだ内緒とのこと)', '凛ちゃんが、あるスタッフとの関係で悩んでいます'];

  K.EP[4] = {
    pass(f) { f.share = 'held'; f.owned = false; f.safety = 'hold'; f.promiseKept = f.qPromise ? 'late' : false; },
    A: async function () {
      const S = K.S, f = S.f;
      ['share', 'owned', 'safety', 'promiseKept', 'rinShared', 'megumiHeld', 'redo4'].forEach(k => delete f[k]);
      f.safety = 'hold';
      const route = () => { f.safety = 'route'; K.note('記録', '凛の相談は、安全に関わること。祈祷課題にはのせない。本人の希望を聞きながら、当事者ではない相談窓口の担当につないだ'); };
      K.safe = async () => {
        if (f.safety === 'route') return K.modal('<h3>安全を優先する</h3><p>凛の話は、もう相談窓口の担当につないであります。</p>');
        const r = await K.modal('<h3>安全を優先する</h3><p>威圧や危険があるかもしれない話は、祈祷課題にも、多数決にも、のせません。本人の希望を聞きながら、当事者ではない立場の相談先につなぎます。時間は使いません。</p>', ['凛に連絡して、相談窓口につなぐ', 'とじる']);
        if (r === 0) { route(); K.toast('凛に連絡した。話を聞き、希望を確かめながら、相談窓口の担当につないだ'); }
      };
      K.audio.bgm('think'); K.scene(home(), 'dark'); K.hud({ title: '第4話 ' + K.EPS[4].left, clock: '21:10' });
      await K.n('火曜の夜。恵さんから、今週の祈祷課題の下書きが届いた。\n合同の準備グループの二十人ほどに、今夜送るという。');
      await K.msg('恵', '下書きできたよー。確認お願い！ 10時には送りたいな。');
      await K.card('今週の祈祷課題(下書き)', LINES.map((t, i) => (i + 1) + '. ' + K.esc(t)).join('<br>'), '読んだ');
      await K.t('4番。航が話してくれたことだ。……恵さんに「祈っていてほしい」と伝えたのは、私だ。\n5番は、私も知らない');
      await K.observe({
        id: 'e4obs', q: '返信する前に、机の上を見る', done: '下書きにもどる', render: hot => home(null, { hot }), spots: [
          { id: 'wat', label: '航からの連絡(先週)', title: '航からの連絡(先週の日曜)', x: 2.85, y: 2.5, z: 0.8, body: '「今日は、聞いてくださってありがとうございました。転職のことは、職場にはまだ内緒です。真木さんにだけ、お話ししました」<br><br><b>見えたこと</b>　「真木さんにだけ」。<br>そのあと恵さんに話したのは、祈ってほしかったからだ。航には、聞いていない。' },
          { id: 'note', label: 'ノート', title: 'ノート', x: 2.3, y: 2.35, z: 0.8, body: f.qPromise ? '開いたままの注解書と、ノート。奏の質問への返事は、まだ写していない。<br><br><b>見えたこと</b>　「調べて、来週返す」と言ってから、二週間たつ。' : '合宿まで、あと5週。やることの一覧が、二ページめに入った。<br><br><b>見えたこと</b>　「祈祷課題の確認」は、一覧のいちばん下に、あとから書き足してある。' },
          K.bananaSpot(4, '日曜の帰りに、恵さんに「持って帰りなさい」と渡された一本。<br>皮の黒い点が、増えてきた。')]
      });
      K.scene(home(), 'dark');
      await K.think('下書きの一行ずつを、どう扱うか');
      const tag = await K.sort({ id: 'e4sort', q: '一行ずつ、どうする？', cards: LINES.map((t, i) => ({ id: 'l' + (i + 1), t: (i + 1) + '. ' + t })), trays: [{ id: 'send', t: 'このまま送る' }, { id: 'ask', t: '本人に聞いてから' }, { id: 'cut', t: 'のせない' }], done: '仕分けた' });
      const acts = await K.timeline({
        id: 'e4time', q: '送信まで50分。何をする？(何もしなくても進めます)', budget: 50, minPick: 0, go0: '何もせず、返信する', acts: [
          { id: 'w', t: '航に電話する', min: 15, sub: 'どこまで話してよいか、本人に聞く' },
          { id: 'own', t: '自分が話したと、航に言う', min: 5, sub: '恵さんに伝えたのは私だ、と', need: ['w'], needMsg: '先に「航に電話する」' },
          { id: 'm', t: '恵さんに電話する', min: 10, sub: '4番と5番を、どこで聞いたのか' },
          { id: 'r', t: '凛に連絡する', min: 20, sub: '5番のことを、本人から聞く' }].concat(f.qPromise ? [{ id: 'q', t: '奏への返事を書く', min: 15, sub: '先々週の質問。調べたことをノートに写す' }] : [])
      });
      const did = id => acts.includes(id);
      const rinTalk = async () => {
        await K.say('rin', 'w', '……灯町の、賛美チームの年上の方なんです。夜中に何度も電話が来て。出ないと「奉仕者の自覚がない」って');
        await K.say('rin', 'h', '先週は、二人だけで「指導」をしたいから、練習のあと残るように、と。……私が、従順じゃないからだそうです');
        for (let tried = false; ;) {
          const c = await K.choose([
            { id: 'route', t: '「話してくれて、ありがとう。これは祈祷課題にのせる話じゃない。凛が悪いのでもない」', sub: '二人きりにならないようにし、当事者ではない相談窓口につなぐ' }].concat(tried ? [] : [
            { id: 'face', t: '「その人に、私から直接言ってくる」' }], [
            { id: 'secret', t: '「分かった。だれにも言わない。祈ってるね」' }]), { id: 'e4rin', q: '凛の話を聞いて' });
          if (c === 'face') { tried = true; await K.say('rin', 'o', 'やめてください！ ……私が話したって、分かってしまいます'); await K.t('私が乗りこめば、凛がいちばん危なくなる'); continue; }
          if (c === 'route') {
            await K.say('rin', 'w', '……大ごとに、なりませんか');
            await K.me('進め方は、凛の希望を聞きながら決める。ただ、「だれにも言わない」とは約束できない。凛の安全のほうが、大事だから');
            await K.n('練習のあと残らなくてよいように、まず予定を変えた。それから、教会が定めている相談窓口の担当(当事者から独立した立場の人)に、凛と一緒に連絡した。');
            route();
          } else { await K.say('rin', 'm', '……はい。ありがとうございます'); await K.n('電話を切った。凛は来週も、練習のあと、残ることになる。'); f.safety = 'secret'; }
          break;
        }
      };
      for (const id of acts) {
        if (id === 'w') {
          await K.me('祈祷課題に、航の転職のことが入っている。まだ送っていない。どこまで話していいか、聞かせてほしい');
          await K.say('wataru', 'o', '……グループに、ですか'); await K.say('wataru', 't', '恵さんが、ご存じなんですね');
          await K.say('wataru', 'n', '準備会の5人までなら。灯町の方たちには、まだ。職場の先輩のご家族が、灯町にいらっしゃるんです');
          f.share = 'asked'; K.note('同意', '航：転職の話は、準備会の5人まで(本人が決めた範囲)');
        } else if (id === 'own') {
          await K.me('恵さんに話したのは、私なんだ。祈ってほしくて。先に航に聞くべきだった。ごめん');
          await K.say('wataru', 't', '……そうでしたか'); await K.say('wataru', 'n', '言ってくださって、よかったです。話した相手を、順に数えはじめるところでした。……五人で、止まりました'); f.owned = true;
        } else if (id === 'm') {
          await K.say('megumi', 's', '4番は真木さんから聞いたじゃない。5番は、日曜に凛ちゃんが台所で、ぽろっと。「祈ってください」って言ってたわよ？');
          await K.say('megumi', 't', '……二十人に、とは、言ってなかったかも。うん。4番と5番は、今週は外しておくわね'); f.megumiHeld = true;
        } else if (id === 'r') {
          await K.me('祈祷課題の下書きに、凛のことが書いてあった。まだ送っていない。よかったら、聞かせて。言いたくなければ、言わなくていい');
          await rinTalk();
        } else if (id === 'q') {
          await K.n(S.run % 2 ? 'ノートに写す。16節は受け身で書かれていること。神がそうしておられた、と読む注解が多いこと。25節でイエスは、二人の心の鈍さにもふれておられること。31節で、同じ目が開かれること。' : 'ノートに写す。29節で二人が、一緒に泊まってくださいと強く願ったこと。主は押し入るのではなく、招きを受けて入られた、と読む人がいること。確かなのは、そのあとパンを裂かれたこと。');
          await K.n('最後に書き足した。「全部は、分かりませんでした。分かったところまで」。'); f.promiseKept = true; K.note('約束', '奏の質問に、調べて返した');
        }
      }
      /* 送信 */
      if (!did('w')) f.share = f.megumiHeld ? 'held' : tag.l4 === 'send' ? 'sent' : tag.l4 === 'cut' ? 'cut' : 'held';
      if (!did('r') && tag.l5 === 'send' && !f.megumiHeld && f.safety !== 'route') f.rinShared = 'sent';
      await K.n('午後10時。' + (f.share === 'sent' || f.rinShared === 'sent' ? '恵さんに「これでお願いします」と返した。送信の音がした。' : '恵さんに、直した下書きを返した。'));
      await K.n({ asked: '航のことは、準備会の5人あての連絡にだけ書いた。本人が決めた言葉で。', sent: '航の転職のことは、二十人の画面に届いた。', cut: '4番は、だまって消した。恵さんが知っていることを、航は知らないままだ。', held: '4番は、今週はのせない。航には、まだ聞けていない。' }[f.share]);
      if (f.rinShared === 'sent') {
        await K.msg('凛(午後11時)', '……祈祷課題、見ました。あの方も、このグループにいます。');
        await K.t('「あるスタッフ」は、あの二十人の中にいたのか');
        await K.me('凛。ごめん。よかったら、聞かせてほしい'); await rinTalk();
      } else if (!did('r') && f.safety !== 'route') await K.n('5番は、のせなかった。凛に何が起きているのかは、まだ知らない。\n(上の「安全」は、いつでも押せます)');
      if (f.qPromise && !f.promiseKept) { f.promiseKept = false; await K.n('注解書は、開いたままだ。奏への返事は、今週も書けなかった。'); }
      if (!f.qPromise) f.promiseKept = false;
    },

    B: async function () {
      const S = K.S, f = S.f; K.safe = null; K.hud({ title: '第4話 その夜', clock: '22:20' });
      const who = f.rinShared === 'sent' ? 'rin' : 'wataru'; S.seat[4] = who; await K.handPhone('経験のある人');
      await K.banner('席を替わる ― ' + (who === 'rin' ? '凛' : '航') + 'の部屋<small>この人に見えたこと、聞こえたことだけ。</small>', 'seat', 2000);
      K.audio.bgm('seat'); K.scene(home(who), 'seat'); K.hud({ title: (who === 'rin' ? '凛' : '航') + 'の席から' });
      if (who === 'rin') {
        await K.n('通知が鳴った。合同グループの、今週の祈祷課題。\n五つめに、自分の名前がある。「あるスタッフとの関係で悩んでいます」。');
        await K.n('既読の数が、増えていく。あの人も、読む。');
        await K.bubbles({ id: 'e4bub', who: '凛', q: '凛が言いかけた言葉に、さわる', lines: [{ id: 'r1', t: '消してください', ok: false, alt: '(画面を見ている)', why: 'もう、二十人に届いている' }, { id: 'r2', t: '祈ってほしいとは言いました。でも、みんなに、とは言っていません', ok: f.safety === 'route', alt: '……', why: f.safety === 'route' ? 'あとで、真木さんが聞いてくれた' : 'だれに言えばいいのか、分からない' }, { id: 'r3', t: 'こわいです', ok: f.safety === 'route', alt: '(電気を消す)', why: f.safety === 'route' ? '「凛が悪いのではない」と、言ってもらえた' : '言えば、「従順でない」ことになる気がする' }] });
      } else {
        await K.n('アパートの机。求人票と、書きかけの職務経歴書。');
        if (f.share === 'sent') {
          await K.n('通知が鳴った。合同グループの、今週の祈祷課題。\n四つめに、自分の名前。「いまの職場には、まだ内緒とのこと」。');
          await K.bubbles({ id: 'e4bub', who: '航', q: '航が言いかけた言葉に、さわる', lines: [{ id: 'w1', t: '消してもらえませんか', ok: false, alt: '(既読のまま、画面を閉じる)', why: 'もう、二十人が読んでいる' }, { id: 'w2', t: 'だれが、話したんですか', ok: !!f.owned, alt: '……', why: f.owned ? '真木さんのほうから、言ってくれた' : '聞けば、角が立つ' }, { id: 'w3', t: '祈ってくださって、ありがとうございます', ok: true, why: 'それしか、言えることがない' }] });
          await K.n('灯町には、職場の先輩のご家族がいる。月曜の朝のことを、考えた。');
        } else if (f.share === 'asked') {
          await K.far('どこまで話していいか、聞かせてほしい');
          await K.bubbles({ id: 'e4bub', who: '航', q: '航が言いかけた言葉に、さわる', lines: [{ id: 'w1', t: '準備会の5人までなら', ok: true, why: '範囲を、自分で決めていいと言われた' }, { id: 'w2', t: '職場には、まだ言っていないので', ok: true, why: '理由を、聞いてもらえた' }, { id: 'w3', t: 'だれが、恵さんに話したんですか', ok: !!f.owned, alt: '(聞かなかった)', why: f.owned ? '聞く前に、真木さんが自分から言った' : '聞けば、責めることになる' }] });
          await K.n(f.owned ? '打ち明けた話が、勝手に歩いていた。それでも、歩かせた本人が、そう言いに来た。\n次も、真木さんには話せると思う。' : '範囲は、自分で決められた。\nただ、恵さんがどこから聞いたのかは、分からないままだ。');
        } else {
          await K.n('通知が鳴った。今週の祈祷課題は、三つ。自分のことは、のっていない。');
          await K.bubbles({ id: 'e4bub', who: '航', q: '航が言いかけた言葉に、さわる', lines: [{ id: 'w1', t: '恵さん、何かご存じですか', ok: false, alt: '(聞かなかった)', why: '日曜、目が合うと、恵さんは少し気の毒そうに笑った' }, { id: 'w2', t: '真木さんにだけ、話したつもりでした', ok: false, alt: '……', why: 'だれに、何を確かめればいいのか分からない' }] });
          await K.n('話が広がっていないことを、航は知らない。\n広がりかけたことも、知らされていない。');
        }
      }
      await K.banner('自分の席にもどる', '', 1100); K.audio.bgm('think'); K.scene(home(), 'dark'); K.hud({ title: '第4話 その夜', clock: '22:40' });
      K.safe = null;
      const o = [];
      if (f.safety === 'secret') o.push({ id: 'unsecret', t: '凛に ―「『だれにも言わない』と言ったのは、まちがいだった。凛の安全のために、相談窓口の人につなぎたい」' });
      if (f.safety === 'hold') o.push({ id: 'rin', t: '凛に ―「祈祷課題のことで、気になっている。よかったら、聞かせて。課題には、のせない」' });
      if (!f.owned) o.push({ id: 'own', t: '航に ―「恵さんに話したのは、私なんだ。先に聞くべきだった。ごめん」' });
      if (f.qPromise && !f.promiseKept) o.push({ id: 'q', t: '奏に ―「質問の返事、遅れていてごめん。今週中に、ノートを渡す」' });
      o.push({ id: 'meg', t: '恵さんに ―「祈祷課題は、本人に『どこまで』を聞いてからにしましょう」' }, { id: 'none', t: '何も言わずに、寝る' });
      const r = await K.choose(o, { id: 'e4redo', q: '言い直せるのは、一言だけ' }); f.redo4 = r;
      if (r === 'unsecret' || r === 'rin') { await K.say('rin', 'w', r === 'rin' ? '……実は' : '……はい'); await K.n('凛の話を、最後まで聞いた。凛が悪いのではない、と伝えた。\n二人きりにならないように予定を変え、凛の希望を聞きながら、当事者ではない相談窓口の担当につないだ。'); f.safety = 'route'; K.note('記録', '凛の相談は、安全に関わること。本人の希望を聞きながら、当事者ではない相談窓口の担当につないだ'); }
      else if (r === 'own') { await K.say('wataru', 't', '……そうでしたか'); await K.say('wataru', 'n', f.share === 'sent' ? '正直に言ってくださって、ありがとうございます。……月曜のことは、自分で考えます' : '言ってくださって、よかったです'); f.owned = true; if (f.share === 'held' || f.share === 'cut') { f.share = 'asked'; K.note('同意', '航：転職の話は、準備会の5人まで(あとから本人に確認)'); } }
      else if (r === 'q') { await K.say('kanade', 'o', '覚えていてくださったんですね'); f.promiseKept = 'late'; K.note('約束', '奏の質問に、遅れて、謝って、返した'); }
      else if (r === 'meg') { await K.say('megumi', 't', 'そうね……。祈ってほしい、と、みんなに知らせてほしい、は、ちがうものね'); f.megumi4 = true; K.note('記録', '祈祷課題は、本人に共有の範囲を聞いてから(恵さんと確認)'); }
      else await K.n('電気を消す。スマホの画面だけが、しばらく光っていた。');
    },

    recap(f) {
      const o = [];
      o.push('航の話：' + ({ asked: '本人に聞いて、範囲を決めてもらった(準備会の5人まで)', sent: '本人に聞かないまま、二十人に送った', cut: '本人に聞かないまま、だまって消した', held: '今週はのせなかった(本人には、まだ聞いていない)' }[f.share] || ''));
      o.push(f.owned ? '恵さんに話したのは自分だと、航に伝えた' : '恵さんに話したのが自分だとは、伝えていない');
      o.push('凛の話：' + ({ route: '安全に関わることとして、祈祷課題にはのせず、相談窓口につないだ', secret: '「だれにも言わない」と約束した', hold: '課題にはのせなかった。何が起きているかは、まだ聞いていない' }[f.safety] || '') + (f.rinShared === 'sent' ? '(いちど二十人に送ってしまった)' : ''));
      if (f.qPromise) o.push('奏への返事：' + (f.promiseKept === true ? '調べて、返した' : f.promiseKept === 'late' ? '遅れたことを謝って、返すと伝えた' : 'まだ返していない'));
      return o;
    },
    views(f) {
      return [
        ['航', f.share === 'asked' ? 'どこまで話すかを、自分で決められた。' : f.share === 'sent' ? '祈ってもらえるのは、ありがたい。……ありがたい、と思うことにした。' : '自分の話がどこまで行ったのか、分からない。次からは、話す相手を選ぶと思う。'],
        ['凛', f.safety === 'route' ? '「凛が悪いのではない」と言われて、初めて、息ができた。大ごとになるのはこわい。でも、ひとりではなくなった。' : f.safety === 'secret' ? '「だれにも言わない」と言ってもらえた。……来週も、練習のあと残る。' : '台所で、恵さんにぽろっと言った。そのあと、だれからも、何も聞かれていない。'],
        ['恵', f.megumiHeld || f.megumi4 ? '祈ってほしい、と、知らせてほしい、はちがうのね。私、いっしょにしてた。' : '祈りの課題は、多いほうがいいと思って。みんなで祈れば、心強いでしょう？'],
        ['奏', !f.qPromise ? '(この夜のことを、奏は知らない。祈祷課題のグループには、まだ入っていない)' : f.promiseKept === true ? 'ノートを渡された。最後の一行は「全部は、分かりませんでした」。何度も読んだ。' : f.promiseKept === 'late' ? '「遅れていて、ごめん」と言われた。忘れられたのではなかった。' : '質問の返事は、まだ来ない。忙しいのだと思う。']];
    }
  };
})();
