/* 帰り道の余白 Ⅳ — 写真を動かす部品
   stage: 端を引いて広げる・拡大・気になる所を調べる / stitch: 二枚を重ねて合わせる
   どれも、指で運ぶ・たたいて動かす・キーボード・文章だけ、の四通りで同じことができる。 */
(function(){
'use strict';
const el = K.el, P = K.photo = {};
const drag = function(node, fn){   // fn.start() / fn.move(dx,dy) / fn.end(moved)
  node.addEventListener('pointerdown', e => {
    if (e.button) return; const x0 = e.clientX, y0 = e.clientY; let moved = false;
    try { node.setPointerCapture(e.pointerId); } catch(_){}
    fn.start && fn.start(e);
    const mv = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true; fn.move && fn.move(dx, dy, ev); };
    const up = ev => { node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up); fn.end && fn.end(moved, ev); };
    node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
  });
};
P.drag = drag;

/* ---------- 一枚の写真 ---------- */
P.stage = function(o){
  const S = { o, found: {}, open: { top: !o.grips || !o.grips.includes('top'), bottom: !o.grips || !o.grips.includes('bottom') }, z: 1, px: 0, py: 0 };
  const ox = o.ox || 0, oy = o.oy || 0, full = o.full || { x: ox, y: oy, w: o.W, h: o.H };
  const crop = S.crop = Object.assign({}, o.crop || full);
  const root = S.root = el('div', { class: 'phs' + (o.cls ? ' ' + o.cls : '') });
  const fire = id => { if (S.found[id]) return; S.found[id] = 1; K.audio.sfx('found'); const sp = o.spots.find(s => s.id === id); mark(sp); o.onFind && o.onFind(id, sp); };
  const checkOpen = () => { if (S.open.top && S.open.bottom && !S.opened){ S.opened = 1; o.onOpen && o.onOpen(); } };
  S.auto = () => { S.open.top = S.open.bottom = true; Object.assign(crop, full); S.layout && S.layout(); checkOpen(); (o.spots || []).forEach(s => fire(s.id)); };
  S.findAll = () => (o.spots || []).every(s => S.found[s.id]);
  let mark = () => {};
  (o.pre || []).forEach(id => { S.found[id] = 1; });

  /* 文章だけで読む */
  if (K.textMode){
    const list = el('div', { class: 'phtext' });
    const draw = () => {
      list.innerHTML = '';
      list.append(el('p', { class: 'lead', text: o.text.thumb }));
      if (o.grips && o.grips.includes('top')) list.append(S.open.top ? el('p', { text: o.text.top }) : el('button', { class: 'btn ghost sm', 'data-grip': 'top', on: { click: () => { S.open.top = true; K.audio.sfx('paper'); draw(); checkOpen(); } } }, '写真の上を広げる'));
      if (o.grips && o.grips.includes('bottom')) list.append(S.open.bottom ? el('p', { text: o.text.bottom }) : el('button', { class: 'btn ghost sm', 'data-grip': 'bottom', on: { click: () => { S.open.bottom = true; K.audio.sfx('paper'); draw(); checkOpen(); } } }, '写真の下を広げる'));
      const vis = (o.spots || []).filter(s => (s.zone === 'top' ? S.open.top : s.zone === 'bottom' ? S.open.bottom : true));
      if (vis.length){ const ul = el('div', { class: 'spotlist' }); vis.forEach(s => ul.append(el('button', { class: 'chipb' + (S.found[s.id] ? ' on' : ''), 'data-spot': s.id, on: { click: () => { fire(s.id); draw(); } } }, S.found[s.id] ? '✓ ' + s.label : s.where + 'を調べる'))); list.append(el('p', { class: 'note', text: '調べられるところ' }), ul); }
    };
    draw(); root.append(list); S.layout = draw; return S;
  }

  const view = el('div', { class: 'phv', tabindex: '0', role: 'group', 'aria-label': (o.alt || '写真') + '。矢印キーで動かし、＋と－で拡大・縮小できます' });
  const inner = el('div', { class: 'phi' }, el('img', { src: K.img(o.src), alt: '', draggable: 'false' }));
  view.append(inner); root.append(view);
  const spots = {};
  (o.spots || []).forEach(s => {
    const b = el('button', { class: 'spot', 'data-spot': s.id, 'aria-label': s.where + 'を調べる', style: `left:${(s.x - ox) / o.W * 100}%;top:${(s.y - oy) / o.H * 100}%;width:${s.w / o.W * 100}%;height:${s.h / o.H * 100}%`, on: { click: e => { e.stopPropagation(); if (S.dragged) return; fire(s.id); } } });
    spots[s.id] = b; inner.append(b);
  });
  mark = s => { const b = spots[s.id]; if (!b) return; b.classList.add('found'); b.setAttribute('aria-label', s.label + '(見つけた)'); b.append(el('span', { class: 'tagl', text: s.tag || s.label })); };
  (o.pre || []).forEach(id => { const sp = (o.spots || []).find(x => x.id === id); sp && mark(sp); });
  let f = 1;
  const layout = S.layout = function(anim){
    const rw = root.clientWidth || 320, pan = root.closest('.panel'), other = pan ? pan.scrollHeight - view.offsetHeight : 270, maxH = Math.max(210, (window.innerHeight || 700) - other - 66);
    f = Math.min(rw / crop.w, maxH / crop.h);
    root.classList.toggle('anim', !!anim);
    view.style.width = Math.round(crop.w * f) + 'px'; view.style.height = Math.round(crop.h * f) + 'px';
    inner.style.width = o.W * f + 'px'; inner.style.height = o.H * f + 'px';
    const maxx = (crop.w * f) * (S.z - 1), maxy = (crop.h * f) * (S.z - 1);
    S.px = K.clamp(S.px, -maxx, 0); S.py = K.clamp(S.py, -maxy, 0);
    inner.style.transform = `translate(${S.px - (crop.x - ox) * f * S.z}px,${S.py - (crop.y - oy) * f * S.z}px) scale(${S.z})`;
    (o.spots || []).forEach(s => { const vis = s.y + s.h * .5 > crop.y && s.y + s.h * .5 < crop.y + crop.h; spots[s.id].tabIndex = vis ? 0 : -1; spots[s.id].disabled = !vis; });
    root.classList.toggle('zoomed', S.z > 1);
    gt && (gt.hidden = S.open.top); gb && (gb.hidden = S.open.bottom);
  };
  /* 端のつまみ */
  const mkGrip = side => {
    const g = el('button', { class: 'grip ' + side, 'data-grip': side, 'aria-label': side === 'top' ? '写真の上を広げる' : '写真の下を広げる' }, el('i'));
    let c0;
    const openAll = () => { if (side === 'top'){ crop.h += crop.y - full.y; crop.y = full.y; } else crop.h = full.y + full.h - crop.y; S.open[side] = true; K.audio.sfx('paper'); layout(true); checkOpen(); };
    drag(g, {
      start(){ c0 = Object.assign({}, crop); root.classList.remove('anim'); S.gripMoved = false; },
      move(dx, dy){
        S.gripMoved = true;
        if (side === 'bottom') crop.h = K.clamp(c0.h + dy / f, o.crop.h, full.y + full.h - crop.y);
        else { const ny = K.clamp(c0.y + dy / f, full.y, o.crop.y); crop.h = c0.h + (c0.y - ny); crop.y = ny; }
        layout();
      },
      end(moved){
        const rest = side === 'bottom' ? (full.y + full.h) - (crop.y + crop.h) : crop.y - full.y;
        if (!moved || rest < 60) openAll();          // たたくだけでも開く。近くまで引けば、すっと開く
      }
    });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); openAll(); } });
    return g;
  };
  const gt = o.grips && o.grips.includes('top') ? mkGrip('top') : null, gb = o.grips && o.grips.includes('bottom') ? mkGrip('bottom') : null;
  const bar = el('div', { class: 'phbar' }); gt && root.prepend(gt); gb && bar.append(gb); root.append(bar);
  /* 拡大と移動 */
  const setZ = z => { const cz = K.clamp(z, 1, 3); S.px = S.px * cz / S.z; S.py = S.py * cz / S.z; S.z = cz; layout(true); };
  const tools = el('div', { class: 'phtools' },
    el('button', { class: 'ib sm', 'data-zoom': 'in', 'aria-label': '拡大する', on: { click: () => { const vw = view.clientWidth, vh = view.clientHeight; const nz = Math.min(3, S.z + .7); S.px = (S.px - vw / 2) * nz / S.z + vw / 2; S.py = (S.py - vh / 2) * nz / S.z + vh / 2; S.z = nz; layout(true); K.audio.sfx('tap'); } } }, '＋'),
    el('button', { class: 'ib sm', 'data-zoom': 'out', 'aria-label': '縮小する', on: { click: () => { setZ(1); S.px = S.py = 0; layout(true); K.audio.sfx('tap'); } } }, '－'));
  bar.append(tools);
  let p0;
  drag(view, {
    start(){ p0 = [S.px, S.py]; S.dragged = false; root.classList.remove('anim'); },
    move(dx, dy){ if (S.z <= 1) return; S.dragged = true; S.px = p0[0] + dx; S.py = p0[1] + dy; layout(); },
    end(moved, ev){
      setTimeout(() => { S.dragged = false; }, 0); if (moved) return;
      const r = view.getBoundingClientRect(), x = ev.clientX, y = ev.clientY;
      const hit = (o.spots || []).find(s => { const b = spots[s.id]; if (b.disabled) return false; const q = b.getBoundingClientRect(); return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom && !S.found[s.id]; });
      if (hit){ fire(hit.id); return; }
      const d = el('span', { class: 'ripple', style: `left:${x - r.left}px;top:${y - r.top}px` }); view.append(d); setTimeout(() => d.remove(), 500);
    }
  });
  view.addEventListener('keydown', e => {
    const k = e.key; if (e.target !== view) return;
    if (k === '+' || k === ';' || k === '='){ setZ(S.z + .7); e.preventDefault(); }
    else if (k === '-'){ setZ(1); e.preventDefault(); }
    else if (k.indexOf('Arrow') === 0 && S.z > 1){ const d = 40; if (k === 'ArrowLeft') S.px += d; if (k === 'ArrowRight') S.px -= d; if (k === 'ArrowUp') S.py += d; if (k === 'ArrowDown') S.py -= d; layout(true); e.preventDefault(); }
  });
  let lw = 0; const ro = window.ResizeObserver ? new ResizeObserver(() => { const w = root.clientWidth; if (w === lw) return; lw = w; requestAnimationFrame(() => layout()); }) : null; ro && ro.observe(root);
  addEventListener('resize', () => root.isConnected && layout());
  requestAnimationFrame(() => layout());
  return S;
};

