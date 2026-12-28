/* 最後の椅子 ― modes.js  題字・設定・このゲームについて・学びの部屋(研修／ふたりで／場面えらび／聖書から学ぶ／自分をふりかえる)
   story 以外のモードでは K.S を仮の記録に差しかえ、何も保存しない(個人の履歴を画面に出さない) */
'use strict';
(function () {
  const K = window.K, A = K.art, $ = K.$, $$ = K.$$, esc = K.esc;
  const fmt = t => esc(K.tt(t)).replace(/\n/g, '<br>');
  const wait = (s, sel) => new Promise(r => { s.onclick = ev => { const b = ev.target.closest(sel); if (b && !b.disabled) { K.audio.se('tap'); r(b); } }; });

  /* ── 題字 ── */
  K.title = function () {
    K.mode = 'story'; K.cur = null; K.safe = null; K.clearPanel(); K.audio.bgm('think');
    const has = K.hasSave() && K.load(), S = K.S, started = has && (S.ep > 1 || S.phase !== 'A' || S.run > 1);
    const s = K.screen(`<div class="ttl"><div class="art wide">${K.pic('title', '夕方の集会室。西日の中に、緑の折り畳み椅子がひとつ', A.titleArt)}</div><h1>最後の椅子</h1><p class="sub">― あなたが席を外したあとで ―</p></div>
      <div class="menu pad">
        <button class="pri" data-a="go">${started ? 'つづきから<small>' + (S.ep > 8 ? '8週間を終えました' : '第' + S.ep + '話　' + esc(K.EPS[S.ep].t)) + '</small>' : 'はじめる<small>ひとりで・1話およそ8分・全8話</small>'}</button>
        <div class="duo"><button data-a="ring">今日の円座<small>席ならべのパズル</small></button><button data-a="album">写真帖<small>見た場面が残る</small></button></div>
        <button data-a="bag">もう一度、あの45分<small>鞄に三つえらんで、第8話だけを遊ぶ・およそ8分</small></button>
        <button data-a="hub">学びの部屋<small>研修(3〜6人)・ふたりで・場面えらび・聖書から学ぶ・自分をふりかえる</small></button>
        <button data-a="set">設定<small>文字の大きさ・動き・音・保存</small></button>
        <button data-a="about">このゲームについて</button>
      </div>
      <p class="foot">登場する教会・人物・行事はすべて架空です。記録はこの端末の中だけに残り、外へは送られません。<br>聖書 新改訳2017 ©2017 新日本聖書刊行会　／　v${K.V}</p>`);
    s.onclick = ev => {
      const b = ev.target.closest('[data-a]'); if (!b) return; K.audio.init(); K.audio.resume(); K.audio.bgm('think'); K.audio.se('tap');
      const a = b.dataset.a;
      if (a === 'go') { if (started) K.weeks(); else K.intro(); } else if (a === 'ring') K.ringHome(); else if (a === 'album') K.album(); else if (a === 'bag') K.bagHome(); else if (a === 'hub') K.hubScreen(); else if (a === 'set') K.settings(); else if (a === 'about') K.about();
    };
  };
  K.intro = async function () {
    K.S = K.fresh(); await K.prologue();
    const who = [['rin', '凛', '社会人2年目。頼まれると「やります」と言う'], ['wataru', '航', '会計。数字に細かい。コーヒーを淹れる'], ['kanade', '奏', 'この春からの人。準備会は二回目'], ['megumi', '恵', '去年までの責任者。場を明るくする']];
    const s = K.screen(`<div class="bar"><h2>8週間前</h2></div><div class="pad"><div class="sec"><p>あなたは<b>真木(まき)さん</b>。荷坂(にさか)教会の、青年一泊合宿の責任者です。となりの灯町教会と合同で、「初めての人も、居場所がある合宿」を目ざします。</p></div>
      <div class="cast4">${who.map(w => `<div><div class="pic">${A.face(w[0], 'n')}</div><b>${w[1]}</b><span>${w[2]}</span></div>`).join('')}</div>
      <p class="note center">点数はありません。決めたことと約束は、最後の日まで残ります。</p><button class="go1">準備会へ</button></div>`);
    await wait(s, '.go1'); K.S = K.fresh(); K.save(); K.runEp(1);
  };

  /* ── 設定 ── */
  K.settings = function () {
    const row = (t, key, opts) => `<div class="setrow"><span>${t}</span><span class="seg2">${opts.map(o => `<button data-k="${key}" data-v="${o[0]}" class="${String(K.set[key]) === String(o[0]) ? 'on' : ''}">${o[1]}</button>`).join('')}</span></div>`;
    const vol = (t, key) => `<div class="setrow"><span>${t}　<b>${K.set[key]}</b></span><span class="seg2"><button data-k="${key}" data-d="-1" aria-label="${t}を小さく">−</button><button data-k="${key}" data-d="1" aria-label="${t}を大きく">＋</button></span></div>`;
    const draw = () => `<h3>設定</h3>${row('文字の大きさ', 'text', [[0, '標準'], [1, '大'], [2, '特大']])}${row('動き', 'motion', [[1, 'あり'], [0, '減らす']])}${row('読んだ文', 'skip', [[1, '飛ばす'], [0, '毎回読む']])}${row('音', 'sound', [[1, '出す'], [0, '出さない']])}${vol('曲の大きさ', 'bgm')}${vol('効果音の大きさ', 'se')}${row('記録を保存する', 'save', [[1, 'する'], [0, 'しない']])}<p class="mini">「しない」にすると、この端末にある物語の記録も消えます(設定だけ残ります)。</p><div class="setrow"><span>物語の記録</span><span class="seg2"><button data-a="wipe">ぜんぶ消す</button></span></div>`;
    const m = K.el.modal; m.hidden = false;
    const paint = () => { m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true"><div class="mb">${draw()}</div><div class="mbtn"><button class="pri" data-a="close">とじる</button></div></div>`; };
    paint();
    m.onclick = async ev => {
      const b = ev.target.closest('button'); if (!b) return; K.audio.init();
      if (b.dataset.a === 'close') { m.hidden = true; m.onclick = null; if (!K.el.screen.hidden && !K.cur && K.el.screen.querySelector('.ttl')) K.title(); return; }
      if (b.dataset.a === 'wipe') { m.onclick = null; const r = await K.modal('<h3>物語の記録をぜんぶ消しますか</h3><p>8週間の記録、議事録、引き継ぎノート、写真帖が消えます。元にはもどせません。設定は残ります。</p>', ['やめる', '消す']); if (r === 1) { K.wipe(); K.toast('記録を消しました'); K.go('title', true); return; } K.settings(); return; }
      const k = b.dataset.k; if (!k) return;
      if (b.dataset.d) K.set[k] = Math.max(0, Math.min(10, K.set[k] + (+b.dataset.d)));
      else if (k === 'save' && b.dataset.v === '0' && K.set.save) { m.onclick = null; const r = await K.modal('<h3>保存しないようにしますか</h3><p>この端末にある物語の記録と写真帖も、いま消えます。</p>', ['やめる', '保存しない']); if (r === 1) { K.set.save = 0; K.saveSet(); K.wipe(); } K.settings(); return; }
      else K.set[k] = +b.dataset.v;
      K.saveSet(); if (k === 'sound' && K.set.sound) { K.audio.init(); K.audio.resume(); } if (k === 'sound' && !K.set.sound) K.audio.bgm(null); K.audio.se('tap'); paint();
    };
  };

  K.about = function () {
    K.modal(`<h3>このゲームについて</h3>
      <p><b>ねらい</b>　教会・青年会・聖書研究会・教会学校・キャンプなどで人を導く立場の人、これから初めて責任を担う人が、自分の決断を「別の人の席」から見直し、聖書を開き、次の奉仕で一つ試してみるための物語です。</p>
      <p><b>点数について</b>　信仰の深さ、愛、人の値打ちに点数をつけません。残るのは、同意・異議・任せた範囲・約束といった「事実」だけです。正解の道は一つではありません。</p>
      <p><b>架空の物語です</b>　登場する教会・人物・行事は架空で、実際の相談や出来事を写したものではありません。ゲームの中の選択は、現実の個別の出来事への助言ではありません。</p>
      <p><b>相談について</b>　威圧・ハラスメント・危険があるときは、ひとりで抱えず、所属する教会や団体の相談窓口・保護の方針、お住まいの地域の公的な相談窓口や専門の機関を確かめて相談してください。身の危険があるときは、ためらわず緊急の通報を。「だれにも言わない」という約束より、安全が先です。</p>
      <p><b>聖書</b>　引用は 聖書 新改訳2017 ©2017 新日本聖書刊行会。本文を照合できた節だけを引用し、ほかは「要旨」と明記した、このゲームのまとめです。ご自分の聖書を開いて、前後もお読みください。</p>
      <p><b>記録と通信</b>　記録はこの端末の中だけ。ゲームから外へは、何も送りません。「感想を書く」にさわったときだけ、別の画面でGoogleフォームが開きます。人物の顔・扉絵・寄り道の絵・枠と紙の飾り・曲は画像と音楽の生成AI(Gemini)で作り、部屋の絵はこのゲームのプログラムで、効果音は ChatGPT で作っています。見出しと手書きの字は、しっぽり明朝と Klee One(SIL Open Font License 1.1)です。</p>
      <p class="mini">企画 新井智也　／　制作指示書 ChatGPT　／　設計・脚本・実装 Claude　／　絵と曲 Gemini　／　効果音 ChatGPT　／　v${K.V}(2026年12月)</p>${K.fbHTML()}`);
  };

  /* ── 学びの部屋 ── */
  K.hub = K.hub0 = function () { K.go('hub'); };
  K.hubScreen = function () {
    K.mode = 'story'; K.cur = null; K.clearPanel(); K.audio.bgm('think');
    const s = K.screen(`<div class="bar"><button data-a="title" aria-label="題字へ">←</button><h2>学びの部屋</h2></div><div class="menu pad">
      <button data-a="group">研修モード<small>3〜6人・スマホ1台・およそ30分。個人の記録は出ません</small></button>
      <button data-a="pair">ふたりで ― 席を替わる<small>経験のある人と、次の世代の人で</small></button>
      <button data-a="case">場面をえらぶ<small>ひとりで・好きな話から(ケーススタディ)</small></button>
      <button data-a="lib">聖書からリーダーシップを学ぶ<small>各話の箇所と、モーセ、ダビデ、ネヘミヤ、バルナバ ほか</small></button>
      <button data-a="self">自分のリーダーシップをふりかえる<small>12の問い。点数は出ません</small></button>
      <button data-a="guide">研修の進め方<small>進行役の方へ</small></button>
      <button data-a="words">ことばの手引き<small>初めて奉仕する人へ</small></button></div>`);
    s.onclick = ev => { const b = ev.target.closest('[data-a]'); if (!b) return; K.audio.init(); K.audio.se('tap'); const a = b.dataset.a; if (a === 'title') K.title(); else if (a === 'guide') K.guide(); else if (a === 'words') K.words(); else if (a === 'lib') K.library(); else if (a === 'self') K.selfCheck(); else K.pickScene(a); };
  };
  /* これまでの前提(story 以外で、途中の話から始めるための仮の事実) */
  K.PRE = {
    open: { t: '聴いて、委ねてきた責任者', f: { chair: 'N2', tag: true, rinAsk: 'private', rinWish: true, consent: true, took: false, cut: 'agreed', gift: 'heard', objection: true, deputy: true, depWho: 'rin', draft: 'named', megumi1: true, megumiWait: true, qPromise: true, kanadeSpoke: true, credit: 'ask', kanadeExplain: true, promiseKept: true, share: 'asked', owned: true, safety: 'route', rest5: 4, family: 'kept', handover: 'early', authority: 'field', reserve: 3, recorded: true, aid: 'form', fundOK: true, missing: true, first7: 'listen', apology: 'good', voicePlace: true, rinSaid: 'face', pubFix: true, evt5: 'hand' } },
    closed: { t: '急いで、抱えてきた責任者', f: { chair: 'S3', tag: false, rinAsk: 'public', rinWish: false, consent: false, took: true, cut: 'none', gift: 'keep', objection: false, deputy: false, draft: 'blank', megumi1: false, megumiWait: false, qPromise: false, kanadeSpoke: false, credit: 'self', kanadeExplain: false, promiseKept: false, share: 'sent', owned: false, safety: 'hold', rest5: 0, family: 'cut', handover: 'none', authority: 'solo', reserve: 2, recorded: false, aid: 'line', fundOK: true, missing: false, first7: 'closed', apology: '', voicePlace: false, rinSaid: 'msg', pubFix: false, evt5: 'cut' } }
  };
  K.pickScene = async function (mode) {
    const head = { group: '研修モード', pair: 'ふたりで ― 席を替わる', case: '場面をえらぶ' }[mode];
    let h = `<div class="bar"><button data-b="1" aria-label="もどる">←</button><h2>${head}</h2></div><div class="pad">`;
    if (mode === 'group') h += `<div class="sec"><h3>はじめる前に</h3><p>スマホ1台を、進行役が持ちます。個人の記録は使いません。</p><ul><li>話したくないことは、話さなくてかまいません。パスと見学は、いつでもできます。</li><li>架空の人物について話すだけで十分です。自分の体験を打ち明けることを、だれにも求めません。</li><li>ここで聞いた個人的な話は、外で話題にしません。ただし、だれかの安全に関わることは、ひとりで抱えません。</li></ul></div>`;
    if (mode === 'pair') h += `<div class="sec"><p>はじめに、<b>次の世代の人</b>が責任者の席に座ります。経験のある人は、口を出さずに見ています。そのあと、<b>経験のある人</b>が、メンバーの席に座ります。</p></div>`;
    h += `<p class="q">どの場面で？</p>` + K.EPS.slice(1).map(e => `<button class="wk" data-ep="${e.n}"><span class="no">${e.n}</span><span><b>${esc(e.t)}</b><small>${esc(e.k)}　${esc(e.read)}${e.heavy ? '<br>※' + esc(e.heavy) : ''}</small></span></button>`).join('') + `</div>`;
    const s = K.screen(h);
    const b = await wait(s, '[data-ep],[data-b]'); if (b.dataset.b) return K.hubScreen();
    const n = +b.dataset.ep; let pre = 'open', tog = null;
    if (n > 1) {
      let h2 = `<div class="bar"><button data-b="1">←</button><h2>ここまでの8週間</h2></div><div class="pad"><p>第${n}話は、それまでの出来事で場面が変わります。どちらの責任者として始めますか。</p><div class="pick"><button data-p="open">${K.PRE.open.t}</button><button data-p="closed">${K.PRE.closed.t}</button></div>`;
      if (n === 8) h2 += `<div class="sec"><h3>または、三つを自分で決める</h3><div class="setrow"><span>第1話：同意のある代理</span><span class="seg2"><button data-t="d" data-v="1" class="on">ある</button><button data-t="d" data-v="0">ない</button></span></div><div class="setrow"><span>第3話：奏が配置図を説明した</span><span class="seg2"><button data-t="l" data-v="1" class="on">した</button><button data-t="l" data-v="0">していない</button></span></div><div class="setrow"><span>第6話：雨具の支出を任せた</span><span class="seg2"><button data-t="r" data-v="1" class="on">任せた</button><button data-t="r" data-v="0">任せていない</button></span></div><button class="go2" data-p="tog">この三つで始める</button></div>`;
      h2 += '</div>';
      const s2 = K.screen(h2); const t = { d: 1, l: 1, r: 1 };
      const r = await new Promise(res => { s2.onclick = ev => { const x = ev.target.closest('[data-t]'), p = ev.target.closest('[data-p],[data-b]'); if (x) { t[x.dataset.t] = +x.dataset.v; $$(`[data-t="${x.dataset.t}"]`, s2).forEach(y => y.classList.toggle('on', y === x)); K.audio.se('tap'); } else if (p) { K.audio.se('tap'); res(p); } }; });
      if (r.dataset.b) return K.pickScene(mode);
      pre = r.dataset.p; if (pre === 'tog') { pre = 'open'; tog = t; }
    }
    K.mode = mode; K.S = K.fresh(); K.S.ep = n; K.S.variant = K.pick(['A', 'B']);
    Object.assign(K.S.f, JSON.parse(JSON.stringify(K.PRE[pre].f)));
    if (tog) { const f = K.S.f; f.deputy = !!tog.d; f.kanadeExplain = !!tog.l; f.authority = tog.r ? 'field' : 'solo'; }
    if (mode === 'case') return K.startEp(n);
    if (mode === 'group') return K.groupRun(n);
    return K.pairRun(n);
  };
  const step = async (title, body, btn) => { const s = K.screen(`<div class="bar"><h2>${title}</h2><button data-x="1">やめる</button></div><div class="pad">${body}<button class="go1">${btn || '次へ'}</button></div>`); const b = await wait(s, '.go1,[data-x]'); if (b.dataset.x) { K.go('hub'); await new Promise(() => { }); } };

  /* 研修:導入2分 → 試遊8分 → 聖書を開く7分 → 別のやり方で5分 → 対話と次の一歩8分 */
  K.groupRun = async function (n) {
    const E = K.EPS[n], R = K.REF[n];
    await step('役をきめる(1分)', `<div class="role"><b>進行役</b><br>画面を読み、スマホを操作します。自分の意見は、いちばん最後に。問いを出したら、七つ数えるあいだ待ちます。</div><div class="role"><b>初めての人の役</b><br>「この準備会に今日はじめて来た人」の目で見ます。分からない言葉や内輪の話が出たら、手を挙げて止めます。</div><div class="role"><b>経験者の役</b><br>物語の責任者「真木さん」として選びます。ただし、決める前にみんなの考えを聞き、自分の意見は最後に言います。</div><div class="role"><b>観察者</b><br>だれが話し、だれが話していないかを見ています。最後に、気づいたことを一言。</div><p class="note">3人なら、進行役が観察者をかねます。5〜6人なら、一つの役を二人で受けもちます。見学だけの人がいてもかまいません。</p>`);
    await step('導入(2分)', `<div class="sec"><h3>第${n}話　${esc(E.t)}</h3><p>${esc(E.k)}。舞台は、青年の一泊合宿を準備している架空の教会の集会室です。</p><p><b>今日の問い</b>　${fmt(R.ask)}</p></div><div class="sec"><p>進行役は問いを読んだら、七つ数えるあいだ、何も言わずに待ちます。それから「いま思い浮かんだことを、一言ずつ。パスもどうぞ」と声をかけます。初めての人の役から順に。</p></div>`, '試遊へ(8分)');
    K.grp = { n, round: 1 };
    K.onScene = () => K.groupAfter(n);
    K.runEp(n);
  };
  K.groupAfter = async function (n) {
    const R = K.REF[n], E = K.EP[n], g = K.grp;
    if (g.round === 1) {
      await step('ほかの人の席から', E.views(K.S.f).map(v => K.voiceHTML(v)).join('') + '<p class="note">観察者：ここまでで、いちばん話していない人はだれでしたか。(その人に話させる必要はありません。気づくだけで十分です)</p>');
      await step('聖書を開く(7分)', `<div class="sec bible"><h3>${esc(R.read)}</h3><p>それぞれ自分の聖書で、この箇所を開きます。だれか一人が、声に出して読みます。</p><p><b>前後のつながり</b>　${fmt(R.ctx)}</p>${R.quote ? `<blockquote>${fmt(R.quote.t)}<cite>${esc(R.quote.ref)}　聖書 新改訳2017</cite></blockquote>` : ''}<p><b>まず観察</b>　本文に書いてあることを、三つ挙げてみます。(進行役は、七つ数えるあいだ待ちます)</p><details><summary>観察の手がかり(出つくしてから開く)</summary><div><ul>${R.obs.map(x => `<li>${fmt(x)}</li>`).join('')}</ul></div></details><p><b>問い</b>　聖書のどの部分が、さっきの判断を変えますか。変えないとしたら、なぜですか。</p><details><summary>当てはめの限界(進行役用)</summary><div><p>${fmt(R.limit)}</p></div></details><p class="note">聖書 新改訳2017 ©2017 新日本聖書刊行会</p></div>`, '別のやり方で、もう一度(5分)');
      g.round = 2; K.S.ledger = []; K.onScene = () => K.groupAfter(n); K.ff = false; K.toast('同じ場面を、別のやり方で。経験者の役を、別の人に替わってもかまいません'); return K.runEp(n);
    }
    await step('対話と、次の一歩(8分)', `<div class="sec"><h3>三つの問い</h3><ul><li>だれにとって、言いづらい決定でしたか。</li><li>聖書のどの部分が、判断を変えましたか。</li><li>次の会議で、責任者が一つ手放すとしたら、何ですか。</li></ul><p class="note">経験者の役の人は、最後に話します。少数の意見があったら、進行役はそれを先に取り上げます。</p></div><div class="sec"><h3>この話の問い</h3><ul>${R.qs.map(x => `<li>${fmt(x)}</li>`).join('')}</ul></div><div class="sec"><h3>観察者から一言</h3><p>だれが話し、だれが話していなかったか。責めるためではなく、次の集まりのために。</p></div><div class="sec"><h3>次の一歩</h3><p>それぞれ心の中で、次の奉仕で試すことを一つ決めます。言いたい人だけ、口に出します。</p><ul>${R.steps.map(x => `<li>${fmt(x[1])}</li>`).join('')}</ul></div><div class="sec"><h3>祈り</h3><p>${fmt(R.prayer)}</p></div>`, 'おわる');
    K.go('hub');
  };

  /* ふたりで:次の世代の人が責任者の席、経験のある人がメンバーの席 */
  K.pairRun = async function (n) {
    const R = K.REF[n];
    await step('スマホを、次の世代の人へ', `<div class="role"><b>次の世代の人</b><br>責任者「真木さん」の席に座ります。自分の判断で選んでください。</div><div class="role"><b>経験のある人</b><br>となりで見ています。口を出しません。言いたくなったことは、あとで話すために覚えておきます。</div>`, '責任者の席へ');
    K.pairPh = 1;
    K.onScene = async () => {
      await step('話す(10分)', `<div class="sec"><h3>席を替わって、見えたこと</h3><ul><li>(次の世代の人へ)責任者の席で、いちばん迷ったのはどこでしたか。</li><li>(経験のある人へ)メンバーの席で、言えなかった言葉はありましたか。口を出さずに見ているあいだ、何を言いたくなりましたか。</li><li>同じ出来事を、二人はどう受け取りましたか。違いはどこにありましたか。</li></ul></div><div class="sec bible"><h3>${esc(R.read)}</h3>${R.quote ? `<blockquote>${fmt(R.quote.t)}<cite>${esc(R.quote.ref)}　聖書 新改訳2017</cite></blockquote>` : ''}<p><b>問い</b>　${fmt(R.ask)}</p></div>`, '委ねるカードへ');
      await step('委ねるカード', `<div class="sec"><p>経験のある人は、いま自分が持っている奉仕の中から<b>一つ</b>を選び、次の世代の人に、口で伝えます。(ここには何も入力しません)</p><div class="role"><b>何を</b>　任せること</div><div class="role"><b>どこまで</b>　あなたが決めていい範囲</div><div class="role"><b>困ったら</b>　だれに相談するか</div><div class="role"><b>いつ</b>　一緒に振り返るか</div><p class="note">次の世代の人は、引き受けるか、範囲を変えてほしいか、今回は断るかを、自分で決めて答えます。断ることも、一つの答えです。</p></div><div class="sec"><h3>祈り</h3><p>${fmt(R.prayer)}</p></div>`, 'おわる');
      K.go('hub');
    };
    K.runEp(n);
  };
  K.handPhone = async function (to) { if (K.mode !== 'pair' || K.auto) return; await K.modal(`<h3>スマホを、${to}へ</h3><p>ここからは、${to}が席に座ります。</p>`, ['渡した']); };
  /* 研修で、大事な判断の前に立ち止まる */
  K.think = async function (label) {
    if (K.mode !== 'group' || K.auto || (K.grp && K.grp.round > 1)) return;
    await K.modal(`<h3>ここで、立ち止まる</h3><p><b>${esc(label)}</b></p><ol><li>各自、だまって考える(七つ数える)。</li><li>初めての人の役から、一言ずつ。パスもできます。</li><li>経験者の役は、最後に話す。</li><li>少数の意見を一つ、先に聞いてから決める。</li></ol>`, ['決めにいく']);
  };

  /* 初めて奉仕する人のための、ことばの手引き(このゲームの中での意味) */
  K.WORDS = [['奉仕', '教会や集まりのために、自分の時間や力をささげて担う働き。受付、会計、賛美、司会、片づけなど。大きい小さいの区別はありません。'], ['準備会', '行事の前に、担当する人たちが集まって相談する会。このゲームでは、毎週日曜の礼拝のあと。'], ['責任者', '準備会をまとめる人。えらい人ではなく、みんなが働けるように整える人。'], ['担当表', 'だれが何をするかを書いた表。名前を書く前に、本人に聞くのが大切です。'], ['代理(もう一人)', '担当の人が来られないときに代わる人。先に決めて、本人の同意をもらっておきます。'], ['議事録', '会議で決まったこと、同意したこと、出た反対意見、任せた範囲、約束を書き残すもの。'], ['祈祷課題', '「このことのために祈ってください」と分かち合うこと。個人的な内容は、どこまで話してよいかを本人に聞きます。'], ['分かち合い', '聖書を読んで気づいたことや、最近のことを、少人数で話すこと。話したくないことは、話さなくてかまいません。'], ['指定献金', '「この目的のために」と使い道を決めてささげられたお金。ほかの目的には使えません。'], ['予備費', '急な出費のために取っておくお金。「だれが・いくらまで・だれに報告」を先に決めておきます。'], ['相談窓口', '困ったことや、こわい思いをしたときに相談できる、当事者とは別の立場の人。所属する教会や団体で、だれなのかを確かめておきましょう。'], ['引き継ぎ', '自分がいなくても続けられるように、やり方と、決めてよい範囲を次の人に渡すこと。']];
  K.words = function () { K.modal('<h3>ことばの手引き</h3><p class="mini">このゲームに出てくる言葉の、ここでの意味です。教会や団体によって、呼び方や決まりは違います。</p><div class="loglist">' + K.WORDS.map(w => `<p><b>${esc(w[0])}</b><br>${esc(w[1])}</p>`).join('') + '</div>'); };

  K.guide = function () {
    K.modal(`<h3>研修の進め方(進行役の方へ)</h3><p><b>30分の流れ</b>　役をきめる1分／導入2分／試遊8分／聖書を開く7分／別のやり方でもう一度5分／対話と次の一歩8分。時間は目安です。画面に時計は出ません。急がせないでください。</p><p><b>人数</b>　3〜6人。スマホ1台を進行役が持ちます。画面を大きく映せるなら、それも良い方法です。</p><p><b>待つ</b>　問いを出したら、七つ数えるあいだ待ちます。沈黙を、進行役が埋めないこと。</p><p><b>順番</b>　立場の強い人(牧師、責任者、年長の人)は、最後に話します。少数の意見を、先に聞きます。</p><p><b>守る</b>　体験の告白を求めません。パスと見学はいつでも。第4話と第7話は重い話題を含みます。始める前に伝え、別の話に替えてかまいません。「ここだけの秘密」を約束させません。だれかの安全に関わる話が出たら、その場で解決しようとせず、所属団体の相談窓口・保護の方針に従ってください。</p><p><b>おすすめ</b>　はじめての研修は第1話。役員や責任者の集まりなら第6話・第7話。次の世代に渡す話をしたいときは第8話(「聴いて、委ねてきた責任者」と「急いで、抱えてきた責任者」を続けて遊ぶと、違いが見えます)。</p>`);
  };
})();
