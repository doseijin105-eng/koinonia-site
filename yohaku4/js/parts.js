/* 帰り道の余白 Ⅳ — 各駅の遊びの部品
   fold(折れた紙) / tapword(言葉をくらべる) / redact(隠す) / serve(皿を運ぶ) / ketchup(字を書く)
   build(謝る言葉を組む) / dials(いつ・どこで・だれと) / finder(カメラ) / widen(枠を広げる)
   どれも、指・キーボード・文章だけの三通りで同じことができる。K.T.auto のときは自動で進む。 */
(function(){
'use strict';
const el = K.el;
const nextBtn = (Z, res, val, label) => { const b = el('button', { class: 'btn sm', disabled: true, 'data-act': 'next', on: { click: () => { Z.close(); res(typeof val === 'function' ? val() : val); } } }, label || 'つぎへ'); Z.foot.append(el('span'), b); return b; };
const ready = b => { b.disabled = false; if (K.T.auto) setTimeout(() => b.click(), 0); else b.focus({ preventScroll: true }); };
const pawBtn = n => { const b = pawBtn0(n); if (K.T.auto && K.T.want('paws', 0)) setTimeout(() => b.click(), 0); return b; };
const pawBtn0 = n => el('button', { class: 'pawb', 'data-paw': n, 'aria-label': '小さな足あと', on: { click: e => { e.stopPropagation(); K.foot(n); e.currentTarget.classList.add('got'); } } }, el('span', { html: K.pawSvg }));
K.pawSvg = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="#c98a7a"><ellipse cx="12" cy="16" rx="5.4" ry="4.4"/><circle cx="5.6" cy="10.6" r="2.3"/><circle cx="9.6" cy="6.6" r="2.4"/><circle cx="14.6" cy="6.6" r="2.4"/><circle cx="18.6" cy="10.6" r="2.3"/></g></svg>';
K.pawBtn = pawBtn;

/* ---------- 折れた紙 ---------- */
K.fold = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'foldp' }), open = { l: false, r: false };
    const mk = (side, lines) => {
      const f = el('div', { class: 'flap f' + side + ' shut', role: 'button', tabindex: '0', 'data-flap': side, 'aria-label': (side === 'l' ? '左' : '右') + 'の折り目。ひらく' },
        el('div', { class: 'fin' }, ...lines.map(t => el('span', { text: t }))), el('i', { class: 'crease', text: side === 'l' ? '▸' : '◂' }));
      const go = () => { if (open[side]) return; open[side] = true; f.classList.remove('shut'); f.removeAttribute('tabindex'); f.setAttribute('aria-label', lines.join(' ')); K.audio.sfx('paper'); o.onOpen && o.onOpen(side, Z, open); if (open.l && open.r) ready(nb); };
      f.addEventListener('click', go); f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.stopPropagation(); go(); } });
      K.photo.drag(f, { move(dx){ if ((side === 'l' ? -dx : dx) > 24) go(); } });
      f._go = go; return f;
    };
    const L = mk('l', o.left), R = mk('r', o.right);
    const paper = el('div', { class: 'fpaper' }, el('div', { class: 'fhead', text: o.head }), el('div', { class: 'frow' }, el('b', { text: o.row }), el('div', { class: 'fnote' }, L, el('div', { class: 'fmid' }, ...o.mid.map(t => el('span', { text: t }))), R)), o.paw ? pawBtn(o.paw) : null);
    Z.body.append(paper);
    const nb = nextBtn(Z, res, () => open);
    Z.say(o.say || ''); K.hint.set(o.hints);
    if (K.T.auto) setTimeout(() => { L._go(); R._go(); }, 0);
  }).then(v => { K.chk(); return v; });
};

