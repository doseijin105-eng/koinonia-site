/* 最後の椅子 ― flow.js  話の進め方:8週間の一覧 → 会議(A) → 別の席(B) → ふりかえり(C) → 次の週。終章と2周目もここ
   中断は区切り(A/B/C)ごとに保存。途中でやめるときはページを読み直して確実に止める */
'use strict';
(function () {
  const K = window.K, A = K.art, $ = K.$, $$ = K.$$, esc = K.esc;
  const fmt = t => esc(K.tt(t)).replace(/\n/g, '<br>');
  const ss = { set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }, get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, del(k) { try { sessionStorage.removeItem(k); } catch (e) { } } };
  K.ss = ss;
  /* 中断して別の所へ。ページを読み直して、進行中の脚本を確実に止める。読み直せない環境では、その場で行き先を開く */
  K.go = function (where, nosave) {
    if (!nosave) K.save(); ss.set('isu.go', where); K.gen++;
    try { location.reload(); } catch (e) { }
    setTimeout(() => { K.route(where); setTimeout(() => ss.del('isu.go'), 10000); }, 2500);   // ここまで来たら、読み直しは起きなかった
  };
  K.route = function (go) {
    K.cur = null; K.safe = null; K.onScene = null; K.ff = false; K.mode = 'story'; K.bagRun = null; K.cmpSkip = false; if (K.hub0) K.hub = K.hub0;
    if (K.stopTyping) K.stopTyping(); K.el.modal.hidden = true; K.el.modal.onclick = null; $('#banner').hidden = true; K.unscreen(); K.clearPanel(); K.hudO = null; K.hud({ title: '' }); K.el.scene.innerHTML = '';
    if (!K.load()) K.S = K.fresh();
    if (go === 'hub') K.hubScreen(); else if (go === 'bag') K.bagHome();
    else if (go === 'weeks' && K.hasSave()) K.weeks();
    else if (go && go.indexOf('ep:') === 0 && K.hasSave()) K.runEp(+go.slice(3));
    else K.title();
    if (K.scope) K.scope();
  };

  /* ── 8週間の一覧 ── */
  K.weeks = function () {
    K.cur = null; K.safe = null; K.audio.bgm('think'); K.clearPanel(); K.hush();
    const S = K.S;
    let h = `<div class="bar"><button data-a="title" aria-label="題字へ">←</button><h2>合宿までの8週間${S.run > 1 ? '(' + S.run + '周目)' : ''}</h2><button data-a="led">議事録</button></div><div class="pad">`;
    K.EPS.slice(1).forEach(e => {
      const done = S.done[e.n], now = e.n === S.ep, lock = e.n > S.ep; if (now && S.phase === 'A') h += K.sideCard();
      h += `<button class="wk${done ? ' done' : ''}${now ? ' now' : ''}" data-ep="${e.n}" ${lock ? 'disabled' : ''}>${lock ? '' : `<span class="th">${K.pic('ep' + e.n, '')}</span>`}<span class="no">${done ? '✓' : e.n}</span><span><b>${esc(e.t)}</b><small>${esc(e.left)}　${esc(e.k)}${now && S.phase !== 'A' ? '　(途中から)' : ''}${done ? '　もう一度見る(記録は変わりません)' : ''}</small></span></button>`;
    });
    if (S.done[8]) h += `<button class="go1" data-a="fin">最後の写真と後日談を見る</button><button class="go2" data-a="new">${S.run + 1}周目を始める(凛の希望、選べる席、寄り道、当日の出来事が変わります)</button><button class="go2" data-a="bag">もう一度、あの45分だけ遊ぶ</button>`;
    h += `<p class="note center">記録はこの端末の中だけに残ります。点数はありません。</p></div>`;
    const s = K.screen(h);
    s.onclick = async ev => {
      const b = ev.target.closest('[data-ep]'), a = ev.target.closest('[data-a]');
      if (b && !b.disabled) { K.audio.se('tap'); const n = +b.dataset.ep; if (S.done[n] && n !== S.ep) K.compare(n); else K.startEp(n); }
      else if (a) { const k = a.dataset.a; K.audio.se('tap'); if (k === 'title') K.title(); else if (k === 'side') K.side(S.pend); else if (k === 'led') K.showLedger(); else if (k === 'bag') K.bagHome(); else if (k === 'fin') K.finale(true); else if (k === 'new') { const r = await K.modal('<h3>' + (S.run + 1) + '周目を始めます</h3><p>これまでの議事録と選択は、新しい8週間のために白紙にもどします。引き継ぎノートと、写真帖と、見つけたバナナは残ります。</p>', ['始める', 'やめる']); if (r === 0) { K.newRun(); K.weeks(); } } }
    };
  };

  K.startEp = async function (n) {
    const S = K.S, E = K.EPS[n];
    if (K.mode === 'story' && S.ask && S.ask.ep < n && !S.ask.res) await K.askStep();
    if (E.heavy) {
      const r = await K.modal(`<h3>第${n}話のまえに</h3><p>${esc(E.heavy)}</p><p class="mini">いまは読みたくないときは、通過できます。物語は先へ進みます(通過しても、何も失いません)。</p>`, ['読んで進む', 'この話を通過する', 'もどる']);
      if (r === 2) return; if (r === 1) { return K.passEp(n); }
    }
    K.runEp(n);
  };
  K.passEp = function (n) {
    const S = K.S; if (K.EP[n].pass) K.EP[n].pass(S.f);
    if (K.mode === 'story') { S.done[n] = 1; if (S.ep === n) { S.ep = n + 1; S.phase = 'A'; K.setSide(n); } K.save(); K.weeks(); } else K.hub();
  };
  K.runEp = async function (n) {
    window.kTrack&&kTrack('game/isu/start');
    const S = K.S, E = K.EP[n]; K.cur = n; K.unscreen(); K.clearPanel(); K.log = []; K.meName = null;
    let ph = (K.mode === 'story' && S.ep === n) ? S.phase : (K.startPhase || 'A'); K.startPhase = null;
    const mark = p => { if (K.mode === 'story' && S.ep === n) { S.phase = p; K.save(); } };
    if (ph === 'A') { if (!(K.grp && K.grp.round > 1 && K.mode === 'group')) await K.cover(n); await E.A(); ph = 'B'; mark('B'); }
    if (ph === 'B') { await E.B(); ph = 'C'; mark('C'); }
    if (K.onScene) { const f = K.onScene; K.onScene = null; return f(n); }   // 研修・ケースでは、ここから先を別の進行にゆだねる
    await K.reflect(n);
    if (K.mode === 'story') {
      S.done[n] = 1; K.snap('ep' + n); if (S.ep === n) { S.ep = n + 1; S.phase = 'A'; K.setSide(n); } K.save();
      if (n === 8) return K.finale(false);
      K.weeks();
    } else K.hub();
  };
  /* 終えた話をもう一度(くらべるだけ。最初の記録は書きかえない) */
  K.compare = async function (n) {
    const how = K.set.skip && !K.auto ? await K.modal('<h3>もう一度、この話を</h3><p>ここでの選択は、記録に残りません。</p>', ['変わる所だけ見る(読んだ文は飛ばす)', 'はじめから読む', 'やめる']) : 1;
    if (how === 2) return; K.cmpSkip = how === 0;
    const mem = JSON.stringify(K.S); K.mode = 'case'; K.S = JSON.parse(mem); K.S.ledger = K.S.ledger.filter(x => x.ep < n);
    K.hub = () => { K.hub = K.hub0; K.cmpSkip = false; K.S = JSON.parse(mem); K.mode = 'story'; K.weeks(); };   // 見終わったら、元の記録にもどす(一度きり)
    K.runEp(n);
  };

  /* ── 先週えらんだ一歩 ── */
  K.askStep = async function () {
    const a = K.S.ask;
    const r = await K.modal(`<h3>先週えらんだ一歩</h3><p>「${esc(a.t)}」</p><p class="mini">どれを選んでも、何も失いません。</p>`, ['試した', '難しかった', '今回は見送った']);
    a.res = ['done', 'hard', 'skip'][r]; K.S.step[a.ep] = a; K.save();
    if (r === 1) await K.modal('<h3>一段、小さくするなら</h3><p>同じ一歩を、「だれか一人に、一言だけ」に縮めてみる。それも難しければ、そのことを祈りの中で、そのまま神さまに話す。</p>', ['わかった']);
  };

  /* ── ふりかえり ── */
  K.reflect = function (n) {
    const S = K.S, R = K.REF[n], E = K.EP[n], group = K.mode === 'group' || K.mode === 'pair';
    if (K.auto) { const m = K.auto.pick('reflect', { n }); if (m && K.mode === 'story') { S.motive[n] = m.motive; S.ask = { ep: n, id: m.step, t: (R.steps.find(x => x[0] === m.step) || [0, ''])[1] }; } return Promise.resolve(); }
    K.audio.bgm('think'); K.clearPanel(); K.hush();
    return new Promise(res => {
      let motive = S.motive[n] || null, step = null;
      const sec = (t, b, c) => `<div class="sec ${c || ''}"><h3>${t}</h3>${b}</div>`;
      const fold = (t, b) => `<details class="fd"><summary>${t}</summary><div>${b}</div></details>`;   // ひとりで遊ぶときは、任意の部分をたたむ
      const bq = x => x ? `<blockquote>${fmt(x.t)}<cite>${esc(x.ref)}　聖書 新改訳2017</cite></blockquote>` : '', q = bq(R.quote) + bq(R.quote2);
      let h = `<div class="bar"><h2>第${n}話 ふりかえり</h2><button data-a="log">ログ</button>${K.mode === 'story' && S.run > 1 ? '<button data-a="next">次へ</button>' : ''}</div><div class="pad">`;
      h += sec('あなたがしたこと', '<ul>' + E.recap(S.f).map(x => `<li>${fmt(x)}</li>`).join('') + '</ul><p class="note">よしあしの判定ではありません。次の週に持っていく事実です。</p>');
      h += sec('ほかの人の席から', E.views(S.f).map(v => K.voiceHTML(v)).join(''));
      if (!group) h += fold('いちばん大きかった声をえらぶ(任意)', '<p class="note">選んだとき、心の中でいちばん大きかった声は？(答えなくてもかまいません。点数にはなりません)</p><div class="pick" id="mot">' + K.MOTIVES.map(m => `<button data-m="${m[0]}" class="${motive === m[0] ? 'on' : ''}">${esc(m[1])}</button>`).join('') + '</div>');
      h += sec('聖書を開く', `<p><b>${esc(R.read)}</b></p>${q}<blockquote class="gist"><span class="tagx">要旨</span>${fmt(R.gist)}</blockquote><p><b>問い</b>　${fmt(R.ask)}</p>` +
        `<details><summary>もう少し深く学ぶ(文脈・観察・福音・適用と限界)</summary><div><p><b>前後の文脈</b><br>${fmt(R.ctx)}</p><p><b>本文を観察する</b></p><ul>${R.obs.map(x => `<li>${fmt(x)}</li>`).join('')}</ul><p><b>福音とのつながり</b><br>${fmt(R.gospel)}</p><p><b>いまの奉仕に当てはめる</b><br>${fmt(R.apply)}</p><p><b>当てはめの限界</b><br>${fmt(R.limit)}</p></div></details>` +
        `<details><summary>信仰書からの手がかり</summary><div><p>${fmt(R.book.t)}</p><p class="note">${esc(R.book.by)}</p></div></details>`, 'bible');
      h += (group ? sec : fold)(group ? '分かち合いの問い' : '分かち合いの問い(だれかと話すとき)', '<ul>' + R.qs.map(x => `<li>${fmt(x)}</li>`).join('') + '</ul>', 'talkq');
      h += sec('短い祈り', `<p>${fmt(R.prayer)}</p>`, 'pray');
      if (!group) h += sec('次の奉仕で試す一歩', '<p class="note">一つだけ。次に開いたとき「試した／難しかった／見送った」をたずねます。罰はありません。</p><div class="pick" id="stp">' + R.steps.map(x => `<button data-s="${x[0]}">${fmt(x[1])}</button>`).join('') + `<button data-s="own">自分で考えた一歩を、心に留める</button><button data-s="none">今回は見送る</button></div>`, 'step');
      h += `<button class="go1" data-a="next">${group ? 'とじる' : n === 8 ? '最後の写真へ' : '次の週へ'}</button>${n === 1 && K.mode === 'story' && S.run === 1 ? K.fbHTML('ここまでの感想を書く') : ''}<p class="note center">聖書の引用は 聖書 新改訳2017 ©2017 新日本聖書刊行会。「要旨」は本文の引用ではなく、このゲームのまとめです。</p></div>`;
      const s = K.screen(h, 'ref');
      s.onclick = ev => {
        const m = ev.target.closest('[data-m]'), st = ev.target.closest('[data-s]'), a = ev.target.closest('[data-a]');
        if (m) { motive = motive === m.dataset.m ? null : m.dataset.m; $$('#mot button', s).forEach(b => b.classList.toggle('on', b.dataset.m === motive)); K.audio.se('tap'); }
        else if (st) { step = st.dataset.s; $$('#stp button', s).forEach(b => b.classList.toggle('on', b.dataset.s === step)); K.audio.se('tap'); }
        else if (a && a.dataset.a === 'log') K.showLog();
        else if (a && a.dataset.a === 'next') {
          if (K.mode === 'story') { if (motive) S.motive[n] = motive; else delete S.motive[n]; if (step && step !== 'none') { const x = R.steps.find(y => y[0] === step); S.ask = { ep: n, id: step, t: x ? x[1] : '自分で考えた一歩' }; } else S.ask = null; }
          s.onclick = null; K.unscreen(); K.audio.se('tap'); res();
        }
      };
    });
  };

  /* ── 終章:最後の写真と後日談 ── */
  K.HEIR = ['表を刷る前に、本人に聞く。「断ってもいい」を先に言う。', '沈黙は七秒待つ。答えを言いたくなったら、もう一度、本文にもどる。', 'だれの案かを、だれの口から説明するか。先に決めておく。', '聞いた話は、あずかりもの。どこまで話してよいかは、本人が決める。危険があるときは、ひとりで抱えない。', '休む日を先に書く。当日いない人に、当日の仕事を持たせない。', 'お金は「だれが・いくらまで・だれに報告」を紙に書く。', '指摘してくれた人を守る。謝るときに「でも」を付けない。', '鞄に入れられないものは、当日、だれにも使えない。', '椅子は、いつも一つ多く並べる。'];
  K.photo = function (f) {
    const e = f.e8 || {}, who = e.chair8 || 'empty', ppl = [], row = (arr, y) => arr.forEach((w, i) => ppl.push({ who: w, x: 2.6 + i * 1.05, y, dir: 'S', stand: true, mood: 's' }));
    row(['megumi', 'wataru', 'rin', 'guest', 'guest2'], 2.6); row(['kanade', 'yuzuki', 'me', 'pastor'].filter(w => w !== who), 3.5);
    const allB = Object.keys(K.S.banana).length >= 7; if (allB) ppl.push({ who: 'tomi', x: 7.6, y: 3.0, dir: 'S', stand: true, mood: 's' });
    const fold = who === 'empty' ? { x: 4.6, y: 4.9, dir: 'S', glow: true } : null;
    if (who !== 'empty') ppl.push({ who, x: 4.6, y: 4.9, dir: 'S', fold: true, mood: 's', tag: who === 'yuzuki' ? '柚木' : null });
    return A.lodge({ rec: 'side', drink: 'far', lug: 'wall', chairs: 'none', light: 'dusk', people: ppl, fold, box: true, extra: [], alt: '合宿の最後に撮った一枚の写真' }).replace('class="room', 'class="room ph');
  };
  K.finale = function (again) {
    const S = K.S, f = S.f, e = f.e8 || {}; K.audio.bgm('end'); K.clearPanel();
    const cap = { yuzuki: 'いちばん前の椅子に、いちばん新しい人。', kanade: '8週間前と同じ椅子。運んだ人も、同じ。', me: 'まん中の、緑の椅子。「座ってください」と言われて、ことわれなかった。', empty: '椅子は空けてある。遅れてきた人が、いつでも入れるように。' }[e.chair8 || 'empty'];
    const OUT = {
      ontime: ['開会 ― 予定どおり、予定とは違う形で', '責任者がいなくても、午後2時に賛美は始まった。', e.layBy === 'megumi' ? '部屋は去年と同じだった。奏の案は、まだ鞄の中にある。' : e.rec8 === 'self' ? '参加費の数が合わない。航と奏は、夕食のあとで数え直した。' : '間に合わせるために、だれが何を急いだのか。振り返りの会で、聞いておきたい。'],
      small: ['規模縮小 ― 削ったぶんだけ、空いた席', '削ったのは進行表の行。残ったのは、賛美と、ひとりずつの名前。', '「短くしていい」と、だれが決めてよいのか。来年の進行表には、それを書いておきたい。'],
      reset: ['仕切り直し ― 遅れた30分で、聞けたこと', '空いた30分、お茶のまわりで、初めての人がいちばん先に名前を覚えられた。', '講師の時間は30分減った。先生への説明と、おわびが要る。']
    }[e.out || 'small'];
    const c3 = (t, a, b, c) => `<div class="sec"><h3>${t}</h3><div class="cards3"><div class="c3"><b>本人の意図</b>${fmt(a)}</div><div class="c3"><b>相手の受け止め</b>${fmt(b)}</div><div class="c3"><b>後に起きたこと</b>${fmt(c)}</div></div></div>`;
    let h = `<div class="bar"><h2>最後の写真</h2>${again ? '<button data-a="back">←</button>' : ''}</div><div class="pad"><figure class="photo">${K.photo(f)}<figcaption>${esc(cap)}</figcaption></figure>` + K.endShots(f);
    h += `<div class="sec"><h3>${esc(OUT[0])}</h3><p><b>希望</b>　${fmt(OUT[1])}</p><p><b>課題</b>　${fmt(OUT[2])}</p><p class="note">どの結末にも、希望と課題があります。唯一の正解の道はありません。</p></div>`;
    h += c3('凛と、担当表', f.rinAsk === 'private' ? '「断ってもいい」と先に伝えてから、聞いた。' : f.rinAsk === 'public' ? 'みんなの前で「無理なら言ってね」と聞いた。気づかったつもりだった。' : '時間がなくて、聞かなかった。表は埋まっていた。',
      f.consent === true ? '「先生」に、できないことを話せた。たぶん、初めてだった。' : f.consent === 'late' ? '会議では言えなかった。帰りぎわの一言で、続きができた。' : '「大丈夫です」と言った。聞かれたのは、たぶん、答えではなかった。',
      f.rinSaid === 'face' ? '6週間後、凛はあなたに面と向かって「それは違います」と言った。' : f.rinSaid ? '6週間後、凛は夜中に長い文を書いて、消して、短くして、送った。' : '凛が何を言えるようになったかは、これから分かる。');
    h += c3('奏と、あの案', f.kanadeExplain ? '名前を出すかは本人に聞いた。説明は、本人の口からしてもらった。' : f.credit === 'self' ? '直すと話がややこしくなると思って、そのままにした。' : '紹介文は直した。説明は、時間がなくて自分でした。',
      f.apology === 'good' ? '冗談のことを、真木さんは言い訳を付けずに謝った。' : f.apology === 'vague' ? '手紙をもらった。何を謝られているのかは、凛さんから聞いた。' : f.apology ? '謝ってもらった。「つもりはなかった」も、付いていた。' : 'あの冗談のことは、だれも触れないまま、合宿の日になった。',
      e.layBy === 'kanade' ? '合宿の日、奏は自分の声で配置を変えた。' : e.layBy === 'team' ? '合宿の日、奏は図を描いて、助けを借りた。' : '合宿の日、配置図は鞄の中にあった。');
    h += c3('航と、打ち明け話', '祈ってほしくて、恵さんに話した。よいことをしたつもりだった。' + (f.owned ? 'あとで、自分が話したと航に言った。' : ''),
      f.share === 'asked' ? 'どこまで話すかを、自分で決められた。' : f.share === 'sent' ? 'グループの画面に、自分のことが載っていた。しばらく、画面を閉じられなかった。' : '祈祷課題からは消えていた。でも、恵さんが知っていることは変わらない。',
      e.rain === 'buy' ? '合宿の日、予備費は航のいない場所で使われ、レシートは封筒に入っていた。' : f.authority === 'field' ? '合宿の日、予備費は使われなかった。封筒の「現場の判断で」の字は、航のものだった。' : '合宿の日、予備費の封筒は、だれにも開けられなかった。');
    h += c3('あなたと、休むこと', f.rest5 >= 3 ? '一つやめて、一つ頼んだ。休む所を、先に決めた。' : '休めば、だれかに迷惑がかかると思った。',
      f.family === 'cut' ? '家の食卓で、あなたの席は空いていた。' : f.family === 'late' ? '父の祝いの日、あなたの席は空いていた。一週遅れで、やり直した。' : '家の食卓に、あなたは座っていた。「教会のこと、だれかに頼めとるか」と、父は聞いた。',
      f.rest5 >= 3 ? '合宿の朝、あなたは眠れていた。' : '合宿の朝、あなたは栄養ドリンクを二本飲んだ。');
    h += c3('柚木と、一枚の申込書', f.aid === 'form' ? '交通費の補助は、○をつけるだけで申し込めるようにした。理由は聞かなかった。' : f.aid === 'flat' ? '全員の参加費を、一律に500円引いた。公平だと思った。' : '「必要な人は申し出てください」と案内した。申し出は、なかった。',
      f.aid === 'form' ? '○をひとつ、つけた。それで、行けることになった。' : '連絡欄に「交通費が」と書いて、消した。行きだけ、バスに乗った。',
      f.aid === 'form' ? '帰りのバスで、柚木は奏のとなりに座った。' : '帰り道、柚木は「駅まで歩きます」と言った。奏が「私も、歩きます」と言った。');
    const ms = Object.keys(S.motive).sort().map(k => `<li>第${k}話　${esc((K.MOTIVES.find(m => m[0] === S.motive[k]) || [0, ''])[1])}</li>`).join('');
    if (ms) h += `<div class="sec"><h3>あなたを動かしていた声</h3><ul>${ms}</ul><p class="note">点数ではありません。祈りの中で、そのまま神さまの前に持っていける記録です。</p></div>`;
    h += K.sideAfter(S);
    const nb = Object.keys(S.banana).length;
    h += `<div class="sec"><h3>差し入れのバナナ</h3><p>${nb >= 7 ? '毎週のバナナは、トミさんでした。「若い人は、会議のときお腹がすくでしょう」。写真の右端に、箱を抱えて写っています。' : '見つけたバナナ：' + nb + '／7週。だれが持ってきているのかは、まだ分かりません。'}</p></div>`;
    if (!again) {
      h += `<div class="sec"><h3>引き継ぎノート</h3><p class="note">来年の責任者に、三つだけ書き残す。(2周目の最初の部屋に、このノートが置かれます)</p><div class="pick" id="heir">${K.HEIR.map((t, i) => `<button data-h="${i}">${esc(t)}</button>`).join('')}</div></div><button class="go1" data-a="end" disabled>ノートを閉じる</button>`;
    } else if (S.heir) h += `<div class="sec"><h3>引き継ぎノート</h3><ul>${S.heir.map(i => `<li>${esc(K.HEIR[i])}</li>`).join('')}</ul></div>`;
    h += `</div>`;
    const s = K.screen(h, 'fin'); const sel = [];
    if (K.auto && !again) { S.heir = [0, 3, 8]; S.ends.push((e.out || '') + '/' + (e.chair8 || '')); K.save(); return Promise.resolve(); }
    return new Promise(res => {
      s.onclick = ev => {
        const b = ev.target.closest('[data-h]'), a = ev.target.closest('[data-a]');
        if (b) { const i = +b.dataset.h, k = sel.indexOf(i); if (k >= 0) sel.splice(k, 1); else if (sel.length < 3) sel.push(i); $$('#heir button', s).forEach(x => x.classList.toggle('on', sel.includes(+x.dataset.h))); $('[data-a="end"]', s).disabled = sel.length !== 3; K.audio.se('tap'); }
        else if (a && a.dataset.a === 'back') { K.weeks(); res(); }
        else if (a && a.dataset.a === 'end' && !a.disabled) { S.heir = sel.slice(); S.ends.push((e.out || '') + '/' + (e.chair8 || '')); K.save(); K.ending().then(res); }
      };
    });
  };
  K.ending = async function () {
    window.kTrack&&kTrack('game/isu/end');
    K.screen(`<div class="pad center"><div class="ttl"><div class="art wide">${K.pic('end', '雨上がりの夕方。円く並んだ椅子で笑う仲間と、空けてある緑の椅子', A.titleArt)}</div><h1>最後の椅子</h1><p class="sub">― あなたが席を外したあとで ―</p></div><div class="sec"><p>「多くの証人たちの前で私から聞いたことを、ほかの人にも教える力のある信頼できる人たちに委ねなさい。」</p><p class="note">テモテへの手紙第二 2章2節　聖書 新改訳2017</p></div><p>ここまで遊んでくださって、ありがとうございました。</p>${K.fbHTML()}<p class="note">2周目では、凛の本当の希望と、週の寄り道が変わります。合宿の日には、変わりごとが一つ起きます。別の人の席も選べます。<br>第8話だけを、鞄の中身を変えて遊ぶこともできます。<br>見た場面は、題字の「写真帖」に残っています。<br>あなたの引き継ぎノートが、最初の部屋に置かれています。</p><p class="note">登場する教会・人物・行事は、すべて架空です。<br>企画 新井智也　／　絵と曲 Geminiで作成<br>聖書 新改訳2017 ©2017 新日本聖書刊行会</p><button class="go1" id="endb">8週間の一覧へ</button></div>`);
    await new Promise(r => { $('#endb').onclick = r; });
    K.weeks();
  };
  K.newRun = function () {
    const S = K.S, n = K.fresh();
    n.run = S.run + 1; n.variant = n.run === 2 ? (S.variant === 'A' ? 'B' : 'A') : K.pick(['A', 'B']); n.heir = S.heir; n.ends = S.ends; n.banana = S.banana;
    K.S = n; K.save();
  };

  /* ── 遊んでいる途中のメニュー ── */
  K.menu = async function () {
    const r = await K.modal(`<h3>メニュー</h3><p class="mini">${K.mode === 'story' ? '区切りごとに自動で保存しています。' : 'このモードでは、何も保存しません。'}</p>`, ['つづける', K.ff ? '早送りをやめる' : '早送りにする', '設定', 'この話を最初から', '中断して一覧へ']);
    if (r === 1) { K.ff = !K.ff; K.toast(K.ff ? '早送り：文が自動で進みます' : '早送りをやめました'); }
    else if (r === 2) K.settings();
    else if (r === 3) { if (K.mode === 'story' && K.S.ep === K.cur) { K.S.phase = 'A'; K.go('ep:' + K.cur); } else K.go(K.bagRun ? 'bag' : 'hub'); }
    else if (r === 4) K.go(K.mode === 'story' ? 'weeks' : K.bagRun ? 'bag' : 'hub');
  };
})();
