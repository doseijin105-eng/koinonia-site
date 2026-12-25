/* 第7話 先生、それは違います ― 指摘されること、謝ること(ガラテヤ2:11-14、Ⅱコリント7:8-11)　※重い話題を含む(始める前に知らせ、通過もできる)
   遊び:先週の冗談 → 凛の指摘(面と向かって／夜の文面。8週間の関わり方で変わる) → 頭に浮かんだ言葉を仕分ける → 謝る言葉を組む
        → 次の準備会の最初の一言 → 言いにくいことを言える場 → 凛の席 → 一言だけ言い直す
   持ち越す事実:rinSaid 凛の伝え方(face・msg) / first7 最初の反応 / apology 謝罪(good・excuse・vague・'') / pubFix みんなの前での訂正(true・'named'・false)
                 voicePlace 言いにくいことを言える場ができた */
'use strict';
(function () {
  const K = window.K, A = K.art;
  const room = (f, x) => { const r = K.room1(f); delete r.seats.kanade; return Object.assign(r, { empty: f.chair ? [f.chair] : [], tags: ['N1', 'N3', 'W', 'S2'], props: K.baseProps(), banana: null, alt: '夕方の集会室。奏の席が空いている' }, x || {}); };
  const night = who => A.home({ desk: 'phone', people: [{ who: who || 'me', x: 2.5, y: 3.25, dir: 'N', me: !!who }], empty: [{ x: 1.25, y: 2.3, dir: 'E' }], alt: who ? '夜の凛の部屋。机の上でスマホが光っている' : '夜の自分の部屋' });
  const CARDS = [
    { id: 'c1', t: '奏のいない所で、奏を笑いの種にした', frag: '先週、奏のいない所で、奏を笑いの種にしました。' },
    { id: 'c2', t: '奏は廊下で聞いて、帰った', frag: '奏はそれを廊下で聞いて、帰りました。そうさせたのは、私です。' },
    { id: 'c3', t: '場を和ませたかった', frag: '場を和ませるつもりでした。' },
    { id: 'c4', t: '悪気はなかった', frag: '悪気は、ありませんでした。' },
    { id: 'c5', t: 'みんなも笑っていた', frag: 'みんなも、笑っていました。' },
    { id: 'c6', t: '奏が来ているとは、知らなかった', frag: '来ているとは、知らなかったのです。' }];
  const FIX = [{ id: 'sorry', t: 'ごめんなさい。' }, { id: 'if', t: 'もし傷つけたのなら、ごめんなさい。' }, { id: 'change', t: 'これからは、その場にいない人を、話の種にしません。' }, { id: 'free', t: '返事は、いりません。会うかどうかも、奏が決めてください。' }];
  const EXC = ['c3', 'c4', 'c5', 'c6', 'if'];
  const brave = f => !!(f.consent || f.safety === 'route');

  K.EP[7] = {
    pass(f) { f.rinSaid = brave(f) ? 'face' : 'msg'; f.first7 = 'listen'; f.apology = ''; f.pubFix = false; f.voicePlace = false; },
    A: async function () {
      const S = K.S, f = S.f;
      ['rinSaid', 'first7', 'apology', 'apoText', 'pubFix', 'voicePlace', 'megumiOwn', 'redo7'].forEach(k => delete f[k]);
      f.rinSaid = brave(f) ? 'face' : 'msg'; const face = f.rinSaid === 'face';
      /* 先週の木曜 */
      K.audio.bgm('room'); K.hud({ title: '第7話 先週の木曜', clock: '20:50' }); K.room(room(f, { light: 'night', alt: '木曜の夜の集会室。奏の席が空いている' }));
      await K.n('先週の木曜。祈祷会のあと、準備会のみんなで少し残って、打ち合わせをした。\n奏は、来ていなかった。アルバイトだと聞いていた。');
      await K.n('雨の日の動線のことで、航と恵さんの意見が、合わなかった。部屋の空気が、かたくなった。');
      await K.me('まあまあ。……奏は、今日は休み？ いいなあ、新しい人は。責任がなくて、気楽で');
      K.reroom({ moods: { megumi: 's', wataru: 's', rin: 's' } });
      await K.n('笑いが起きた。恵さんが、いちばん大きく笑った。\n空気は、ほぐれた。');
      await K.t(f.rest5 < 3 ? '寝不足の頭で、うまく和ませた、と思った' : 'うまく和ませた、と思った');
      /* 今週 */
      K.reroom({ moods: {} });
      if (face) {
        await K.banner('日曜 ― 準備会のあと', '', 1500); K.hud({ title: '第7話 ' + K.EPS[7].left, clock: '17:02' });
        K.room(room(f, { seats: { rin: 'N1', me: 'S2' }, empty: ['N3', 'W'].concat(f.chair ? [f.chair] : []), light: 'dusk', moods: { rin: 'w' } }));
        await K.n('奏は、日曜の準備会にも来なかった。\nみんなが帰ったあと、凛だけが、席に残っている。');
        await K.say('rin', 'w', '先生。……少し、いいですか');
        await K.say('rin', 't', '先週の、奏さんのことです。「責任がなくて、気楽で」って');
        await K.say('rin', 'd', '先生、それは違います');
        await K.say('rin', 'w', '奏さんは、あの日、アルバイトを早く上がって、来ていました。廊下で、笑い声と、自分の名前を聞いて、帰りました。私、扉のガラスごしに、見ました');
      } else {
        await K.banner('日曜 ― 夜11時', '', 1500); K.hud({ title: '第7話 ' + K.EPS[7].left, clock: '23:04' });
        K.audio.bgm('think'); K.scene(night(), 'dark');
        await K.n('奏は、日曜の準備会にも来なかった。\n夜11時。凛から、長くはない文が届いた。');
        await K.msg('凛', '夜分にすみません。先週の、奏さんの話のことです。\n先生、それは違うと思います。\n奏さんはあの日、アルバイトを早く上がって、廊下まで来ていました。聞いて、帰りました。私は、扉のガラスごしに見ました。\n失礼なことを書いて、すみません。');
      }
      await K.think('凛の指摘に、最初に何と言うか');
      const say = (ex, t) => face ? K.say('rin', ex, t) : K.msg('凛', t);
      let c = await K.choose([
        { id: 'listen', t: '「……知らなかった。教えてくれて、ありがとう。もう少し、聞かせて」' },
        { id: 'defend', t: '「冗談だよ。そんなつもりじゃ、なかった」' },
        { id: 'who', t: '「奏が、そう言っていたの？」' }], { id: 'e7first', q: '最初の一言' });
      f.first7 = c;
      if (c === 'defend') {
        await say('m', '……はい。つもりは、なかったと思います。出すぎたことを言って、すみません');
        await K.n(face ? '凛は、鞄のひもを握った。立ち上がろうとしている。' : '画面に「入力中」の印が出て、消えた。');
        const c2 = await K.choose([{ id: 'back', t: '「待って。……いまのは、言い訳だった。続けて」' }, { id: 'close', t: '「うん、気をつけるよ。ありがとう」' }], { id: 'e7first2' });
        if (c2 === 'close') { f.first7 = 'closed'; await K.n(face ? '凛は頭を下げて、帰っていった。' : '既読がついた。返事は、来なかった。'); }
        else f.first7 = 'back';
      } else if (c === 'who') {
        await say('o', '奏さんは、何も言っていません。私が、見ただけです');
        await say('t', '……だれが言ったかが、大事ですか');
        await K.t('ちがう。大事なのは、そこじゃない');
      }
      if (f.first7 !== 'closed') {
        await say('w', '私も、笑いました。だから、私も同じです');
        await say('t', 'でも、先生が言うと、みんなが「言っていいこと」だと思います。私も、そう思って笑いました');
        await say('n', '奏さんは、いまは、先生に会いたくないそうです');
        K.note('異議', '凛：「先生、それは違います」― その場にいない奏を笑いの種にしたこと(' + (face ? '面と向かって' : '夜の文面で') + ')');
      } else {
        await K.n('その夜、眠れなかった。午前1時に、凛に送った。「さっきは、ごめん。奏は、どうしている？」');
        await K.msg('凛(朝)', 'いまは、先生に会いたくないそうです。');
        K.note('異議', '凛：「それは違うと思います」― 最初は「冗談だよ」と返した');
      }
      /* 仕分け */
      K.audio.bgm('think'); if (face) K.scene(night(), 'dark');
      await K.n('ひとりになって、頭に浮かぶ言葉を、ひとつずつ並べてみる。');
      const m = await K.sort({ id: 'e7sort', q: 'これは、何だろう', cards: CARDS.map(x => ({ id: x.id, t: x.t })), trays: [{ id: 'fact', t: '自分がしたこと' }, { id: 'impact', t: '相手に起きたこと' }, { id: 'intent', t: '自分のつもり' }, { id: 'excuse', t: '言い訳' }], done: '並べた' });
      const kept = CARDS.filter(x => m[x.id] !== 'excuse');
      await K.n(kept.length === CARDS.length ? '「言い訳」の皿は、空のままだった。' : '「言い訳」の皿に、' + (CARDS.length - kept.length) + '枚。それは、机のはしに、よけておく。');
      /* 奏へ */
      await K.think('会いたくない、と言っている奏に、どうするか');
      let way, tried = false;
      for (; ;) {
        way = await K.choose([
          { id: 'letter', t: '短い手紙を書いて、凛に預ける', sub: '読むかどうかは、奏が決める' }].concat(tried ? [] : [
          { id: 'visit', t: '奏のアルバイト先へ行って、直接あやまる', sub: '早いほうがいい。顔を見て言うのが、誠意だ' }], [
          { id: 'wait', t: 'いまは何もしない', sub: '奏が来るのを、待つ' }]), { id: 'e7way', q: '奏に' });
        if (way !== 'visit') break; tried = true;
        if (f.first7 !== 'closed') await say('o', 'やめてください。奏さんは「会いたくない」と言っています。お店では、逃げる場所がありません');
        await K.t('早く謝って、楽になりたいのは、私のほうだ。\n会うかどうかを決めるのは、奏だ');
      }
      f.apology = '';
      if (way === 'letter') {
        const pool = kept.map(x => ({ id: x.id, t: x.frag })).concat(FIX);
        const sel = await K.compose({ id: 'e7comp', q: '手紙に書く言葉をえらぶ(四つまで)', pool, min: 1, max: 4, join: '<br>', done: 'これを、凛に預ける' });
        const exc = sel.some(x => EXC.includes(x)), spec = sel.includes('c1') || sel.includes('c2');
        f.apology = exc ? 'excuse' : spec ? 'good' : 'vague';
        f.apoText = sel.map(id => pool.find(x => x.id === id).t).join('');
        K.note('記録', '奏への手紙を凛に預けた。' + { good: '自分がしたことを、そのまま書いた', excuse: '「つもり」や「知らなかった」も書いた', vague: '何についての謝罪かは、書かなかった' }[f.apology]);
      } else await K.n('手紙は、書かなかった。蒸し返さないほうが、奏のためだ。そう思うことにした。');
      /* 次の準備会 */
      await K.banner('次の準備会 ― 最初の一言', '', 1500); K.audio.bgm('room'); K.hud({ title: '第7話 次の準備会', clock: '16:30' }); K.room(room(f, { banana: K.BANANA[7] }));
      await K.n('奏の席は、今日も空いている。');
      await K.observe({
        id: 'e7obs', q: '始める前に、部屋を見る', done: '会を始める', spots: [
          { id: 'seat', label: '奏の席', title: '奏の席', x: (A.SEAT[f.chair] || A.SEAT.S3)[0], y: (A.SEAT[f.chair] || A.SEAT.S3)[1], z: 0.6, body: '7週前に、' + (f.chair ? '机のそばに置いた' : '置かれた') + '折り畳み椅子。' + (f.tag ? '名札は、伏せて置いてある。' : '') + '<br><br><b>見えたこと</b>　だれも、この椅子を片づけていない。' },
          { id: 'prog', label: '当日の進行表', title: '合宿当日の進行表', x: 3.25, y: 3.0, z: 0.8, body: '13:15　責任者は、駅へ講師の迎え(往復45分)<br>13:15〜14:00　会場の設営、受付、初参加者の出迎え<br>14:00　開会<br><br><b>見えたこと</b>　開会前の45分、責任者の欄は「不在」。その45分をだれが動かすのかは、書いていない。' },
          K.bananaSpot(7, 'ピアノの上に、バナナが四房。先週より、また増えた。<br>航が帳簿に「差出人不明」と書いている。')]
      });
      await K.think('みんなの前でした失敗を、どう扱うか');
      const p = await K.choose([
        { id: 'pub', t: '「はじめに、ひとつ。私は先々週、その場にいない人を、笑いの種にした。まちがいだった」', sub: 'だれに言われたかも、奏の様子も、言わない' },
        { id: 'named', t: '「凛に言われて、気づいたんだ。先々週の冗談のこと」', sub: '指摘してくれた凛のことを、みんなに知らせる' },
        { id: 'none', t: '触れずに、始める', sub: '蒸し返すと、奏が気まずい' }], { id: 'e7pub', q: '会のはじめに' });
      f.pubFix = p === 'pub' ? true : p === 'named' ? 'named' : false;
      if (p === 'pub') {
        await K.me('同じことを、この部屋でしないと約束する。笑い話にも、しないでほしい');
        await K.say('megumi', 'm', '……いちばん笑ったの、私よ。真木さんだけじゃないわ'); await K.say('wataru', 'n', '私も、笑いました'); f.megumiOwn = true;
        K.note('記録', 'その場にいない人を笑いの種にしたことを、みんなの前で訂正した(だれの指摘かは言わない)');
      } else if (p === 'named') {
        K.reroom({ moods: { rin: 'w' }, emotes: { rin: 'sweat' } });
        await K.n('全員が、凛を見た。凛は、机に目を落とした。');
        await K.say('megumi', 'l', '凛ちゃん、言うようになったわねえ！'); K.reroom({ emotes: {} });
        K.note('記録', '冗談のことを、みんなの前で話した。指摘したのが凛だと、名前を出した');
      } else {
        await K.say('megumi', 's', '奏ちゃん、今日も休み？ いいわねえ、新しい人は気楽で');
        await K.t('先々週の私の言葉が、恵さんの口から、返ってきた');
      }
      const vp = await K.choose([
        { id: 'box', t: '会の終わりに、3分とる', sub: '「今日、言いにくかったこと」を紙に書いて箱へ。名前は書かなくていい。責任者は、最後に話す' },
        { id: 'open', t: '「何かあったら、いつでも言ってね」と伝える' },
        { id: 'skip', t: 'とくに何もしない' }], { id: 'e7voice', q: '言いにくいことを、言える場は' });
      f.voicePlace = vp === 'box';
      if (vp === 'box') { await K.n('箱には、三枚の紙が入った。一枚は「雨の日、受付は横の入口のほうが安全だと思います」。字は、凛のものだった。'); K.note('記録', '準備会の終わりに「言いにくかったこと」を書く3分と箱。責任者は最後に話す'); }
      else if (vp === 'open') await K.say('megumi', 's', '言ってる言ってる。うちは何でも言える会よ');
      /* 一週間後 */
      await K.banner('合宿の三日前 ― 最後の打ち合わせ', '', 1500); K.hud({ title: '第7話 合宿の三日前', clock: '19:30' });
      K.room(Object.assign(K.room1(f), f.apology === '' ? { seats: Object.assign(K.room1(f).seats, { kanade: 'wall' }), empty: f.chair ? [f.chair] : [] } : {}, { banana: null, props: K.baseProps() }));
      await K.n('奏が、来た。');
      await K.n({ good: 'あなたの席に、付箋が一枚。\n「読みました。まだ少し、こわいです。でも、来ました。奏」', excuse: 'あなたの席に、付箋が一枚。\n「読みました。奏」', vague: 'あなたの席に、付箋が一枚。\n「読みました。何のことかは、凛さんに聞きました。奏」', '': 'いちばん遠い壁ぎわに、立ったまま。\n目が合うと、小さく会釈をした。それだけだった。' }[f.apology]);
      await K.t('来たのは、奏の勇気だ。私の手柄ではない');
    },

    B: async function () {
      const S = K.S, f = S.f, face = f.rinSaid === 'face'; K.hud({ title: '第7話 あの日', clock: face ? '20:50' : '23:00' });
      S.seat[7] = 'rin'; await K.handPhone('経験のある人');
      if (face) { K.room(room(f, { seats: { rin: 'N1', wataru: 'N3', megumi: 'W', me: 'S2', kanade: 'door' }, moods: { megumi: 's', wataru: 's' }, light: 'night' })); await K.toSeat('rin', null, '言う前の三日間と、言ったあと。'); }
      else { await K.banner('席を替わる ― 凛の部屋<small>言う前の三日間と、言ったあと。</small>', 'seat', 2000); K.audio.bgm('seat'); K.audio.se('chair'); K.scene(night('rin'), 'seat'); K.hud({ title: '凛の席から' }); }
      await K.n('あの日、扉のガラスの向こうに、奏さんが立っていた。笑い声の中で。\n目が合った。奏さんは、少し笑って、帰っていった。');
      await K.n('三日間、考えた。\n言えば、先生にきらわれるかもしれない。言わなければ、奏さんは、もう来ないかもしれない。');
      await K.n(face ? (f.consent ? '6週前、先生は「断ってもいい」と言った。\nあれが本当なら、これも、言っていいはずだ。' : 'あの夜、先生は「凛が悪いのではない」と言った。\nあの先生になら、言っていいはずだ。') : '文を書いて、消した。四回めに、半分の長さにして、送信を押した。\n顔を見ては、言えないと思った。');
      await K.far({ listen: '……知らなかった。教えてくれて、ありがとう', back: '冗談だよ。……待って。いまのは、言い訳だった', closed: '冗談だよ。そんなつもりじゃ、なかった', who: '奏が、そう言っていたの？' }[f.first7] || '……');
      const open = f.first7 !== 'closed';
      await K.bubbles({ id: 'e7bub', who: '凛', q: '凛が言いかけた言葉に、さわる', lines: [
        { id: 'r1', t: '先生、それは違います', ok: true, why: face ? '声は、ふるえた。でも、言えた' : '文字なら、送れた' },
        { id: 'r2', t: '私も、笑いました', ok: open, alt: '出すぎたことを言って、すみません', why: open ? '聞いてもらえたから、自分のことも言えた' : '「冗談だよ」と言われた。その先は、言えない' },
        { id: 'r3', t: '言って、よかった', ok: f.pubFix === true, alt: f.pubFix === 'named' ? '(机を見ている)' : '……', why: f.pubFix === true ? '先生は、だれに言われたかを、言わなかった' : f.pubFix === 'named' ? 'みんなが、こちらを見た。次は、言わないかもしれない' : '何も、変わらなかった。恵さんが、同じ冗談を言った' }] });
      if (face) await K.backSeat({ seats: K.room1(f).seats, empty: [], light: 'sun' }); else { await K.banner('自分の席にもどる', '', 1100); K.audio.bgm('room'); K.room(Object.assign(K.room1(f), { banana: null, props: K.baseProps() })); }
      K.hud({ title: '第7話 合宿の三日前', clock: '20:40' });
      const o = [];
      if (f.apology === 'excuse') o.push({ id: 'strip', t: '奏に(凛に預けて) ―「前の手紙の『つもり』や『知らなかった』は、いらない言葉でした。取り消します」' });
      if (f.apology === 'vague') o.push({ id: 'spec', t: '奏に(凛に預けて) ―「何を謝るのかを、書いていませんでした。あなたのいない所で、あなたを笑いの種にしました」' });
      if (f.apology === '') o.push({ id: 'write', t: '奏に(凛に預けて) ―「あなたのいない所で、あなたを笑いの種にしました。ごめんなさい。返事は、いりません」' });
      if (f.pubFix === 'named') o.push({ id: 'rin', t: '凛に ―「みんなの前で名前を出して、ごめん。凛を、矢面に立たせた」' });
      if (f.first7 === 'closed' || f.first7 === 'who') o.push({ id: 'first', t: '凛に ―「あのとき、最初に自分を守った。言ってくれて、ありがとう」' });
      if (!f.voicePlace) o.push({ id: 'box', t: 'みんなに ―「会の終わりに、言いにくかったことを書く3分をとりたい。私は、最後に話す」' });
      o.push({ id: 'none', t: '何も言わずに、帰る' });
      const r = await K.choose(o, { id: 'e7redo', q: '言い直せるのは、一言だけ' }); f.redo7 = r;
      if (r === 'strip' || r === 'spec' || r === 'write') { f.apology = 'good'; f.apoLate = true; await K.n('その晩、凛から写真が届いた。付箋が一枚。\n「読みました。奏」。その下に、小さく、もう一行。「合宿、行きます」。'); K.note('記録', '奏への手紙を書き直して、凛に預けた(自分がしたことだけを書いた)'); }
      else if (r === 'rin') { await K.say('rin', 'w', '……はい。少し、こわかったです'); await K.say('rin', 't', 'でも、言ってくださったので。次も、たぶん、言えます'); f.pubFix = 'mended'; K.note('記録', '凛の名前をみんなの前で出したことを、凛にわびた'); }
      else if (r === 'first') { await K.say('rin', 'o', '……いえ'); await K.say('rin', 's', '先生でも、最初はそうなるんですね。少し、安心しました'); f.first7 = 'mended'; }
      else if (r === 'box') { await K.say('wataru', 'n', '箱は、私が用意します'); f.voicePlace = true; K.note('記録', '準備会の終わりに「言いにくかったこと」を書く3分と箱。責任者は最後に話す'); }
      else await K.n('付箋を、手帳にはさんだ。');
    },

    recap(f) {
      const o = [];
      o.push('凛は、' + (f.rinSaid === 'face' ? '面と向かって言った' : '夜の文面で伝えてきた') + '(これまでの関わり方で変わります)');
      o.push('最初の反応：' + ({ listen: '「教えてくれて、ありがとう」と聞いた', back: '「冗談だよ」と返したあと、言い訳だったと言い直した', closed: '「冗談だよ」と返して、話を終えた', who: 'だれが言ったのかを、先にたずねた', mended: '最初に自分を守ったことを、あとで凛にわびた' }[f.first7] || ''));
      o.push('奏への謝罪：' + ({ good: '自分がしたことを、言い訳を足さずに書いた' + (f.apoLate ? '(書き直した)' : ''), excuse: '「つもり」や「知らなかった」も書いた', vague: '何についてかは、書かなかった', '': '手紙は書かなかった' }[f.apology]));
      o.push('みんなの前では：' + (f.pubFix === true ? 'だれの指摘かを言わずに、訂正した' : f.pubFix === 'named' ? '凛の名前を出して話した' : f.pubFix === 'mended' ? '凛の名前を出した。あとで、凛にわびた' : '触れなかった'));
      o.push(f.voicePlace ? '言いにくいことを書く3分と箱を、作った' : '言いにくいことを言う場は、これまでどおり');
      return o;
    },
    views(f) {
      return [
        ['奏', f.apology === 'good' ? '手紙には、言い訳がなかった。こわさは、まだある。でも、あの部屋に、もう一度座ってみようと思った。' : f.apology ? '手紙は読んだ。' + (f.apology === 'excuse' ? '「悪気はなかった」のは、知っている。だから、つらかった。' : '何を謝られているのかは、凛さんから聞いた。') : '何も、なかったことになっていた。合宿には行く。受付の図は、私の図だから。'],
        ['凛', f.pubFix === true ? '先生は、私の名前を出さなかった。言っても、大丈夫だった。' : f.pubFix === 'named' ? 'みんなが、こちらを見た。ほめられたのだと、思うことにした。' : f.pubFix === 'mended' ? '名前を出されて、こわかった。こわかった、と言えた。' : '言った。何も、変わらなかった。'],
        ['恵', f.megumiOwn ? 'いちばん笑ったのは、私。真木さんが言い出さなければ、気づかなかった。' : '真木さんが言うなら、言っていいことなんだと思ったのよ。'],
        ['航', f.voicePlace ? '箱に、一枚入れた。「会計報告の時間を、5分ください」。三年間、言えなかったことだ。' : '指摘は、勇気がいる。私は、帳簿のすみに書くだけだ。']];
    }
  };
})();