/* ---------- 言葉をくらべる: 当てはまる言葉をたたく ---------- */
K.tapword = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'tapp' }); let left = 0, miss = 0;
    o.lines.forEach(ln => {
      const row = el('div', { class: 'twl' + (ln.pick ? ' pick' : '') }, el('small', { text: ln.label }));
      const ws = el('p', {}); row.append(ws);
      ln.words.forEach(w => {
        if (!ln.pick){ ws.append(el('span', { text: w.t })); return; }
        if (w.hit) left++;
        const b = el('button', { class: 'tw', 'data-hit': w.hit ? '1' : '0', on: { click: () => {
          if (b.classList.contains('hit')) return;
          if (w.hit){ b.classList.add('hit'); left--; K.audio.sfx('found'); Z.say(w.say || ''); if (!left) ready(nb); }
          else { miss++; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); K.audio.sfx('soft'); Z.say(w.say || o.no || 'その言葉は、どちらにもある。'); }
        } } }, w.t);
        ws.append(b);
      });
      Z.body.append(row);
    });
    const nb = nextBtn(Z, res, () => ({ miss }));
    Z.say(o.say || ''); K.hint.set(o.hints);
    if (K.T.auto) setTimeout(() => K.$$('.tw[data-hit="1"]', Z.body).forEach(b => b.click()), 0);
  }).then(v => { K.chk(); return v; });
};

/* ---------- 隠す: 送る前の画像の、要らない所にテープを貼る ---------- */
K.redact = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'redp' }), on = {}; let noimg = false;
    const tog = (id, b) => { on[id] = !on[id]; K.$$('[data-mask="' + id + '"]', shot).forEach(x => { x.classList.toggle('on', on[id]); x.setAttribute('aria-pressed', String(!!on[id])); }); K.audio.sfx(on[id] ? 'paper' : 'tap'); upd(); };
    const mbtn = (id, label, cls, style) => el('button', { class: 'mk ' + (cls || ''), 'data-mask': id, 'aria-pressed': 'false', 'aria-label': label + '。隠す／もどす', style: style || null, on: { click: e => tog(id) } }, el('span', { text: label }));
    const photo = el('div', { class: 'rphoto', style: 'background-image:url(' + K.img('ph_p1') + ')', role: 'img', 'aria-label': '集合写真' });
    o.faces.forEach(f => photo.append(mbtn(f.id, f.label, 'face', `left:${f.x}%;top:${f.y}%`)));
    const shot = el('div', { class: 'rshot' },
      el('div', { class: 'rhd' }, el('span', { html: K.art.avatar('hinata') }), mbtn('name', '投稿した人の名前', 'line'), el('i', { text: '日向' })),
      photo, el('div', { class: 'rcap' }, mbtn('cap', 'ひと言', 'line'), el('i', { text: '今日も、いつもの全員集合！' })),
      ...o.comments.map(c => el('div', { class: 'rcm' }, mbtn(c.id, c.who + 'のコメント', 'line'), el('i', { text: c.who + '　' + c.t }))), o.paw ? pawBtn(o.paw) : null);
    const cnt = el('p', { class: 'note', role: 'status' });
    const ni = el('button', { class: 'chipb', 'data-act': 'noimg', 'aria-pressed': 'false', on: { click: () => { noimg = !noimg; ni.classList.toggle('on', noimg); ni.setAttribute('aria-pressed', String(noimg)); shot.classList.toggle('off', noimg); upd(); } } }, '画像はつけない（言葉だけで話す）');
    const all = o.faces.map(f => f.id).concat(['name', 'cap'], o.comments.map(c => c.id));
    const upd = () => { const n = all.filter(id => on[id]).length; cnt.textContent = noimg ? '画像は、つけない。' : (n ? n + 'か所を、隠した。' : 'まだ、どこも隠していない。'); o.onChange && o.onChange(Z, all.filter(id => on[id]), noimg); };
    if (K.textMode){ const tl = el('div', { class: 'spotlist' }, el('p', { text: '画像の中身：投稿した人の名前(日向)。六人の顔(朔、湊、岳先輩、帆花、日向、遥)。ひと言「今日も、いつもの全員集合！」。コメント二つ。隠す所を、下のボタンで選べます。' })); all.forEach(id => { const lb = (o.faces.find(f => f.id === id) || {}).label || (id === 'name' ? '投稿した人の名前' : id === 'cap' ? 'ひと言' : (o.comments.find(c => c.id === id).who + 'のコメント')); const b = el('button', { class: 'chipb', 'data-tmask': id, 'aria-pressed': 'false', on: { click: () => { tog(id); b.classList.toggle('on', !!on[id]); b.setAttribute('aria-pressed', String(!!on[id])); } } }, lb); tl.append(b); }); Z.body.append(tl); }
    Z.body.append(shot, ni, cnt);
    const nb = nextBtn(Z, res, () => ({ masked: all.filter(id => on[id]), noimg }), 'これで決める'); nb.disabled = false;
    Z.say(o.say || ''); K.hint.set(o.hints); upd();
    if (K.T.auto) setTimeout(() => { const plan = K.T.want(o.id, 'some'); if (plan === 'noimg') ni.click(); else if (plan !== 'none') (plan === 'all' ? all : o.auto || all.slice(0, 3)).forEach(id => tog(id)); nb.click(); }, 0);
  }).then(v => { K.chk(); return v; });
};

