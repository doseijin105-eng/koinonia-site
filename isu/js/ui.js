/* 最後の椅子 ― ui.js  画面の部品:場面の絵、せりふ、選ぶ、上の帯、重ねる窓
   脚本(story/ep*.js)は await K.n('地の文') / K.say('rin','w','せりふ') / K.choose([...]) のように上から順に書く */
'use strict';
(function () {
  const K = window.K, A = K.art, $ = K.$, h = K.h, esc = K.esc;
  const el = { get stage() { return $('#stage'); }, get scene() { return $('#scene'); }, get hud() { return $('#hud'); }, get panel() { return $('#panel'); }, get screen() { return $('#screen'); }, get modal() { return $('#modal'); } };
  K.el = el;
  const fmt = t => esc(K.tt(t)).replace(/\n/g, '<br>').replace(/【(.+?)】/g, '<b>$1</b>');

  /* ── 場面 ── */
  K.scene = function (svg, cls) { if (cls !== undefined) K.stageCls = cls; el.scene.innerHTML = svg; el.stage.className = (K.stageCls || '') + (svg.includes('lt-night') && !/dark/.test(K.stageCls || '') ? ' dark' : ''); $('#app').classList.toggle('night', /dark/.test(el.stage.className)); };
  K.room = function (o, cls) { K.roomO = Object.assign({}, o); K.scene(A.church(K.roomO), cls === undefined ? '' : cls); };
  K.reroom = function (patch) { K.roomO = Object.assign({}, K.roomO, patch); K.scene(A.church(K.roomO)); };
  K.hud = function (o) {
    if (o) K.hudO = Object.assign(K.hudO || {}, o);
    const d = K.hudO || {};
    el.hud.innerHTML = `<div class="chip">${esc(d.title || '')}${d.clock ? ` <b class="clk">${esc(d.clock)}</b>` : ''}</div>` +
      `<div class="hb">${K.safe ? '<button class="hbtn safe" data-a="safe" aria-label="安全を優先する">安全</button>' : ''}<button class="hbtn" data-a="log" aria-label="読み返す">ログ</button><button class="hbtn" data-a="led" aria-label="議事録">議事録</button><button class="hbtn" data-a="menu" aria-label="メニュー">≡</button></div>`;
  };
  K.banner = async function (t, cls, ms) {
    K.clearPanel(); const b = $('#banner'); b.className = cls || ''; { const [a, s] = t.split(/<\/?small>/); b.innerHTML = fmt(a) + (s ? `<small>${fmt(s)}</small>` : ''); } b.hidden = false;
    await K.sleep(!K.auto && K.wasRead('b' + t) && K.canSkip() ? 600 : ms || 1500); b.hidden = true;
  };
  K.toast = function (t) { const e = $('#toast'); e.innerHTML = fmt(t); e.hidden = false; clearTimeout(K._tt); K._tt = setTimeout(() => { e.hidden = true; }, 2600); };

  /* ── せりふ ── */
  let typing = null;
  K.stopTyping = () => { if (typing) typing(); };
  function waitTap(box) {
    return new Promise(res => {
      if (K.auto) return res();
      const g = K.gen;
      if (K.ff) return setTimeout(() => { if (g === K.gen) res(); }, 60);
      const off = () => { el.panel.removeEventListener('click', onC); document.removeEventListener('keydown', onK); };
      const done = () => { off(); res(); };
      const onC = ev => { if (g !== K.gen) return off(); if (ev.target.closest('button,a,input')) return; if (typing) { typing(); return; } K.audio.se('tap'); done(); };
      const onK = ev => { if (g !== K.gen) return off(); if (!$('#modal').hidden || !$('#screen').hidden) return; if (ev.key === 'Enter' || ev.key === ' ') { if (ev.target.closest && ev.target.closest('button,.hot')) return; ev.preventDefault(); if (typing) typing(); else done(); } };
      el.panel.addEventListener('click', onC); document.addEventListener('keydown', onK);
    });
  }
  /* 部屋の絵の中で、いま話している人に印をつける */
  const talk = who => K.$$('#scene .psn').forEach(e => e.classList.toggle('talk', !!who && e.dataset.w === who));
  /* 一度読んだ文は飛ばし、はじめての文と、えらぶ所で止まる(くり返し遊ぶとき)。読んだ印は短い符号だけを写真帖の記録に残す */
  const code = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  K.canSkip = () => !!K.set.skip && !K.auto && !K.ff && ((K.mode === 'story' && K.S.run > 1) || !!K.bagRun || !!K.cmpSkip);
  /* 「……はい」のような短い文は別の場面にも出るので、直前のやりとり(えらんだ札も含む)とひと組で見分ける */
  const prev = () => { const l = K.log; return (K.cur || '') + '|' + (l.length > 1 ? l[l.length - 2].t : ''); };
  K.wasRead = t => { const h = code(t), r = K.al.rd, seen = !!r[h]; if (!seen) { r[h] = 1; clearTimeout(K._rd); K._rd = setTimeout(() => K.saveAl(), 400); } return seen; };
  K.skipped = 0;
  const skipNote = () => { if (!K.skipped) return; K.skipped = 0; if (!K.skipTold) { K.skipTold = 1; K.toast('読んだ文を飛ばしました。右上の「ログ」で読めます'); } };
  async function pass() { const p = el.panel, g = K.gen; if (!$('.skp', p)) { p.className = 'p-dlg'; p.innerHTML = '<div class="skp" aria-hidden="true">読んだ所を進めています　▸▸</div>'; } K.skipped++; await new Promise(r => setTimeout(r, 110)); if (g !== K.gen) return new Promise(() => { }); }
  async function line(cls, name, pic, text, who) {
    K.log.push({ w: name || '', t: text }); if (K.log.length > 300) K.log.shift();
    if (K.auto) return;
    const rd = K.wasRead(prev() + '|' + (name || '') + text); if (rd && K.canSkip()) { talk(who); return pass(); }
    skipNote();
    const gen = K.gen; talk(who);
    const p = el.panel; p.className = 'p-dlg'; const teach = K.S.run === 1 && K.S.ep === 1 && (K.taps = (K.taps || 0) + 1) <= 2;   // はじめの2回だけ、進め方を書く
    p.innerHTML = `<div class="dlg ${cls}" tabindex="0">${pic ? `<div class="who"><div class="pic">${pic}</div><div class="nm">${esc(name)}</div></div>` : (name ? `<div class="nm solo">${esc(name)}</div>` : '')}<div class="tx"></div><div class="go" aria-hidden="true">${teach ? 'さわると進みます ' : ''}▼</div></div>`;
    const tx = $('.tx', p), html = fmt(text);
    if (K.set.motion && !K.ff) {
      /* 先に全文を置いて場所をとり、見えない部分を少しずつ出す(途中で行がずれない) */
      tx.innerHTML = html; const nodes = [], w = document.createTreeWalker(tx, 4); while (w.nextNode()) nodes.push(w.currentNode);
      const parts = nodes.map(n => { const r = K.h('span', 'yet'), full = n.data; r.textContent = full; n.data = ''; n.after(r); return { n, r, full }; }), len = parts.reduce((a, x) => a + x.full.length, 0); let i = 0;
      const show = k => { for (const x of parts) { const c = Math.max(0, Math.min(x.full.length, k)); if (x.n.data.length !== c) { x.n.data = x.full.slice(0, c); x.r.textContent = x.full.slice(c); } k -= x.full.length; } };
      await new Promise(res => {
        const iv = setInterval(() => { i += 2; show(i); if (i >= len) fin(); }, 24);
        const fin = () => { clearInterval(iv); typing = null; tx.innerHTML = html; res(); };
        typing = fin;
      });
    } else tx.innerHTML = html;
    if (gen !== K.gen) return new Promise(() => { });   // 中断された脚本は、ここで止める
    p.classList.add('ready');
    await waitTap();
  }
  K.n = t => line('nar', '', '', t);
  K.t = t => line('tho', '', '', t);
  K.sys = t => line('sys', '', '', t);
  K.say = (who, ex, t) => { const c = A.cast[who] || { name: who }; return line('say', c.name, A.face(who, ex), t, who); };
  K.me = t => line('say me', K.meName || 'あなた', A.seatIcon(), t, 'me');
  K.as = (who, t) => line('say me', (A.cast[who] || {}).name + '(あなた)', A.face(who, 'n'), t, who);   // 別の席にいるときの自分のせりふ
  K.voice = (name, t) => line('say', name, A.seatIcon('#e6e9ee'), t, name === 'あなたの声' ? 'me' : null);   // 顔を出さない人
  K.msg = (from, t) => { K.audio.se('buzz'); return line('msg', from, '', t); };

  /* ── 選ぶ ── list=[{id,t,sub,lock}]  opt={q,id} ── */
  K.choose = function (list, opt) {
    opt = opt || {};
    if (K.auto) { const r = K.auto.pick('choose', { id: opt.id, list: list.filter(x => !x.lock) }); K.log.push({ w: '→', t: (list.find(x => x.id === r) || {}).t || r }); return Promise.resolve(r); }
    skipNote();
    return new Promise(res => {
      const p = el.panel; p.className = 'p-choose';
      p.innerHTML = (opt.q ? `<div class="q">${fmt(opt.q)}</div>` : '') + `<div class="opts">` + list.map((x, i) =>
        `<button class="opt${x.lock ? ' lock' : ''}" data-i="${i}" ${x.lock ? 'disabled' : ''}>${x.from && !x.lock ? `<span class="of"><i>手わたした物</i>${esc(x.from)}</span>` : ''}<span class="ot">${fmt(x.t)}</span>${x.sub ? `<span class="os">${fmt(x.sub)}</span>` : ''}${x.lock ? `<span class="os lk">${fmt(x.lock)}</span>` : ''}</button>`).join('') + `</div>`;
      p.scrollTop = 0;
      p.onclick = ev => { const b = ev.target.closest('.opt'); if (!b || b.disabled) return; p.onclick = null; K.audio.se('tap'); const x = list[+b.dataset.i]; K.log.push({ w: '→', t: x.t }); res(x.id); };
    });
  };
  /* 読みもの1枚(議事録の抜き書きなど) */
  K.card = function (title, body, btn) {
    K.log.push({ w: title, t: K.plain(body) });
    if (K.auto) return Promise.resolve();
    if (K.wasRead(title + body) && K.canSkip()) return pass();
    return new Promise(res => {
      const p = el.panel; p.className = 'p-card'; K.audio.se('page');
      p.innerHTML = `<div class="doc"><div class="dt">${esc(title)}</div><div class="db">${body}</div></div><button class="go1">${esc(btn || 'とじる')}</button>`;
      p.scrollTop = 0; $('.go1', p).onclick = () => { K.audio.se('tap'); res(); };
    });
  };

  /* ── 重ねる窓 ── */
  K.modal = function (html, btns) {
    return new Promise(res => {
      const m = el.modal; m.hidden = false;
      m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true"><div class="mb">${html}</div><div class="mbtn">${(btns || ['とじる']).map((b, i) => `<button data-i="${i}" class="${i === 0 ? 'pri' : ''}">${esc(b)}</button>`).join('')}</div></div>`;
      const first = $('.mbtn button', m); if (first) first.focus();
      m.onclick = ev => { const b = ev.target.closest('.mbtn button'); if (!b) return; m.hidden = true; m.onclick = null; res(+b.dataset.i); };
    });
  };
  K.showLog = () => K.modal(`<h3>読み返す</h3><div class="loglist">${K.log.slice(-80).map(x => `<p>${x.w ? `<b>${esc(x.w)}</b> ` : ''}${fmt(x.t)}</p>`).join('') || '<p>まだ何もありません。</p>'}</div>`);
  K.STAMP = { '同意': 'c1', '異議': 'c2', '決定権': 'c3', '代理': 'c4', '予備費': 'c5', '約束': 'c6', '記録': 'c7' };
  K.ledgerHTML = function () {
    const L = K.S.ledger;
    return L.length ? L.map(x => `<p class="led"><span class="stamp ${K.STAMP[x.k] || 'c7'}">${esc(x.k)}</span>${fmt(x.t)}<small>第${x.ep}話</small></p>`).join('') : '<p>まだ何も書かれていません。会議で決まったこと、本人が同意したこと、出た異議、任せた範囲、約束がここに残ります。</p>';
  };
  K.showLedger = () => K.modal(`<h3>議事録</h3><p class="mini">点数ではありません。次の週と、最後の日に持っていく「事実」です。</p><div class="loglist">${K.ledgerHTML()}</div>`);

  el.hud.addEventListener('click', async ev => {
    const b = ev.target.closest('.hbtn'); if (!b) return; const a = b.dataset.a; K.audio.se('tap');
    if (a === 'log') K.showLog(); else if (a === 'led') K.showLedger(); else if (a === 'safe') { if (K.safe) K.safe(); } else if (a === 'menu' && K.menu) K.menu();
  });
  /* 絵の中のさわれる所:キーボードでも押せる */
  document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest && ev.target.closest('.hot')) { ev.preventDefault(); ev.target.closest('.hot').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  /* 重なっている層の下は、キーボードでも読み上げでも触れないようにする(いちばん上の層だけを操作できる) */
  const scope = () => {
    const m = !el.modal.hidden, sc = !el.screen.hidden, hide = (e, on) => { e.inert = on; if (on) e.setAttribute('aria-hidden', 'true'); else e.removeAttribute('aria-hidden'); };
    hide(el.stage, m || sc); hide(el.panel, m || sc); hide(el.screen, m);
  };
  try { const mo = new MutationObserver(scope); mo.observe(el.modal, { attributes: true, attributeFilter: ['hidden'] }); mo.observe(el.screen, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) { }
  K.scope = scope;

  /* 全画面の重ね(題字・一覧・ふりかえり) */
  K.screen = function (html, cls) { const s = el.screen; s.className = cls || ''; s.innerHTML = html; s.hidden = false; s.scrollTop = 0; return s; };
  K.hush = () => { $('#toast').hidden = true; };
  K.unscreen = function () { el.screen.hidden = true; el.screen.innerHTML = ''; };
  K.clearPanel = function () { el.panel.className = ''; el.panel.innerHTML = ''; el.panel.onclick = null; };
})();
