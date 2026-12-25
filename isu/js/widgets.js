/* 最後の椅子 ― widgets.js  手を動かす遊び(どれもタップだけで終えられる)
   observe 部屋を調べる / timeline 限られた時間を行動に配る / bubbles 言いかけた言葉 / beats 沈黙の拍 /
   sort 札を仕分ける / edit 文面を書きかえる / compose 言葉を組む / envelopes 封筒に配る / planner 一週間の予定 / layout 配置を変える
   自動試遊のときは K.auto.pick(種類, cfg) が代わりに答える */
'use strict';
(function () {
  const K = window.K, $ = K.$, $$ = K.$$, esc = K.esc;
  const fmt = t => esc(t).replace(/\n/g, '<br>').replace(/【(.+?)】/g, '<b>$1</b>');
  const mount = (cls, html) => { const p = K.el.panel; p.className = cls; p.innerHTML = html; p.onclick = null; p.scrollTop = 0; return p; };
  const auto = (kind, cfg) => K.auto ? Promise.resolve(K.auto.pick(kind, cfg)) : null;
  const se = n => K.audio.se(n);

  /* ── 部屋を調べる ── spots=[{id,label,title,body,x,y,z,hidden}] */
  K.observe = function (cfg) {
    cfg.spots = cfg.spots.filter(Boolean);
    const a = auto('observe', cfg); if (a) return a.then(r => { cfg.spots.forEach(s => { if (r.includes(s.id)) { K.log.push({ w: s.title || s.label, t: String(s.body).replace(/<[^>]+>/g, '') }); if (s.onSee) s.onSee(); } }); return r; });
    return new Promise(res => {
      const seen = [];
      const hot = cfg.spots.map(s => ({ id: s.id, x: s.x, y: s.y, z: s.z, label: s.label, quiet: s.hidden }));
      if (cfg.render) K.scene(cfg.render(hot)); else K.reroom({ hot });
      const list = () => {
        const p = mount('p-obs', `<div class="q">${fmt(cfg.q || '気になる所にさわる')}</div><div class="chips">` +
          cfg.spots.filter(s => !s.hidden || seen.includes(s.id)).map(s => `<button class="chipb${seen.includes(s.id) ? ' on' : ''}" data-id="${s.id}">${seen.includes(s.id) ? '✓ ' : ''}${esc(s.label)}</button>`).join('') +
          `</div><button class="go1" ${seen.length < (cfg.min || 0) ? 'disabled' : ''}>${esc(cfg.done || '次へ')}</button>`);
        p.onclick = ev => { const b = ev.target.closest('.chipb'); if (b) return show(b.dataset.id); if (ev.target.closest('.go1') && !ev.target.closest('.go1').disabled) fin(); };
      };
      const show = id => {
        const s = cfg.spots.find(x => x.id === id); if (!s) return;
        if (!seen.includes(id)) { seen.push(id); if (s.onSee) s.onSee(); K.log.push({ w: s.title || s.label, t: String(s.body).replace(/<[^>]+>/g, '') }); }
        se(s.se || 'page');
        const p = mount('p-card', `<div class="doc"><div class="dt">${esc(s.title || s.label)}</div><div class="db">${s.body}</div></div><button class="go1">もどる</button>`);
        $('.go1', p).onclick = () => { se('tap'); list(); };
      };
      const gen = K.gen, onHot = ev => { if (gen !== K.gen) return K.el.scene.removeEventListener('click', onHot); const g = ev.target.closest('.hot'); if (g) show(g.dataset.hot); };
      K.el.scene.addEventListener('click', onHot);
      const fin = () => { K.el.scene.removeEventListener('click', onHot); if (!cfg.render) K.reroom({ hot: null }); se('tap'); res(seen); };
      list(); K.coach('obs', '#scene .hot:not(.quiet)', '丸い印にさわる');
    });
  };

  /* ── 限られた時間を配る ── acts=[{id,t,min,sub,need:[id]}] */
  K.timeline = function (cfg) {
    const a = auto('timeline', cfg); if (a) return a;
    return new Promise(res => {
      const sel = [], U = cfg.unit || '分';
      const used = () => sel.reduce((n, id) => n + cfg.acts.find(x => x.id === id).min, 0);
      const draw = () => {
        const u = used(), left = cfg.budget - u;
        let bar = ''; sel.forEach((id, i) => { const x = cfg.acts.find(y => y.id === id); bar += `<span class="seg s${i % 5}" style="flex:${x.min}">${x.min}</span>`; }); if (left > 0) bar += `<span class="seg free" style="flex:${left}"></span>`;
        const p = mount('p-time', `<div class="q">${fmt(cfg.q)}</div><div class="tbar" aria-label="使える時間">${bar}</div><div class="tleft">のこり <b>${left}</b>${U}／${cfg.budget}${U}</div>` +
          `<ol class="tsel">${sel.map(id => { const x = cfg.acts.find(y => y.id === id); return `<li><button class="tchip" data-rm="${id}" aria-label="${esc(x.t)} を外す">${esc(x.t)}<i>${x.min}${U} ×</i></button></li>`; }).join('') || '<li class="hint">下の札をえらぶと、その順番で進みます。</li>'}</ol>` +
          `<div class="tacts">${cfg.acts.filter(x => !sel.includes(x.id)).map(x => { const need = (x.need || []).some(n => !sel.includes(n)), over = x.min > left; return `<button class="tact" data-add="${x.id}" ${need || over ? 'disabled' : ''}><b>${fmt(x.t)}</b><i>${x.min}${U}</i>${x.sub ? `<span>${fmt(x.sub)}</span>` : ''}${need ? `<span class="lk">${esc(x.needMsg || '先にほかの行動が必要')}</span>` : over ? '<span class="lk">時間が足りない</span>' : ''}</button>`; }).join('')}</div>` +
          `<button class="go1" ${sel.length < (cfg.minPick == null ? 1 : cfg.minPick) ? 'disabled' : ''}>${esc(sel.length ? (cfg.go || 'この順で進める') : (cfg.go0 || cfg.go || 'この順で進める'))}</button>`);
        p.onclick = ev => {
          const ad = ev.target.closest('[data-add]'), rm = ev.target.closest('[data-rm]');
          if (ad && !ad.disabled) { sel.push(ad.dataset.add); se('stamp'); draw(); }
          else if (rm) { const i = sel.indexOf(rm.dataset.rm); sel.splice(i, 1); for (let k = sel.length - 1; k >= 0; k--) { const x = cfg.acts.find(y => y.id === sel[k]); if ((x.need || []).some(n => !sel.includes(n))) sel.splice(k, 1); } se('tap'); draw(); }
          else if (ev.target.closest('.go1') && !ev.target.closest('.go1').disabled) { se('tap'); res(sel.slice()); }
        };
      };
      draw(); K.coach('time', '.tact:not([disabled])', '');
    });
  };

  /* ── 言いかけた言葉(別の人の席で) ── lines=[{id,t,ok,alt,why}] */
  K.bubbles = function (cfg) {
    const a = auto('bubbles', cfg); if (a) return a.then(r => { cfg.lines.forEach(l => { if (r.tried.includes(l.id)) K.log.push({ w: cfg.who || '', t: l.ok ? '「' + l.t + '」' : '(「' + l.t + '」…言えなかった)→「' + l.alt + '」' }); }); return r; });
    return new Promise(res => {
      const st = {}, said = [], tried = [];
      const draw = () => {
        const p = mount('p-bub', `<div class="q">${fmt(cfg.q || '言いかけた言葉にさわる')}</div><div class="bubs">${cfg.lines.map(l => {
          const s = st[l.id];
          return `<button class="bub${s === 'ok' ? ' said' : s === 'ng' ? ' gone' : ''}" data-id="${l.id}" ${s ? 'disabled' : ''}>${s === 'ng' ? `<s>${fmt(l.t)}</s><em>「${fmt(l.alt)}」</em><small>${fmt(l.why || '')}</small>` : `${s === 'ok' ? '「' : ''}${fmt(l.t)}${s === 'ok' ? '」' : ''}${s === 'ok' && l.why ? `<small>${fmt(l.why)}</small>` : ''}`}</button>`;
        }).join('')}</div><button class="go1" ${tried.length ? '' : 'disabled'}>${esc(cfg.done || '席にもどる')}</button>`);
        p.onclick = ev => {
          const b = ev.target.closest('.bub');
          if (b && !b.disabled) { const l = cfg.lines.find(x => x.id === b.dataset.id); tried.push(l.id); if (l.ok) { st[l.id] = 'ok'; said.push(l.id); se('pop'); } else { st[l.id] = 'ng'; se('fade'); } K.log.push({ w: cfg.who || '', t: l.ok ? '「' + l.t + '」' : '(「' + l.t + '」…言えなかった)→「' + l.alt + '」' }); draw(); }
          else if (ev.target.closest('.go1') && !ev.target.closest('.go1').disabled) { se('tap'); res({ said, tried }); }
        };
      };
      draw();
    });
  };

  /* ── 沈黙の拍 ── {q,n,total,acts:[{id,t,sub}],note} → 選んだ id */
  K.beats = function (cfg) {
    const a = auto('beats', cfg); if (a) return a;
    return new Promise(res => {
      const T = cfg.total || 7; let dots = ''; for (let i = 1; i <= T; i++) dots += `<i class="${i <= cfg.n ? 'on' : ''}"></i>`;
      const p = mount('p-beat', `<div class="bq">${fmt(cfg.q)}</div><div class="dots" aria-label="沈黙 ${cfg.n}秒め">${dots}</div><div class="bn">${fmt(cfg.note || ('沈黙　' + cfg.n + '秒め'))}</div><div class="opts row">${cfg.acts.map(x => `<button class="opt sm" data-id="${x.id}"><span class="ot">${fmt(x.t)}</span>${x.sub ? `<span class="os">${fmt(x.sub)}</span>` : ''}</button>`).join('')}</div>`);
      se('beat');
      p.onclick = ev => { const b = ev.target.closest('.opt'); if (!b) return; p.onclick = null; se('tap'); res(b.dataset.id); };
    });
  };

  /* ── 札を仕分ける ── cards=[{id,t}] trays=[{id,t}] → {cardId:trayId} */
  K.sort = function (cfg) {
    const a = auto('sort', cfg); if (a) return a;
    return new Promise(res => {
      const m = {};
      const draw = () => {
        const all = cfg.cards.every(c => m[c.id]);
        const p = mount('p-sort', `<div class="q">${fmt(cfg.q)}</div>${cfg.cards.map(c => `<div class="scard${m[c.id] ? ' set' : ''}"><div class="st">${fmt(c.t)}</div><div class="trays">${cfg.trays.map(t => `<button class="tray${m[c.id] === t.id ? ' on' : ''}" data-c="${c.id}" data-t="${t.id}">${esc(t.t)}</button>`).join('')}</div></div>`).join('')}<button class="go1" ${all ? '' : 'disabled'}>${esc(cfg.done || 'これでよい')}</button>`);
        p.onclick = ev => {
          const b = ev.target.closest('.tray'); const keep = p.scrollTop;
          if (b) { m[b.dataset.c] = b.dataset.t; se('stamp'); draw(); K.el.panel.scrollTop = keep; }
          else if (ev.target.closest('.go1') && !ev.target.closest('.go1').disabled) { se('tap'); res(m); }
        };
      };
      draw();
    });
  };

  /* ── 文面を書きかえる ── parts=[文字列 または {id,opts:[…],i}] → {id:選んだ番号} */
  K.edit = function (cfg) {
    const a = auto('edit', cfg); if (a) return a;
    return new Promise(res => {
      const v = {}; cfg.parts.forEach(x => { if (typeof x !== 'string') v[x.id] = x.i || 0; });
      const draw = () => {
        const p = mount('p-edit', `<div class="q">${fmt(cfg.q)}</div><div class="doc paper">${cfg.head ? `<div class="dt">${esc(cfg.head)}</div>` : ''}<div class="db">${cfg.parts.map(x => typeof x === 'string' ? fmt(x) : `<button class="slot" data-id="${x.id}" aria-label="書きかえる">${fmt(x.opts[v[x.id]])}<i>⟳</i></button>`).join('')}</div></div><div class="hint">色のついた所にさわると、言い方が変わります。</div><button class="go1">${esc(cfg.done || 'これで出す')}</button>`);
        p.onclick = ev => {
          const b = ev.target.closest('.slot');
          if (b) { const x = cfg.parts.find(y => y.id === b.dataset.id); v[x.id] = (v[x.id] + 1) % x.opts.length; se('page'); draw(); }
          else if (ev.target.closest('.go1')) { se('tap'); res(v); }
        };
      };
      draw();
    });
  };

  /* ── 言葉を組む ── pool=[{id,t}] → 選んだ順の id */
  K.compose = function (cfg) {
    const a = auto('compose', cfg); if (a) return a;
    return new Promise(res => {
      const sel = [], mx = cfg.max || 3, mn = cfg.min || 1;
      const draw = () => {
        const p = mount('p-comp', `<div class="q">${fmt(cfg.q)}</div><div class="doc paper"><div class="db">${sel.length ? sel.map(id => fmt(cfg.pool.find(x => x.id === id).t)).join(cfg.join == null ? '<br>' : cfg.join) : '<span class="hint">(下の言葉をえらぶと、ここに並びます)</span>'}</div></div><div class="cnt">${sel.length}／${mx}</div><div class="frags">${cfg.pool.map(x => `<button class="frag${sel.includes(x.id) ? ' on' : ''}" data-id="${x.id}" ${!sel.includes(x.id) && sel.length >= mx ? 'disabled' : ''}>${fmt(x.t)}</button>`).join('')}</div><button class="go1" ${sel.length >= mn ? '' : 'disabled'}>${esc(cfg.done || 'これで伝える')}</button>`);
        p.onclick = ev => {
          const b = ev.target.closest('.frag'); const keep = p.scrollTop;
          if (b && !b.disabled) { const i = sel.indexOf(b.dataset.id); if (i >= 0) sel.splice(i, 1); else sel.push(b.dataset.id); se('tap'); draw(); K.el.panel.scrollTop = keep; }
          else if (ev.target.closest('.go1') && !ev.target.closest('.go1').disabled) { se('tap'); res(sel.slice()); }
        };
      };
      draw();
    });
  };

  /* ── 封筒に配る ── envs=[{id,t,sub,fixed}] total=枚数 unit=1枚の額 → {id:枚数} */
  K.envelopes = function (cfg) {
    const a = auto('envelopes', cfg); if (a) return a;
    return new Promise(res => {
      const v = {}; cfg.envs.forEach(e => v[e.id] = 0);
      const draw = () => {
        const used = Object.values(v).reduce((x, y) => x + y, 0), left = cfg.total - used;
        const p = mount('p-env', `<div class="q">${fmt(cfg.q)}</div><div class="tleft">手もと <b>${(left * cfg.unit).toLocaleString()}</b>円 ${'<i class="tok"></i>'.repeat(left)}</div>${cfg.envs.map(e => `<div class="env"><div class="et"><b>${esc(e.t)}</b>${e.sub ? `<span>${fmt(e.sub)}</span>` : ''}</div><div class="ev">${e.fixed ? `<i class="tok fx" title="使い道が決まっているお金"></i>`.repeat(e.fixed) : ''}${'<i class="tok"></i>'.repeat(v[e.id])}<b>${((v[e.id] + (e.fixed || 0)) * cfg.unit).toLocaleString()}円</b></div><div class="eb"><button data-m="${e.id}" ${v[e.id] ? '' : 'disabled'} aria-label="${esc(e.t)}から1枚もどす">−</button><button data-p="${e.id}" ${left ? '' : 'disabled'} aria-label="${esc(e.t)}に1枚入れる">＋</button></div></div>`).join('')}<button class="go1" ${cfg.allowLeft || left === 0 ? '' : 'disabled'}>${esc(cfg.done || 'この配分にする')}</button>`);
        p.onclick = ev => {
          const pl = ev.target.closest('[data-p]'), mi = ev.target.closest('[data-m]'); const keep = p.scrollTop;
          if (pl && !pl.disabled) { v[pl.dataset.p]++; se('coin'); draw(); K.el.panel.scrollTop = keep; }
          else if (mi && !mi.disabled) { v[mi.dataset.m]--; se('tap'); draw(); K.el.panel.scrollTop = keep; }
          else if (ev.target.closest('.go1') && !ev.target.closest('.go1').disabled) { se('tap'); res(v); }
        };
      };
      draw();
    });
  };

  /* ── 一週間の予定 ── fixed=[{d,s,t,c}] tasks=[{id,t,d,s,opts:[{id,t,use}]}] free=空きコマ数 → {taskId:optId} */
  const restOf = (cfg, v) => { let r = 0; cfg.slots.forEach((sl, s) => cfg.days.forEach((d, di) => { const key = di + '-' + s; if (!cfg.fixed.some(f => f.d + '-' + f.s === key) && !cfg.tasks.some(t => t.d + '-' + t.s === key && (t.opts.find(x => x.id === v[t.id]) || {}).use)) r++; })); return r; };
  K.planner = function (cfg) {
    const a = auto('planner', cfg); if (a) return a.then(v => { v._rest = restOf(cfg, v); return v; });
    return new Promise(res => {
      const v = {}; cfg.tasks.forEach(t => v[t.id] = t.opts[0].id);
      const draw = () => {
        const grid = {}; cfg.fixed.forEach(f => grid[f.d + '-' + f.s] = { t: f.t, c: f.c || 'fx' });
        cfg.tasks.forEach(t => { const o = t.opts.find(x => x.id === v[t.id]); if (o.use) grid[t.d + '-' + t.s] = { t: t.short || t.t, c: o.use < 1 ? 'half' : 'mine' }; });
        let rest = 0, tb = '<table class="plan"><tr><th></th>' + cfg.days.map(d => `<th>${d}</th>`).join('') + '</tr>';
        cfg.slots.forEach((sl, s) => { tb += `<tr><th>${sl}</th>`; cfg.days.forEach((d, di) => { const g = grid[di + '-' + s]; if (!g) rest++; tb += `<td class="${g ? g.c : 'rest'}">${g ? esc(g.t) : '<i>余白</i>'}</td>`; }); tb += '</tr>'; });
        tb += '</table>';
        const p = mount('p-plan', `<div class="q">${fmt(cfg.q)}</div>${tb}<div class="tleft">余白 <b>${rest}</b>コマ ${rest === 0 ? '<span class="lk">(休む所がありません)</span>' : ''}</div>${cfg.tasks.map(t => `<div class="ptask"><div class="st">${fmt(t.t)}<small>${esc(cfg.days[t.d])}・${esc(cfg.slots[t.s])}</small></div><div class="trays">${t.opts.map(o => `<button class="tray${v[t.id] === o.id ? ' on' : ''}" data-c="${t.id}" data-t="${o.id}">${esc(o.t)}</button>`).join('')}</div></div>`).join('')}<button class="go1">${esc(cfg.done || 'この一週間にする')}</button>`);
        p.onclick = ev => {
          const b = ev.target.closest('.tray'); const keep = p.scrollTop;
          if (b) { v[b.dataset.c] = b.dataset.t; se('stamp'); draw(); K.el.panel.scrollTop = keep; }
          else if (ev.target.closest('.go1')) { se('tap'); v._rest = restOf(cfg, v); res(v); }
        };
      };
      draw();
    });
  };

  /* ── 配置を変える ── pieces=[{id,t,spots:[{id,t}]}] render(sel)→SVG → {pieceId:spotId} */
  K.layout = function (cfg) {
    const a = auto('layout', cfg); if (a) return a;
    return new Promise(res => {
      const v = {}; cfg.pieces.forEach(x => v[x.id] = (x.init || x.spots[0].id));
      const draw = () => {
        K.scene(cfg.render(v));
        const p = mount('p-sort', `<div class="q">${fmt(cfg.q)}</div>${cfg.pieces.map(c => `<div class="scard set"><div class="st">${fmt(c.t)}</div><div class="trays">${c.spots.map(t => `<button class="tray${v[c.id] === t.id ? ' on' : ''}" data-c="${c.id}" data-t="${t.id}">${esc(t.t)}</button>`).join('')}</div></div>`).join('')}<button class="go1">${esc(cfg.done || 'この配置にする')}</button>`);
        p.onclick = ev => {
          const b = ev.target.closest('.tray'); const keep = p.scrollTop;
          if (b) { v[b.dataset.c] = b.dataset.t; se('chair'); draw(); K.el.panel.scrollTop = keep; }
          else if (ev.target.closest('.go1')) { se('tap'); res(v); }
        };
      };
      draw();
    });
  };

  /* ── 絵の中の場所をえらぶ(椅子を置く、など) ── spots=[{id,x,y,z,label}] → id */
  K.place = function (cfg) {
    const a = auto('place', cfg); if (a) return a;
    return new Promise(res => {
      K.reroom({ hot: cfg.spots.map(s => ({ id: s.id, x: s.x, y: s.y, z: s.z, label: s.label })) });
      const p = mount('p-obs', `<div class="q">${fmt(cfg.q)}</div><div class="chips">${cfg.spots.map(s => `<button class="chipb" data-id="${s.id}">${esc(s.label)}</button>`).join('')}</div>`);
      const pick = id => { K.el.scene.removeEventListener('click', onHot); p.onclick = null; K.reroom({ hot: null }); se('chair'); res(id); };
      const gen = K.gen, onHot = ev => { if (gen !== K.gen) return K.el.scene.removeEventListener('click', onHot); const g = ev.target.closest('.hot'); if (g) pick(g.dataset.hot); };
      K.el.scene.addEventListener('click', onHot);
      p.onclick = ev => { const b = ev.target.closest('.chipb'); if (b) pick(b.dataset.id); };
    });
  };
})();