/* ---------- 皿を運ぶ ---------- */
K.serve = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'servep' }); let i = 0, held = null, miss = 0;
    const slip = el('div', { class: 'sslip', role: 'status' }), counter = el('div', { class: 'scount', role: 'group', 'aria-label': 'カウンターの皿' }), tables = el('div', { class: 'stabs', role: 'group', 'aria-label': 'テーブル' });
    const draw = () => {
      slip.innerHTML = ''; counter.innerHTML = ''; tables.innerHTML = '';
      const cur = o.orders[i];
      slip.append(el('b', { text: '伝票' }), el('span', { text: cur ? cur.table + 'に、' + cur.dish : '（出しおわった）' }));
      o.orders.slice(i).forEach((od, k) => counter.append(el('button', { class: 'sdish' + (held === i + k ? ' held' : ''), 'data-dish': i + k, 'aria-pressed': String(held === i + k), on: { click: () => { held = i + k; K.audio.sfx('clink'); draw(); } } }, el('i', { class: 'dp ' + od.cls }), od.dish)));
      o.tables.forEach(t => tables.append(el('button', { class: 'stab', 'data-table': t, on: { click: () => {
        if (held == null){ Z.say('先に、カウンターの皿を持つ。'); return; }
        if (held !== i || t !== cur.table){ miss++; K.audio.sfx('soft'); Z.say(held !== i ? '順番がちがう。伝票の一番上から。' : 'そのテーブルではない。伝票を、もう一度。'); held = null; draw(); return; }
        K.audio.sfx('place'); held = null; i++; Z.say(cur.say || 'おまたせしました。'); o.onStep && o.onStep(i, Z);
        if (i >= o.orders.length){ draw(); ready(nb); } else draw();
      } } }, t)));
    };
    Z.body.append(slip, el('small', { class: 'note', text: 'カウンター' }), counter, el('small', { class: 'note', text: 'テーブル' }), tables, o.paw ? pawBtn(o.paw) : null);
    const nb = nextBtn(Z, res, () => ({ miss }));
    Z.say(o.say || ''); K.hint.set(o.hints); draw();
    if (K.T.auto) setTimeout(() => { while (i < o.orders.length){ held = i; K.$('[data-table="' + o.orders[i].table + '"]', tables).click(); } }, 0);
  }).then(v => { K.chk(); return v; });
};

/* ---------- ケチャップで字を書く ---------- */
K.ketchup = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'ketp' }); let n = 0;
    const slots = o.word.slice(0, o.fit).split('').map(() => el('span', { class: 'ks' }));
    const omu = el('div', { class: 'omu', role: 'img', 'aria-label': 'オムライス。字は' + o.fit + 'つ入る' }, ...slots);
    const keys = el('div', { class: 'kkeys', role: 'group', 'aria-label': '書く字' });
    o.keys.forEach(ch => keys.append(el('button', { class: 'kk', 'data-k': ch, on: { click: e => {
      if (ch !== o.word[n]){ K.audio.sfx('soft'); Z.say('その字は、まだ。「' + o.word + '」の順に。'); return; }
      if (n >= o.fit){ K.audio.sfx('soft'); omu.classList.add('full'); Z.say(o.over); e.currentTarget.classList.add('out'); ready(nb); return; }
      slots[n].textContent = ch; slots[n].classList.add('on'); n++; K.audio.sfx('place'); e.currentTarget.disabled = true; Z.say(n < o.fit ? '「' + o.word.slice(0, n) + '」' : '「' + o.word.slice(0, n) + '」——あと一文字。');
    } } }, ch)));
    Z.body.append(omu, keys);
    const nb = nextBtn(Z, res, true);
    Z.say(o.say || ''); K.hint.set(o.hints);
    if (K.T.auto) setTimeout(() => o.word.split('').forEach(ch => K.$('[data-k="' + ch + '"]', keys).click()), 0);
  }).then(v => { K.chk(); return v; });
};

