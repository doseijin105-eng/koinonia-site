/* 帰り道の余白 Ⅳ — 物語を進めるしくみ(文章の箱・人物・スマホ・選択・カード)
   各駅の脚本(st*.js)は、K.n / K.t / K.say / K.choose などを順に await して書く。 */
(function(){
'use strict';
let app, box, who, txt, nx, cast, layer, choices, chip, ui, fade;
let tapRes = null, skipType = null;
K.ABORT = { abort: true };
K.dead = false; K.fast = false; K.logs = []; K.pov = '';
const chk = () => { if (K.dead) throw K.ABORT; };
K.chk = chk;

K.dom = function(){
  app = K.$('#app'); box = K.$('#box'); who = K.$('#who'); txt = K.$('#txt'); nx = K.$('#nx'); cast = K.$('#cast');
  layer = K.$('#layer'); choices = K.$('#choices'); chip = K.$('#chip'); ui = K.$('#ui'); fade = K.$('#fade');
  const adv = () => { K.audio.init(); K.audio.resume(); if (skipType) skipType(); else if (tapRes){ const r = tapRes; tapRes = null; nx.classList.remove('on'); K.audio.sfx('tap'); r(); } };
  box.addEventListener('click', adv);
  layer.addEventListener('click', e => { if (!e.target.closest('button,a,input,textarea,.panel,.phone,[data-stop]')) adv(); });
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('button,textarea,input,summary,a,select,[role=slider],[tabindex="0"]:not(#box)')) return;
    if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); adv(); }
  });
  K.layer = layer; K.ui = ui; K.app = app;
};
K.waitTap = function(){ chk(); if (K.T.auto || K.fast) return Promise.resolve(); return K.P(r => { tapRes = r; nx.classList.add('on'); }); };

function typeText(text){
  return K.P(res => {
    let i = 0; txt.textContent = '';
    const fin = () => { clearInterval(id); txt.textContent = text; skipType = null; res(); };
    const id = setInterval(() => { i += 2; txt.textContent = text.slice(0, i); K.audio.tick(); if (i >= text.length) fin(); }, 26);
    skipType = fin;
  });
}
/* 箱に入りきらない長い文は、文の切れ目で分けて順に出す(文字を大きくしても欠けないように) */
function pages(text){
  txt.textContent = text; if (txt.scrollHeight <= txt.clientHeight + 1) return [text];
  const parts = text.match(/[^。！？]+[。！？」）]*|.+/g) || [text], out = []; let cur = '';
  for (const p of parts){ txt.textContent = cur + p; if (cur && txt.scrollHeight > txt.clientHeight + 1){ out.push(cur); cur = p; } else cur += p; }
  out.push(cur); return out;
}
async function line(kind, name, text){
  chk(); K.logs.push([name || (kind === 't' ? '(心)' : ''), text]); if (K.logs.length > 80) K.logs.shift();
  if (kind === 't' || (name && name === K.pov)) K.T.own(text);
  box.classList.remove('hide'); who.textContent = name || ''; txt.className = kind;
  for (const pg of pages(text)){
    if (K.T.auto || K.fast || K.calm){ txt.textContent = pg; } else await typeText(pg);
    await K.waitTap(); chk();
  }
}
K.n = t => line('n', '', t);                        // 地の文
K.t = t => line('t', '', t);                        // 心の声
K.say = (id, face, t) => { K.show(id, face); return line('s', K.art.nameOf(id), t); };
K.me = t => line('s', K.pov, t);                    // 自分のせりふ
K.voice = (name, t) => { K.hide(); return line('s', name, t); };   // 絵のない人の声
K.clearBox = () => { who.textContent = ''; txt.textContent = ''; };
K.boxHide = h => box.classList.toggle('hide', !!h);

K.show = function(id, face){
  const html = K.art.portrait(id, face); if (!html) { K.hide(); return; }
  let p = K.$('.pt', cast); if (!p){ p = K.el('div', { class: 'pt' }); cast.append(p); }
  p.innerHTML = html; requestAnimationFrame(() => p.classList.add('on'));
};
K.hide = () => { cast.innerHTML = ''; };
K.chip = (a, b) => { chip.innerHTML = a ? '<b>' + K.esc(a) + '</b>' + (b ? '<span>' + K.esc(b) + '</span>' : '') : ''; };

