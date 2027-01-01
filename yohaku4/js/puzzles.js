/* 帰り道の余白 Ⅳ — 遊びの板の共通部品(枠・仕分け)と、各駅の小さな遊び */
(function(){
'use strict';
const el = K.el;
/* 遊びの板の枠。think に心の声、foot にボタン */
K.pz = function(o){
  const head = el('div', { class: 'pzh' }, o.title ? el('h3', { text: o.title }) : null, o.lead ? el('p', { class: 'lead', text: o.lead }) : null);
  const body = el('div', { class: 'pzb' }), think = el('div', { class: 'think', 'aria-live': 'polite' }), foot = el('div', { class: 'foot' });
  const root = el('div', {}, head, body, o.noThink ? null : think, foot);
  const p = K.panel(root, o.cls); K.app.classList.add('pz');
  return { root, body, think, foot, panel: p, say(t){ think.textContent = t; }, close(){ K.unpanel(p); K.app.classList.remove('pz'); } };
};
/* 見えた事実・自分の推測・本人に聞きたいこと */
const BOX = K.BOXN = ['見えた事実', '自分の推測', '本人に聞きたいこと'], IC = K.BOXI = ['◎', '…', '？'];
K.sort = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title || '見えたこと・思ったこと・聞きたいこと', lead: '一枚ずつ、三つの箱へ。まちがえても、何も減りません。', noThink: 1, cls: 'sortp' });
    let i = 0, miss = 0; const picks = [];
    const card = el('div', { class: 'sortc' }), fb = el('div', { class: 'sortfb', role: 'status' }), done = el('div', {});
    const btns = el('div', { class: 'sortb', role: 'group', 'aria-label': '箱を選ぶ' }, ...BOX.map((nm, k) => el('button', { 'data-box': k, on: { click: () => pick(k) } }, el('b', { text: IC[k] }), nm)));
    const nextB = el('button', { class: 'btn sm', hidden: true, 'data-act': 'sortnext', on: { click: () => step() } }, 'つぎの札');
    Z.body.append(done, card, btns, fb); Z.foot.append(el('span'), nextB);
    const show = () => { const c = o.cards[i]; card.hidden = false; card.textContent = c.x; fb.textContent = ''; btns.hidden = false; nextB.hidden = true; if (K.T.auto) setTimeout(() => pick(K.T.want(o.id + '.' + i, c.a)), 0); else K.$('button', btns).focus({ preventScroll: true }); };
    const pick = k => {
      const c = o.cards[i]; if (btns.hidden) return; picks.push(k); const ok = k === c.a; if (!ok) miss++; K.audio.sfx(ok ? 'place' : 'soft');
      fb.textContent = (ok ? '' : 'これは「' + BOX[c.a] + '」のほうが近いかもしれない。') + c.fb; btns.hidden = true; card.hidden = true;
      done.append(el('div', { class: 'sorted' }, el('b', { text: IC[c.a] }), c.x));
      if (c.fid){ const cs = K.store().cards = K.store().cards || {}; cs[c.fid] = cs[c.fid] || { slot: null }; cs[c.fid].box = c.a; }
      nextB.hidden = false; nextB.textContent = i < o.cards.length - 1 ? 'つぎの札' : 'とじる'; if (K.T.auto) setTimeout(() => step(), 0); else nextB.focus({ preventScroll: true });
    };
    const step = () => { i++; if (i < o.cards.length) show(); else { Z.close(); res({ miss, picks }); } };
    show();
  }).then(v => { K.chk(); return v; });
};
/* クックの足あと: 各駅の絵に一つ。見つけると写真店の「失敗写真集」が一枚ふえる(一人用だけ) */
K.foot = function(n){
  if (K.mode === 'group') return;
  const r = K.rec(n); if (r.foot) return; r.foot = 1; K.S.foot[n] = 1; K.save();
  K.audio.sfx('found'); K.toast('クックの足あとを見つけた（' + Object.keys(K.S.foot).length + ' / 8）');
};
})();

/* ---------- 並べかえ(第2駅・協力): 写真を、起きた順に ----------
   o.items:[{id,src,by,cap,text,trace:{x,y,w,h,label,where}}] start:[id..] answer:[id..] */