/* ---------- 言葉を組む: 札を選んで、順に並べる ----------
   o.cards:[{id,t,tag}] o.max o.review(ids)->[{i,t}] (声に出して読んだときの引っかかり) */
K.build = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'buildp' }); let ids = (o.init || []).slice(), read = false;
    const slots = el('ol', { class: 'bslots', 'aria-label': '送る文。上から順に読まれる' }), pool = el('div', { class: 'bpool', role: 'group', 'aria-label': '言葉の札' }), rv = el('div', { class: 'brev', role: 'status' });
    const card = id => o.cards.find(c => c.id === id);
    const draw = () => {
      slots.innerHTML = ''; pool.innerHTML = ''; rv.innerHTML = ''; read = false; nb.disabled = true;
      for (let k = 0; k < o.max; k++){
        const id = ids[k];
        slots.append(el('li', { class: id ? 'has' : '' }, id ? el('span', { text: card(id).t }) : el('span', { class: 'emp', text: '（ここに札を置く）' }),
          id ? el('span', { class: 'bmv' }, el('button', { 'aria-label': '上へ', 'data-up': k, disabled: k === 0, on: { click: () => { ids.splice(k - 1, 0, ids.splice(k, 1)[0]); K.audio.sfx('place'); draw(); } } }, '▲'),
            el('button', { 'aria-label': '下へ', 'data-down': k, disabled: k >= ids.length - 1, on: { click: () => { ids.splice(k + 1, 0, ids.splice(k, 1)[0]); K.audio.sfx('place'); draw(); } } }, '▼'),
            el('button', { 'aria-label': 'はずす', 'data-rm': k, on: { click: () => { ids.splice(k, 1); K.audio.sfx('tap'); draw(); } } }, '×')) : null));
      }
      o.cards.filter(c => !ids.includes(c.id)).forEach(c => pool.append(el('button', { class: 'bc', 'data-card': c.id, on: { click: () => { if (ids.length >= o.max){ Z.say('札は' + o.max + '枚まで。入れかえるなら、先に一枚はずす。'); K.audio.sfx('soft'); return; } ids.push(c.id); K.audio.sfx('place'); draw(); } } }, c.t)));
      rb.disabled = ids.length < (o.min || 1);
    };
    const rb = el('button', { class: 'btn ghost sm', 'data-act': 'read', on: { click: () => {
      const notes = o.review(ids); read = true; rv.innerHTML = '';
      rv.append(el('b', { text: '声に出して、読んでみる。' }));
      if (!notes.length) rv.append(el('p', { text: '……引っかかる所は、ない。あとは、相手が決めることだ。' }));
      notes.forEach(nt => rv.append(el('p', { class: nt.good ? 'ok' : 'ng', text: nt.t })));
      K.audio.sfx('page'); nb.disabled = false; rv.scrollIntoView({ block: 'nearest' });
    } } }, '声に出して読む');
    Z.body.append(slots, el('small', { class: 'note', text: '札（たたくと、上の文に入る）' }), pool, rv, o.paw ? pawBtn(o.paw) : null);
    const nb = el('button', { class: 'btn sm', disabled: true, 'data-act': 'next', on: { click: () => { Z.close(); res({ ids }); } } }, 'この言葉で決める');
    Z.foot.append(rb, nb);
    Z.say(o.say || ''); K.hint.set(o.hints); draw();
    if (K.T.auto) setTimeout(() => { ids = (o.plans[K.T.want(o.id, 'good')] || o.plans.good).slice(); draw(); rb.click(); nb.click(); }, 0);
  }).then(v => { K.chk(); return v; });
};