/* ---------- 二枚を重ねて合わせる ----------
   o.a(下の写真) o.b(動かす写真) view0(はじめに見せる範囲) start{dx,dy} snap union{x,y,w,h}
   anchors: 文章モードと、たたいて合わせる用の目印 [{id,label,ok}] */
P.stitch = function(o){
  const S = { o, dx: o.start.dx, dy: o.start.dy, done: false };
  const root = S.root = el('div', { class: 'sts' });
  const snapNow = () => { if (S.done) return; S.done = true; S.dx = S.dy = 0; K.audio.sfx('snap'); root.classList.add('snapped'); S.layout && S.layout(true); setTimeout(() => o.onSnap && o.onSnap(), K.T.auto || K.calm ? 0 : 900); };
  S.auto = snapNow;

  if (K.textMode){
    const picked = {};
    const box = el('div', { class: 'phtext' }, el('p', { class: 'lead', text: o.text.a }), el('p', { class: 'lead', text: o.text.b }), el('p', { class: 'note', text: '二枚の両方に写っているものを、二つ選ぶ。' }));
    const ul = el('div', { class: 'spotlist' }), msg = el('p', { class: 'note', role: 'status' });
    o.anchors.forEach(a => ul.append(el('button', { class: 'chipb', 'data-anchor': a.id, 'aria-pressed': 'false', on: { click: ev => { const b = ev.currentTarget; picked[a.id] = !picked[a.id]; b.classList.toggle('on', picked[a.id]); b.setAttribute('aria-pressed', picked[a.id] ? 'true' : 'false'); const ids = Object.keys(picked).filter(k => picked[k]); if (ids.length === 2){ if (ids.every(id => o.anchors.find(x => x.id === id).ok)){ msg.textContent = '重なった。'; snapNow(); box.append(el('p', { text: o.text.joined })); } else { msg.textContent = 'それは、片方にしか写っていない。'; K.audio.sfx('soft'); } } } } }, a.label)));
    box.append(ul, msg); root.append(box); return S;
  }

  const view = el('div', { class: 'stv', tabindex: '0', role: 'group', 'aria-label': '二枚の写真。上の一枚を、矢印キーか下のボタンで動かして、同じものが重なる所をさがす' });
  const inner = el('div', { class: 'sti' });
  const ia = el('img', { class: 'la', src: K.img(o.a.src), alt: '', draggable: 'false' }), ib = el('img', { class: 'lb', src: K.img(o.b.src), alt: '', draggable: 'false' });
  const seam = el('div', { class: 'seam' });
  inner.append(ia, ib, seam); view.append(inner); root.append(view);
  let f = 1, v = Object.assign({}, o.view0);
  const layout = S.layout = function(anim){
    const rw = root.clientWidth || 320, pan = root.closest('.panel'), other = pan ? pan.scrollHeight - view.offsetHeight : 270, maxH = Math.max(210, (window.innerHeight || 700) - other - 66); if (S.done) v = Object.assign({}, o.union);
    f = Math.min(rw / v.w, maxH / v.h); root.classList.toggle('anim', !!anim);
    view.style.width = Math.round(v.w * f) + 'px'; view.style.height = Math.round(v.h * f) + 'px';
    inner.style.transform = `translate(${-v.x * f}px,${-v.y * f}px)`;
    const put = (im, L, dx, dy) => { im.style.left = (L.ox + dx) * f + 'px'; im.style.top = (L.oy + dy) * f + 'px'; im.style.width = L.W * f + 'px'; im.style.height = L.H * f + 'px'; };
    put(ia, o.a, 0, 0); put(ib, o.b, S.dx, S.dy);
    if (S.done && o.seamX != null){ ib.style.clipPath = `inset(0 0 0 ${(o.seamX - o.b.ox) * f}px)`; seam.style.left = o.seamX * f + 'px'; seam.style.top = o.b.oy * f + 'px'; seam.style.height = o.b.H * f + 'px'; }
  };
  const near = () => Math.hypot(S.dx, S.dy) < (o.snap || 40);
  let d0;
  drag(ib, {
    start(){ d0 = [S.dx, S.dy]; root.classList.remove('anim'); root.classList.add('moving', 'moved'); },
    move(dx, dy){ if (S.done) return; S.dx = d0[0] + dx / f; S.dy = d0[1] + dy / f; layout(); root.classList.toggle('near', near()); },
    end(){ root.classList.remove('moving'); if (!S.done && near()) snapNow(); }
  });
  const nudge = (x, y) => { if (S.done) return; root.classList.add('moved'); S.dx += x; S.dy += y; layout(true); K.audio.sfx('tap'); root.classList.toggle('near', near()); if (near()) snapNow(); };
  view.addEventListener('keydown', e => { const m = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (m){ e.preventDefault(); nudge(m[0], m[1]); } });
  const pad = el('div', { class: 'nudge', role: 'group', 'aria-label': '上の写真を動かす' });
  [['←', -24, 0, '左へ'], ['↑', 0, -24, '上へ'], ['↓', 0, 24, '下へ'], ['→', 24, 0, '右へ']].forEach(b => pad.append(el('button', { class: 'ib sm', 'data-nudge': b[3], 'aria-label': '上の写真を' + b[3] + '動かす', on: { click: () => nudge(b[1], b[2]) } }, b[0])));
  root.append(pad);
  let lw = 0; const ro = window.ResizeObserver ? new ResizeObserver(() => { const w = root.clientWidth; if (w === lw) return; lw = w; requestAnimationFrame(() => layout()); }) : null; ro && ro.observe(root);
  addEventListener('resize', () => root.isConnected && layout());
  requestAnimationFrame(() => layout());
  return S;
};
})();
