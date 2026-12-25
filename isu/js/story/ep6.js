/* 第6話 残った一万円 ― お金と公平、説明する責任(使徒6:1-7)
   遊び:机の上を調べる → 決める前の15分を配る(申込書を読む/奏に聞く/航に決まりを聞く/恵の反省を聞く/多数決) → 千円札10枚を封筒に配る
        → 予備費の決まり → 補助の案内文を書きかえる → 水曜の夜 → まだ会ったことのない人(柚木)の席 → 一言だけ言い直す
   持ち越す事実:missing その場にいない人の声を聞いた / reserve 予備費(千円札の枚数) / authority 予備費を使える人(solo・pair・field) / recorded 紙に書いた
                 aid 補助の申し込み方(form・direct・line・flat) / fundOK 指定献金を目的どおりに扱った */
'use strict';
(function () {
  const K = window.K, A = K.art;
  const room = (f, x) => Object.assign(K.room1(f), { tags: ['N1', 'N3', 'W', 'S2'].concat(f.chair ? [f.chair] : []), props: K.baseProps().concat([{ t: 'cashbox', x: 3.75, y: 2.7, z: 0.72 }, { t: 'memo', x: 2.75, y: 3.3, z: 0.73 }]), banana: K.BANANA[6] }, x || {});
  /* 水曜の夜:会計の打ち合わせ(航と恵だけ) */
  const wed = f => { const r = K.room1(f); delete r.seats.kanade; delete r.seats.rin; return room(f, { seats: r.seats, empty: ['N1'].concat(f.chair ? [f.chair] : []), banana: null, light: 'night', alt: '水曜の夜の集会室。航と恵とあなたが、会計の打ち合わせをしている' }); };
  const AID = ['必要な方は、責任者まで直接お申し出ください', '必要な方は、グループの連絡にご返信ください', '申込書の「補助を希望する」に○をつけてください(理由は書かなくてかまいません)', '全員の参加費を、一律500円引きます'], AK = ['direct', 'line', 'form', 'flat'];

  K.EP[6] = {
    A: async function () {
      const S = K.S, f = S.f;
      ['missing', 'reserve', 'authority', 'recorded', 'aid', 'fundOK', 'voted6', 'env6', 'applied6', 'redo6'].forEach(k => delete f[k]);
      K.audio.bgm('room'); K.hud({ title: '第6話 ' + K.EPS[6].left, clock: '16:30' }); K.room(room(f));
      if (f.move5) await K.n('今日はこのあと、全員で青年の家へ下見に行く。準備会は、いつもより30分短い。');
      await K.say('wataru', 'n', '会計から報告です。一万円、残りました。\nそれとは別に、匿名の献金が五千円。「交通費に困る人のために」と、指定つきです');
      await K.say('megumi', 'l', '一万円！ じゃあ夜のおやつ、今年は豪華にしましょうよ。去年は足りなかったのよ');
      await K.observe({
        id: 'e6obs', q: '決める前に、机の上を見る', done: '話し合いへ', spots: [
          { id: 'budget', label: '予算書', title: '予算書(航)', x: 3.25, y: 3.0, z: 0.8, body: '参加費 6,000円 × 見込み24名。会場費、食費、講師謝礼、保険、印刷費。<br>差し引き <b>残り 10,000円</b>。<br>欄外に小さく「指定献金 5,000円(交通費補助)※ほかの用途には使えない」。<br><br><b>見えたこと</b>　自由に使えるお金と、使い道が決まっているお金が、別の行に書いてある。' },
          { id: 'forms', label: '申込書の束', title: '申込書の束', x: 2.75, y: 3.3, z: 0.8, body: '灯町教会からの申し込みが、まだ少ない。駅からのバスは、片道950円。<br>一枚だけ、連絡欄に何か書いて、消した跡がある。<span class="hand">「交通費が」</span>まで、読める。<br><br><b>見えたこと</b>　この紙を書いた人は、この部屋にいない。' },
          { id: 'memo', label: '去年の反省メモ', title: '去年の反省メモ(恵さん)', x: 2.2, y: 3.1, z: 0.8, body: '・雨で、玄関がすべった。雨具を持っていない人がいた。<br>・夜のおやつが、9時にはなくなった。<br>・初参加の人の感想「記念のしおりが、うれしかった」。<br><br><b>見えたこと</b>　どれも、本当に困ったこと、喜ばれたことだ。全部は、かなえられない。' },
          K.bananaSpot(6, '机の真ん中に、バナナが三房。<br>予算書の「差し入れ」の欄は、空白のままだ。航が首をかしげている。')]
      });
      await K.think('決める前に、だれの声を聞くか');
      const acts = await K.timeline({
        id: 'e6time', q: '決める前に、15分。何をする？', budget: f.move5 ? 12 : 15, minPick: 1, acts: [
          { id: 'read', t: '申込書を読み直す', min: 5, sub: '遠くから来る人、初めての人のこと' },
          { id: 'kan', t: '奏に聞く', min: 4, sub: '「初めて来る人は、何に困ると思う？」' },
          { id: 'wat', t: '航に、指定献金の決まりを聞く', min: 3, sub: '何に使えて、何に使えないか' },
          { id: 'meg', t: '恵さんに、去年のことを聞く', min: 4, sub: '反省メモの中身' },
          { id: 'vote', t: 'すぐ多数決にする', min: 2, sub: '時間がない。手を挙げてもらう' }]
      });
      const did = id => acts.includes(id); f.missing = did('read') || did('kan'); let rule = !!f.objection;
      for (const id of acts) {
        if (id === 'read') { await K.n('申込書を、一枚ずつ読んだ。灯町教会の学生が二人。往復のバス代は1,900円。\n消した跡のある一枚は、名前の欄に「柚木」とあった。初めての参加、と丸がついている。'); await K.t('この人たちは、今日の話し合いを知らない。結果だけが、届く'); }
        else if (id === 'kan') { await K.me('奏。初めて来る人は、何に困ると思う？'); await K.say('kanade', 't', '……交通費、だと思います。参加費は、案内に書いてあるので覚悟できます。でも、バス代は、調べるまで分からなくて'); await K.say('kanade', 'w', 'それと……「困っています」と言う先が、分からないと思います。知らない人ばかりなので'); }
        else if (id === 'wat') { rule = true; await K.say('wataru', 'n', '指定献金は、指定された目的にしか使えません。おやつや記念品には回せませんし、余ったら、同じ目的のために繰り越すか、献金された方におたずねします'); await K.say('wataru', 't', '……聞いていただけて、よかったです。言い出す間が、なかったので'); K.note('決定権', '指定献金5,000円は、交通費の補助にだけ使う(会計の航に確認)'); }
        else if (id === 'meg') { await K.say('megumi', 't', 'おやつはね、足りないと、夜の話し合いが早く終わっちゃうのよ。部屋にもどっちゃうから'); await K.say('megumi', 'n', '……でも、いちばん困ったのは雨。玄関で、初めての子がころんだの。私、雨具のこと、何も考えてなかった'); }
        else if (id === 'vote') { f.voted6 = true; }
      }
      let v;
      if (f.voted6) {
        await K.me('時間がないので、手を挙げてください。おやつ、記念品、予備費、交通費の補助');
        await K.n('恵さんが、おやつに勢いよく手を挙げた。凛は、恵さんを見てから、同じほうに挙げた。航は記念品。\n奏は、どれにも挙げなかった。「どれでも、大丈夫です」。');
        v = { aid: 0, reserve: 2, snack: 5, gift: 3, thanks: 0 };
        await K.n('おやつ5,000円、記念品3,000円、予備費2,000円。\n交通費の補助は、指定献金の5,000円だけになった。');
      } else {
        await K.think('一万円を、どう分けるか');
        v = await K.envelopes({
          id: 'e6env', q: '千円札10枚を、封筒に分ける', total: 10, unit: 1000, done: 'この配分にする', envs: [
            { id: 'aid', t: '交通費の補助', sub: '指定献金5,000円は、はじめからここ', fixed: 5 },
            { id: 'reserve', t: '雨の日の予備費', sub: '雨具、マット、急な買い物' },
            { id: 'snack', t: '夜のおやつ', sub: '恵さん「去年は9時になくなったのよ」' },
            { id: 'gift', t: '初参加の人への記念品', sub: f.gift === 'cut' ? '5週前に削った。航は、まだ気にしている' : f.gift === 'heard' ? '5週前に、簡素にすると決めた' : '去年、喜ばれたもの' },
            { id: 'thanks', t: '講師へのお礼の花', sub: '謝礼とは別に' }]
        });
      }
      f.env6 = v; f.reserve = v.reserve;
      if (v.snack === 0) await K.say('megumi', 'n', '……おやつは、ゼロ？ まあ、いいけど。持ち寄りにしましょうか。私、焼くわよ');
      else if (v.snack >= 4 && !f.voted6) await K.say('megumi', 'l', 'やった！ 今年は9時を越えられるわね');
      if (v.reserve === 0) await K.say('wataru', 't', '予備費がゼロですと、当日の急な出費は、だれかの立て替えになります。……記録には、そう書いておきます');
      K.note('記録', '残金1万円の配分：補助' + (v.aid + 5) + '千円(うち指定献金5千円)／予備費' + v.reserve + '千円／おやつ' + v.snack + '千円／記念品' + v.gift + '千円／講師へのお礼' + v.thanks + '千円' + (f.voted6 ? '(多数決)' : ''));
      /* 予備費の決まり */
      f.authority = 'solo'; f.recorded = false;
      if (v.reserve > 0) {
        await K.say('wataru', 'n', '予備費ですが、当日はだれが、いくらまで使ってよいことにしますか。真木さんは開会の前、講師の先生を迎えに出られますよね');
        const a = await K.choose([
          { id: 'field', t: '「その場にいる人の判断で、三千円まで」', sub: 'レシートを封筒に入れて、あとで航に報告。封筒に書いて貼っておく' },
          { id: 'pair', t: '「使うときは、私と航の二人で確認する」', sub: '封筒に書いて貼っておく' },
          { id: 'solo', t: '「使うときは、私に連絡して」', sub: '口頭で伝える' }], { id: 'e6auth', q: '予備費を使えるのは' });
        f.authority = a; f.recorded = a !== 'solo';
        if (a === 'field') { await K.say('wataru', 's', '封筒に貼っておきます。「現場の判断で三千円まで。レシートは中へ。あとで航に報告」'); K.note('予備費', '当日は、現場にいる人の判断で3,000円まで。レシートを封筒へ、あとで航に報告(封筒にメモ)'); }
        else if (a === 'pair') { await K.say('wataru', 'n', '封筒に書いておきます。「使うときは、真木と航の二人で確認」'); K.note('予備費', '使うときは、真木と航の二人で確認(封筒にメモ)'); }
        else { await K.say('wataru', 'n', '……承知しました。空欄、としておきます'); await K.t('紙に書くほどのことでもない。当日は、私がいる'); }
      }
      /* 補助の案内 */
      await K.think('追加の案内を、今夜出す。補助が必要な人は、どうやって申し込むのか');
      const ed = await K.edit({ id: 'e6edit', q: '今夜出す、追加の案内。交通費の補助を、どう知らせる？', head: '合宿のご案内(追記)', parts: ['交通費の補助があります。', { id: 'how', opts: AID }, '。'], done: 'これで出す' });
      f.aid = AK[ed.how]; f.fundOK = true;
      if (f.aid === 'flat') {
        if (rule) { await K.say('wataru', 'w', 'あの……指定献金は「交通費に困る人のために」です。全員に一律で配ると、目的と違ってしまいます'); await K.n('一律に引くのは、自由に使える分だけにした。指定献金の五千円は、封筒に残した。'); K.note('異議', '航：指定献金を一律の値引きに回すのは、目的と違う → 自由に使える分だけを一律にした'); }
        else { f.fundOK = false; await K.n('航は、何か言いかけて、帳簿に目を落とした。\n指定献金の五千円も、一律の値引きに回った。'); }
      }
      K.note('決定権', '交通費の補助の申し込み方：' + { direct: '責任者に直接申し出る', line: 'グループの連絡に返信する', form: '申込書の欄に○(理由は不要)', flat: '全員一律500円引き' }[f.aid]);
      /* 三日後 */
      await K.banner('水曜の夜 ― 会計の打ち合わせ', '', 1400); K.room(wed(f)); K.hud({ title: '第6話 水曜の夜', clock: '19:40' });
      if (f.aid === 'form') { f.applied6 = 3; await K.say('wataru', 'n', '補助の欄に○がついた申込書が、三枚ありました。お名前は、私と真木さんだけが見ます'); await K.n('三人で分けると、ひとり' + Math.floor((v.aid + 5) * 1000 / 3 / 100) * 100 + '円ほど。足りるかは分からない。でも、三人いたことは、分かった。'); }
      else if (f.aid === 'flat') { f.applied6 = 0; await K.say('megumi', 's', '500円引き、喜ばれてるわよ。公平でいいわね'); await K.n('申込書は、日曜から二枚増えた。'); }
      else { f.applied6 = 0; await K.say('megumi', 's', '補助の申し出、ひとりもなかったのね。みんな、足りているのよ'); await K.say('wataru', 't', '……そう、でしょうか'); }
    },

    B: async function () {
      const S = K.S, f = S.f; K.hud({ title: '第6話 日曜の夜', clock: '21:40' });
      S.seat[6] = 'yuzuki'; await K.handPhone('経験のある人');
      await K.banner('席を替わる ― 柚木の部屋<small>まだ、会ったことのない人。この人に見えたこと、聞こえたことだけ。</small>', 'seat', 2300); K.audio.bgm('seat'); K.audio.se('chair'); K.hud({ title: '柚木の席から' });
      K.scene(A.home({ desk: 'phone', people: [{ who: 'yuzuki', x: 2.5, y: 3.25, dir: 'N', me: true }], empty: [{ x: 1.25, y: 2.3, dir: 'E' }], alt: '夜の部屋。机の上に、合宿の案内' }), 'seat');
      await K.n('灯町教会に通いはじめて、三か月。先週、思いきって、青年の合宿に申し込んだ。\n参加費6,000円。駅からのバスは、往復で1,900円。今月のアルバイト代は、もう家賃に消えた。');
      await K.n('連絡欄に「交通費が」と書いて、消して、そのまま出した。\n今夜、追加の案内が届いた。' + (f.aid === 'form' ? '新しい申込書の用紙が、一枚ついている。' : ''));
      await K.card('合宿のご案内(追記)', '交通費の補助があります。' + K.esc(AID[AK.indexOf(f.aid)]) + '。', '読んだ');
      const L = { form: [{ id: 'y1', t: '「補助を希望する」に、○', ok: true, why: '理由は書かなくていい。○だけなら、つけられる' }, { id: 'y2', t: 'だれが、これを考えてくれたんだろう', ok: true, why: '声に出して、言ってみた' }],
        direct: [{ id: 'y1', t: '補助を、お願いしたいのですが', ok: false, alt: '(案内を、机に置く)', why: '会ったこともない責任者に、お金がないと言いに行くことになる' }, { id: 'y2', t: '帰りは、駅まで歩けばいい', ok: true, why: '一時間くらいなら、歩ける' }],
        line: [{ id: 'y1', t: '補助を、お願いしたいのですが', ok: false, alt: '(スマホを伏せる)', why: '青年のグループには、まだ入れてもらっていない。入っていても、全員が読む' }, { id: 'y2', t: '帰りは、駅まで歩けばいい', ok: true, why: '一時間くらいなら、歩ける' }],
        flat: [{ id: 'y1', t: '500円引き。……バスは、往復で1,900円', ok: true, why: '計算は、すぐにできた' }, { id: 'y2', t: 'もう少しだけ、助けていただけますか', ok: false, alt: '(案内を、引き出しにしまう)', why: 'たずねる欄が、どこにもない。全員が同じなのに、自分だけ、とは言えない' }] }[f.aid];
      await K.bubbles({ id: 'e6bub', who: '柚木', q: '柚木が言いかけた言葉に、さわる', lines: L.concat([{ id: 'y3', t: '行ってみたい', ok: true, why: 'それは、本当だった' }]) });
      await K.n(f.aid === 'form' ? '○をつけて、封をした。次の朝、ポストに入れた。' : '取り消しの連絡をしようか、二日間、迷った。\n……行くことにした。行きだけ、バスに乗って。');
      await K.banner('自分の席にもどる', '', 1100); K.audio.bgm('room'); K.room(wed(f)); K.hud({ title: '第6話 水曜の夜', clock: '20:20' });
      const o = [];
      if (f.aid !== 'form') o.push({ id: 'form', t: '航に ―「申込書に『補助を希望する(理由は不要)』の欄を足して、もう一度、案内を出したい」' });
      if (f.reserve > 0 && f.authority !== 'field') o.push({ id: 'field', t: '航に ―「予備費は、その場にいる人の判断で三千円まで、にしよう。紙に書いて、封筒に貼る」' });
      if (!f.fundOK) o.push({ id: 'fund', t: '航に ―「指定献金を一律の値引きに回したのは、まちがいだった。もどして、献金された方におたずねしたい」' });
      if (!f.missing) o.push({ id: 'voice', t: '奏に電話して ―「次にお金のことを決めるときは、先に聞かせて。初めて来る人が、何に困るか」' });
      o.push({ id: 'none', t: '何も言わずに、帰る' });
      const r = await K.choose(o, { id: 'e6redo', q: '言い直せるのは、一言だけ' }); f.redo6 = r;
      if (r === 'form') { await K.say('wataru', 's', '今夜のうちに、刷り直します。○だけでよい、と大きく書きましょう'); await K.n('次の週、○のついた申込書が、三枚とどいた。一枚は、連絡欄に消した跡があった。'); f.aid = 'form'; f.aidLate = true; f.applied6 = 3; K.note('決定権', '補助の申し込み方を変えた：申込書の欄に○(理由は不要)'); }
      else if (r === 'field') { await K.say('wataru', 'n', '封筒に貼っておきます。「現場の判断で三千円まで。レシートは中へ。あとで航に報告」'); f.authority = 'field'; f.recorded = true; K.note('予備費', '当日は、現場にいる人の判断で3,000円まで。レシートを封筒へ、あとで航に報告(封筒にメモ)'); }
      else if (r === 'fund') { await K.say('wataru', 'w', '……言っていただけて、ほっとしました。帳簿を、どう書けばいいのか、迷っていたんです'); f.fundOK = 'late'; K.note('記録', '指定献金5,000円を、交通費補助の封筒にもどした(献金者に確認する)'); }
      else if (r === 'voice') { await K.say('kanade', 'o', '……私で、いいんですか'); await K.say('kanade', 't', 'はい。次は、先に言います'); f.missing = 'late'; K.note('記録', 'お金のことを決める前に、その場にいない人の立場を先に聞く'); }
      else await K.n('金庫の鍵を、航に返した。');
    },

    recap(f) {
      const o = [], v = f.env6 || {};
      o.push(f.voted6 ? '時間がなくて、すぐ多数決にした' : f.missing ? '決める前に、その場にいない人のことを確かめた' : 'その場にいる人の声で、決めた');
      o.push('一万円の配分：補助' + ((v.aid || 0) + 5) + '千円／予備費' + (v.reserve || 0) + '千円／おやつ' + (v.snack || 0) + '千円／記念品' + (v.gift || 0) + '千円／お礼' + (v.thanks || 0) + '千円');
      o.push('予備費を使える人：' + (f.reserve > 0 ? { field: '現場にいる人の判断で三千円まで(封筒にメモ)', pair: '真木と航の二人で確認(封筒にメモ)', solo: '責任者に連絡してから(口頭)' }[f.authority] : '予備費の封筒は、空'));
      o.push('補助の申し込み方：' + { direct: '責任者に直接申し出る', line: 'グループの連絡に返信する', form: '申込書の欄に○(理由は不要)' + (f.aidLate ? '(案内を出し直した)' : ''), flat: '全員一律500円引き' }[f.aid]);
      if (f.fundOK !== true) o.push(f.fundOK === 'late' ? '指定献金を一律の値引きに回したが、あとでもどした' : '指定献金も、一律の値引きに回った');
      return o;
    },
    views(f) {
      return [
        ['柚木', f.aid === 'form' ? '○をひとつ、つけただけ。それで、行けることになった。' : 'バスは、行きだけにした。帰り道のことは、その日に考える。'],
        ['航', f.fundOK === false ? '指定献金の欄を、どう書けばいいのか。帳簿を、三回開いて、閉じた。' : f.authority === 'field' ? '「あとで報告」でよい、と書いてある。任されるのは、こわい。でも、うれしい。' : '当日、真木さんがいないあいだに雨が降ったら。……考えすぎだろうか。'],
        ['恵', (f.env6 || {}).snack >= 4 ? '今年のおやつは、9時を越えられる。それだけで、夜の話は深くなるのよ。' : '雨具のこと、私は去年、考えもしなかった。おやつは、焼けばいいわ。'],
        ['奏', f.missing === true ? '「初めて来る人は、何に困ると思う？」と聞かれた。私が、いちばん最近、初めてだった。' : f.missing === 'late' ? '次は、先に聞かせて、と言われた。……言うことを、考えておく。' : '「どれでも大丈夫です」と言った。バス代のことは、言わなかった。']];
    }
  };
})();