/* ---------- いつ・どこで・だれと ---------- */
K.dials = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'dialp' }), sel = Object.assign({}, o.init);
    const prev = el('div', { class: 'dprev', role: 'status' });
    const draw = () => { prev.innerHTML = ''; const t = o.text(sel); prev.append(el('small', { text: t.to }), el('p', { text: t.body }), t.note ? el('em', { text: t.note }) : null); };
    o.rows.forEach(r => {
      const g = el('div', { class: 'drow', role: 'radiogroup', 'aria-label': r.label }, el('b', { text: r.label }));
      r.opts.forEach(op => g.append(el('button', { class: 'chipb' + (sel[r.key] === op.v ? ' on' : ''), role: 'radio', 'aria-checked': String(sel[r.key] === op.v), 'data-dial': r.key + ':' + op.v,
        on: { click: e => { sel[r.key] = op.v; K.$$('.chipb', g).forEach(b => { const me = b === e.currentTarget; b.classList.toggle('on', me); b.setAttribute('aria-checked', String(me)); }); K.audio.sfx('tap'); draw(); } } }, op.t)));
      Z.body.append(g);
    });
    Z.body.append(prev, o.paw ? pawBtn(o.paw) : null);
    const b2 = el('button', { class: 'btn ghost sm', 'data-act': 'hold', on: { click: () => { Z.close(); res({ sel, sent: false }); } } }, o.hold || '送らずに、閉じる');
    const b1 = el('button', { class: 'btn sm', 'data-act': 'send', on: { click: () => { Z.close(); res({ sel, sent: true }); } } }, o.send || '送る');
    Z.foot.append(b2, b1);
    Z.say(o.say || ''); K.hint.set(o.hints); draw();
    if (K.T.auto) setTimeout(() => { const w = K.T.want(o.id, null); if (w){ Object.assign(sel, w.sel || {}); if (w.sent === false){ b2.click(); return; } } b1.click(); }, 0);
  }).then(v => { K.chk(); return v; });
};

/* ---------- カメラ: 枠を動かす・一歩さがる・人にたずねる ----------
   o.src W H / o.people:[{id,x,y,w,h,label,where}] / o.state:{fx,zoom} / 返り値 {act:'talk'|'shot'|'timer'|'none', id, fx, zoom, inside:[ids]} */
