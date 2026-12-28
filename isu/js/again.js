/* 最後の椅子 ― again.js  もう一度、あの45分
   前の晩に鞄へ入れる三つをえらび、第8話だけを遊ぶ。三つを変えると、当日にえらべる札が変わる。
   物語の記録(K.S の保存)には、いっさい触れない。残すのは写真帖(K.al)の中の、直近5回ぶんだけ */
'use strict';
(function () {
  const K = window.K, $ = K.$, $$ = K.$$, esc = K.esc;
  const fmt = t => esc(K.tt(t)).replace(/\n/g, '<br>');
  const N = 3, item = id => K.BAG.find(x => x.id === id);
  K.bagRun = null;

  /* 当日の変わりごと(二周目からの第8話と、「もう一度、あの45分」で一つ起きる) */
  K.dayTurn = async function (f, e, api) {
    const seen = K.al.ev, lv = x => (seen[x.id] || []).length, mn = Math.min(...K.EV.map(lv)), x = K.pick(K.EV.filter(v => lv(v) === mn));
    if (!K.auto && !K.ff) K.showPic('v_' + x.id, x.alt);
    await K.banner('当日の変わりごと ― ' + x.t, '', 1500);
    for (const l of x.q) { if (typeof l === 'string') await K.n(l); else await K.say(l[0], l[1], l[2]); }
    const c = await K.choose(x.a.map(o => ({ id: o[0], t: o[1], sub: o[2] + '(' + o[3] + '分)', from: o[5] ? K.from(o[0]) : '', lock: o[5] && !o[5](f) ? o[6] : null })), { id: 'e8ev', q: 'どうする？' });
    const o = x.a.find(v => v[0] === c); await K.n(o[4]); api.spend(o[3]); K.hidePic();
    e.ev = x.id; e.evA = c; const h = seen[x.id] || []; if (!h.includes(c)) seen[x.id] = h.concat(c); K.snap('v_' + x.id); K.saveAl();
  };
  /* 部屋の絵の上に、場面の絵を一枚かぶせる */
  K.showPic = (k, alt) => { K.hidePic(); const d = K.h('div', 'over', K.pic(k, alt)); d.id = 'over'; K.el.scene.appendChild(d); };
  K.hidePic = () => { const d = $('#over'); if (d) d.remove(); };

  K.bagHome = async function () {
    K.mode = 'story'; K.cur = null; K.bagRun = null; K.clearPanel(); K.hush(); K.audio.bgm('think');
    const last = K.al.bag[0]; let sel = [];
    const s = K.screen(`<div class="bar"><button data-a="title" aria-label="題字へ">←</button><h2>もう一度、あの45分</h2></div><div class="cpic">${K.pic('v_bag', '夜の机。口の開いた革の鞄と、まわりに置いた六つの物')}</div><div class="pad">
      <p>合宿の前の晩。奏にわたす鞄には、あと<b>三つ</b>だけ入る。<br>あなたのいない45分を、奏が動かします。入れた物で、奏にできることが変わります。</p>
      <div class="pick bagp">${K.BAG.map(x => `<button data-b="${x.id}" aria-pressed="false"><b>${esc(x.t)}</b><small>${esc(x.sub)}</small></button>`).join('')}</div>
      ${last ? `<p class="note">前の鞄：${last.p.map(i => esc(item(i).t)).join('／')}</p>` : ''}
      <button class="go1" data-a="go" disabled>三つえらぶ</button><p class="note center">およそ8分。物語の記録は変わりません。どの三つにも、できることと、できないことがあります。</p></div>`, 'bagh');
    const paint = () => { $$('[data-b]', s).forEach(b => { const on = sel.includes(b.dataset.b); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); const g = $('[data-a=go]', s); g.disabled = sel.length !== N; g.textContent = sel.length === N ? 'この鞄で、朝へ' : 'あと' + (N - sel.length) + 'つ'; };
    s.onclick = async ev => {
      const b = ev.target.closest('button'); if (!b || b.disabled) return; K.audio.init(); K.audio.resume(); K.audio.se('tap');
      if (b.dataset.b) { const i = sel.indexOf(b.dataset.b); if (i >= 0) sel.splice(i, 1); else if (sel.length < N) sel.push(b.dataset.b); else K.toast('入るのは三つまで。どれかを出すと、入れかえられます'); return paint(); }
      if (b.dataset.a === 'title') return K.title();
      if (!K.al.ph.ep8 && !K.auto) { const r = await K.modal('<h3>物語の最後の場面です</h3><p>ここでは、第8話「あなたのいない45分」だけを遊びます。先に8週間の物語を遊ぶと、人物のことがよく分かります。</p>', ['このまま遊ぶ', '物語へもどる']); if (r !== 0) return K.title(); }
      s.onclick = null; K.bagPlay(K.BAG.map(x => x.id).filter(i => sel.includes(i)));
    };
  };

  K.bagPlay = async function (p) {
    const g = K.gen; K.mode = 'case'; K.S = K.fresh(); K.S.ep = 8; K.S.variant = 'A';
    const f = Object.assign(K.S.f, { chair: 'N2', tag: true, rinAsk: 'private', rinWish: true, consent: true, cut: 'agreed', gift: 'heard', deputy: false, megumi1: false, megumiWait: false, qPromise: false, promiseKept: false, kanadeSpoke: true, credit: 'kanade', nameOK: true, kanadeExplain: false, authority: 'solo', reserve: 3, voicePlace: false, apology: 'good', aid: 'form', family: 'kept', rest5: 3 });
    p.forEach(i => Object.assign(f, item(i).f));
    const R = K.bagRun = { p, no: [] }, ch = K.choose; let e;
    K.hub = () => { K.hub = K.hub0; K.bagHome(); };
    K.choose = (l, o) => { l.forEach(x => { if (x.lock && /^e8(meg|rain|q|ev)$/.test((o || {}).id)) R.no.push([x.t, x.lock]); }); return ch(l, o); };
    try { K.cur = 8; K.unscreen(); K.clearPanel(); K.log = []; await K.EP[8].A(); await K.EP[8].B(); e = f.e8; } finally { K.choose = ch; }
    if (g !== K.gen) return;
    K.bagRun = null; K.hub = K.hub0; K.mode = 'story'; K.cur = null; K.clearPanel(); K.audio.bgm('end');
    if (!f.voicePlace) R.no.push(['凛さんが、口で教えてくれる', '階段のことは、机の上のメモで知った']);
    const rec = K.EP[8].recap(f).slice(2).map(t => { const i = t.indexOf('：'); return [t.slice(0, i), t.slice(i + 1)]; });
    rec.push(['最後の椅子', { yuzuki: '柚木がすわった', kanade: '奏のところへ運んだ', me: 'あなたがすわった', empty: 'だれのためにも、空いていた' }[e.chair8 || 'empty']]);
    const old = K.al.bag[0], ago = old ? Object.fromEntries(old.r) : {}; K.al.bag = [{ p, r: rec }].concat(K.al.bag).slice(0, 5);
    K.al.bn = (K.al.bn || 0) + 1; const got = K.BP.find(r => K.al.bn >= r[0] && !K.al.ph[r[1]]); if (got) K.snap(got[1]);
    const shots = K.endShots(f); K.saveAl();
    const s = K.screen(`<div class="bar"><h2>この鞄で、起きたこと</h2></div><div class="pad">${shots}${got ? `<div class="big">${K.pic(got[1], got[2])}</div><p class="note center">写真帖に「${esc(got[2])}」がふえました。</p>` : ''}
      <div class="sec"><h3>鞄に入れた三つ</h3>${p.map(i => { const x = item(i); return `<div class="view"><b>${esc(x.t)}</b>${fmt(x.on(e) ? x.y : x.n)}</div>`; }).join('')}</div>
      <div class="sec"><h3>奏の45分</h3><dl class="cmp">${rec.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${fmt(v)}${ago[k] && ago[k] !== v ? `<small>前の鞄では、${esc(ago[k])}</small>` : ''}</dd>`).join('')}</dl></div>
      ${R.no.length ? `<div class="sec"><h3>今日は、えらべなかったこと</h3>${R.no.map(x => `<div class="view gr"><b>${fmt(x[0])}</b>${fmt(x[1])}</div>`).join('')}<p class="note">だれの力が足りなかった、という話ではありません。前の日までに、手わたしていなかっただけです。</p></div>` : ''}
      <div class="sec"><p>${esc(p.length && R.no.length ? 'あなたの奉仕で、いま、あなたの頭の中だけにあるものは何でしょう。' : 'あなたがいない日に、だれが、何を決めてよいでしょう。')}</p></div>
      <button class="go1" data-a="re">鞄を詰めなおす</button><button class="go2" data-a="title">題字へもどる</button><p class="note center">点数はありません。よい鞄、わるい鞄もありません。</p></div>`, 'fin');
    s.onclick = ev => { const b = ev.target.closest('[data-a]'); if (!b) return; K.audio.se('tap'); if (b.dataset.a === 're') K.bagHome(); else K.title(); };
  };

  /* 円座:となりの話 */
  const ORD = ['rin', 'wataru', 'kanade', 'megumi', 'yuzuki', 'pastor', 'tomi', 'gaku', 'newc'];
  K.pairKey = (a, b) => [a, b].sort((x, y) => ORD.indexOf(x) - ORD.indexOf(y)).join('-');
  const nm = w => (K.art.cast[w] || {}).name || '';
  K.pairName = k => k.split('-').map(nm).join('と');
  K.talkHTML = k => K.TALK[k].map(l => `<p class="tl"><b>${esc(nm(l[0]))}</b>「${esc(l[1])}」</p>`).join('');
  /* 並べ終えた円から、となり同士の話を二組だけ聞く */
  K.ringTalk = function (P, box) {
    const ks = []; P.at.forEach((w, i) => { const v = P.at[(i + 1) % P.N]; if (w !== '_' && v !== '_') ks.push(K.pairKey(w, v)); }); let left = 2;
    box.innerHTML = `<h3>となりの話に、耳をすます</h3><p class="note" aria-live="polite">聞けるのは、二組。だれがとなりにいるかで、話が変わります。</p><div class="tks">${ks.map(k => `<button data-tk="${k}">${esc(K.pairName(k))}${K.al.tk[k] ? '' : '<small>まだ聞いていない</small>'}</button>`).join('')}</div><div class="tout" aria-live="polite"></div>`;
    box.onclick = ev => {
      const b = ev.target.closest('[data-tk]'); if (!b || b.disabled) return; ev.stopPropagation(); const k = b.dataset.tk; K.audio.se('page');
      K.al.tk[k] = 1; K.saveAl(); b.disabled = true; b.classList.add('on'); const sm = $('small', b); if (sm) sm.remove(); left--;
      $('.tout', box).insertAdjacentHTML('beforeend', `<div class="view">${K.talkHTML(k)}</div>`);
      if (!left) { $$('[data-tk]', box).forEach(x => { x.disabled = true; }); $('.note', box).textContent = 'ほかの話は、また次の円座で。聞いた話は、写真帖に残ります。'; }
    };
  };
})();