(function(){
'use strict';
const el = K.el;
K.order = function(o){
  return K.P(res => {
    const Z = K.pz({ title: o.title, lead: o.lead, cls: 'orderp' });
    let ord = o.start.slice(), sel = ord[0], tries = 0, solved = false; const traces = {};
    const byId = id => o.items.find(x => x.id === id);
    const prev = el('div', { class: 'oprev' }), row = el('div', { class: 'orow', role: 'listbox', 'aria-label': '写真の並び。左が先' }), msg = el('p', { class: 'note', role: 'status' });
    const mv = el('div', { class: 'omv' }, el('button', { class: 'ib sm', 'data-mv': 'l', 'aria-label': '選んだ写真を左へ', on: { click: () => move(-1) } }, '◀'), el('span', { class: 'note', text: '選んだ写真を動かす' }), el('button', { class: 'ib sm', 'data-mv': 'r', 'aria-label': '選んだ写真を右へ', on: { click: () => move(1) } }, '▶'));
    const chk = el('button', { class: 'btn sm', 'data-act': 'check', on: { click: () => check() } }, 'この順で、たしかめる');
    const nextB = el('button', { class: 'btn sm', hidden: true, 'data-act': 'next', on: { click: () => { Z.close(); res({ tries, traces: Object.keys(traces).length }); } } }, 'つぎへ');
    Z.body.append(prev, row, mv, o.paw ? K.pawBtn(o.paw) : null); Z.foot.append(el('span'), chk, nextB);
    const drawPrev = () => {
      const it = byId(sel); prev.innerHTML = '';
      const st = K.photo.stage({ src: it.src, W: 800, H: 800, alt: it.by + 'の写真', cls: 'sq', text: { thumb: it.text },
        spots: o.trace === false ? [] : [Object.assign({ id: 'trace', zone: 'thumb', where: '写真の上のはし', label: it.trace.label || '運んだ人の手', tag: it.trace.tag || '手' }, it.trace)],
        pre: traces[it.id] ? ['trace'] : [],
        onFind(){ traces[it.id] = 1; o.onTrace && o.onTrace(Object.keys(traces).length, Z); drawRow(); } });
      prev.append(el('div', { class: 'post' }, el('div', { class: 'phd', html: K.art.avatar(it.av) + '<div><b>' + K.esc(it.by) + '</b><span>今日</span></div>' }), st.root, el('p', { class: 'cap', text: it.cap })));
    };
    const drawRow = () => {
      row.innerHTML = '';
      ord.forEach((id, i) => {
        const it = byId(id), b = el('button', { class: 'oth' + (id === sel ? ' sel' : '') + (solved ? ' ok' : ''), role: 'option', 'aria-selected': String(id === sel), 'data-item': id, 'aria-label': (i + 1) + '番目。' + it.by + 'の写真。' + it.cap,
          on: { click: () => { if (b._dragged) return; sel = id; K.audio.sfx('tap'); drawRow(); drawPrev(); } } },
          K.textMode ? el('span', { class: 'otx', text: it.short }) : el('img', { src: K.img(it.src), alt: '', draggable: 'false' }), el('i', { text: String(i + 1) }), traces[id] ? el('em', { 'aria-label': '手を見つけた' }) : null);
        b.addEventListener('keydown', e => { if (e.key === 'ArrowLeft'){ sel = id; move(-1); e.preventDefault(); } if (e.key === 'ArrowRight'){ sel = id; move(1); e.preventDefault(); } });
        if (!solved) K.photo.drag(b, { start(){ b._dragged = false; }, move(dx){ if (Math.abs(dx) > 8){ b._dragged = true; b.style.transform = `translateX(${dx}px)`; b.classList.add('drag'); } },
          end(moved, ev){ b.style.transform = ''; b.classList.remove('drag'); if (!b._dragged) return; const t = K.$$('.oth', row).find(x => x !== b && (() => { const r = x.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right; })()); if (t){ const j = ord.indexOf(t.dataset.item); ord.splice(ord.indexOf(id), 1); ord.splice(j, 0, id); sel = id; K.audio.sfx('place'); drawRow(); } setTimeout(() => { b._dragged = false; }, 0); } });
        row.append(b);
      });
    };
    const move = d => { if (solved) return; const i = ord.indexOf(sel), j = i + d; if (j < 0 || j >= ord.length) return; ord.splice(i, 1); ord.splice(j, 0, sel); K.audio.sfx('place'); drawRow(); const b = K.$('.oth.sel', row); b && b.focus({ preventScroll: true }); };
    const check = () => {
      tries++; const bad = ord.filter((id, i) => id !== o.answer[i]).length;
      if (!bad){ solved = true; K.audio.sfx('snap'); chk.hidden = true; mv.hidden = true; msg.textContent = ''; drawRow(); o.onSolve && o.onSolve(Z, () => { nextB.hidden = false; nextB.focus({ preventScroll: true }); if (K.T.auto) setTimeout(() => nextB.click(), 0); }, () => Object.keys(traces).length); }
      else { K.audio.sfx('soft'); Z.say(bad + '枚が、まだ合っていない。' + (o.tips[Math.min(tries - 1, o.tips.length - 1)] || '')); }
    };
    drawRow(); drawPrev();
    Z.say(o.say || '');
    if (o.hints) K.hint.set(o.hints);
    if (K.T.auto) setTimeout(() => { ord = o.answer.slice(); o.items.forEach(it => { traces[it.id] = 1; }); check(); }, 0);
  }).then(v => { K.chk(); return v; });
};
})();
