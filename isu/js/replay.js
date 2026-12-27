/* 最後の椅子 ― replay.js  くり返し遊ぶための三つ
   1 週の寄り道 K.side   … 話を終えるたびに一つ。まだ見ていないものから選ばれる(文は story/side.js)
   2 今日の円座 K.ring   … みんなの希望を聞いて席を並べるパズル。日替わり1問と、何度でも作られる問題
   3 写真帖     K.album  … 見た場面が残る。周回をまたいで K.KEY+'.al' に保存(端末の中だけ)
   信仰や人を採点しない。順位・称号・達成率は出さない */
'use strict';
(function () {
  const K = window.K, A = K.art, $ = K.$, $$ = K.$$, esc = K.esc;
  const fmt = t => esc(K.tt(t)).replace(/\n/g, '<br>');
  const ALK = K.KEY + '.al';
  const blank = () => ({ ph: {}, sd: {}, ring: { n: 0, day: '' }, tk: {}, ev: {}, bag: [], bn: 0, rd: {}, ct: {} });
  K.al = blank();
  K.loadAl = () => { K.al = blank(); try { const a = JSON.parse(localStorage.getItem(ALK) || 'null'); if (a) { Object.assign(K.al, a); K.al.ring = Object.assign(blank().ring, a.ring); } } catch (e) { } };
  K.saveAl = () => { if (!K.set.save) return; try { localStorage.setItem(ALK, JSON.stringify(K.al)); } catch (e) { } };
  const wipe0 = K.wipe; K.wipe = () => { wipe0(); K.al = blank(); try { localStorage.removeItem(ALK); } catch (e) { } };
  /* 写真を一枚足す。初めてなら true */
  K.snap = id => { if (K.al.ph[id]) return false; K.al.ph[id] = 1; K.saveAl(); return true; };

  /* ── 1 週の寄り道 ── */
  const sideOf = id => K.SIDE.find(x => x.id === id);
  K.setSide = function (n) {   // 話 n を終えたとき、次の寄り道を決めておく
    const S = K.S; S.pend = null; if (n >= 8) return;
    const had = Object.keys(S.sd || {}), ok = K.SIDE.filter(x => x.w.includes(n) && !had.includes(x.id));
    const lv = x => (K.al.sd[x.id] || []).length;   // 見た道の数(0〜2)。少ないものから
    const min = Math.min(...ok.map(lv)), c = ok.filter(x => lv(x) === min);
    if (c.length) S.pend = K.pick(c).id;
  };
  K.sideCard = function () {
    const x = K.S.pend && sideOf(K.S.pend); if (!x) return '';
    return `<button class="wk side" data-a="side"><span class="th">${K.pic('s_' + x.id, '')}</span><span class="no" aria-hidden="true">道</span><span><b>寄り道 ― ${esc(x.t)}</b><small>一分ほど。寄らずに、次の週へ進んでもかまいません</small></span></button>`;
  };
  K.side = async function (id) {
    const x = sideOf(id), seen = K.al.sd[id] || [], S = K.S, g = K.gen; K.audio.bgm('side');
    const top = `<div class="bar"><h2>寄り道 ― ${esc(x.t)}</h2><button data-a="back">もどる</button></div><div class="cpic">${K.pic('s_' + id, x.alt)}</div>`;
    let s = K.screen(top + `<div class="pad"><p class="stx">${fmt(x.q)}</p><div class="pick">${x.a.map((o, i) => `<button data-i="${i}">${esc(o[0])}${seen.length && !seen.includes(i) ? '<small class="new">まだ見ていない道</small>' : ''}</button>`).join('')}</div></div>`, 'side');
    const i = await new Promise(r => { s.onclick = ev => { const b = ev.target.closest('[data-i],[data-a]'); if (b) { K.audio.se('tap'); r(b.dataset.a ? -1 : +b.dataset.i); } }; });
    if (g !== K.gen) return; if (i < 0) return K.weeks();
    S.sd = S.sd || {}; S.sd[id] = i; S.pend = null; K.save();
    if (!seen.includes(i)) K.al.sd[id] = seen.concat(i); const nw = K.snap('s_' + id); K.saveAl();
    s = K.screen(top.replace('<button data-a="back">もどる</button>', '') + `<div class="pad"><p class="did">${esc(x.a[i][0])}</p><p class="stx">${fmt(x.a[i][1])}</p>${nw ? '<p class="note center">写真帖に、一枚ふえました。</p>' : ''}<button class="go1">8週間の一覧へ</button></div>`, 'side');
    $('.go1', s).onclick = () => { K.audio.se('page'); K.weeks(); };
  };
  /* 最後の写真に添える、寄り道の後日談 */
  K.sideAfter = function (S) {
    const L = K.SIDE.filter(x => S.sd && S.sd[x.id] != null);
    return L.length ? `<div class="sec"><h3>寄り道の、その後</h3>${L.map(x => `<div class="view"><b>${esc(x.t)}</b>${fmt(x.a[S.sd[x.id]][2])}</div>`).join('')}</div>` : '';
  };

  /* ── 3 写真帖 ── */
  const OUT = { ontime: ['午後2時の歌', '予定どおりの時間に、歌が始まった。'], small: ['小さな円', '短くした開会。ひとりずつの名前を、ぜんぶ聞けた。'], reset: ['お茶の30分', '開会は遅れた。そのあいだに、いちばん新しい人が、いちばん先に笑った。'] };
  const CH = { yuzuki: ['最後の椅子 ― 柚木', 'いちばん前の椅子に、いちばん新しい人。'], kanade: ['最後の椅子 ― 奏', '8週間前と同じ椅子。運んだ人も、同じ。'], me: ['最後の椅子 ― あなた', '「座ってください」と言われて、ことわれなかった。'], empty: ['最後の椅子 ― まだ来ていない人', '空けてある。いつ来ても、すわれるように。'] };
  const RP = [[1, 'r_1', '朝の円座', 'まだ、だれも座っていない。'], [5, 'r_2', 'にぎやかな円座', 'だれのとなりに、だれがいてもよくなった。'], [12, 'r_3', '片づけない夜', '明日も使うので、このままにしておく。']];
  K.pages = () => [
    ['8週間', K.EPS.slice(1).map(e => ({ id: 'ep' + e.n, t: e.t, c: K.COVER[e.n], h: '第' + e.n + '話を遊ぶと、貼られます' }))],
    ['寄り道', K.SIDE.map(x => { const v = K.al.sd[x.id] || []; return { id: 's_' + x.id, t: x.t, c: v.map(i => '「' + x.a[i][0].replace(/^「|」$/g, '') + '」\n' + x.a[i][2]).join('\n\n') + (v.length < 2 ? '\n\n(もう一つの道が、あります)' : ''), h: '話と話のあいだの、寄り道で' }; })],
    ['当日の変わりごと', K.EV.map(x => { const v = K.al.ev[x.id] || []; return { id: 'v_' + x.id, t: x.t, c: v.map(i => { const o = x.a.find(q => q[0] === i); return o[1] + '\n' + o[4]; }).join('\n\n') + (v.length < x.a.length ? '\n\n(ほかのやり方も、あります)' : ''), h: '二周目からの第8話か、「もう一度、あの45分」で' }; })],
    ['開会の時刻', Object.keys(OUT).map(k => ({ id: 'o_' + k, t: OUT[k][0], c: OUT[k][1], h: '第8話の開会を、どう始めるかで変わります' }))],
    ['最後の椅子', Object.keys(CH).map(k => ({ id: 'c_' + k, t: CH[k][0], c: CH[k][1], h: '最後の椅子に、だれが座るかで変わります' }))],
    ['鞄', K.BP.map(r => ({ id: r[1], t: r[2], c: r[3], h: '「もう一度、あの45分」を' + r[0] + '回遊ぶと' }))],
    ['円座', RP.map(r => ({ id: r[1], t: r[2], c: r[3], h: '「今日の円座」を' + r[0] + '回並べると' }))]];
  /* これまでの記録から、すでに見た場面を貼る */
  K.backfill = function () {
    const S = K.S; let a = 0; for (let n = 1; n <= 8; n++) if (S.done[n] || S.run > 1) a += K.snap('ep' + n) ? 1 : 0;
    (S.ends || []).forEach(e => { const p = e.split('/'); if (OUT[p[0]]) K.snap('o_' + p[0]); if (CH[p[1]]) K.snap('c_' + p[1]); });
  };
  K.endShots = f => { const e = f.e8 || {}, o = OUT[e.out] ? e.out : 'small', c = CH[e.chair8] ? e.chair8 : 'empty'; K.snap('o_' + o); K.snap('c_' + c); return `<div class="two"><figure>${K.pic('o_' + o, OUT[o][1])}<figcaption>${esc(OUT[o][0])}</figcaption></figure><figure>${K.pic('c_' + c, CH[c][1])}<figcaption>${esc(CH[c][0])}</figcaption></figure></div>`; };
  K.album = function () {
    K.cur = null; K.clearPanel(); K.audio.bgm('side'); if (K.hasSave()) { K.load(); K.backfill(); }
    const P = K.pages();
    const s = K.screen(`<div class="bar"><button data-a="title" aria-label="題字へ">←</button><h2>写真帖</h2></div><div class="pad"><p class="note">見た場面が、一枚ずつ残ります。どの写真にも、よしあしはありません。</p>` + P.map((p, i) => `<h3 class="ah">${esc(p[0])}</h3><div class="alb">` + p[1].map((x, j) => K.al.ph[x.id]
      ? `<button class="ph1" data-p="${i}" data-j="${j}">${K.pic(x.id, '')}<span>${esc(x.t)}</span></button>` : `<button class="ph1 no" data-p="${i}" data-j="${j}" aria-label="まだ貼られていない写真"><i aria-hidden="true"></i><span>まだ見ていない場面</span></button>`).join('') + '</div>').join('') + `<h3 class="ah">となりの話</h3><div class="tks">${Object.keys(K.TALK).filter(k => K.al.tk[k]).map(k => `<button data-tk="${k}">${esc(K.pairName(k))}</button>`).join('')}</div><p class="note">${Object.keys(K.al.tk).length < Object.keys(K.TALK).length ? '円座を並べ終えると、となり同士の話が聞けます。まだ聞いていない組が、あります。' : 'ぜんぶの組の話を聞きました。'}</p></div>`, 'albm');
    s.onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return; K.audio.init(); K.audio.se('page'); if (b.dataset.a) return K.title();
      if (b.dataset.tk) return K.modal(`<h3>${esc(K.pairName(b.dataset.tk))}</h3>${K.talkHTML(b.dataset.tk)}`);
      const x = P[+b.dataset.p][1][+b.dataset.j];
      K.modal(K.al.ph[x.id] ? `<div class="big">${K.pic(x.id, x.t)}</div><h3>${esc(x.t)}</h3><p>${fmt(x.c)}</p>` : `<h3>まだ見ていない場面</h3><p>${esc(x.h)}。</p>`);
    };
  };

  /* ── 2 今日の円座 ── */
  const PPL = { rin: '凛さん', wataru: '航さん', kanade: '奏さん', megumi: '恵さん', yuzuki: '柚木さん', pastor: '篠宮先生', tomi: 'トミさん', gaku: '岳さん', newc: '初めての人' };
  const SAY = {
    door: ['入口のそばがいいです。途中で出るかもしれなくて', '入口のそばに。だれか来たら、すぐ立てるので'],
    win: ['窓ぎわがいいです。明るいと、字が読みやすくて', '窓ぎわに。少し暑がりなんです'],
    pia: ['ピアノのそばに。あとで一曲、弾くので', 'ピアノのそばだと、歌いやすいんです'],
    adj: ['{x}のとなりがいいです', '{x}のとなりなら、話せそうです'],
    opp: ['{x}と、まむかいに。顔が見えるので', '{x}の、まむかいがいいです'],
    away: ['{x}とは、となりにならないように。ずっと二人で話してしまうので', '{x}と少し離れて。ほかの人とも、話したいので'],
    free: ['緑の椅子のとなりに。遅れてくる人を、迎えたいので', '緑の椅子のとなりに。荷物が多いんです']
  };
  const THX = ['凛さんが言った。「聞いてもらえると、言ってよかったって思えます」', '航さんが、並べ方をノートに写している。「来月も使えます」', '奏さんが、椅子の足に小さな布を巻いた。音がしなくなった。', '恵さんが、みんなの顔を見わたした。「いいじゃない。よく見える」', '柚木さんが、となりの人に、自分から名前を言った。', '篠宮先生は、すわる前に、空いた椅子を一度だけ見た。', 'トミさんが、かばんから人数分のあめを出した。一つ多かった。', '岳さんが言った。「うちの教会でも、まるく並べてみます」', '初めての人が、小さな声で言った。「どこにすわっても、よかったんですね」', 'だれかが笑って、つられて、三人笑った。', '遅れてきた人が、迷わずに、緑の椅子にすわった。', '話が始まる前に、もう話が始まっていた。'];
  const nmR = w => PPL[w];
  const SHORT = { door: '入口のそば', win: '窓ぎわ', pia: 'ピアノのそば', adj: '{x}のとなり', opp: '{x}のまむかい', away: '{x}と離れて', free: '緑の椅子のとなり' }, short = p => SHORT[p.k].replace('{x}', p.x ? PPL[p.x] : '');
  A.cast.gaku = { name: '岳さん', cl: '#4f7060', hair: '#4a3428', skin: '#e9c39c', style: 'short' }; A.cast.newc = { name: '初めての人', cl: '#d9c6a5', hair: '#5d4536', skin: '#f5dac2', style: 'bob' };
  const ang = (i, N) => 360 * i / N, near = (i, N, a) => { const d = Math.abs(ang(i, N) - a), w = N === 6 ? 61 : 50; return Math.min(d, 360 - d) <= w; };
  const isAdj = (a, b, N) => (a - b + N) % N === 1 || (b - a + N) % N === 1;
  /* 希望 w が、席順 pos(人→席)でかなっているか。相手の席がまだ決まっていなければ null */
  const okW = (w, me, pos, N) => {
    const p = pos[me]; if (p == null) return null;
    if (w.k === 'door') return near(p, N, 180); if (w.k === 'win') return near(p, N, 90); if (w.k === 'pia') return near(p, N, 270);
    const q = pos[w.k === 'free' ? '_' : w.x]; if (q == null) return null;
    if (w.k === 'opp') return (p - q + N) % N === N / 2; if (w.k === 'away') return !isAdj(p, q, N); return isAdj(p, q, N);
  };
  function count(who, W, N, cap) {   // 並べ方がいくつあるか(cap で打ち切り)
    const all = who.concat('_'), pos = {}, used = []; let c = 0;
    const bad = () => (pos._ != null && !near(pos._, N, 180)) || who.some(w => W[w] && okW(W[w], w, pos, N) === false);
    (function go(i) { if (c >= cap) return; if (i === all.length) { c++; return; } for (let s = 0; s < N && c < cap; s++) { if (used[s]) continue; used[s] = 1; pos[all[i]] = s; if (!bad()) go(i + 1); used[s] = 0; delete pos[all[i]]; } })(0);
    return c;
  }
  K.makeRing = function (N, seed) {
    const R = K.rng(seed), r = n => Math.floor(R() * n), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    for (let i = 0; i < 12; i++) R();
    const lim = { 6: 4, 8: 8, 10: 14 }[N]; let best = null;
    for (let t = 0; t < 60; t++) {
      const who = mix(Object.keys(PPL)).slice(0, N - 1), doors = []; for (let i = 0; i < N; i++) if (near(i, N, 180)) doors.push(i);
      const e = doors[r(doors.length)], sol = { _: e }; mix([...Array(N).keys()].filter(i => i !== e)).forEach((s, i) => { sol[who[i]] = s; });
      const W = {}, cnt = {};
      who.forEach(w => {
        const c = []; ['door', 'win', 'pia', 'free'].forEach(k => { if (okW({ k }, w, sol, N) && (cnt[k] || 0) < (k === 'free' ? 1 : 2)) c.push({ k }, { k }); });
        who.forEach(x => { if (x === w) return; ['adj', 'opp'].forEach(k => { if (okW({ k, x }, w, sol, N) && !(W[x] && W[x].x === w && W[x].k === k)) c.push({ k, x }); }); if (!isAdj(sol[w], sol[x], N) && r(6) === 0) c.push({ k: 'away', x }); });
        if (!c.length) who.forEach(x => { if (x !== w && !isAdj(sol[w], sol[x], N)) c.push({ k: 'away', x }); });
        const p = c[r(c.length)]; W[w] = p; cnt[p.k] = (cnt[p.k] || 0) + 1; const S = SAY[p.k]; p.t = S[r(S.length)].replace('{x}', p.x ? nmR(p.x) : '');
      });
      const n = count(who, W, N, lim + 1); if (!best || n < best.n) best = { N, who, W, sol, n };
      if (n <= lim) break;
    }
    /* はじめの並び:かなっている人が少ないものを選ぶ */
    let bs = 99; for (let i = 0; i < 24; i++) { const a = mix(best.who.concat('_')), pos = {}; a.forEach((w, s) => { pos[w] = s; }); const c = best.who.filter(w => okW(best.W[w], w, pos, N)).length + (near(pos._, N, 180) ? 1 : 0); if (c < bs) { bs = c; best.at = a; } }
    return best;
  };
  K.ringOK = P => { const pos = {}; P.at.forEach((w, s) => { pos[w] = s; }); const o = {}; P.who.forEach(w => { o[w] = !!okW(P.W[w], w, pos, P.N); }); o._ = near(pos._, P.N, 180); return o; };
  const day = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  K.ringHome = function () {
    K.mode = 'story'; K.cur = null; K.clearPanel(); K.audio.bgm('ring'); K.hush(); const did = K.al.ring.day === String(day());
    const s = K.screen(`<div class="bar"><button data-a="title" aria-label="題字へ">←</button><h2>今日の円座</h2></div><div class="cpic">${K.pic('r_1', '円く並べた椅子。まだだれも座っていない')}</div><div class="menu pad">
      <p class="note">みんなの希望を聞いて、まるく並べる席のパズルです。どの問題にも、全員の希望がかなう並べ方が、かならずあります。時間は計りません。</p>
      <button class="pri" data-n="0">今日の一問<small>${did ? '今日は並べ終えました。もう一度でも' : '一日に一問。だれが開いても、同じ問題です'}</small></button>
      <button data-n="6">六脚の円座<small>5人と、空いた椅子ひとつ。およそ1分</small></button><button data-n="8">八脚の円座<small>7人と、空いた椅子ひとつ。およそ3分</small></button><button data-n="10">十脚の円座<small>9人と、空いた椅子ひとつ。じっくり</small></button></div>`, 'ring0');
    s.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; K.audio.init(); K.audio.resume(); K.audio.se('tap'); if (b.dataset.a) return K.title(); K.ring(+b.dataset.n); };
  };
  K.ring = function (n, seed) {
    const daily = !n, N = n || [6, 8, 8, 6, 8, 8, 10][new Date().getDay()], P = K.P = K.makeRing(N, daily ? day() : seed || Math.floor(Math.random() * 4e9)), first = P.at.slice(); let sel = null, hist = [], end = false; K.audio.bgm('ring');
    const s = K.screen(`<div class="bar"><button data-a="home" aria-label="もどる">←</button><h2>${daily ? '今日の一問' : ({ 6: '六', 8: '八', 10: '十' })[N] + '脚の円座'}</h2></div><div class="pad rpad"><div class="ringw n${N}"><div class="rl l">ピアノ</div><div class="rl r">窓</div><div class="rl b">入口</div><div class="rmid" aria-live="polite"></div><div class="seats"></div></div><p class="rsay"></p><ul class="wish"></ul><div class="rtool"><button data-a="undo">一つもどす</button><button data-a="hint">一人だけ教わる</button><button data-a="reset">はじめから</button></div></div>`, 'ringp');
    const draw = () => {
      const ok = K.ringOK(P), left = Object.keys(ok).filter(k => !ok[k]).length;
      $('.seats', s).innerHTML = P.at.map((w, i) => { const a = (ang(i, N) - 90) * Math.PI / 180, x = 50 + 40.5 * Math.cos(a), y = 50 + 40.5 * Math.sin(a); return `<button class="st${w === '_' ? ' em' : ''}${ok[w] ? ' ok' : ''}${sel === i ? ' sel' : ''}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" data-s="${i}" aria-pressed="${sel === i}" aria-label="${i + 1}番の席、${w === '_' ? '空いた緑の椅子' : nmR(w)}${ok[w] ? '、希望どおり' : ''}">${w === '_' ? '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 6h16v12H12z" fill="#5f9a6c" stroke="#3d3029" stroke-width="1.6"/><path d="M10 22h20l-2 5H12z" fill="#77b184" stroke="#3d3029" stroke-width="1.6"/><path d="M13 27l-3 9M27 27l3 9M14 18v4M26 18v4" stroke="#3d3029" stroke-width="1.8" fill="none"/></svg>' : A.face(w, ok[w] ? 's' : 'n')}${ok[w] ? '<i aria-hidden="true">✓</i>' : ''}</button>`; }).join('');
      $('.rmid', s).innerHTML = end ? '<b>そろいました</b>' : sel == null ? `<b>あと ${left}</b><span>席をさわって、<br>入れかえる相手を<br>さわる</span>` : `<b>${P.at[sel] === '_' ? '緑の椅子' : nmR(P.at[sel])}</b><span>どこへ？</span>`;
      $('.rsay', s).innerHTML = end || sel == null ? (end ? '' : '名前か席をさわると、わけが聞けます。') : P.at[sel] === '_' ? '遅れてくる人のために、入口のそばに置いておく。' : `<b>${nmR(P.at[sel])}</b>「${esc(P.W[P.at[sel]].t)}」`;
      $('.wish', s).innerHTML = [['_', '入口のそば']].concat(P.who.map(w => [w, short(P.W[w])])).map(([w, t]) => `<li><button data-w="${w}" class="${ok[w] ? 'ok' : ''}${sel != null && P.at[sel] === w ? ' sel' : ''}"><small>${ok[w] ? '✓ ' : ''}${w === '_' ? '空いた緑の椅子' : nmR(w)}</small>${t}</button></li>`).join('');
      if (!left && !end) { end = true; sel = null; done(); }
    };
    const swap = (i, j) => { hist.push(P.at.slice()); [P.at[i], P.at[j]] = [P.at[j], P.at[i]]; sel = null; K.audio.se('chair'); };
    const done = () => {
      K.al.ring.n++; if (daily) K.al.ring.day = String(day()); const got = RP.find(r => K.al.ring.n >= r[0] && !K.al.ph[r[1]]); if (got) K.snap(got[1]); K.saveAl(); draw(); K.audio.se('chime');
      K.hush(); $('.wish', s).remove(); $('.rsay', s).remove(); const d = K.h('div', 'sec rdone', `<p>${esc(K.pick(THX))}</p>${got ? `<div class="big">${K.pic(got[1], got[2])}</div><p class="note center">写真帖に「${esc(got[2])}」がふえました。</p>` : ''}<div class="rt"></div><button class="go1" data-a="next">${daily ? '六脚の円座を並べる' : 'つぎの円座'}</button><button class="go2" data-a="home">もどる</button>`);
      K.ringTalk(P, $('.rt', d)); $('.rtool', s).replaceWith(d); s.scrollTop = 0;
    };
    s.onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'home') { K.audio.se('tap'); return K.ringHome(); } if (a === 'next') { K.audio.se('tap'); return K.ring(daily ? 6 : N); }
      if (end) return;
      if (a === 'undo') { if (hist.length) { P.at = hist.pop(); sel = null; K.audio.se('tap'); } }
      else if (a === 'reset') { hist.push(P.at.slice()); P.at = first.slice(); sel = null; K.audio.se('tap'); }
      else if (a === 'hint') { const bad = P.at.findIndex((w, i) => P.sol[w] !== i); if (bad < 0) return; const w = P.at[bad], to = P.sol[w]; swap(bad, to); K.toast((w === '_' ? '緑の椅子' : nmR(w)) + 'の席を、一つ決めました'); }
      else { const i = b.dataset.s != null ? +b.dataset.s : P.at.indexOf(b.dataset.w); if (sel == null) { sel = i; K.audio.se('tap'); } else if (sel === i) { sel = null; K.audio.se('tap'); } else swap(sel, i); }
      const f = b.dataset.s != null ? '.st[data-s="' + b.dataset.s + '"]' : b.dataset.w ? '.wish [data-w="' + b.dataset.w + '"]' : null; draw(); if (f && !end) { const e = $(f, s); if (e) e.focus({ preventScroll: true }); }
    };
    draw();
  };
})();