K.finder = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'findp' }), S = Object.assign({ fx: 800, zoom: 0 }, o.state || {});
    const FW = [800, 1600, 2400], fw = () => FW[S.zoom], clampX = () => { S.fx = K.clamp(S.fx, 0, o.W - fw()); };
    const inside = () => o.people.filter(p => p.x + p.w / 2 > S.fx + 30 && p.x + p.w / 2 < S.fx + fw() - 30).map(p => p.id);
    const view = el('div', { class: 'fview', tabindex: '0', role: 'group', 'aria-label': 'カメラの枠。左右の矢印キーで動かせます' }), img = el('img', { src: K.img(o.src), alt: '', draggable: 'false' }), layer = el('div', { class: 'fpeople' });
    const list = el('div', { class: 'flist', role: 'status' });
    view.append(img, layer, el('i', { class: 'fmark tl' }), el('i', { class: 'fmark tr' }), el('i', { class: 'fmark bl' }), el('i', { class: 'fmark br' }));
    const done = (act, id) => { Z.close(); res({ act, id, fx: S.fx, zoom: S.zoom, inside: inside() }); };
    const draw = () => {
      clampX(); const vw = view.clientWidth || 320, k = vw / fw(), vh = Math.round(o.H * k); view.style.height = Math.max(vh, 96) + 'px';
      img.style.width = o.W * k + 'px'; img.style.transform = `translate(${-S.fx * k}px,${(Math.max(vh, 96) - vh) / 2}px)`;
      layer.innerHTML = ''; const ins = inside();
      if (!K.textMode) o.people.filter(p => ins.includes(p.id)).forEach(p => layer.append(el('button', { class: 'fp' + (o.asked && o.asked[p.id] ? ' asked' : ''), 'data-person': p.id, 'aria-label': p.label + '。声をかける', style: `left:${(p.x - S.fx) * k}px;top:${p.y * k + (Math.max(vh, 96) - vh) / 2}px;width:${p.w * k}px;height:${p.h * k}px`, on: { click: () => done('talk', p.id) } }, el('span', { text: p.tag || p.label }))));
      list.innerHTML = ''; list.append(el('b', { text: '枠の中：' }));
      if (!ins.length) list.append('だれも、いない。');
      o.people.filter(p => ins.includes(p.id)).forEach(p => list.append(K.textMode ? el('button', { class: 'chipb', 'data-person': p.id, on: { click: () => done('talk', p.id) } }, p.label + '（' + p.where + '）') : el('span', { class: 'fchip' + (o.asked && o.asked[p.id] ? ' asked' : ''), text: p.label })));
      const out = o.people.filter(p => !ins.includes(p.id)); if (out.length) list.append(el('p', { class: 'note', text: '枠の外：' + out.map(p => p.label).join('、') }));
      zo.disabled = S.zoom >= 2; zi.disabled = S.zoom <= 0; o.onFrame && o.onFrame(Z, ins, S);
    };
    const pan = d => { S.fx += d * fw() * .25; K.audio.sfx('tap'); draw(); };
    const zo = el('button', { class: 'chipb', 'data-act': 'back1', on: { click: () => { const c = S.fx + fw() / 2; S.zoom++; S.fx = c - fw() / 2; K.audio.sfx('soft'); draw(); } } }, '一歩さがる');
    const zi = el('button', { class: 'chipb', 'data-act': 'fwd1', on: { click: () => { const c = S.fx + fw() / 2; S.zoom--; S.fx = c - fw() / 2; K.audio.sfx('soft'); draw(); } } }, '一歩よる');
    const bar = el('div', { class: 'fbar' }, el('button', { class: 'ib sm', 'data-act': 'panl', 'aria-label': '枠を左へ', on: { click: () => pan(-1) } }, '◀'), zo, zi, el('button', { class: 'ib sm', 'data-act': 'panr', 'aria-label': '枠を右へ', on: { click: () => pan(1) } }, '▶'));
    let sx = 0; K.photo.drag(img, { start(){ sx = S.fx; }, move(dx){ S.fx = sx - dx * fw() / (view.clientWidth || 320); draw(); } });
    view.addEventListener('keydown', e => { if (e.key === 'ArrowLeft'){ pan(-1); e.preventDefault(); } if (e.key === 'ArrowRight'){ pan(1); e.preventDefault(); } });
    Z.body.append(view, bar, list, o.paw ? pawBtn(o.paw) : null);
    Z.foot.append(el('button', { class: 'btn ghost sm', 'data-act': 'none', on: { click: () => done('none') } }, '撮らずに、食べる'), el('button', { class: 'btn ghost sm', 'data-act': 'timer', on: { click: () => done('timer') } }, 'セルフタイマー'), el('button', { class: 'btn sm', 'data-act': 'shot', on: { click: () => done('shot') } }, '撮る'));
    Z.say(o.say || ''); K.hint.set(o.hints);
    requestAnimationFrame(draw); const ro = () => { if (view.isConnected) draw(); }; addEventListener('resize', ro, { once: true });
    if (K.T.auto) setTimeout(() => { const w = o.autoStep(); if (w.zoom != null){ S.zoom = w.zoom; S.fx = w.fx || 0; } done(w.act, w.id); }, 0);
  }).then(v => { K.chk(); return v; });
};

/* ---------- 枠を広げる(終章): 横に長い絵を、左右のつまみで開いていく ----------
   o.src W H / o.start:{x,w} / o.spots:[{id,x,y,w,h,label,tag,text}] need:[ids] */
