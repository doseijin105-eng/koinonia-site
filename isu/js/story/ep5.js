/* 第5話 休んだら誰がやる？ ― 奉仕と限界、家族(出エジプト18:13-27、マルコ6:30-34)
   遊び:一週間の予定表(自分でやる／だれかと担う／延ばす・やめる) → 頼み方 → 金曜の夜勤中に届く「土曜17時」の連絡
        → 食卓(または会場) → 別の人の席(母／凛／航／恵) → 一言だけ言い直す
   持ち越す事実:rest5 余白のコマ数 / family 家族との約束(kept・cut・late) / handover 頼み方(early・dump・late・none) / dumped 丸投げした */
'use strict';
(function () {
  const K = window.K, A = K.art;
  const desk = x => A.home(Object.assign({ desk: true, banana: K.BANANA[5], people: [{ who: 'me', x: 2.5, y: 3.25, dir: 'N' }], empty: [{ x: 1.25, y: 2.3, dir: 'E' }], alt: '夜の自分の部屋。机の上に手帳' }, x || {}));
  const table = (me, o) => A.home(Object.assign({ people: [{ who: 'kin', x: 2.5, y: 1.35, dir: 'S', mood: 's' }, { who: 'kin2', x: 1.25, y: 2.3, dir: 'E', me: o && o.mom }].concat(me ? [{ who: 'me', x: 2.5, y: 3.25, dir: 'N' }] : []), empty: me ? [] : [{ x: 2.5, y: 3.25, dir: 'N', glow: true }], alt: me ? '実家の食卓。父と母と、あなた' : '実家の食卓。席がひとつ空いている' }, o || {}));
  const D = ['月', '火', '水', '木', '金', '土', '日'], SL = ['朝', '昼', '夜'];

  K.EP[5] = {
    A: async function () {
      const S = K.S, f = S.f;
      ['rest5', 'family', 'handover', 'dumped', 'slept5', 'evt5', 'gave5', 'redo5'].forEach(k => delete f[k]);
      K.audio.bgm('think'); K.scene(desk(), 'dark'); K.hud({ title: '第5話 ' + K.EPS[5].left, clock: '23:05' });
      await K.n('日曜の夜。準備会から帰って、手帳を開く。\n合宿まで、あと4週。今週は、夜勤が三回ある。');
      if (f.took) await K.t((f.took === 'acc' ? '参加費の集計' : '受付の名簿づくり') + '。4週前に、凛から引き取った仕事だ。今週も、自分の欄にある');
      await K.observe({
        id: 'e5obs', q: '机の上を見る', done: '今週の予定を組む', render: hot => desk({ hot }), spots: [
          { id: 'cal', label: '手帳', title: '手帳(今週)', x: 2.3, y: 2.35, z: 0.8, body: '月・水・金が夜勤。夜勤の前は仮眠、明けた朝は眠る。<br>土曜の夜に、赤い丸。<span class="hand">「父・定年祝い　18時　実家」</span><br><br><b>見えたこと</b>　半年前から決まっていた約束だ。赤い丸は、ほかの予定より先に書いてある。' },
          { id: 'mom', label: '母からの連絡', title: '母からの連絡', x: 2.85, y: 2.5, z: 0.8, body: '「土曜、18時ね。お父さん、口には出さないけど楽しみにしてる。煮物を作るから、おなかをすかせてきなさい」<br><br><b>見えたこと</b>　返事は「了解」とだけ送ってある。三日前に。' },
          K.bananaSpot(5, '準備会のたびに、恵さんが持たせてくれる。<br>机のすみに、二本。食べる時間が、ない。')]
      });
      K.scene(desk(), 'dark');
      await K.n('やることを、手帳に書き出した。');
      await K.think('今週の予定を、どう組むか');
      const tasks = [
        { id: 't1', t: '合宿のしおりの原稿(木曜が印刷の締切)', short: 'しおり', d: 1, s: 1, opts: [{ id: 'self', t: '自分で書く', use: 1 }, { id: 'split', t: '航と半分ずつ', use: 0.5 }, { id: 'give', t: '凛に任せる' }] },
        { id: 't2', t: '買い出しのリスト', short: '買い出し', d: 1, s: 2, opts: [{ id: 'self', t: '自分で作る', use: 1 }, { id: 'give', t: '恵さんに頼む' }, { id: 'drop', t: '来週に延ばす' }] },
        { id: 't3', t: '講師への連絡', short: '講師', d: 2, s: 0, opts: [{ id: 'self', t: '自分でする', use: 1 }, { id: 'give', t: '牧師にお願いする' }] }]
        .concat(f.took === 'acc' ? [{ id: 't4', t: '参加費の集計(会計補助)', short: '集計', d: 3, s: 1, opts: [{ id: 'self', t: '自分でする', use: 1 }, { id: 'split', t: '航と30分だけ', use: 0.5 }, { id: 'drop', t: '来週、まとめてする' }] }] : f.took ? [{ id: 't4', t: '受付の名簿づくり', short: '名簿', d: 3, s: 1, opts: [{ id: 'self', t: '自分で作る', use: 1 }, { id: 'split', t: '凛と30分だけ', use: 0.5 }, { id: 'drop', t: '手書きの表で済ませる' }] }] : [])
        .concat([{ id: 't6', t: '会場(青年の家)の下見', short: '下見', d: 5, s: 1, opts: [{ id: 'self', t: '自分で行く', use: 1 }, { id: 'give', t: '航と奏に頼む' }, { id: 'drop', t: '写真と電話で済ませる' }] },
        { id: 't7', t: '来週の準備会の資料', short: '資料', d: 6, s: 2, opts: [{ id: 'self', t: '自分で作る', use: 1 }, { id: 'drop', t: '口頭で済ませる' }] }]);
      const v = await K.planner({
        id: 'e5plan', q: '今週の予定。どれを自分でやり、どれを手放す？', days: D, slots: SL, done: 'この一週間にする',
        fixed: [{ d: 0, s: 0, t: '洗濯' }, { d: 0, s: 1, t: '仮眠' }, { d: 0, s: 2, t: '夜勤' }, { d: 1, s: 0, t: '睡眠' }, { d: 2, s: 1, t: '仮眠' }, { d: 2, s: 2, t: '夜勤' }, { d: 3, s: 0, t: '睡眠' }, { d: 3, s: 2, t: '祈祷会' }, { d: 4, s: 1, t: '仮眠' }, { d: 4, s: 2, t: '夜勤' }, { d: 5, s: 0, t: '睡眠' }, { d: 5, s: 2, t: '父の祝い', c: 'fam' }, { d: 6, s: 0, t: '礼拝' }, { d: 6, s: 1, t: '準備会' }], tasks
      });
      f.rest5 = v._rest;
      const gave = tasks.filter(t => v[t.id] === 'give' || v[t.id] === 'split').map(t => t.id); f.gave5 = gave.length;
      await K.n(f.rest5 >= 3 ? '手帳に、何も書いていないコマが' + f.rest5 + 'つ、残った。\n先に「休み」と書きこんだ。' : f.rest5 > 0 ? '手帳の空きは、' + f.rest5 + 'コマ。\nまあ、なんとかなる。いつも、なんとかしてきた。' : '手帳は、すきまなく埋まった。\nなんとかなる。いつも、なんとかしてきた。');
      f.handover = 'none';
      if (gave.length) {
        const how = await K.choose([
          { id: 'early', t: '頼む相手に、紙に書いて渡す', sub: '何を・いつまでに・どこまで決めてよいか・困ったらだれに聞くか' },
          { id: 'dump', t: '「ごめん、これお願い！」と送る', sub: '細かいことは、任せる' }], { id: 'e5how', q: '頼み方は？' });
        f.handover = how; if (how === 'dump') f.dumped = true;
        if (v.t1 === 'give') {
          if (how === 'early') {
            if (f.consent) { await K.say('rin', 't', '今週は職場の研修の報告があって……土曜の夜までなら、書けます。それでも、いいですか'); await K.t('締切は木曜だった。印刷所に電話して、月曜の朝まで延ばしてもらった'); K.note('記録', 'しおりの原稿は凛が書く。締切は凛の予定に合わせて延ばした'); }
            else { await K.say('rin', 's', 'はい、大丈夫です'); await K.t('「大丈夫です」。4週前にも、聞いた言葉だ。\n……凛の今週の予定を、私は知らない'); }
          } else { await K.say('rin', 's', 'はい、大丈夫です'); await K.n('木曜の朝4時。凛から、原稿が届いた。'); }
        }
        if (v.t1 === 'split') await K.say('wataru', 'n', how === 'early' ? '前半が真木さん、後半が私ですね。書式は合わせます' : '……どこからどこまでが、私でしょうか');
        if (v.t2 === 'give') await K.say('megumi', 'l', how === 'early' ? '予算は八千円まで、足りなければ私の判断で千円まで。了解！' : 'まかせて！ いつもの感じで買っておくわね');
        if (v.t6 === 'give') await K.say('kanade', 'o', how === 'early' ? '見てくるのは、玄関のひさし、雨の日の荷物置き場、受付の机の数、ですね' : '……何を、見てくればいいんでしょう');
        if (how === 'early') K.note('代理', '今週の仕事を' + gave.length + 'つ、範囲と相談先を書いて頼んだ');
      } else await K.t('頼むより、自分でやったほうが早い。説明する時間が、もったいない');
      /* 木曜 */
      if (f.rest5 <= 1) {
        await K.banner('木曜', '', 1100); f.slept5 = true;
        await K.n('目が覚めたら、午後2時だった。\n夜勤明けに、5分だけ横になるつもりだった。');
        await K.n(v.t3 === 'self' ? '講師に連絡する約束の時間は、過ぎていた。おわびの電話から、始めた。' : '印刷所からの着信が、三件。');
        K.note('記録', '木曜、寝過ごした。予定表に、休む所がなかった');
      }
      /* 金曜の夜勤中 */
      await K.banner('金曜　午前3時10分 ― 夜勤の休憩室', '', 1700); K.hud({ clock: '03:10' });
      await K.msg('青年の家(夕方の留守電)', v.t6 === 'self' ? '明日の下見の件です。申し訳ありません、ご案内できるのが17時からになりました。鍵と火の元の説明がありますので、1時間半ほどみてください。' : '下見の件です。鍵と火の元の説明がありますので、明日の17時に、責任者の方に一度お越しいただけますか。1時間半ほどです。');
      await K.t('17時から、1時間半。\n実家までは、電車で40分。父の祝いは、18時');
      await K.think('土曜17時の説明と、18時の家族の約束');
      const e = await K.choose([
        { id: 'hand', t: '「その時間は、家族との約束があります」', sub: '航と奏に行ってもらう。聞いてくること三つと、決めてよい範囲を書いて渡す' },
        { id: 'move', t: '「来週の日曜、準備会のあとに全員でうかがえますか」', sub: '管理人さんに、日を変えられるか聞く。準備会は30分短くなる' },
        { id: 'cut', t: '実家に「行けなくなった」と連絡する', sub: '責任者は自分だ。自分が行く' },
        { id: 'dump', t: 'グループに「土曜17時、だれか行ける人！」と送る', sub: '休憩は、あと5分' }], { id: 'e5evt', q: '休憩は、あと5分' });
      f.evt5 = e; f.family = e === 'cut' ? 'cut' : 'kept';
      if (e === 'hand') {
        await K.card('航と奏へのメモ', '<b>聞いてくること</b>　鍵の受け渡し／火の元と消灯／雨の日に使える入口<br><b>決めてよいこと</b>　机と椅子の借りる数、荷物置き場の場所<br><b>決めないこと</b>　追加の料金がかかるもの(月曜に私へ)<br><b>困ったら</b>　その場で決めなくていい。写真を撮って、月曜に。<br><br><span class="hand">土曜の夜は、電話に出られません。真木</span>', '送る');
        await K.say('wataru', 'n', '承知しました。奏さんと行ってきます'); f.handover = 'early'; if (f.dumped) f.dumped = 'fixed';
        K.note('代理', '会場の説明は航と奏が聞く。決めてよい範囲と「困ったら月曜に」を書いて渡した');
      } else if (e === 'move') {
        await K.msg('青年の家(土曜の朝)', '来週の日曜でしたら、15時からご案内できます。みなさんでどうぞ。');
        await K.n('聞いてみたら、動かせる締切だった。\n来週の準備会は、30分短くなる。そのかわり、全員があの建物を自分の目で見る。'); f.move5 = true;
        K.note('記録', '会場の説明は来週、全員で聞く(準備会は30分短縮)');
      } else if (e === 'cut') {
        await K.msg('母', 'そう。教会のことなら、仕方ないわね。お父さんには言っておくから。');
        K.note('記録', '父の定年祝いを欠席して、会場の説明を聞きに行った');
      } else {
        f.dumped = true; f.handover = 'dump';
        await K.n('既読が、ひとつ、ふたつ。返事はない。\n休憩が終わった。');
        await K.msg('凛(午前3時40分)', '私、行けます。'); await K.t('助かった。……凛は、この時間に起きていたのか');
      }
      /* 土曜の夜 */
      await K.banner('土曜　午後6時', '', 1300); K.hud({ clock: '18:00' });
      if (f.family === 'kept') {
        K.audio.bgm('room'); K.scene(table(true), 'dark');
        await K.n('実家の食卓。父の好きな煮物と、小さなケーキ。');
        await K.say('kin', 's', '四十年、わしが休んだら現場が止まると思っとった');
        await K.say('kin', 'n', '先月、有給を一週間とった。……止まらんかった。少し、さびしかったな');
        await K.say('kin2', 'l', 'あんたも似てるからね。顔色、よくないわよ');
        await K.say('kin', 'n', '教会のこと、だれかに頼めとるか');
        const a = await K.choose([{ id: 'yes', t: f.handover === 'early' ? '「今日、初めてちゃんと頼んだ」' : '「……頼むのが、下手なんだ」' }, { id: 'no', t: '「大丈夫。なんとかなってる」' }], { id: 'e5dad' });
        await K.say('kin', 's', a === 'yes' ? 'そうか。頼まれたほうは、案外うれしいもんだぞ' : 'そうか。わしも四十年、そう言っとった');
      } else {
        K.audio.bgm('think');
        K.scene(A.lodge({ chairs: 'rows', light: 'dusk', people: [{ who: 'me', x: 4.4, y: 5.4, dir: 'N', stand: true }, { who: 'guest', x: 5.3, y: 5.2, dir: 'W', stand: true }], alt: '夕方の青年の家。管理人から設備の説明を聞く' }), 'rainy');
        await K.n('青年の家。管理人さんについて、分電盤、ガスの元栓、非常口を回る。\n説明は、ていねいで、長かった。');
        await K.msg('母(午後7時10分)', '(写真が一枚)ケーキ、あなたの分は冷蔵庫に入れておきます。');
        await K.t('写真の中で、父の向かいの席が、空いている');
      }
    },

    B: async function () {
      const S = K.S, f = S.f; K.hud({ title: '第5話 土曜の夜', clock: '19:30' });
      const who = f.family === 'cut' ? 'kin2' : f.evt5 === 'dump' ? 'rin' : f.evt5 === 'hand' ? 'wataru' : 'megumi';
      S.seat[5] = who; await K.handPhone('経験のある人');
      const nm = { kin2: '母', rin: '凛', wataru: '航', megumi: '恵' }[who];
      await K.banner('席を替わる ― ' + nm + 'の席<small>この人に見えたこと、聞こえたことだけ。</small>', 'seat', 2000); K.audio.bgm('seat'); K.audio.se('chair'); K.hud({ title: nm + 'の席から', clock: { kin2: '18:40', rin: '03:38', wataru: '17:20', megumi: '16:35' }[who] });
      if (who === 'kin2') {
        K.scene(table(false, { mom: true }), 'seat');
        await K.n('四人がけの食卓に、三人分の皿を並べた。それから、一枚、下げた。');
        await K.say('kin', 'n', 'あいつは、教会か'); await K.say('kin', 's', '……わしに、似たな');
        await K.bubbles({ id: 'e5bub', who: '母', q: '母が言いかけた言葉に、さわる', lines: [{ id: 'm1', t: 'あの子の分、取っておきましょう', ok: true, why: 'それなら、言えた' }, { id: 'm2', t: '教会は、あの子を休ませてくれないの', ok: false, alt: '(ラップをかける)', why: '言えば、あの子の信じているものを、責めることになる' }, { id: 'm3', t: 'たまには、帰ってきなさい', ok: false, alt: 'そう。仕方ないわね', why: '忙しいのに、困らせたくない' }] });
        await K.n('父は、ろうそくを自分で吹き消した。\n「来年は、来るだろう」。だれに言うともなく。');
      } else if (who === 'rin') {
        K.scene(A.home({ desk: 'phone', people: [{ who: 'rin', x: 2.5, y: 3.25, dir: 'N', me: true }], empty: [{ x: 1.25, y: 2.3, dir: 'E' }], alt: '夜明け前の凛の部屋。机の上でスマホが光っている' }), 'seat');
        await K.n('午前3時38分。職場の研修の報告を書いていた。通知が鳴った。');
        await K.far('土曜17時、だれか行ける人！');
        await K.n('既読が、ひとつ、ふたつ、みっつ。\nだれも、返事をしない。');
        await K.bubbles({ id: 'e5bub', who: '凛', q: '凛が言いかけた言葉に、さわる', lines: [{ id: 'r1', t: '私、行けます', ok: true, why: '既読が三つ。返事はゼロ。先生が、困っている' }, { id: 'r2', t: '土曜は、' + (f.rinWish && S.variant === 'A' ? '音響の練習の日でした' : '研修の報告の締切でした'), ok: false, alt: '(' + (f.rinWish && S.variant === 'A' ? '練習を休むと連絡する' : '報告は、徹夜で書く') + ')', why: '聞かれなかった' }, { id: 'r3', t: '何を聞いてくれば、いいですか', ok: false, alt: '(管理人さんの話を、全部メモする)', why: '夜勤中に、何度も連絡するのは悪い' }] });
        await K.n('土曜の17時。凛はひとりで、分電盤とガスの元栓の説明を聞いた。\nノートは6ページになった。どれが大事なのかは、分からなかった。');
      } else if (who === 'wataru') {
        K.scene(A.lodge({ chairs: 'rows', light: 'dusk', people: [{ who: 'wataru', x: 4.4, y: 5.4, dir: 'N', stand: true, me: true }, { who: 'kanade', x: 5.2, y: 5.6, dir: 'N', stand: true }, { who: 'guest', x: 5.4, y: 4.6, dir: 'S', stand: true }], alt: '夕方の青年の家。航と奏が、管理人から説明を聞いている' }), 'seat');
        await K.n('青年の家。メモを片手に、管理人さんの後ろを歩く。\n聞いてくることは、三つ。決めていいことは、二つ。');
        await K.voice('管理人', '雨の日は、正面より、東の通用口のほうが濡れませんよ。そちらを開けましょうか');
        await K.bubbles({ id: 'e5bub', who: '航', q: '航が言いかけた言葉に、さわる', lines: [{ id: 'w1', t: 'はい、お願いします', ok: true, why: '「雨の日に使える入口」は、聞いてくることに入っていた' }, { id: 'w2', t: '机は四台、椅子は三十脚、お借りします', ok: true, why: '「決めてよいこと」に、書いてあった' }, { id: 'w3', t: '暖房の追加料金は、月曜にお返事します', ok: true, why: '「決めないこと」も、書いてあった。電話しなくて、いい' }] });
        await K.say('kanade', 's', '航さん、真木さんが「行けない」って言うの、初めて聞きました'); await K.say('wataru', 'n', '……私もです。少し、安心しました');
      } else {
        K.roomO = Object.assign(K.room1(f), { banana: null, props: K.baseProps(), rot: A.rotOf('W'), me: 'megumi' }); K.scene(A.church(K.roomO), 'seat');
        await K.n('日曜の準備会。真木さんが言った。「来週は、ここを30分早く切り上げて、全員で青年の家へ行きます」。');
        await K.far('管理人さんに聞いたら、日を変えてもらえました');
        await K.bubbles({ id: 'e5bub', who: '恵', q: '恵が言いかけた言葉に、さわる', lines: [{ id: 'g1', t: '聞けば、変えてもらえるものなのねえ', ok: true, why: '三年間、責任者だった。一度も、聞かなかった' }, { id: 'g2', t: '私のときは、全部ひとりで行ったのよ', ok: false, alt: '(お茶をつぐ)', why: '言えば、自慢か、うらみに聞こえる' }, { id: 'g3', t: '私、あのころ、だれかに頼みたかったのかもしれない', ok: !!f.megumiWait, alt: '……', why: f.megumiWait ? '七つ数えるようになってから、自分の声も、少し聞こえる' : 'そんなことを言う場では、ない' }] });
      }
      await K.banner('自分の席にもどる', '', 1100); K.audio.bgm('think'); K.scene(desk(), 'dark'); K.hud({ title: '第5話 土曜の夜', clock: '22:40' });
      const o = [];
      if (f.family === 'cut') o.push({ id: 'home', t: '母に ―「来週の日曜の夜、帰る。お祝い、やり直させて」' });
      if (f.evt5 === 'dump') o.push({ id: 'rin', t: '凛に ―「あれは丸投げだった。ごめん。行けない日は、行けないと言ってほしい。今日のノート、一緒に読ませて」' });
      if (f.rest5 < 3) o.push({ id: 'ask', t: '恵さんに ―「来週の仕事を一つ、お願いできますか。範囲は、紙に書いて渡します」' });
      o.push({ id: 'cal', t: '準備会のみんなに ―「私が動けない日を、先に表に書いておきます」' }, { id: 'none', t: '何も言わずに、寝る' });
      const r = await K.choose(o, { id: 'e5redo', q: '言い直せるのは、一言だけ' }); f.redo5 = r;
      if (r === 'home') { await K.msg('母', 'ほんとう？ お父さんに言っておくわ。煮物、また作るから。'); f.family = 'late'; K.note('約束', '来週の日曜の夜、実家で父の祝いをやり直す'); }
      else if (r === 'rin') { await K.say('rin', 'o', '……いえ、私が勝手に'); await K.say('rin', 'w', '……でも、はい。土曜は、予定がありました。次は、言います'); f.handover = 'late'; f.dumped = 'fixed'; K.note('記録', '凛に、丸投げをわびた。「行けない日は、行けないと言ってほしい」'); }
      else if (r === 'ask') { await K.say('megumi', 'l', 'あら、うれしい。待ってたのよ、そういうの'); f.rest5 += 1; if (f.handover === 'none') f.handover = 'late'; K.note('代理', '来週の仕事を一つ、範囲を書いて恵さんに頼む'); }
      else if (r === 'cal') { await K.say('wataru', 'n', '助かります。先に分かっていれば、こちらも組めますから'); f.absent5 = true; K.note('記録', '責任者が動けない日を、先に表に書く'); }
      else await K.n('目覚ましを、三つかけた。');
    },

    recap(f) {
      const o = [];
      o.push('今週の手帳の余白：' + f.rest5 + 'コマ' + (f.slept5 ? '(木曜に、寝過ごした)' : ''));
      o.push({ early: '頼むときは、範囲と相談先を紙に書いて渡した', dump: '「これお願い！」とだけ頼んだ', late: '頼み方を、あとから言い直した', none: 'だれにも頼まなかった' }[f.handover] || '');
      o.push('土曜17時の説明：' + ({ hand: '航と奏に行ってもらった', move: '日を変えてもらえるか聞いた(来週、全員で)', cut: '家族の約束を断って、自分で行った', dump: 'グループに「だれか！」と送った(凛が行った)' }[f.evt5] || ''));
      o.push('父の定年祝い：' + ({ kept: '食卓に、座っていた', cut: '欠席した', late: '欠席した。来週、やり直す約束をした' }[f.family] || ''));
      return o.filter(Boolean);
    },
    views(f) {
      return [
        ['母', f.family === 'kept' ? '顔色はよくなかった。でも、来た。煮物を、おかわりした。' : f.family === 'late' ? '来週、帰ってくるという。お父さんは、何も言わずに、カレンダーに丸をつけた。' : '皿を一枚、下げた。教会を、きらいになりたくはない。'],
        ['凛', f.evt5 === 'dump' ? (f.dumped === 'fixed' ? '「丸投げだった」と言われた。そう呼んでいいものだったんだ、と思った。' : '行けます、と書いた。ほかに、だれも書かなかったから。') : f.handover === 'early' ? '頼みごとの紙に、「困ったら」の欄があった。困ってもいい、ということだ。' : '先生は、今週もぜんぶ自分でやっていた。私も、ああならないといけないのだろうか。'],
        ['航', f.evt5 === 'hand' ? '決めていいことと、決めなくていいことが、書いてあった。迷わずにすんだ。' : f.rest5 < 3 ? '日曜の真木さんは、三回あくびをした。会計の質問は、来週にした。' : '真木さんが「この日は休みます」と言った。こちらも、休みを言いやすくなった。'],
        ['恵', f.evt5 === 'move' ? '聞けば、変えてもらえた。私は三年間、聞かなかった。' : '私のころは、全部ひとりでやったものよ。……それが良かったのかは、分からないけれど。']];
    }
  };
})();