K.scene = async function(name, o){
  chk(); o = o || {};
  const quick = K.T.auto || K.fast || K.calm, from = K.art.name;
  if (!quick){ fade.classList.add('on'); await K.sleep(420); }
  K.hide(); K.phone.close(); K.art.scene(name, o);
  if (!quick && from !== name) K.audio.sfx(name.indexOf('train') === 0 || String(from).indexOf('train') === 0 ? 'door' : 'tap');
  if ('amb' in o) K.audio.amb(o.amb); if ('bgm' in o) K.audio.bgm(o.bgm);
  if (!quick){ fade.classList.remove('on'); await K.sleep(340); }
};

/* ---------- 選択 ----------
   o.who を渡すと、その人が知らないこと(needs)をふくむ候補は出さない。出した候補は試験用に記録する */
K.choose = function(opts, o){
  chk(); o = o || {}; K.fast = false;
  opts = opts.filter(x => x && x.if !== false);
  if (o.who) opts = K.sayable(o.who, opts);
  opts.forEach(x => { K.T.shown.push([o.who || '', o.id || '', String(x.v), [].concat(x.needs || [])]); if (o.who) K.T.own(x.t + ' ' + (x.sub || '')); });
  return K.P(res => {
    choices.innerHTML = '';
    const hd = o.hd || (K.mode === 'group' ? 'みんなで決めよう' : '');
    if (hd) choices.append(K.el('div', { class: 'hd', text: hd }));
    opts.forEach((x, i) => choices.append(K.el('button', { class: 'ch', 'data-v': x.v, style: 'animation-delay:' + i * 60 + 'ms',
      on: { click: () => { choices.innerHTML = ''; K.audio.sfx('place'); K.logs.push(['→', x.t]); res(x.v); } } }, x.t, x.sub ? K.el('small', { text: x.sub }) : null)));
    app.style.setProperty('--chh', choices.offsetHeight + 'px'); app.classList.add('chs'); K.phone.scroll();
    const first = K.$('.ch', choices); if (first && !K.T.auto) setTimeout(() => first.focus({ preventScroll: true }), 30);
    if (K.T.auto){
      const want = K.T.want(o.id, K.T.pick ? opts[Math.floor(K.T.pick() * opts.length)].v : opts[0].v);
      const b = K.$$('.ch', choices).find(b => b.dataset.v === String(want)) || K.$('.ch', choices);
      K.T.log.push([o.id || '?', b.dataset.v]); setTimeout(() => b.click(), 0);
    }
  }).then(v => { app.classList.remove('chs'); chk(); return v; });
};

