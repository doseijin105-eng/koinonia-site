/* 第1話 その「大丈夫」は、誰のため？ ― 奉仕の同意と、聴くこと(マルコ10:35-45)
   遊び:椅子を運ぶ → 部屋を調べる → 残り12分を行動に配る → 凛(ほか)の席から同じ12分 → 一言だけ言い直す
   持ち越す事実:chair 椅子を置いた所 / tag 奏の名札 / rinAsk 凛への聞き方 / rinWish 本人の希望を聞けたか / consent 断れる形での同意
                 took 受付を自分が引き取った / cut 仕事を減らした / gift 記念品 / objection 航の異議を聞いた / deputy 代理 / draft 仮の表 */
'use strict';
(function () {
  const K = window.K;
  const room = (f, x) => {
    const seats = { rin: 'N1', wataru: 'N3', megumi: 'W', me: 'S2', kanade: f.chair || 'wall' };
    return Object.assign({ seats, fold: f.chair || 'hall', glow: f.chair ? null : 'hall', light: 'sun', tags: ['N1', 'N3', 'W', 'S2'].concat(f.tag === true && f.chair ? [f.chair] : []), props: K.baseProps().concat([{ t: 'donut', x: 3.85, y: 3.2 }]), banana: K.BANANA[1], alt: '夕方の集会室。長机を囲んで準備会' }, x || {});
  };
  K.room1 = room;

  K.EP[1] = {
    A: async function () {
      const S = K.S, f = S.f, V = S.variant;
      ['chair', 'tag', 'rinAsk', 'rinWish', 'consent', 'took', 'cut', 'gift', 'objection', 'deputy', 'draft', 'redo1', 'acts1'].forEach(k => delete f[k]);
      K.audio.bgm('room'); K.hud({ title: '第1話 ' + K.EPS[1].left, clock: '16:48' });
      K.room(room(f));
      await K.n('日曜、午後4時48分。準備会の予定は、あと12分。\n椅子が、ひとつ足りない。');
      await K.place({ id: 'e1hall', q: '廊下の折り畳み椅子にさわる', spots: [{ id: 'hall', x: 1.75, y: 6.45, z: 0.5, label: '折り畳み椅子を運ぶ' }] });
      K.reroom({ fold: null, glow: null });
      await K.n('扉の向こうから、声がした。');
      await K.say('rin', 'w', '私、受付をやるって言ったっけ？');
      await K.say('wataru', 't', '先週、誰もやる人いなかったから……いつもの感じで');
      await K.msg('灯町教会・岳さん', '担当表、今日中に出せる？ こっちのしおりにも載せたくて。');
      f.chair = await K.place({ id: 'e1chair', q: '椅子を、どこに置く？', spots: [{ id: 'S3', x: 4.4, y: 4.25, z: 0.3, label: '自分のとなり' }, { id: 'N2', x: 3.5, y: 1.75, z: 0.3, label: '凛と航のあいだ' }, { id: 'E', x: 5.55, y: 3, z: 0.3, label: '机の端(窓ぎわ)' }] });
      K.room(room(f));
      await K.say('megumi', 'l', 'あ、奏ちゃんの椅子ね。ごめんごめん、数えてなかった！');
      await K.say('kanade', 'm', 'いえ、立っていても大丈夫なので……');
      await K.n({ S3: 'あなたのとなり。奏は少しだけ背すじをのばして座った。', N2: '凛が椅子を引いて、場所をあけた。航は資料を少し寄せた。', E: '机の端。扉にいちばん近い席に、奏は浅く腰かけた。' }[f.chair]);
      await K.n('ホワイトボードには、この合宿のテーマ。\n「初めての人も、居場所がある合宿」');

      /* 部屋を調べる */
      const clueT = V === 'A' ? '<br><span class="hand">余白に凛の字で、小さく「音響ってだれがやるんだろう」。</span>' : '<br><span class="hand">受付の欄のそばに、凛の字で小さな旗の絵と「ようこそ」。会計補助の欄には、小さく「？」。</span>';
      const spots = [
        { id: 'min', label: '前回の議事録', title: '前回の議事録(先週)', x: 2.55, y: 2.75, z: 0.8, body: '・受付 → <u>凛さんに相談</u><span class="hand red">　凛さんに決定</span><br>・記念品(しおり)の袋詰め → 全員<br>・会計 → 航さん　補助 → 凛さん<br><span class="hand">※次回、担当表を配る(恵)</span><br><br><b>見えたこと</b>　「相談」の上から、別のペンで「決定」と書いてある。だれの字かは、わからない。' },
        { id: 'tbl', label: '担当表', title: '担当表(恵さんが印刷してきた)', x: 3.25, y: 3.0, z: 0.8, body: '<table><tr><th>受付</th><td>凛</td></tr><tr><th>買い出し</th><td>凛・恵</td></tr><tr><th>会計</th><td>航</td></tr><tr><th>会計補助</th><td>凛</td></tr><tr><th>記念品</th><td>全員</td></tr><tr><th>賛美</th><td>恵</td></tr></table>' + clueT + '<br><b>見えたこと</b>　凛の名前が三つの欄にある。奏の名前はどこにもない。表はもう人数分、刷ってある。' },
        { id: 'tag', label: '机の名札', title: '机の名札', x: 3.5, y: 3.55, z: 0.8, body: '名札は四つ。真木、凛、航、恵。<br>奏の名札はない。<br><br><b>見えたこと</b>　奏は今日が二回目。さっきまで、壁ぎわに立っていた。' },
        K.bananaSpot(1, '差し入れのバナナが一房。<br>だれが持ってきたのか、だれも知らない。')];
      if (S.heir && S.heir.length) spots.push({ id: 'heir', label: '去年のノート', title: '去年の責任者が残したノート', x: 2.2, y: 3.1, z: 0.8, body: '表紙に「来年の責任者へ」。中には、三行だけ。<br><span class="hand">' + S.heir.map(i => '・' + K.esc(K.HEIR[i])).join('<br>') + '</span><br><br><b>見えたこと</b>　これを書いたのは、去年のあなただ。今年のあなたが、そのとおりにできるかは、まだ分からない。' });
      await K.observe({ id: 'e1obs', q: '机の上を見る(さわると読めます)', spots, done: '会議を再開する' });
      await K.t('見えたのは、ここまで。凛がどう思っているかは、まだ聞いていない');

      /* 12分を配る */
      await K.think('残りの12分を、何に使うか');
      const acts = await K.timeline({
        id: 'e1time', q: '残り12分。何に使う？(二つ以上・えらんだ順に進みます)', budget: 12, minPick: 2, acts: [
          { id: 'all', t: '全体で確認する', min: 2, sub: '「凛、無理なら言ってね」' },
          { id: 'solo', t: '凛と個別に話す', min: 4, sub: '廊下で。断ってもいい、と先に伝える' },
          { id: 'cut', t: '仕事を減らす協議', min: 5, sub: '受付を二交代に。記念品の袋詰めをやめる' },
          { id: 'deputy', t: '代理を決めて引き継ぐ', min: 4, sub: '受付と会計に「もう一人」' },
          { id: 'draft', t: '仮の担当表を配る', min: 2, sub: '空欄を残して、今日はここまで' },
          { id: 'take', t: '自分が受付を引き取る', min: 1, sub: '「受付は私がやるよ」' }]
      });
      /* 予定に入れなくても、残った時間で気づけることが二つある:航の言いかけたこと(3分)と、奏の名札(1分) */
      const MIN = { all: 2, solo: 4, cut: 5, deputy: 4, draft: 2, take: 1, hear: 3, tag: 1 }, left = () => 12 - acts.reduce((a, i) => a + MIN[i], 0), plan = acts.slice();
      f.acts1 = acts; const did = id => acts.includes(id), before = (a, b) => did(a) && (!did(b) || acts.indexOf(a) < acts.indexOf(b));
      f.rinAsk = did('solo') ? 'private' : did('all') ? 'public' : 'none'; f.rinWish = did('solo'); f.consent = did('solo');
      f.took = did('take'); f.tag = did('tag'); f.objection = did('hear');
      f.cut = did('cut') ? (before('solo', 'cut') ? 'agreed' : 'guess') : 'none'; f.gift = did('cut') ? (did('hear') ? 'heard' : 'cut') : 'keep';
      f.draft = 'none'; f.deputy = false;
      const wishA = '受付は負担が大きい。音響に挑戦したい', wishB = '受付は続けたい。会計補助は手放したい';

      const step1 = async id => {
        const known = before('solo', id);
        if (id === 'all') {
          if (known) {
            await K.me('さっき凛と話したこと、みんなにも共有していい？'); await K.say('rin', 's', 'はい。お願いします');
            await K.n('あなたは、凛の希望をそのまま伝えた。恵さんが「あら、そうだったの」と目を丸くした。');
          } else {
            await K.me('凛、受付のこと。無理なら言ってね');
            K.reroom({ emotes: { rin: 'sweat' } });
            await K.n('全員の目が、凛に集まった。凛の前には、刷り上がった担当表。');
            await K.say('rin', 'm', '……大丈夫です。やります'); await K.say('megumi', 'l', '凛ちゃんは頼りになるからねえ');
            K.reroom({ emotes: {} });
          }
        } else if (id === 'solo') {
          await K.n('「ちょっとだけ、いい？」\nあなたは凛と廊下に出た。扉が閉まる。');
          await K.me('担当のこと。断ってくれてもいいし、変えてもいい。凛がどうしたいか、聞かせて');
          if (V === 'A') {
            await K.say('rin', 'w', '……受付、じつは少し重くて。去年はずっと立ちっぱなしで、集会をひとつも聞けなかったんです');
            await K.say('rin', 't', 'それと……笑わないでくださいね。音響を、やってみたくて');
          } else {
            await K.say('rin', 's', '受付は……好きなんです。初めて来た人に、最初に「ようこそ」って言えるから');
            await K.say('rin', 'w', 'でも、会計補助だけは。数字が合わないと、夜、眠れなくなるんです');
          }
          await K.me('聞かせてくれて、ありがとう');
          K.note('同意', '凛：' + (V === 'A' ? wishA : wishB) + '(個別に、断れる形で確認)');
        } else if (id === 'cut') {
          await K.me('準備を少し減らしませんか。受付は前半と後半の二交代に。記念品の袋詰めは、やめる');
          K.reroom({ emotes: { wataru: 'dots' } });
          await K.say('wataru', 'o', '……記念品を、やめるんですか'); await K.say('megumi', 'n', 'まあ正直、あれは毎年、夜なべになるもんね');
          await K.say('wataru', 't', '……わかりました。会計としては、助かりますし');
          if (known) await K.say('rin', 's', V === 'A' ? '二交代なら、できそうです。ありがとうございます' : '受付は後半も、できれば私に。会計補助を外していただけたら、それで');
          else await K.say('rin', V === 'A' ? 's' : 'm', V === 'A' ? '助かります。……二交代なら、集会の歌も、うしろで聞けますね' : '……はい。半分、ですね');
          K.reroom({ emotes: {} });
          K.note('記録', '受付を二交代に。記念品の袋詰めは取りやめ');
        } else if (id === 'hear') {
          await K.me('航、さっき何か言いかけた？ 記念品のこと');
          await K.say('wataru', 't', '……たいした話じゃないんですけど');
          await K.say('wataru', 'n', '初めて合宿に来たとき、しおりをもらったんです。「また来てね」って手書きで。いまも聖書に挟んであって');
          await K.say('wataru', 'd', '袋はなくていい。でも、初めて来た人に何かひとつ、手で渡せるものを残したいんです');
          await K.say('megumi', 'o', '航くん、そんなこと思ってたの');
          await K.n('袋詰めはやめる。しおりは残す。手書きの一言は、航が引き受けた。');
          K.note('異議', '航：記念品をなくすことに異議。理由は「初めての人に、手で渡せるものを」。→ しおりは残す');
        } else if (id === 'deputy') {
          await K.me('受付と会計に、もう一人ずつ、代わりの人を決めておきたい。当日だれかが来られなくても回るように');
          await K.say('megumi', 's', '去年、私が熱を出して大変だったのよねえ');
          let ok = known;
          if (!known) {
            await K.me('会計の代わり、お願いできる人は？'); await K.n('だれも、すぐには答えない。');
            await K.say('megumi', 'n', 'じゃあ凛ちゃん、会計の代わりもお願いできる？');
            const c = await K.choose([{ id: 'ask', t: '「凛、断ってもいいよ。ほかの人にも聞くから」' }, { id: 'go', t: '「じゃあ、凛で」', sub: '時間がない。表を埋める' }], { id: 'e1dep' });
            ok = c === 'ask';
            if (!ok) { await K.say('rin', 'm', '……はい'); K.note('代理', '会計の代理＝凛(恵の提案。本人に断る機会はなかった)'); f.deputy = 'weak'; }
          }
          if (ok) {
            if (V === 'A') await K.say('rin', 's', '会計の代わりなら、できます。数字は、きらいじゃないので');
            else { await K.say('rin', 'w', '……すみません。会計は、ちょっと'); await K.say('megumi', 's', 'じゃあ私がやるわ。去年の帳簿、見てるし'); }
            K.reroom({ emotes: { kanade: 'dots' } });
            await K.say('kanade', 't', '……あの。受付の代わりなら。アルバイトで、接客をしているので');
            await K.say('megumi', 'o', 'え、そうなの！？'); K.reroom({ emotes: {} });
            await K.say('wataru', 'n', '金庫の鍵は事務室の二番目の引き出し。参加費の一覧は、このファイルの最初のページです');
            f.deputy = true; f.depWho = V === 'A' ? 'rin' : 'megumi';
            K.note('代理', '受付の代理＝奏／会計の代理＝' + (V === 'A' ? '凛' : '恵') + '(本人の同意あり。金庫と参加費一覧の場所を引き継いだ)');
          }
        } else if (id === 'draft') {
          await K.me('今日はここまで。空いている所は仮のままにして、表を回します');
          const v = await K.edit({ id: 'e1draft', q: '仮の担当表の、いちばん上に書くこと', head: '担当表(仮)', parts: ['空欄は ', { id: 'who', opts: ['(書かない)', '真木が決める', '次の準備会で全員で決める'] }, '。　', { id: 'when', opts: ['(期限なし)', '水曜の夜まで', '次の日曜まで'] }, '。\n変えたい所は、真木まで。'], done: 'これで配る' });
          f.draft = (v.who > 0 && v.when > 0) ? 'named' : 'blank';
          if (f.draft === 'named') K.note('決定権', '担当表(仮)の空欄は、' + ['', '真木が', '次の準備会で全員が'][v.who] + ['', '水曜の夜', '次の日曜'][v.when] + 'までに決める');
          await K.say('megumi', 's', f.draft === 'named' ? 'はーい。じゃあ備品の注文は、表が決まってからにするわね' : 'はーい。じゃあ私、名札ケース注文しとくね');
          if (f.draft === 'blank') await K.say('wataru', 'n', '(名札ケース……会計から出すなら、僕が頼んでおくか)');
        } else if (id === 'take') {
          if (known && V === 'B') f.took = 'acc'; else await K.me('受付は、私がやるよ');
          if (known && V === 'B') await K.n('「受付は私が」と言いかけて、やめた。凛は受付を続けたいと言っていた。\nあなたは代わりに「会計補助は、私が引き取る」と言った。');
          else { await K.say('rin', V === 'A' ? 's' : 'm', V === 'A' ? 'え……いいんですか。ありがとうございます' : 'あ……はい。ありがとうございます'); await K.say('megumi', 'l', 'さすが責任者'); }
          K.note('記録', (known && V === 'B') ? '会計補助は真木が引き取った' : '受付は真木が引き取った');
        } else if (id === 'tag') {
          await K.me('名札、どう書くのがいい？'); await K.say('kanade', 'o', 'え。……「奏」で。かなで、です');
          K.reroom({ tags: ['N1', 'N3', 'W', 'S2', f.chair] }); K.audio.se('stamp');
          await K.n('あなたは白い名札に、ペンで「奏」と書いて、席の前に立てた。'); await K.say('kanade', 's', '……お店の名札は、名字だけなんです。下の名前で書いてもらったのは、初めてです');
        }
      };
      for (const id of plan) {
        await step1(id);
        if (id === 'cut') {
          const c = await K.choose([{ id: 'hear', t: '「航、さっき何か言いかけた？」', sub: '話を聞く(3分)', lock: left() < 3 ? '時計を見る。もう、聞く時間がない' : null }, { id: 'go', t: '次の話へ進む' }], { id: 'e1hear', q: '航が、しおりの見本を、机の下にしまった' });
          if (c === 'hear') { acts.push('hear'); f.objection = true; f.gift = 'heard'; await step1('hear'); }
        }
      }
      if (left() >= 1) {
        const c = await K.choose([{ id: 'tag', t: '奏の名札を書く', sub: '名前を聞いて、自分の手で(1分)' }, { id: 'end', t: '早めに終わりにする' }], { id: 'e1tag', q: '予定が終わった。まだ、' + left() + '分ある' });
        if (c === 'tag') { acts.push('tag'); f.tag = true; await step1('tag'); }
      }
      await K.say('megumi', 's', 'はい、5時。お祈りして終わりましょうか');
      if (f.gift === 'cut') await K.n('片付けのあいだ、航はしおりの見本を、だまって箱に戻した。');
      if (!f.tag) await K.n('奏は帰りぎわ、余っていた白い名札を一枚、そっと鞄に入れた。');
      if (!did('all') && !did('solo')) await K.n('凛には、だれも何も聞かなかった。');
    },

    /* 別の席から同じ12分 → 一言だけ言い直す */
    B: async function () {
      const S = K.S, f = S.f, V = S.variant, acts = f.acts1 || [];
      const did = id => acts.includes(id), known = before => did('solo') && (!did(before) || acts.indexOf('solo') < acts.indexOf(before));
      K.room(room(f)); K.hud({ title: '第1話 会議のあと', clock: '17:00' });
      let who = 'rin'; await K.handPhone('経験のある人');
      if (S.run > 1 || K.mode !== 'story') who = await K.choose([{ id: 'rin', t: '凛の席', sub: '担当表の前で' }, { id: 'wataru', t: '航の席', sub: 'しおりの見本を持って' }, { id: 'kanade', t: '奏の席', sub: '折り畳み椅子の上で' }], { id: 'e1seat', q: 'だれの席から、同じ12分を見る？' });
      S.seat[1] = who;
      if (who === 'rin') {
        await K.toSeat('rin');
        await K.n('目の前の担当表は、もう刷り上がっている。受付、買い出し、会計補助と、三つの欄に自分の名前があった。');
        const L = V === 'A' ? [['r1', '受付は、今年は少し重いです'], ['r2', '会計の手伝いなら、続けられます'], ['r3', '音響を、やってみたいです']] : [['r1', '受付は、やりたいです'], ['r2', '会計補助だけ、外してほしいです'], ['r3', '数字が合わないと、眠れなくなるんです']];
        const safe = V === 'A' ? 'r2' : 'r1';
        if (did('solo')) {
          await K.far('断ってくれてもいいし、変えてもいい。凛がどうしたいか、聞かせて');
          await K.n('廊下には、二人だけ。扉は閉まっている。');
          await K.bubbles({ id: 'e1bub', who: '凛', q: '凛が言いかけた言葉に、さわる', lines: L.map(l => ({ id: l[0], t: l[1], ok: true, why: '「断ってもいい」と、先に言ってもらえた' })) });
          await K.n('言ってから、凛は自分でも少し驚いた。\n「先生」に、できないことを話したのは、たぶん初めてだ。');
        } else if (did('all')) {
          await K.far('凛、無理なら言ってね');
          await K.n('恵さんは笑顔で、航さんはペンを止めて、こちらを見ている。奏さんとだけ、目が合った。');
          await K.bubbles({ id: 'e1bub', who: '凛', q: '凛が言いかけた言葉に、さわる', lines: L.map(l => ({ id: l[0], t: l[1], ok: l[0] === safe, alt: '大丈夫です', why: l[0] === safe ? '言いやすいことだけは、言えた' : ['みんなが見ている', '表はもう、刷ってある', '先生に、できない子だと思われたくない'][+l[0][1] - 1] })) });
          await K.n('「大丈夫です」は、うそではない。\nただ、いちばん言いたかったことでも、なかった。');
        } else {
          await K.n('会議は進んでいく。' + (did('take') ? '「受付は私がやるよ」と、先生が言った。' : did('cut') ? '受付は二交代になった。' : '担当表は、そのまま回ってきた。'));
          await K.bubbles({ id: 'e1bub', who: '凛', q: '凛が言いかけた言葉に、さわる', lines: L.map(l => ({ id: l[0], t: l[1], ok: false, alt: '……', why: 'たずねられなかった。自分から言い出すきっかけが、なかった' })) });
          if (did('take')) await K.n(V === 'A' ? '助かった、と思った。それから、先生には夜勤があることを思い出した。それも、言えなかった。' : '楽しみにしていた受付は、先生のものになった。「ありがとうございます」と、凛は言った。');
        }
        if (f.cut === 'guess' && V === 'B') await K.n('受付は半分になった。減らしてほしかったのは、そこではなかった。');
      } else if (who === 'wataru') {
        await K.toSeat('wataru');
        await K.n('手もとに、しおりの見本。去年の残りを、家から持ってきた。「また来てね」と書く欄がある。');
        if (did('cut')) {
          await K.far('記念品の袋詰めは、やめる');
          await K.bubbles({ id: 'e1bubw', who: '航', q: '航が言いかけた言葉に、さわる', lines: [{ id: 'w1', t: '会計としては、助かります', ok: true, why: '正しいことは、言いやすい' }, { id: 'w2', t: 'しおりだけは、残せませんか', ok: did('hear'), alt: '……わかりました', why: did('hear') ? '「何か言いかけた？」と、聞いてもらえた' : '数字にならない理由は、会議では言いにくい' }, { id: 'w3', t: '僕は、あのしおりで、もう一度来ようと思ったんです', ok: did('hear'), alt: '(コーヒーをひと口)', why: did('hear') ? '聞かれたから、話せた' : '自分の話を、する場面ではないと思った' }] });
        } else {
          await K.n('記念品の話は、今日は出なかった。袋詰めは今年も夜なべになる。');
          await K.bubbles({ id: 'e1bubw', who: '航', q: '航が言いかけた言葉に、さわる', lines: [{ id: 'w1', t: '予算の残りを、来週いちど見てもらえますか', ok: true, why: '数字の話は、言いやすい' }, { id: 'w4', t: '凛さん、三つも持って大丈夫かな', ok: false, alt: '(担当表を見る)', why: '自分が言うことでは、ない気がした' }] });
        }
      } else {
        await K.toSeat('kanade');
        await K.n({ S3: '責任者のとなりの席。背中がまっすぐになる。', N2: '凛さんと航さんのあいだ。二人が少しずつ、場所をあけてくれた。', E: '机の端。扉がすぐそこにある。' }[f.chair] + '\n座面は緑色のビニール。少しひんやりする。');
        await K.n(f.tag ? '目の前に、白い名札。「奏」。書いてもらった字は、ていねいだった。' : '机の上の名札を数える。四つ。もう一度数える。四つ。');
        await K.bubbles({ id: 'e1bubk', who: '奏', q: '奏が言いかけた言葉に、さわる', lines: [{ id: 'k1', t: '受付なら、少しお手伝いできます', ok: did('deputy') && f.deputy === true, alt: '(メモをとる)', why: (did('deputy') && f.deputy === true) ? '「代わりの人を」と、場所があいたから' : '二回目の自分が、言っていいのか分からない' }, { id: 'k2', t: '私の名札は、どうしたらいいですか', ok: false, alt: '(白い名札を見ている)', why: f.tag ? 'もう、聞かなくてよくなった' : '聞いたら、困らせる気がした' }, { id: 'k3', t: '椅子、ありがとうございました', ok: true, why: 'お礼は、言えた' }] });
      }
      await K.backSeat();

      /* 一言だけ言い直す */
      const opts = [];
      if (!did('solo')) opts.push({ id: 'rin', t: '凛に ―「みんなの前で聞いて、ごめん。断ってもいいから、水曜までに聞かせて」' });
      if (did('cut') && !did('hear')) opts.push({ id: 'wataru', t: '航に ―「記念品のこと。言いかけた理由を、聞かせて」' });
      if (!f.tag) opts.push({ id: 'kanade', t: '奏に ―「名札、用意していなくてごめん。来週は作っておく」' });
      opts.push({ id: 'megumi', t: '恵さんに ―「表、ありがとうございます。来週からは配る前に、本人に聞く時間をとりたい」' });
      opts.push({ id: 'none', t: '何も言わずに、帰る' });
      await K.n('玄関で、靴をはく。\n言い直せるのは、今日は、一言だけ。');
      const r = await K.choose(opts, { id: 'e1redo', q: 'だれに、何を言う？' }); f.redo1 = r;
      if (r === 'rin') { await K.say('rin', 'o', '……え'); await K.say('rin', 's', 'はい。水曜までに、連絡します'); await K.n('会議で言えなかったことは、消えない。けれど、続きができた。'); f.consent = 'late'; f.rinWish = true; K.note('同意', '凛：担当について、会議のあと個別に確認し直した(返事は水曜)'); }
      else if (r === 'wataru') { await K.say('wataru', 't', '……いまですか。じゃあ、駅まで歩きながら'); await K.n('しおりの話を、あなたは初めて聞いた。\n袋詰めはやめる。しおりは残す。'); f.objection = 'late'; f.gift = 'heard'; K.note('異議', '航：記念品をなくすことに異議(会議のあとで聞いた)。→ しおりは残す'); }
      else if (r === 'kanade') { await K.say('kanade', 'o', 'あ……いえ、そんな'); await K.say('kanade', 's', '……はい。じゃあ、来週も、来ます'); f.tag = 'late'; K.note('約束', '奏の名札を、来週までに作る'); }
      else if (r === 'megumi') { await K.say('megumi', 'o', 'あら。私、よかれと思って……'); await K.say('megumi', 't', '……そうね。刷ってあると、言いにくいか。うん、わかった'); f.megumi1 = true; K.note('記録', '担当表は、本人に聞いてから配る(恵さんと確認)'); }
      else await K.n('扉を閉める。夕方の光が、廊下の床にのびていた。');
    },

    recap(f) {
      const a = f.acts1 || [], did = id => a.includes(id), o = [];
      o.push('椅子を置いた所：' + ({ S3: '自分のとなり', N2: '凛と航のあいだ', E: '机の端' }[f.chair] || ''));
      o.push('凛には：' + (did('solo') ? '個別に、断れる形で聞いた' : did('all') ? '全員の前で「無理なら言ってね」と聞いた' : 'たずねなかった') + (f.redo1 === 'rin' ? '(あとで個別に聞き直した)' : ''));
      if (did('take')) o.push('受付(または会計補助)を、自分が引き取った');
      if (did('cut')) o.push('仕事を減らした：受付を二交代に、記念品の袋詰めをやめた' + (f.gift === 'heard' ? '(航の理由を聞いて、しおりは残した)' : ''));
      if (did('deputy')) o.push(f.deputy === true ? '代理を、本人に聞いて決めた' : '代理を決めた(凛に断る機会はなかった)');
      if (did('draft')) o.push(f.draft === 'named' ? '仮の表に、決める人と期限を書いた' : '仮の表を、決める人と期限を書かずに配った');
      o.push(f.tag === true ? '奏の名札を書いた' : f.tag === 'late' ? '奏の名札を、来週作ると約束した' : '奏の名札は、ないままだった');
      return o;
    },
    views(f) {
      const V = K.S.variant;
      return [
        ['奏', f.tag === true ? '名札に、名前を書いてもらった。帰り道、何度か思い出した。' : f.tag === 'late' ? '「来週は作っておく」と言われた。来週も、行っていいんだと思った。' : '名札は四つだった。余っていた白い一枚を、もらって帰った。自分で書けばいい。'],
        ['航', f.gift === 'heard' ? '聞かれるとは思っていなかった。しおりは残る。それでいい。' : f.gift === 'cut' ? 'しおりの見本は箱に戻した。会計としては、正しい判断だと思う。' : '袋詰めは今年も夜なべになる。だれも、何も言わなかった。'],
        ['恵', f.megumi1 ? '刷ってあると言いにくい、か。去年までの私のやり方、だれも止めなかったものね。' : '表を刷っていけば、みんな楽だと思ったのよ。凛ちゃんは、いつも引き受けてくれるし。'],
        ['凛', f.consent ? (V === 'A' ? '音響のこと、言ってしまった。恥ずかしい。でも、少し楽しみ。' : '会計のこと、言えた。受付は、今年もやりたい。') : '「大丈夫です」と言った。うそじゃない。でも、帰り道はずっと、担当表のことを考えていた。']];
    }
  };
})();
