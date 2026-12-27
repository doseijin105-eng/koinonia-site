/* 帰り道の余白 — 物語を進めるしくみ(文章の箱・人物・スマホ・選択・カード)
   各駅の脚本(ep*.js)は、ここの K.n / K.t / K.say / K.choose などを順に await して書く。 */
(function(){
'use strict';
let app, box, who, txt, nx, cast, layer, choices, chip, ui, fade;
let tapRes = null, skipType = null;
K.ABORT = { abort: true };
K.dead = false;      // 駅の途中でやめたとき true。以後の命令は ABORT を投げて脚本を止める
K.fast = false;      // 早送り(次の選択まで)
K.logs = [];
K.pov = '';          // いまの視点の人の名前
const chk = () => { if (K.dead) throw K.ABORT; };

K.dom = function(){
  app = K.$('#app'); box = K.$('#box'); who = K.$('#who'); txt = K.$('#txt'); nx = K.$('#nx'); cast = K.$('#cast');
  layer = K.$('#layer'); choices = K.$('#choices'); chip = K.$('#chip'); ui = K.$('#ui'); fade = K.$('#fade');
  const adv = () => { K.audio.init(); K.audio.resume(); if (skipType) skipType(); else if (tapRes){ const r = tapRes; tapRes = null; nx.classList.remove('on'); K.audio.sfx('tap'); r(); } };
  box.addEventListener('click', adv);
  K.advance = adv;
  layer.addEventListener('click', e => { if (!e.target.closest('button,textarea,input,.panel,.modal,[data-stop]')) adv(); });
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('button,textarea,input,summary,a')) return;
    if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); adv(); }
  });
  K.layer = layer; K.ui = ui; K.app = app;
};
K.waitTap = function(){ chk(); if (K.T.auto || K.fast) return Promise.resolve(); return new Promise(r => { tapRes = r; nx.classList.add('on'); }); };
K.release = function(){ skipType && skipType(); if (tapRes){ const r = tapRes; tapRes = null; r(); } };

const EN = !!(window.KI18N && window.KI18N.lang === 'en');
function typeText(text){
  return K.P(res => {
    let i = 0; txt.textContent = '';
    const fin = () => { clearInterval(id); txt.textContent = text; skipType = null; res(); };
    const id = setInterval(() => { i += EN ? 5 : 2; txt.textContent = text.slice(0, i); K.audio.tick(); if (i >= text.length) fin(); }, 28);
    skipType = fin;
  });
}
async function line(kind, name, text){
  chk(); K.cue(text); K.logs.push([name || (kind === 't' ? '(心)' : ''), text]); if (K.logs.length > 80) K.logs.shift();
  if (EN) text = window.KI18N.tr(text); // 英語のときは、1文ずつ出す前に訳す
  box.classList.remove('hide'); who.textContent = name || ''; txt.className = kind;
  for (const pg of pages(text)){
    if (K.T.auto || K.fast || K.S.set.calm){ txt.textContent = pg; } else await typeText(pg);
    await K.waitTap(); chk();
  }
}
/* 箱に入りきらない長い文は、文の切れ目で分けて順に出す(文字を大きくしても欠けないように) */
function pages(text){
  txt.textContent = text; if (txt.scrollHeight <= txt.clientHeight + 1) return [text];
  const parts = text.match(EN ? /[^.!?…]+[.!?…”’)]*\s*|.+/g : /[^。！？]+[。！？」）]*|.+/g) || [text], out = []; let cur = '';
  for (const p of parts){ txt.textContent = cur + p; if (cur && txt.scrollHeight > txt.clientHeight + 1){ out.push(cur); cur = p; } else cur += p; }
  out.push(cur); if (K.T.auto) K.T.split = (K.T.split || 0) + out.length - 1; return out;
}
K.n = t => line('n', '', t);                       // 地の文
K.t = t => line('t', '', t);                       // 心の声
K.say = (id, face, t) => { K.show(id, face); return line('s', K.art.nameOf(id), t); };
K.me = t => line('s', K.pov, t);                   // 自分のせりふ
K.voice = (name, t) => line('s', name, t);         // 絵のない人の声(電話など)
K.clearBox = () => { who.textContent = ''; txt.textContent = ''; };
K.boxHide = h => box.classList.toggle('hide', !!h);

K.show = function(id, face){
  const html = K.art.portrait(id, face); if (!html){ return; }
  let p = K.$('.pt', cast); if (!p){ p = K.el('div', { class: 'pt' }); cast.append(p); }
  p.innerHTML = html; const im = K.$('img', p); if (im) im.onerror = () => { p.innerHTML = K.art.svg(id, face); };
  requestAnimationFrame(() => p.classList.add('on'));
};
K.hide = () => { cast.innerHTML = ''; };