/* ---------- スマホ(トークと、写真の投稿) ---------- */
K.phone = {
  el: null, body: null,
  open(title, sub, cls){
    this.close();
    this.body = K.el('div', { class: 'pbody' });
    this.el = K.el('div', { class: 'phone ' + (cls || '') }, K.el('div', { class: 'ph' }, K.el('b', { text: title }), K.el('span', { text: sub || '' })), this.body);
    layer.append(this.el); return this;
  },
  close(){ if (this.el){ this.el.remove(); this.el = null; this.body = null; } },
  async add(m){
    chk(); if (!this.body) this.open('トーク');
    const quick = K.T.auto || K.fast;
    if (!quick && m.w !== 0){
      if (m.f && m.f !== 'me' && !m.sys){ const ty = K.el('div', { class: 'typing', text: '…' }); this.body.append(ty); this.scroll(); await K.sleep(m.w || 600); ty.remove(); }
      else await K.sleep(m.w || 360);
    }
    chk(); if (!this.body) return null;
    let node;
    if (m.sys) node = K.el('div', { class: 'msg sys' }, K.el('div', { class: 'bb', text: m.sys }));
    else {
      const me = m.f === 'me';
      node = K.el('div', { class: 'msg' + (me ? ' me' : '') + (m.cls ? ' ' + m.cls : '') });
      if (!me) node.innerHTML = K.art.avatar(m.f);
      const bb = m.html ? K.el('div', { class: 'bb', html: m.html }) : K.el('div', { class: 'bb', text: m.x });
      node.append(K.el('div', {}, (!me && m.nm !== false) ? K.el('div', { class: 'nm', text: m.n || K.art.nameOf(m.f) }) : null, bb));
      if (m.t) node.append(K.el('span', { class: 'tm', text: m.t }));
      K.logs.push([me ? K.pov : (m.n || K.art.nameOf(m.f)), m.x || '(絵)']); if (me && m.x) K.T.own(m.x);
    }
    this.body.append(node); this.scroll();
    if (!quick) K.audio.sfx(m.f === 'me' ? 'send' : (m.sys ? 'tap' : 'pop'));
    return node;
  },
  async say(list){ for (const m of list) await this.add(m); },
  /* 写真つきの投稿。node は写真の部品(K.photo の stage など) */
  post(o){
    if (!this.body) this.open(o.app || 'アルバム');
    const p = K.el('div', { class: 'post' }, K.el('div', { class: 'phd', html: K.art.avatar(o.f) + '<div><b>' + K.esc(o.n || K.art.nameOf(o.f)) + '</b><span>' + K.esc(o.time || '') + '</span></div>' }),
      o.node || null, o.cap ? K.el('p', { class: 'cap', text: o.cap }) : null, o.foot ? K.el('div', { class: 'pft', text: o.foot }) : null);
    this.body.append(p); this.scroll(); return p;
  },
  scroll(){ if (this.body) this.body.scrollTop = this.body.scrollHeight; }
};
K.chat = list => K.phone.say(list);

/* ---------- カード(お知らせ・手がかり・話し合い) ---------- */
K.card = function(o){
  chk();
  return K.P(res => {
    const m = K.el('div', { class: 'modal' });
    const sh = K.el('div', { class: 'sheet' + (o.paper ? ' paper' : '') + (o.cls ? ' ' + o.cls : ''), role: 'dialog', 'aria-modal': 'true' });
    if (o.tag) sh.append(K.el('span', { class: 'tag', text: o.tag }));
    if (o.title) sh.append(K.el('h3', { text: o.title }));
    if (o.html) sh.append(K.el('div', { class: 'cbody', html: o.html })); else if (o.node) sh.append(o.node); else (o.body || []).forEach(p => sh.append(K.el('p', { text: p })));
    const row = K.el('div', { class: 'row' + (o.col ? ' col' : '') });
    (o.btns || [{ t: o.btn || 'とじる', v: true }]).filter(b => b && b.if !== false).forEach(b => row.append(K.el('button', { class: 'btn' + (b.ghost ? ' ghost' : ''), 'data-v': String(b.v),
      on: { click: () => { m.remove(); K.audio.sfx('tap'); res(b.v); } } }, b.t, b.sub ? K.el('small', { text: b.sub }) : null)));
    sh.append(row); m.append(sh); ui.append(m);
    const first = K.$('.btn', row); first && first.focus({ preventScroll: true });
    if (K.T.auto) setTimeout(() => { const bs = K.$$('.btn', row); const def = K.T.pick ? bs[Math.floor(K.T.pick() * bs.length)].dataset.v : bs[0].dataset.v; const want = String(K.T.want(o.id, def)); K.T.log.push([o.id || 'card', want]); (bs.find(b => b.dataset.v === want) || first).click(); }, 0);
  }).then(v => { chk(); return v; });
};
K.toast = function(text){ const t = K.el('div', { class: 'toast', role: 'status', text }); ui.append(t); setTimeout(() => t.remove(), 2800); };

/* 青年会用のときだけ出る「ここで話そう」 */
K.pause = async function(qs){
  if (K.mode !== 'group') return;
  await K.card({ id: 'pause', tag: 'ここで少し話そう', title: 'いったん電車を止めて', html: '<ul class="plain">' + [].concat(qs).map(q => '<li>' + K.esc(q) + '</li>').join('') + '</ul><p class="note">物語の人物について話すだけで十分です。自分の経験を話す必要はありません。話したくないときは「パス」と言ってください。</p>', btn: '物語にもどる' });
};