K.widen = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'widenp' }), open = { l: false, r: false }, found = {};
    const hgt = Math.min(250, Math.round((innerHeight || 700) * .34)), k = hgt / o.H, wAll = Math.round(o.W * k);
    const inner = el('div', { class: 'wdi', style: `width:${wAll}px;height:${hgt}px` }, el('img', { src: K.img(o.src), alt: '', draggable: 'false' }));
    const view = el('div', { class: 'wdv', tabindex: '0', role: 'group', 'aria-label': o.alt || '写真' }, inner);
    const cover = side => el('button', { class: 'wcov ' + side, 'data-grip': side, 'aria-label': (side === 'l' ? '左' : '右') + 'の端を引いて、枠を広げる', on: { click: () => go(side) } }, el('i', { text: side === 'l' ? '◀' : '▶' }));
    const cl = cover('l'), cr = cover('r');
    const fit = () => { const vw = view.clientWidth || 320, x0 = o.start.x * k, w0 = o.start.w * k; cl.style.left = '0'; cl.style.width = (open.l ? 0 : x0) + 'px'; cr.style.left = (x0 + w0) + 'px'; cr.style.width = (open.r ? 0 : wAll - x0 - w0) + 'px'; cl.hidden = open.l; cr.hidden = open.r; return { vw, x0, w0 }; };
    const go = side => { if (open[side]) return; open[side] = true; K.audio.sfx('paper'); const f = fit(); try { view.scrollTo({ left: side === 'l' ? 0 : wAll, behavior: K.calm ? 'auto' : 'smooth' }); } catch(e){ view.scrollLeft = side === 'l' ? 0 : wAll; } o.onOpen && o.onOpen(side, Z); drawSpots(); };
    inner.append(cl, cr);
    const drawSpots = () => { K.$$('.wsp', inner).forEach(n => n.remove()); txt.innerHTML = '';
      o.spots.forEach(s => { const vis = s.side === 'l' ? open.l : s.side === 'r' ? open.r : true; if (!vis) return;
        if (!K.textMode) inner.append(el('button', { class: 'wsp spot' + (found[s.id] ? ' found' : ''), 'data-spot': s.id, 'aria-label': s.label, style: `left:${s.x * k}px;top:${s.y * k}px;width:${s.w * k}px;height:${s.h * k}px`, on: { click: () => hit(s) } }, found[s.id] && s.tag ? el('span', { class: 'tagl', text: s.tag }) : null));
        else txt.append(el('button', { class: 'chipb' + (found[s.id] ? ' on' : ''), 'data-spot': s.id, on: { click: () => hit(s) } }, s.label)); });
      if (K.textMode){ if (!open.l) txt.prepend(el('button', { class: 'btn ghost sm', 'data-grip': 'l', on: { click: () => go('l') } }, '枠を、左へ広げる')); if (!open.r) txt.prepend(el('button', { class: 'btn ghost sm', 'data-grip': 'r', on: { click: () => go('r') } }, '枠を、右へ広げる')); txt.prepend(el('p', { text: o.text(open) })); } };
    const hit = s => { found[s.id] = 1; K.audio.sfx('found'); Z.say(s.text); drawSpots(); if (o.need.every(id => found[id])) ready(nb); };
    const txt = el('div', { class: 'spotlist' });
    cl.addEventListener('pointerdown', () => {}); K.photo.drag(cl, { move(dx){ if (dx < -18) go('l'); } }); K.photo.drag(cr, { move(dx){ if (dx > 18) go('r'); } });
    Z.body.append(el('div', { class: 'post' }, o.head || null, view, o.cap ? el('p', { class: 'cap', text: o.cap }) : null), txt);
    const nb = nextBtn(Z, res, () => found);
    Z.say(o.say || ''); K.hint.set(o.hints);
    requestAnimationFrame(() => { const f = fit(); view.scrollLeft = Math.max(0, f.x0 - (f.vw - f.w0) / 2); drawSpots(); });
    if (K.T.auto) setTimeout(() => { go('l'); go('r'); o.spots.forEach(hit); }, 0);
  }).then(v => { K.chk(); return v; });
};
})();
