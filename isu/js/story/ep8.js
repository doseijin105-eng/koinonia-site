/* 第8話 あなたのいない45分 ― 次の世代に委ねる(Ⅱテモテ2:1-2、エペソ4:11-16)
   前半は責任者として「引き継ぎの鞄」と、出がけの一言。そのあと奏の席で45分。
   これまでの事実で、奏にできることが変わる:
     deputy===true      … 代理に頼める(なければ受付を一つに減らす、など)
     kanadeExplain      … 奏が自分で配置を変えられる(なければ図を描いて相談する／恵に任せる)
     authority==='field'… 予備費で雨具を買える(なければ傘を借りる／待ってもらう)
     qPromise&&promiseKept … 「わからないので一緒に確かめましょう」と言える
     voicePlace         … 凛が口で別案を出す(なければ紙のメモで気づく)。安全の情報はどの道でも届く
   結末 e8.out = ontime 開会 / small 規模縮小 / reset 仕切り直し。どれにも希望と課題がある */
'use strict';
(function () {
  const K = window.K, A = K.art;
  const PPL = () => [{ who: 'kanade', x: 5.0, y: 5.2, dir: 'S', stand: true }, { who: 'rin', x: 1.95, y: 2.1, dir: 'S', stand: true }, { who: 'megumi', x: 6.5, y: 3.2, dir: 'W', stand: true }];
  const base = x => Object.assign({ rec: 'door', drink: 'far', lug: 'wall', chairs: 'rows', light: 'rain', people: PPL(), fold: { x: 8.45, y: 5.5, dir: 'W', folded: true } }, x || {});
  const hm = m => { const t = 13 * 60 + 15 + m; return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  K.lodge8 = base;

  K.EP[8] = {
    A: async function () {
      const S = K.S, f = S.f, e = f.e8 = {};
      let used = 0, cfg = base();
      const show = (patch, cls) => { cfg = Object.assign({}, cfg, patch || {}); K.scene(A.lodge(cfg), cls); };
      const spend = m => { used += m; K.hud({ clock: hm(used) }); };
      K.safe = null; K.audio.bgm('rain'); K.hud({ title: '第8話 合宿当日', clock: '13:13' });
      show({ people: PPL().concat([{ who: 'me', x: 4.4, y: 6.4, dir: 'N', stand: true }]) }, 'rainy');
      const bg = !!K.bagRun;   // 「もう一度、あの45分」では、前置きを短く
      if (bg) await K.n('合宿当日。雨。あなたは、講師の先生を駅まで迎えに行く。\n運転中は、電話に出られない。会計の航は、まだ電車の中だ。');
      else {
      await K.n('合宿当日。雨待の森・青年の家。開会は午後2時。\n昼すぎから、雨になった。');
      await K.msg('講師の先生', '電車が雨で遅れています。雨待駅には1時40分ごろ着きます。迎えをお願いできますか。');
      await K.n('駅までは、車で片道20分。運転の登録をしているのは、あなただけ。\n運転中は、電話に出られない。');
      await K.msg('航', 'すみません、同じ線で止まっています。受付に間に合わないかもしれません。');
      }
      await K.n(bg ? 'あなたは鞄を、奏に渡した。ゆうべ入れた三つと、入らなかったもの。' : 'あなたは鞄を、奏に渡した。この8週間で、中に入ったものと、入らなかったもの。');
      const dep = f.depWho === 'megumi' ? '恵' : '凛';
      const bag = [
        ['進行表', true, '今日の流れ。開会は午後2時'],
        ['担当表', f.deputy === true, '代理の欄：受付＝奏、会計＝' + dep + '(本人の同意あり)', f.deputy === 'weak' ? '代理の欄に「凛」。本人は、うなずいただけだった' : '代理の欄は、空いたまま'],
        ['配置図', !!f.kanadeExplain, '奏が描いて、準備会で奏が説明したもの', 'あなたが清書したもの。奏の説明を、みんなは聞いていない'],
        ['予備費の封筒', f.authority === 'field', 'メモ「現場の判断で3,000円まで。あとで航に報告」', f.authority === 'pair' ? 'メモ「使うときは、真木と航の二人で確認」' : 'メモなし。使ってよいかは、あなたしか知らない'],
        ['「わからないこと」の紙', !!(f.qPromise && f.promiseKept), f.promiseKept === 'late' ? '奏の質問に、遅れて、謝って、調べて返した紙' : '奏の質問に、調べて返した紙', f.qPromise ? '奏の質問。返事は、まだ書かれていない' : '入っていない'],
        ['言い残しメモの箱', !!f.voicePlace, '「言いにくかったこと」を書く紙と箱', '入っていない'],
        ['緊急連絡カード', true, 'けが・急病・危険のときは、だれでも、すぐに。責任者の許可はいらない']];
      e.bag = bag.filter(b => b[1]).length;
      await K.card('引き継ぎの鞄', bag.map(b => `<p><span class="stamp ${b[1] ? 'c1' : 'c2'}">${b[1] ? 'ある' : 'ない'}</span><b>${b[0]}</b><br>${b[1] ? b[2] : b[3]}</p>`).join(''), '鞄をとじる');
      await K.think('席を外す前に、何を言い残すか');
      e.part = await K.choose([
        { id: 'trust', t: '「奏さん、雨の変更は任せる。開会を遅らせる判断も、含めて」' },
        { id: 'call', t: '「何かあったら、電話して」' },
        { id: 'megumi', t: '「恵さん、あとお願いします」' },
        { id: 'usual', t: '「いつも通りで、大丈夫だから」' }], { id: 'e8part', q: '出がけに、一言だけ' });
      await K.n('車のドアを閉める。ワイパーが動きだす。\nここから先の45分を、あなたは見ることができない。');

      /* ── 奏の席 ── */
      await K.handPhone('経験のある人');
      await K.banner('席を替わる ― 奏<small>あなたのいない45分。奏に見えること、できることだけ。</small>', 'seat', 2400);
      K.audio.se('chair'); show({ people: PPL() }, 'seat'); K.hud({ title: '奏の席から', clock: hm(0) });
      await K.t(f.tag === true ? '鞄のポケットに、あの日の名札が入っている。「奏」。書いてもらった字だ' : f.tag === 'late' ? '三回目の準備会には、私の名札が用意してあった。いまも鞄に入っている' : '鞄のポケットに、自分で書いた名札が入っている');
      const ap = f.apology === 'good' ? '間違えたら、直せばいい。真木さんは、そうした' : f.apology ? 'あの冗談のことは、まだ少し、胸に残っている' : '間違えないように。それだけを考えている';
      await K.t({ trust: '「任せる。遅らせる判断も含めて」。真木さんは、私を見て言った', call: '「何かあったら電話して」。……まず、電話してみよう', megumi: '「恵さん、あとお願いします」。真木さんは、私のほうは見なかった', usual: '「いつも通りで大丈夫」。……いつも通りが、今日はできない' }[e.part] + '\n' + ap);
      if (e.part === 'call') { await K.n('呼び出し音。十回。出ない。もう一度。出ない。'); spend(4); }

      /* 1 配置を変える */
      await K.n('開会の集いは、中庭のテントの予定だった。この雨では使えない。\n多目的室に全員を入れる配置に、変えるしかない。');
      const learned = f.megumiWait || f.megumi1;
      const P4 = [{ id: 'rec', t: '受付の机', init: 'door', spots: [{ id: 'side', t: '入口の横' }, { id: 'door', t: '入口の正面' }, { id: 'out', t: '玄関の外' }] }, { id: 'drink', t: 'お茶', init: 'far', spots: [{ id: 'near', t: '入口の近く' }, { id: 'far', t: '奥の窓ぎわ' }] }, { id: 'lug', t: '荷物置き場', init: 'wall', spots: [{ id: 'door', t: '入口のそば' }, { id: 'wall', t: '奥の壁ぎわ' }] }, { id: 'chairs', t: '椅子', init: 'rows', spots: [{ id: 'circle', t: '輪にする' }, { id: 'rows', t: '前向きに並べる' }] }];
      const old = { rec: 'door', drink: 'far', lug: 'wall', chairs: 'rows' };
      let lay = null, taken = false;
      if (e.part === 'megumi' && !learned) {
        await K.say('megumi', 'l', 'はいはい、じゃあ去年と同じでいきましょ！ 机はここ、受付は入口の正面！');
        const c = await K.choose([{ id: 'say', t: '「あの……配置図が、あります」', lock: (f.kanadeExplain || f.voicePlace) ? null : '声が、出なかった。この部屋で、自分の案を口にしたことがない' }, { id: 'no', t: '恵さんの言うとおりに動く' }], { id: 'e8meg' });
        if (c === 'say') { await K.say('megumi', 'o', 'あ、そうだった。奏ちゃんの案だったわね。ごめんごめん、どうぞ'); } else taken = true;
      } else if (e.part === 'megumi') {
        if (f.megumiWait) K.link('svn');
        await K.say('megumi', 's', '奏ちゃん。配置のことは、あなたがいちばん分かってるでしょ。言って。私は手を動かすから');
      }
      if (taken) { lay = old; e.layBy = 'megumi'; spend(6); await K.n('六分で、部屋は去年と同じ形になった。恵さんの手は早い。'); }
      else if (f.kanadeExplain) {
        K.link('map'); await K.t('あの配置図は、私が描いて、私が説明した。どこを動かせばいいか、わかる');
        lay = await K.layout({ id: 'e8lay', q: '雨の日の配置に変える(さわると場所が変わります)', pieces: P4, render: v => A.lodge(Object.assign({}, cfg, v)) });
        e.layBy = 'kanade'; spend(f.megumiWait ? 6 : 8);
        await K.as('kanade', '変えます。' + ({ side: '受付は入口の横に下げます。先に中へ入ってもらって、それから名前を聞きます', door: '受付は入口の正面のままで', out: '受付は玄関の外、ひさしの下に出します' }[lay.rec]) + '。');
        if (f.megumiWait) K.link('svn');
        if (f.megumiWait) await K.say('megumi', 's', '……五、六、七。うん、ぜんぶ聞いた。置きなおしなしで、いけるわよ'); else await K.say('megumi', 'o', 'はい、了解。……奏ちゃん、声、ちゃんと通るのね');
      } else {
        await K.t('配置図は、真木さんの清書。もとは私の案だったけれど、みんなの前で説明したことは、ない');
        const c = await K.choose([{ id: 'draw', t: '図を描きながら、凛さんと恵さんに相談する', from: f.megumiWait ? K.from('svn') : '', sub: f.megumiWait ? '恵さんは、先に七つ数えてくれる(10分)' : '時間はかかる(14分)' }, { id: 'meg', t: '恵さんに任せる', sub: '去年の並べ方になる(6分)' }], { id: 'e8draw' });
        if (c === 'draw') {
          await K.n('ホワイトボードの裏に、線を引く。「ここが入口で……雨だと、ここに列ができて……」');
          await K.say('megumi', 's', f.megumiWait ? '……五、六、七。奏ちゃん、ほかには？ ないなら、椅子は私がやるわ' : 'なるほど。じゃあ椅子は私がやるわ。いつもの並べ方でいい？'); await K.say('rin', 'n', '濡れた荷物は、入口のそばがいいと思います');
          const v = await K.layout({ id: 'e8lay2', q: '受付とお茶の場所は、奏が決める', pieces: P4.slice(0, 2), render: v => A.lodge(Object.assign({}, cfg, { lug: 'door', chairs: 'rows' }, v)) });
          lay = { rec: v.rec, drink: v.drink, lug: 'door', chairs: 'rows' }; e.layBy = 'team'; spend(f.megumiWait ? 10 : 14);
          await K.n('図には、三人の字が混ざった。だれがどこを決めたか、三人とも知っている。');
        } else { lay = old; e.layBy = 'megumi'; spend(6); await K.say('megumi', 'l', 'はいはい、任せて！ 去年と同じでいくわね'); }
      }
      e.lay = lay; show(lay);
      await K.n({ side: '入ってきた人は、まず屋根の下に入れる。名前を聞くのは、そのあと。', door: '入口の正面の机の前で、最初の二人が立ち止まった。そのうしろは、もう雨の中だ。', out: 'ひさしの下の机は、十分ほどで端が濡れはじめた。名簿の紙が、波うっている。' }[lay.rec]);

      /* 2 受付の担当が来られない */
      await K.n('1時半。受付を開ける時間。\n名簿と参加費を受けもつ航さんは、まだ電車の中だ。');
      const o2 = [];
      if (f.deputy === true) o2.push({ id: 'dep', t: '代理の' + dep + 'さんに頼む', from: K.from('dep'), sub: '担当表に名前がある。金庫と一覧の場所も、聞いている(5分)' });
      if (f.deputy === 'weak') o2.push({ id: 'weak', t: '代理の欄の凛さんに、聞いてみる', sub: '「難しければ断ってください」と添えて(7分)' });
      o2.push({ id: 'one', t: '受付を一つに減らす', sub: '名前の確認だけ。参加費は夕食のときに(6分)' }, { id: 'self', t: '金庫を探して、自分でやる', sub: '場所も金額も、聞いていない(12分)' });
      await K.think('受付を、だれが、どうするか');
      e.rec8 = await K.choose(o2, { id: 'e8rec', q: '受付を、どうする？' });
      if (e.rec8 === 'dep') { await K.say(f.depWho === 'megumi' ? 'megumi' : 'rin', 's', 'はい。金庫は事務室の二番目の引き出し、でしたよね'); await K.n('参加費の一覧は、ファイルの最初のページ。あの日、航さんが言ったとおりの場所にあった。'); show({ cash: true }); spend(5); }
      else if (e.rec8 === 'weak') { await K.as('kanade', '凛さん、会計の代わりを……お願いできますか。難しければ、断ってください'); await K.say('rin', 'w', '……ごめんなさい。金庫の場所を、聞いてないんです。でも、名簿のほうなら。お名前を呼ぶのは、好きなので'); await K.n('受付は、名前の確認だけにした。「参加費は夕食のときに」と紙に書いて、貼った。'); spend(7); }
      else if (e.rec8 === 'one') { await K.as('kanade', '受付を、ひとつにします。お名前だけ確認して、参加費は夕食のときに'); await K.say('megumi', 'n', 'あら、いいの？ ……まあ、航くんが来てからのほうが、まちがいないか'); spend(6); }
      else { await K.n('事務室の引き出しを、上から順にあける。二番目に、金庫。鍵は……どこだろう。'); await K.n('十分後。参加費の封筒が三つ集まった。だれがいくら払ったかは、紙の端に書いた。\n金額が合っているかは、わからない。'); show({ cash: true }); spend(12); }

      /* 3 初めての人と、雨の中の6人 */
      show({ people: cfg.people.concat([{ who: 'yuzuki', x: 5.75, y: 6.5, dir: 'N', stand: true, emote: 'dots' }]) });
      await K.n('1時35分すぎ。予定より早く、ひとり着いた。\n傘をたたんで、入口の壁ぎわに立っている。名札は、まだない。');
      await K.msg('灯町教会・岳さん', 'バス停に着きました。6人で歩きます。傘が2本しかなくて、少し遅れるかも。');
      const welcome = async late => {
        if (late) { await K.n('壁ぎわに、名札のない人が、まだ立っている。'); await K.t('……あの日の、私だ'); }
        await K.as('kanade', 'こんにちは。……来てくださって、ありがとうございます');
        await K.n('「いらっしゃいませ」と言いかけて、やめた。ここは、店ではない。');
        await K.say('yuzuki', 'w', 'あの、早く着きすぎてしまって……。初めてで、勝手がわからなくて');
        await K.as('kanade', 'お名前、どう書くのがいいですか'); await K.say('yuzuki', 'o', 'え。……柚木、です。ゆずき');
        K.audio.se('stamp');
        if (f.tag === true || f.tag === 'late') K.link('tag');
        await K.n('奏は白い名札に「柚木」と書いた。' + (f.tag === true ? 'あの日、自分がしてもらったように。' : f.tag === 'late' ? '三回目の日、自分の名札が用意してあったことを思い出しながら。' : 'あの日、自分がしてほしかったように。'));
        await K.n('壁に、教会から積んできた折り畳み椅子が一脚、立てかけてある。');
        const dr = A.LODGE.drink[cfg.drink];
        const c = await K.choose([{ id: 'fold', t: '折り畳み椅子をひらいて、お茶のそばに置く' }, { id: 'mine', t: '並んでいる椅子に案内して、自分は立つ' }], { id: 'e8chair' });
        e.seatY = c; K.audio.se('chair');
        const ppl = cfg.people.filter(p => p.who !== 'yuzuki');
        if (c === 'fold') show({ fold: null, people: ppl.concat([{ who: 'yuzuki', x: dr[0] - 0.9, y: dr[1] + 0.25, dir: 'S', fold: true, mood: 's', tag: '柚木' }]) });
        else show({ people: ppl.concat([{ who: 'yuzuki', x: cfg.chairs === 'circle' ? 4.5 : 4.3, y: cfg.chairs === 'circle' ? 4.8 : 4.2, dir: cfg.chairs === 'circle' ? 'N' : 'W', mood: 's', tag: '柚木' }]) });
        await K.say('yuzuki', 's', c === 'fold' ? '……ここ、すわっていいんですか。ありがとうございます' : '……えっと、あなたは、すわらなくて……。ありがとうございます');
        e.welcome = late ? 'late' : 'early'; spend(5);
      };
      const rainFix = async () => {
        const o = [];
        o.push({ id: 'buy', t: '売店でポンチョを買ってきてもらう', from: K.from('yen'), sub: '予備費から2,800円。レシートは封筒へ(6分)', lock: f.authority !== 'field' ? (f.authority === 'pair' ? '予備費は「真木と航の二人で確認」。二人とも、いない' : '予備費を使ってよいのか、だれも聞いていない') : (f.reserve != null && f.reserve < 3) ? '予備費の封筒には、千円札が' + f.reserve + '枚。ポンチョは2,800円' : null });
        o.push({ id: 'borrow', t: '事務室で傘を借りて、迎えに行ってもらう', sub: '借りられるのは4本。往復になる(10分)' }, { id: 'wait', t: 'バス停の待合所で、小降りを待ってもらう', sub: '開会には間に合わないかもしれない(2分)' });
        e.rain = await K.choose(o, { id: 'e8rain', q: '雨の中の6人のために' });
        if (e.rain === 'buy') { await K.say('rin', 's', '行ってきます。走ると二分……一曲の、半分です'); K.note('予備費', '合宿当日：雨具 2,800円(現場の判断で使った。レシートあり)'); show({ umb: true }); spend(6); }
        else if (e.rain === 'borrow') { await K.say('megumi', 's', 'じゃあ私が行ってくる。4本で二往復ね。……走るわよ'); show({ umb: true, people: cfg.people.filter(p => p.who !== 'megumi') }); spend(10); }
        else { await K.n('「小降りになるまで、待合所にいてください」と返信した。雨は、まだ強い。'); spend(2); }
      };
      const ord = await K.choose([{ id: 'yz', t: 'まず、入口の人のところへ行く' }, { id: 'rain', t: 'まず、雨の中の6人のために動く' }], { id: 'e8ord', q: '先に、どちらへ？' });
      if (ord === 'yz') { await welcome(false); await rainFix(); } else { await rainFix(); await welcome(true); }

      /* 4 わからないことを聞かれる */
      await K.say('yuzuki', 'w', 'あの……わたし、聖書を持っていなくて。それと、もし途中で帰ることになったら、バスは何時までありますか');
      await K.t('聖書は、貸し出し用が受付にある。バスの時間は……知らない');
      const model = f.qPromise && f.promiseKept;
      const q = await K.choose([
        { id: 'tog', t: '「わかりません。一緒に、確かめに行きましょう」', from: K.from('ask'), sub: '事務室の時刻表まで(3分)', lock: model ? null : '「わからない」と言っていい場なのか、まだ分からない' },
        { id: 'bluff', t: '「たぶん、夕方にもあると思います」', sub: '(1分)' }, { id: 'defer', t: '「責任者がもどったら、聞いておきます」', sub: '(1分)' }], { id: 'e8q' });
      if (q === 'tog') {
        await K.t(model === true ? '真木さんは、私の質問に「わからない。調べて返す」と言って、次の週、本当に返してくれた' : '真木さんは、私の質問を一度忘れた。謝って、それから調べてくれた。遅れても、返せばいい');
        await K.n('事務室の時刻表によれば、最終は17時05分。聖書は、受付の箱から一冊。\n柚木さんは時刻表を、スマホで撮った。'); e.q8 = 'together'; spend(3);
      } else if (q === 'bluff') {
        await K.n('言ってから、胸がざわついた。'); spend(1);
        const c = await K.choose([{ id: 'fix', t: '「すみません、いまのは当てずっぽうでした。確かめてきます」', sub: '(4分)' }, { id: 'leave', t: 'そのままにする' }], { id: 'e8fix' });
        if (c === 'fix') { await K.say('yuzuki', 's', 'あ、いえ……ありがとうございます。助かります'); await K.n('最終は17時05分。夕方のバスは、なかった。'); e.q8 = 'bluffFix'; spend(4); } else e.q8 = 'bluff';
      } else { await K.say('yuzuki', 'n', 'はい……すみません、お手数を'); e.q8 = 'defer'; spend(1); }

      if (K.bagRun || (K.mode === 'story' && S.run > 1)) await K.dayTurn(f, e, { spend });

      /* 5 安全の情報は、どの道でも届く。時間は使わない */
      if (f.voicePlace) {
        K.link('box'); await K.say('rin', 'd', '奏さん。外の階段、すべります。さっき一人、転びかけました');
        await K.say('rin', 'n', '受付を中に下げて、階段にマットを敷きませんか。……言うなら今だと思って');
      } else {
        show({ memo: true });
        await K.n('受付の机の上に、折った紙が一枚。凛さんの字だ。');
        await K.card('凛のメモ', '外の階段、すべります。さっき一人、転びかけました。<br>言おうと思ったけど、みんな忙しそうで。　　凛');
        await K.t('……この紙がなければ、気づかなかった');
      }
      await K.card('緊急連絡カード', 'けが・急病・危険のときは、<b>だれでも、すぐに</b>。<br>責任者の許可はいらない。時間も、話し合いの順番も、気にしなくていい。', '階段に札とマットを置く');
      const moved = f.voicePlace && lay.rec !== 'side'; if (moved) lay.rec = 'side';
      show({ sign: true, memo: false, rec: lay.rec }); K.audio.se('stamp'); e.safe = true; e.moved = moved;
      if (moved) await K.n('凛の案で、受付の机も中へ下げた。');

      /* 開会をどうするか */
      const left = 45 - used;
      await K.n(hm(used).replace('13:', '1時').replace('14:', '2時') + '分。' + (left > 0 ? '開会まで、あと' + left + '分。' : '午後2時を、もう過ぎている。'));
      if (e.part !== 'trust') await K.t('遅らせていいのか。短くしていいのか。……だれが決めるのかを、聞いていない');
      const o5 = [
        { id: 'ontime', t: '予定どおり、午後2時に開会する', lock: used > 45 ? 'もう2時を過ぎている' : e.rain === 'wait' ? '6人は、まだバス停にいる' : null },
        { id: 'small', t: '短くして開会する', sub: '賛美を一曲と、ひとこと自己紹介だけに' },
        { id: 'reset', t: '開会を30分遅らせて、仕切り直す', sub: e.part === 'trust' ? '「遅らせる判断も含めて、任せる」と言われている' : 'みんなに聞いてから、決める' }];
      await K.think('開会を、どうするか');
      e.out = await K.choose(o5, { id: 'e8out', q: '開会を、どうする？' });
      if (e.out !== 'ontime' && e.part !== 'trust') {
        if (f.megumiWait) await K.say('megumi', 's', '……七つ、数えたわ。奏ちゃんが決めたなら、私はそれで動く');
        else { await K.say('megumi', 't', e.out === 'reset' ? '遅らせるの？ 真木さんに聞かなくて、いい？' : '短くするの？ 真木さんの進行表と、変わっちゃうけど');
        await K.say('rin', 'd', '……いま、ここにいる人で決めるしか、ないと思います。私は、奏さんの案でいいです');
        await K.say('megumi', 's', '……そうね。じゃあ、そうしましょう'); }
      }
      if (e.out === 'ontime') await K.n('午後2時。' + (e.layBy === 'megumi' ? '去年と同じ並び方の部屋で、' : '配置図とは違う部屋で、') + '最初の賛美が始まった。');
      else if (e.out === 'small') await K.n('開会の集いは、15分に縮めた。ゲームはやめて、賛美を一曲と、ひとこと自己紹介だけ。\n遅れてきた人は、途中から輪に入った。');
      else await K.n('入口に紙を貼った。「開会は2時半からにします。それまで、お茶をどうぞ」。\n空いた30分、参加者はお茶のまわりで、ぽつぽつと話しはじめた。');
      e.used = used; e.cfg = { rec: lay.rec, drink: lay.drink, lug: lay.lug, chairs: lay.chairs };
      await K.n('遠くで、車の音がした。');
    },

    /* もどってきた責任者の、最初の一言 */
    B: async function () {
      const S = K.S, f = S.f, e = f.e8 || {}, c0 = e.cfg || {};
      const dr = A.LODGE.drink[c0.drink || 'far'], fold = e.seatY === 'fold';
      const ppl = [{ who: 'kanade', x: 5.2, y: 4.9, dir: 'S', stand: true }, { who: 'rin', x: 1.95, y: 2.1, dir: 'S', stand: true }, { who: 'megumi', x: 6.6, y: 2.6, dir: 'W', stand: true }, { who: 'guest', x: 3.1, y: 2.4, dir: 'W' }, { who: 'guest2', x: 4.3, y: 3.3, dir: 'W' },
      fold ? { who: 'yuzuki', x: dr[0] - 0.9, y: dr[1] + 0.25, dir: 'S', fold: true, mood: 's', tag: '柚木' } : { who: 'yuzuki', x: 4.3, y: 4.2, dir: 'W', mood: 's', tag: '柚木' }, { who: 'me', x: 4.4, y: 6.5, dir: 'N', stand: true }];
      const circ = c0.chairs === 'circle';
      if (circ) { const at = { kanade: [6.3, 5.1], guest: [2.8, 3.1, 'E'], guest2: [4.5, 1.4, 'S'] }; if (!fold) at.yuzuki = [4.5, 4.8, 'N']; ppl.forEach(p => { const q = at[p.who]; if (q) { p.x = q[0]; p.y = q[1]; if (q[2]) p.dir = q[2]; } }); }
      const cfg = Object.assign(K.lodge8(), c0, { people: ppl, sign: true, umb: e.rain !== 'wait', fold: fold ? null : { x: 8.45, y: 5.5, dir: 'W', folded: true, glow: true } });
      K.safe = null; K.audio.bgm('rain'); K.scene(A.lodge(cfg), 'rainy'); K.hud({ title: '第8話 もどってきた', clock: hm(e.out === 'reset' ? Math.max(57, (e.used || 0) + 5) : Math.max(50, (e.used || 0) + 3)) });
      await K.banner('自分の席にもどる', '', 1200);
      await K.n({ kanade: '玄関の扉をあける。部屋は、進行表の図と違っていた。奏が参加者の前に立って、何か説明している。', team: '玄関の扉をあける。ホワイトボードの裏に、手描きの図。三人の字が混ざっている。', megumi: '玄関の扉をあける。部屋は、去年と同じ並び方だった。恵さんが、汗をふいている。' }[e.layBy] + '\n外の階段には「すべります」の札と、マット。');
      await K.n(fold ? 'お茶のそばの、緑色の折り畳み椅子に、知らない人が座っている。名札には「柚木」。' : (circ ? '輪に並べた椅子に' : '椅子の列に') + '、知らない人が座っている。名札には「柚木」。\n奏は立ったままだ。壁には、折り畳み椅子が一脚、立てかけてある。');
      const o = [{ id: 'thanks', t: '「ありがとう。あとで、何があったか聞かせて」' }, { id: 'report', t: '「大丈夫だった？ 順番に報告して」' }];
      if (c0.rec !== 'door' || e.out !== 'ontime') o.push({ id: 'fix', t: e.out !== 'ontime' ? '「開会、予定どおりにできなかったの？」' : '「受付、もとの場所のほうがよくない？」' });
      if (!fold) o.push({ id: 'bring', t: '折り畳み椅子をひらいて、立っている奏のところへ運ぶ' });
      o.push({ id: 'sit', t: fold ? '何も言わず、いちばん後ろに立って見ている' : '何も言わず、折り畳み椅子をひらいて、いちばん後ろに座る' });
      e.first = await K.choose(o, { id: 'e8first', q: 'もどって、最初に' });
      if (e.first === 'thanks') { await K.say('kanade', 's', '……はい。長くなりますけど'); await K.say('megumi', 'l', '長いわよー。覚悟して'); }
      else if (e.first === 'report') { await K.say('kanade', 'w', 'あ、はい。ええと、まず1時15分に……'); await K.n('奏は、進行表の裏に書いたメモを、最初から読みあげはじめた。\n参加者が、こちらを見ている。'); }
      else if (e.first === 'fix') { await K.say('kanade', 'h', '……すみません'); await K.say('megumi', 't', '真木さん。いまは、このままでいきましょうよ'); await K.n('あなたは、口を閉じた。部屋は、あなたがいないあいだに決まった形で、もう動いている。'); }
      else if (e.first === 'bring') { K.audio.se('chair'); cfg.fold = null; cfg.people = ppl.map(p => p.who === 'kanade' ? { who: 'kanade', x: circ ? 6.1 : 5.3, y: circ ? 4.6 : 5.0, dir: circ ? 'W' : 'N', fold: true, mood: 's' } : p); K.scene(A.lodge(cfg)); await K.n('8週間前と同じ椅子を、同じように運んだ。'); await K.say('kanade', 'o', 'あ……'); await K.say('kanade', 's', '……ありがとうございます。この椅子、覚えてます'); }
      else { if (!fold) { K.audio.se('chair'); cfg.fold = null; cfg.people = ppl.map(p => p.who === 'me' ? { who: 'me', x: 7.6, y: 5.6, dir: 'W', fold: true } : p); K.scene(A.lodge(cfg)); } await K.n(fold ? 'あなたは、いちばん後ろの壁ぎわに立った。だれも、こちらを見ない。それで、よかった。' : 'あなたは、いちばん後ろで、折り畳み椅子をひらいた。座面は、少しひんやりしている。'); }
      e.chair8 = fold ? 'yuzuki' : e.first === 'bring' ? 'kanade' : e.first === 'sit' ? 'me' : 'empty';
      await K.n(e.out === 'reset' ? 'お茶のまわりで、だれかが笑った。開会まで、あと少し。' : '賛美が、二番に入った。');
    },

    recap(f) {
      const e = f.e8 || {}, o = [];
      o.push('鞄に入っていたもの：7つのうち' + (e.bag || 0) + 'つ');
      o.push('出がけの一言：' + ({ trust: '「任せる。遅らせる判断も含めて」', call: '「何かあったら電話して」', megumi: '「恵さん、あとお願いします」', usual: '「いつも通りで大丈夫」' }[e.part] || ''));
      o.push('配置：' + ({ kanade: '奏が自分で変えた', team: '奏が図を描き、三人で決めた', megumi: '恵が去年と同じに並べた' }[e.layBy] || ''));
      o.push('受付：' + ({ dep: '代理が引き受けた', weak: '代理の欄の凛は金庫を知らず、名前の確認だけにした', one: '一つに減らした', self: '奏が金庫を探して、自分でやった' }[e.rec8] || ''));
      o.push('初めての人：' + (e.welcome === 'early' ? 'すぐに迎えた' : 'あとになって迎えた') + '／雨の6人：' + ({ buy: '予備費で雨具を買った', borrow: '傘を借りて迎えに行った', wait: '待ってもらった' }[e.rain] || ''));
      o.push('聞かれたこと：' + ({ together: '「わからない。一緒に確かめましょう」', bluffFix: '当てずっぽうで答えて、言い直した', bluff: '当てずっぽうで答えた', defer: '責任者にあずけた' }[e.q8] || ''));
      if (e.ev) { const x = K.EV.find(v => v.id === e.ev); o.push('変わりごと：' + x.t + '。' + x.a.find(v => v[0] === e.evA)[1].replace(/^「|」$/g, '')); }
      o.push('開会：' + ({ ontime: '予定どおり', small: '短くして', reset: '30分遅らせて仕切り直し' }[e.out] || ''));
      return o;
    },
    views(f) {
      const e = f.e8 || {};
      return [
        ['奏', e.layBy === 'kanade' ? '声が、ふるえなかった。あの図を、みんなの前で一度説明していたから。' : e.layBy === 'team' ? '説明は下手だった。でも、凛さんと恵さんが、線を足してくれた。' : '配置図は、鞄の中に入れたままだった。'],
        ['凛', f.voicePlace ? '「言うなら今だ」と思えた。前に、言っても大丈夫だったから。' : '紙に書いて、机に置いた。口では、言えなかった。'],
        ['恵', e.layBy === 'megumi' ? '去年と同じにしておけば、まちがいないと思ったのよ。……奏ちゃん、何か言いたそうだったかしら。' : '去年までは、私が全部決めていた。今日は、手だけ動かした。案外、楽だった。'],
        ['柚木', e.welcome === 'early' ? '入口で、すぐ声をかけてもらった。名札に、名前を書いてもらった。' : '入口の壁ぎわに、しばらく立っていた。帰ろうかと、少し思った。そのとき、声をかけられた。']];
    }
  };
})();