/* 駅の題札 */
K.plate = async function(st){
  chk(); K.hide(); K.boxHide(true); K.chip('');
  const p = K.el('div', { class: 'plate', tabindex: '0', role: 'button', 'aria-label': '第' + st.n + '駅 ' + st.name + '。進む' }, K.el('div', { class: 'in', html:
    '<div class="no">余白線　第' + st.n + '駅</div><h2>' + K.esc(st.name) + '<small>' + K.esc(st.kana) + '</small></h2><p>' + K.esc(st.title) + '</p><div class="pv">' + K.esc(st.pov) + '　' + K.esc(st.when) + '</div>' }));
  ui.append(p); K.audio.sfx('chime');
  if (!(K.T.auto || K.fast)){ await K.sleep(700); await K.P(r => { let d = 0; const done = () => { if (d) return; d = 1; removeEventListener('keydown', k); r(); }; const k = e => { if (e.key === 'Enter' || e.key === ' ') done(); }; p.addEventListener('click', done); addEventListener('keydown', k); setTimeout(done, 3800); }); }
  p.remove(); K.boxHide(false); chk();
};

/* 画面(路線図・設定・切符など) */
K.screen = function(node, cls){
  K.closeScreen(); const s = K.el('div', { class: 'screen ' + (cls || ''), id: 'screen' }, node); ui.append(s); app.classList.add('scr'); s.scrollTop = 0; return s;
};
K.closeScreen = () => { const s = K.$('#screen'); s && s.remove(); app.classList.remove('scr'); };
/* 遊びの板(写真・仕分けなど)を物語の上に重ねる */
K.panel = function(node, cls){ const p = K.el('div', { class: 'panel ' + (cls || '') }, node); layer.append(p); K.boxHide(true); return p; };
K.unpanel = function(p){ p && p.remove(); K.boxHide(false); K.hint.clear(); };

/* ---------- クックのヒント(場所 → 見るもの → 合わせ方) ---------- */
K.hint = {
  list: null, i: 0,
  set(list){ this.list = list; this.i = 0; const b = K.$('#bcook'); if (b) b.classList.toggle('on', !!(list && list.length)); },
  clear(){ this.set(null); },
  async ask(){
    if (!this.list || K.$('.modal')) return;
    const i = Math.min(this.i, this.list.length - 1), names = ['どこを見る？', '何を見る？', 'どう合わせる？'];
    K.audio.sfx('pop');
    const more = i < this.list.length - 1;
    const v = await K.card({ id: 'hint', cls: 'cookcard', tag: 'クックのヒント　' + (i + 1) + ' / ' + this.list.length, title: names[Math.min(i, 2)],
      html: '<div class="cookrow">' + K.art.cook(i === 0 ? 'lens' : i === 1 ? 'think' : 'sure') + '<p>' + K.esc(this.list[i]) + '</p></div>', btns: [{ t: 'ありがとう', v: 0 }, more ? { t: 'もう少し教えて', v: 1, ghost: true } : null] }).catch(() => 0);
    if (this.i < this.list.length - 1) this.i++;
    if (v === 1) return this.ask();
  }
};

/* 片づけ(駅の終わり・中断) */
K.tidy = function(){
  fade.classList.remove('on'); app.classList.remove('chs'); choices.innerHTML = ''; layer.innerHTML = ''; K.phone.el = null; K.phone.body = null; K.hide(); K.clearBox(); K.chip(''); K.hint.clear();
  K.$$('.modal,.plate,.toast,#screen2', ui).forEach(e => e.remove()); K.fast = false; tapRes = null; skipType = null; nx.classList.remove('on');
};
/* 駅を途中でやめる: 待っている約束をぜんぶ打ち切る */
K.abortAll = function(){ K.dead = true; for (const r of Array.from(K.pend)) r(K.ABORT); K.pend.clear(); K.tidy(); };
})();