K.chip = (station, time) => { chip.innerHTML = station ? '<b>' + K.esc(station) + '</b>' + (time ? '<span>' + K.esc(time) + '</span>' : '') : ''; };
const STEP = { train: 'door', gate: 'gate', platform: 'step', street: 'step', church: 'bell', room: 'latch', table: 'glass', cafeteria: 'dishes', campus: 'page', river: 'step', kitchen: 'glass', ward: 'curtain', backroom: 'latch', newhome: 'latch', car: 'cardoor' };
const RAIL = { platform: 1, gate: 1, church: 1, street: 1, river: 1 };
K.scene = async function(name, o){
  chk(); o = o || {};
  const quick = K.T.auto || K.fast || K.S.set.calm;
  const from = K.art.name, doors = !quick && ((from === 'train' && RAIL[name]) || (name === 'train' && RAIL[from]));   // 電車の乗り降りは、とびらが閉じて開く
  if (!quick){ fade.className = doors ? 'dr' : ''; void fade.offsetWidth; fade.classList.add('on'); await K.sleep(doors ? 620 : 480); }
  K.hide(); K.phone.close(); K.art.scene(name, o);
  /* 場所が変わったことを知らせる、小さな音 */
  if (!quick && from !== name) K.audio.sfx(doors ? (name === 'train' ? 'shut' : 'open') : STEP[name]);
  if ('amb' in o) K.audio.amb(o.amb); if ('bgm' in o) K.audio.bgm(o.bgm);
  if (!quick){ fade.classList.remove('on'); await K.sleep(380); }
};

/* ---------- 選択 ---------- */
K.choose = function(opts, o){
  chk(); o = o || {}; K.fast = false;
  opts = opts.filter(x => x && x.if !== false);
  return K.P(res => {
    choices.innerHTML = '';
    if (o.hd) choices.append(K.el('div', { class: 'hd', text: o.hd }));
    if (K.mode === 'group' && !o.hd) choices.append(K.el('div', { class: 'hd', text: 'みんなで決めよう' }));
    opts.forEach((x, i) => choices.append(K.el('button', { class: 'ch', 'data-v': x.v, style: 'animation-delay:' + i * 60 + 'ms',
      on: { click: () => { choices.innerHTML = ''; K.audio.sfx('place'); K.logs.push(['→', x.t]); res(x.v); } } }, x.t, x.sub ? K.el('small', { text: x.sub }) : null)));
    if (K.T.auto){
      const want = K.T.want(o.id, opts[0].v);
      const b = K.$$('.ch', choices).find(b => b.dataset.v === String(want)) || K.$('.ch', choices);
      K.T.log.push([o.id || '?', b.dataset.v]); setTimeout(() => b.click(), 0);
    }
  }).then(v => { chk(); return v; });
};

/* ---------- スマホ ---------- */
K.phone = {
  el: null, body: null,
  open(title, sub){
    this.close();
    this.body = K.el('div', { class: 'pbody' });
    this.el = K.el('div', { class: 'phone' }, K.el('div', { class: 'ph' }, K.el('b', { text: title }), K.el('span', { text: sub || '' })), this.body);
    layer.append(this.el); return this;
  },
  close(){ if (this.el){ this.el.remove(); this.el = null; this.body = null; } },
  async add(m){
    chk(); if (!this.body) this.open('トーク');
    const quick = K.T.auto || K.fast;
    if (!quick && m.w !== 0){
      if (m.f && m.f !== 'me' && !m.sys){ const ty = K.el('div', { class: 'typing', text: '…' }); this.body.append(ty); this.scroll(); await K.sleep(m.w || 620); ty.remove(); }
      else await K.sleep(m.w || 380);
    }
    chk(); if (!this.body) return null;
    let node;
    if (m.sys) node = K.el('div', { class: 'msg sys' }, K.el('div', { class: 'bb', text: m.sys }));
    else {
      const me = m.f === 'me';
      node = K.el('div', { class: 'msg' + (me ? ' me' : '') + (m.st ? ' st' : '') + (m.cls ? ' ' + m.cls : '') });
      if (!me) node.innerHTML = K.art.avatar(m.f);
      const wrap = K.el('div', {}, (!me && m.nm !== false) ? K.el('div', { class: 'nm', text: K.art.nameOf(m.f) }) : null, K.el('div', { class: 'bb', text: m.st || m.x }));
      node.append(wrap); if (m.t) node.append(K.el('span', { class: 'tm', text: m.t }));
      K.logs.push([me ? K.pov : K.art.nameOf(m.f), m.st || m.x]);
    }
    this.body.append(node); this.scroll();
    if (!quick) K.audio.sfx(m.f === 'me' ? 'send' : (m.sys ? 'tap' : 'pop'));
    return node;
  },
  async say(list){ for (const m of list) await this.add(m); },
  scroll(){ if (this.body) this.body.scrollTop = this.body.scrollHeight; },
  feed(posts){
    if (!this.body) this.open('mado');
    posts.forEach(p => this.body.append(K.el('div', { class: 'post', html:
      '<div class="pu">' + K.art.avatar(p.f) + '<b>' + K.esc(p.n || K.art.nameOf(p.f)) + '</b></div>' + (p.img ? '<div class="ph2" style="' + (p.img === 1 ? 'background-image:url(' + K.art.url('img/photo_cafe.webp') + ')' : 'background:' + p.img) + '"></div>' : '') +
      '<div>' + K.esc(p.x) + '</div><div class="lk">♡ <b>' + p.lk + '</b>　' + K.esc(p.t || '') + '</div>' })));
    this.scroll();
  },
  call(id, sub){
    this.open('通話', ''); const p = K.art.CH[id] || {};
    this.body.append(K.el('div', { class: 'call', html: '<div class="av" style="background:' + (p.col || '#aaa') + '">' + K.art.face(id) + '</div><b>' + K.esc(p.n || '') + '</b><br><small>' + K.esc(sub || '着信中…') + '</small>' }));
  }
};
K.chat = list => K.phone.say(list);

/* ---------- カード(手がかり・お知らせ・話し合い) ---------- */
K.card = function(o){
  chk();
  return K.P(res => {
    const m = K.el('div', { class: 'modal' });
    const sh = K.el('div', { class: 'sheet' + (o.paper ? ' paper' : '') });
    if (o.tag) sh.append(K.el('span', { class: 'tag', text: o.tag }));
    if (o.title) sh.append(K.el('h3', { text: o.title }));
    if (o.html) sh.append(K.el('div', { html: o.html })); else (o.body || []).forEach(p => sh.append(K.el('p', { text: p })));
    const row = K.el('div', { class: 'row' });
    (o.btns || [{ t: o.btn || 'とじる', v: true }]).forEach((b, i) => row.append(K.el('button', { class: 'btn' + (b.ghost ? ' ghost' : ''), 'data-v': String(b.v), text: b.t,
      on: { click: () => { m.remove(); K.audio.sfx('tap'); res(b.v); } } })));
    sh.append(row); m.append(sh); ui.append(m);
    const first = K.$('.btn', row); first && first.focus({ preventScroll: true });
    if (K.T.auto) setTimeout(() => { const want = String(K.T.want(o.id, (o.btns || [{ v: true }])[0].v)); (K.$$('.btn', row).find(b => b.dataset.v === want) || first).click(); }, 0);
  }).then(v => { chk(); return v; });
};
K.toast = function(text){ const t = K.el('div', { class: 'toast', text }); ui.append(t); setTimeout(() => t.remove(), 2600); };

/* 分かち合いモードのときだけ出る「ここで話そう」 */
K.pause = async function(qs){
  if (K.mode !== 'group') return;
  await K.card({ tag: 'ここで少し話そう', title: 'いったん電車を止めて', html: '<ul class="plain">' + [].concat(qs).map(q => '<li>' + K.esc(q) + '</li>').join('') + '</ul><p class="note">登場人物について話すだけでもかまいません。話したくないときは「パス」と言ってください。</p>', btn: '物語にもどる' });
};

/* 駅の題札 */
K.plate = async function(st){
  chk(); K.hide(); K.boxHide(true); K.chip('');
  const p = K.el('div', { class: 'plate' }, K.el('div', { class: 'in', html:
    '<i class="rv a"></i><i class="rv b"></i><div class="no">余白線　第' + st.n + '駅</div><h2>' + K.esc(st.name) + '<small>' + K.esc(st.kana) + '</small></h2><p>' + K.esc(st.title) + '</p><div class="pv">' + K.esc(st.pov) + 'の帰り道</div>' }));
  p.firstChild.prepend(K.stamp(st.n, 'wm')); p.append(K.flower(st.n));
  ui.append(p); K.audio.sfx('chime');
  if (!(K.T.auto || K.fast)){ await K.sleep(900); await K.P(r => { const done = () => { removeEventListener('keydown', k); r(); }; const k = e => { if (e.key === 'Enter' || e.key === ' ') done(); }; p.addEventListener('click', done, { once: true }); addEventListener('keydown', k); setTimeout(done, 4200); }); }
  p.remove(); K.boxHide(false); chk();
};

/* 画面(路線図・設定など) */
K.screen = function(node, solid){
  K.closeScreen(); const s = K.el('div', { class: 'screen' + (solid ? ' solid' : ''), id: 'screen' }, node); ui.append(s); app.classList.add('scr'); s.scrollTop = 0; return s;
};
K.closeScreen = () => { const s = K.$('#screen'); s && s.remove(); app.classList.remove('scr'); };

/* 片づけ(駅の終わり・中断) */
K.tidy = function(){
  fade.className = '';   // とびらや暗転の途中でやめても、景色がかくれたままにならないように
  choices.innerHTML = ''; layer.innerHTML = ''; K.phone.el = null; K.phone.body = null; K.hide(); K.clearBox(); K.chip('');
  cast.classList.remove('dim'); K.$$('.modal,.plate,.spots,.toast', ui).forEach(e => e.remove()); K.$$('.spots', app).forEach(e => e.remove()); K.fast = false; tapRes = null; skipType = null; nx.classList.remove('on');
};
})();
