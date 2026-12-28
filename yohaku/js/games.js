/* 帰り道の余白 — 駅ごとの「手を動かすところ」
   clues(手がかりを二つ選ぶ) sort(仕分け) compose(言葉を組み立てる) budget(お金の配分)
   table(金曜の食卓) crosscheck(照らし合わせ) week(一週間の予定) draft(打ちかけの言葉)
   どれも点数や正解・不正解は付けない。結果は物語の語り口と持ち越しに使う。 */
(function(){
'use strict';
const el = K.el;
const ICON = {
  window: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 12h18"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l1.2 12H3.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  self: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="3.5"/><path d="M5 21c.5-5 3.5-7.5 7-7.5s6.500 2.500 7 7.500"/></svg>'
};
function panel(title, desc){
  K.fast = false; K.boxHide(true);
  /* 見出しと中身は一緒にスクロールする(小さい画面・大きい文字でも、操作するところが広く使えるように)。下のボタンだけ固定 */
  const body = el('div', { class: 'body' }), foot = el('footer');
  const root = el('div', { class: 'panel', 'data-stop': '' }, el('div', { class: 'pscroll' }, el('header', {}, el('h3', { text: title }), desc ? el('p', { text: desc }) : null), body), foot);
  K.layer.append(root);
  return { root, body, foot, close(){ root.remove(); K.boxHide(false); } };
}
K.panel = panel; K.auto = fn => auto(fn);   // 寄り道(js/side.js)でも使う
const dead = () => { if (K.dead) throw K.ABORT; };
const auto = fn => { if (K.T.auto) setTimeout(() => { try { fn(); } catch(e){ K.T.errors.push('driver: ' + (e.stack || e)); } }, 0); };

/* ---------- 手がかり: 車窓・スマホ・かばんから二つ ---------- */
K.clues = function(def){
  dead(); K.fast = false;
  return K.P(res => {
    const picked = [], wrap = el('div', { class: 'spots' });
    const hint = () => { K.$('#who').textContent = ''; const t = K.$('#txt'); t.className = 'n'; t.textContent = def.hint || ('気になるものを、' + def.pick + 'つだけ。（あと' + (def.pick - picked.length) + 'つ）'); };
    def.spots.forEach(s => {
      const b = el('button', { class: 'spot', 'data-k': s.k, html: ICON[s.icon] + '<span>' + K.esc(s.label) + '</span>' });
      b.addEventListener('click', async () => {
        if (b.classList.contains('seen')) return; b.classList.add('seen'); picked.push(s.k); K.audio.sfx('place');
        await K.card({ tag: s.tag || s.label, title: s.title, body: s.body, paper: true, btn: 'しまう' });
        if (picked.length >= def.pick){
          wrap.remove();
          const missed = def.spots.filter(x => !picked.includes(x.k)).map(x => ({ title: x.title, body: x.body, tag: x.tag || x.label }));
          if (def.ep) K.ep(def.ep).missed = missed;
          res(picked);
        } else hint();
      });
      wrap.append(b);
    });
    K.app.append(wrap); hint();
    auto(async () => { const want = K.T.want(def.id, def.spots.slice(0, def.pick).map(s => s.k)); K.T.log.push([def.id, want.join('+')]);
      for (const k of want){ K.$('.spot[data-k="' + k + '"]', wrap).click(); await new Promise(r => setTimeout(r, 30)); } });
  }).then(v => { dead(); return v; });
};

/* ---------- 仕分け: 相手の発言 / 自分の推測 / まだ聞いていないこと ---------- */
K.sort = function(def){
  dead();
  const bins = def.bins || ['相手が言ったこと', '自分の推測', 'まだ聞いていないこと'];
  return K.P(res => {
    const p = panel(def.title || '頭の中を、三つに分ける', def.desc || 'カードを読んで、置き場所を選ぶ。合っているかより、気づくことが大事。');
    const card = el('div', { class: 'sortcard' }), bw = el('div', { class: 'bins' }), fb = el('div', { class: 'fb' }), next = el('button', { class: 'btn', text: 'つぎへ', disabled: true });
    p.body.append(card, bw, fb); p.foot.append(next);
    let i = 0, miss = 0; const picks = [];
    const show = () => {
      const c = def.cards[i]; card.textContent = c.x; fb.textContent = ''; next.disabled = true; bw.innerHTML = '';
      bins.forEach((b, k) => bw.append(el('button', { class: 'bin', 'data-b': k, text: b, on: { click: () => {
        if (!next.disabled) return; picks.push(k); if (k !== c.a) miss++;
        K.$$('.bin', bw).forEach((x, j) => x.classList.add(j === c.a ? 'hit' : (j === k ? 'miss' : 'x')));
        fb.textContent = (k === c.a ? '' : 'これは「' + bins[c.a] + '」かもしれない。 ') + c.fb; K.audio.sfx(k === c.a ? 'place' : 'no'); next.disabled = false;
        next.textContent = i === def.cards.length - 1 ? '分け終えた' : 'つぎへ';
      } } })));
    };
    next.addEventListener('click', () => { i++; if (i >= def.cards.length){ p.close(); res({ miss, picks }); } else show(); });
    show();
    auto(async () => { const want = K.T.want(def.id, def.cards.map(c => c.a)); K.T.log.push([def.id, want.join('')]);
      for (let k = 0; k < def.cards.length; k++){ K.$('.bin[data-b="' + want[k] + '"]', bw).click(); next.click(); await new Promise(r => setTimeout(r, 10)); } });
  }).then(v => { dead(); return v; });
};

/* ---------- 言葉を組み立てる(返信・断る言葉・祈り) ---------- */
K.compose = function(def){
  dead();
  return K.P(res => {
    const p = panel(def.title, def.desc), sel = {}; let to = def.to ? def.to[0].v : null, wrap = null;
    const pv = el('div', { class: 'preview empty' + (def.pray ? ' pray' : ''), text: def.empty || '（まだ何も打っていない）' });
    const send = el('button', { class: 'btn', text: def.send || '送る' });
    const text = () => def.rows.map(r => { const o = r.opts.find(o => o.v === sel[r.k]); return o ? (o.say == null ? o.x : o.say) : ''; }).filter(Boolean).join(def.join == null ? '\n' : def.join);
    const upd = () => {
      const t = text(); pv.textContent = t || def.empty || '（まだ何も打っていない）'; pv.classList.toggle('empty', !t); pv.scrollTop = pv.scrollHeight;
      /* 上に留めた文面の下に、選んだ札が隠れないようにする(キーボードで移動したときも) */
      if (wrap) K.$('.pscroll', p.root).style.scrollPaddingTop = wrap.offsetHeight + 'px';
      send.disabled = !def.emptyOk && def.rows.some(r => r.need && !sel[r.k]);
      if (def.emptyOk) send.textContent = t ? (def.send || '送る') : (def.sendEmpty || def.send || '送る');
    };
    def.rows.forEach(r => {
      p.body.append(el('div', { class: 'lbl', text: r.label }));
      const cw = el('div', { class: 'chips' });
      r.opts.filter(o => o.if !== false).forEach(o => cw.append(el('button', { class: 'chip', 'data-r': r.k, 'data-v': o.v, text: o.x, on: { click: e => {
        sel[r.k] = sel[r.k] === o.v && !r.need ? null : o.v;
        K.$$('.chip', cw).forEach(c => c.classList.toggle('on', c.dataset.v === sel[r.k])); K.audio.sfx('tap'); upd();
      } } })));
      p.body.append(cw);
    });
    if (def.to){
      p.body.append(el('div', { class: 'lbl', text: '送り先' })); const tw = el('div', { class: 'chips' });
      def.to.forEach(o => tw.append(el('button', { class: 'chip' + (o.v === to ? ' on' : ''), 'data-to': o.v, text: o.x, on: { click: () => { to = o.v; K.$$('.chip', tw).forEach(c => c.classList.toggle('on', c.dataset.to === to)); } } })));
      p.body.append(tw);
    }
    wrap = el('div', { class: 'pvwrap' }, el('div', { class: 'lbl', text: def.pvLabel || 'いまの文面' }), pv); p.body.prepend(wrap);   // 下の札を選んでいるあいだも、文面が見えるように上に留める
    const fin = v => { p.close(); res(v); };
    send.addEventListener('click', () => { K.audio.sfx('send'); fin({ sel: Object.assign({}, sel), text: text(), to }); });
    if (def.cancel) p.foot.append(el('button', { class: 'btn ghost', 'data-cancel': '', text: def.cancel, on: { click: () => fin(null) } }));
    p.foot.append(send); upd();
    auto(() => { const want = K.T.want(def.id, null); K.T.log.push([def.id, JSON.stringify(want)]);
      if (want === 'cancel' && def.cancel){ K.$('[data-cancel]', p.root).click(); return; }
      def.rows.forEach(r => { const v = want && want[r.k] !== undefined ? want[r.k] : (r.need ? r.opts.filter(o => o.if !== false)[0].v : null);
        if (v){ const b = K.$('.chip[data-r="' + r.k + '"][data-v="' + v + '"]', p.root); b && b.click(); } });
      if (want && want.to){ const b = K.$('.chip[data-to="' + want.to + '"]', p.root); b && b.click(); }
      send.click(); });
  }).then(v => { dead(); return v; });
};

/* ---------- お金の配分 ---------- */
K.budget = function(def){
  dead();
  return K.P(res => {
    const p = panel(def.title, def.desc); let cur = 0;
    const st = def.tabs.map(t => Object.assign({}, ...def.items.map(i => ({ [i.k]: (t.v0 && t.v0[i.k] != null) ? t.v0[i.k] : i.v0 }))));
    const tabs = el('div', { class: 'tabs' }), rows = el('div'), meter = el('div', { class: 'meter' }, el('i')), sum = el('div', { class: 'sum' }), hint = el('div', { class: 'say' });
    const ok = el('button', { class: 'btn', text: def.ok || 'この配分で考える' });
    p.body.append(tabs, rows); p.root.insertBefore(K.el('div', { class: 'status' }, meter, sum, hint), p.foot); p.foot.append(ok);
    const rem = k => { const t = def.tabs[k]; return t.income - t.fixed.reduce((a, f) => a + f.v, 0) - def.items.reduce((a, i) => a + st[k][i.k], 0); };
    const draw = () => {
      const t = def.tabs[cur]; tabs.innerHTML = ''; rows.innerHTML = '';
      def.tabs.forEach((x, k) => tabs.append(el('button', { class: 'tab' + (k === cur ? ' on' : ''), 'data-tab': k, html: K.esc(x.label) + (rem(k) < 0 ? '<b class="red">赤字</b>' : '') + '<br><small>手取り ' + K.yen(x.income) + '</small>', on: { click: () => { cur = k; draw(); } } })));
      t.fixed.forEach(f => rows.append(el('div', { class: 'brow' }, el('div', { class: 'bn', html: K.esc(f.n) + '<small>' + K.esc(f.note || '決まっている出費') + '</small>' }), el('div', { class: 'step' }, el('output', { text: K.yen(f.v) })))));
      def.items.forEach(i => {
        const out = el('output', { text: K.yen(st[cur][i.k]) });
        const ch = d => { const v = st[cur][i.k] + d * i.step; if (v < i.min || v > i.max) return; st[cur][i.k] = v; K.audio.sfx('tap'); draw(); };
        rows.append(el('div', { class: 'brow' }, el('div', { class: 'bn', html: K.esc(i.n) + '<small>' + K.esc(typeof i.note === 'function' ? i.note(st[cur][i.k], cur) : (i.note || '')) + '</small>' }),
          el('div', { class: 'step' }, el('button', { 'aria-label': i.n + 'を減らす', 'data-m': i.k, text: '−', disabled: st[cur][i.k] <= i.min, on: { click: () => ch(-1) } }), out,
            el('button', { 'aria-label': i.n + 'を増やす', 'data-p': i.k, text: '＋', disabled: st[cur][i.k] >= i.max, on: { click: () => ch(1) } }))));
      });
      const r = rem(cur), used = t.income - r;
      meter.classList.toggle('over', r < 0); meter.firstChild.style.width = Math.min(100, used / t.income * 100) + '%';
      sum.innerHTML = '<span>使いみち ' + K.yen(used) + '</span><span>' + (r < 0 ? 'あと ' + K.yen(-r) + ' 足りない' : '残り ' + K.yen(r)) + '</span>';
      hint.innerHTML = def.hint(st[cur], r, cur); ok.disabled = def.tabs.some((x, k) => rem(k) < 0);
      ok.textContent = ok.disabled ? '赤字のままでは進めない' : (def.ok || 'この配分で考える');
    };
    ok.addEventListener('click', () => { p.close(); res({ alloc: st, rem: def.tabs.map((x, k) => rem(k)) }); });
    draw();
    auto(async () => { K.T.log.push([def.id, 'auto']);
      for (let k = 0; k < def.tabs.length; k++){ K.$('.tab[data-tab="' + k + '"]', p.root).click(); let guard = 80;
        while (rem(k) < 0 && guard--){ const b = K.$$('[data-m]', p.root).filter(b => !b.disabled).pop(); if (!b) break; b.click(); } }
      ok.click(); });
  }).then(v => { dead(); return v; });
};

/* ---------- 金曜の食卓: 4回の金曜に、だれを誘う? ---------- */
K.table = function(def){
  dead();
  return K.P(res => {
    const p = panel(def.title, def.desc), weeks = def.weeks.map(() => null); let cur = 0;
    const grid = el('div', { class: 'grid', style: 'grid-template-columns:repeat(2,1fr)' }), hand = el('div', { class: 'hand' }), say = el('div', { class: 'say', html: def.intro || '' });
    const ok = el('button', { class: 'btn', text: 'この12月でいく' });
    p.body.append(grid, el('div', { class: 'lbl', text: 'だれに声をかける?' }), hand, say); p.foot.append(ok);
    const draw = () => {
      grid.innerHTML = '';
      def.weeks.forEach((w, k) => grid.append(el('button', { class: 'cell' + (weeks[k] ? ' set' : '') + (k === cur ? ' open' : ''), 'data-w': k, html: '<span>' + K.esc(w) + '<br><b>' + K.esc(weeks[k] ? def.people.find(x => x.id === weeks[k]).n : '（空いている）') + '</b></span>', on: { click: () => { cur = k; draw(); } } })));
      K.$$('.chip', hand).forEach(c => c.classList.toggle('on', weeks[cur] === c.dataset.p));
    };
    def.people.forEach(pp => hand.append(el('button', { class: 'chip', 'data-p': pp.id, text: pp.n, on: { click: () => {
      const yes = !pp.ok || pp.ok.includes(cur);
      if (yes){ weeks[cur] = pp.id; K.audio.sfx('place'); say.innerHTML = '<b>' + K.esc(pp.n) + '</b>　' + K.esc(typeof pp.yes === 'function' ? pp.yes(cur) : pp.yes); const nx = weeks.findIndex(x => !x); if (nx >= 0) cur = nx; }
      else { K.audio.sfx('no'); say.innerHTML = '<b>' + K.esc(pp.n) + '</b>　' + K.esc(pp.no); }
      draw();
    } } })));
    ok.addEventListener('click', () => { p.close(); res({ weeks }); });
    draw();
    auto(async () => { const want = K.T.want(def.id, def.auto || []); K.T.log.push([def.id, want.join(',')]);
      want.forEach((id, k) => { if (!id) return; K.$('.cell[data-w="' + k + '"]', p.root).click(); K.$('.chip[data-p="' + id + '"]', p.root).click(); }); ok.click(); });
  }).then(v => { dead(); return v; });
};

/* ---------- 照らし合わせ: 一つずつ調べる ---------- */
K.crosscheck = function(def){
  dead();
  return K.P(res => {
    const p = panel(def.title, def.desc); let n = 0;
    const ok = el('button', { class: 'btn', text: 'ぜんぶ調べてから', disabled: true });
    def.groups.forEach(g => {
      p.body.append(el('div', { class: 'lbl', text: g.label }));
      g.items.forEach(it => { const b = el('button', { class: 'ref', 'data-ref': '', html: K.esc(it.x) + '<span class="rs">' + K.esc(g.act || 'たたいて確かめる') + '</span>' });
        b.addEventListener('click', () => { if (b.dataset.done) return; b.dataset.done = 1; n++; b.classList.add(it.ok ? 'ok' : 'ng'); K.$('.rs', b).textContent = it.r; K.audio.sfx(it.ok ? 'place' : 'no');
          const all = n >= K.$$('[data-ref]', p.root).length; ok.disabled = !all; if (all) ok.textContent = def.ok || '照らし終えた'; });
        p.body.append(b); });
    });
    p.foot.append(ok); ok.addEventListener('click', () => { p.close(); res({ n }); });
    auto(() => { K.T.log.push([def.id, 'auto']); K.$$('[data-ref]', p.root).forEach(b => b.click()); ok.click(); });
  }).then(v => { dead(); return v; });
};

/* ---------- 一週間の予定: 一人では埋まらない ---------- */
K.week = function(def){
  dead();
  return K.P(res => {
    const p = panel(def.title, def.desc);
    const cells = {}; def.fixed.forEach(f => cells[f.c] = { fix: f.n }); def.free.forEach(c => cells[c] = cells[c] || {});
    let hold = null; const helped = [], given = {};
    const grid = el('div', { class: 'grid', style: 'grid-template-columns:2.1rem repeat(' + def.slots.length + ',1fr)' }), hand = el('div', { class: 'hand' }), say = el('div', { class: 'say', html: def.intro }), helpw = el('div', { class: 'chips' });
    const ok = el('button', { class: 'btn', text: 'この一週間でいく' });
    p.body.append(grid, el('div', { class: 'lbl', text: '置きたいもの(たたいて選び、空いた枠へ)' }), hand, el('div', { class: 'lbl', text: 'だれかに頼る' }), helpw, say); p.foot.append(ok);
    const left = () => def.cards.filter(c => !given[c.k] && !Object.values(cells).some(x => x.card === c.k));
    const draw = () => {
      grid.innerHTML = ''; grid.append(el('div', { class: 'cell head' })); def.slots.forEach(s => grid.append(el('div', { class: 'cell head', text: s })));
      def.days.forEach((d, di) => { grid.append(el('div', { class: 'cell head', text: window.KI18N && KI18N.lang === 'en' ? KI18N.tr(d + '曜') : d }));
        def.slots.forEach((s, si) => { const id = di + '-' + si, x = cells[id];
          if (!x){ grid.append(el('div', { class: 'cell fix', text: '—' })); return; }
          if (x.fix){ grid.append(el('div', { class: 'cell fix', text: x.fix })); return; }
          const card = x.card && def.cards.find(c => c.k === x.card);
          grid.append(el('button', { class: 'cell' + (card ? ' set' : '') + (x.fresh ? ' open' : ''), 'data-c': id, text: card ? card.n : (hold ? 'ここへ' : '空き'), on: { click: () => {
            if (card){ x.card = null; K.audio.sfx('tap'); } else if (hold){ x.card = hold; hold = null; x.fresh = false; K.audio.sfx('place'); } draw(); } } })); }); });
      hand.innerHTML = ''; left().forEach(c => hand.append(el('button', { class: 'chip' + (hold === c.k ? ' on' : ''), 'data-card': c.k, text: c.n, on: { click: () => { hold = hold === c.k ? null : c.k; draw(); } } })));
      K.$$('.chip', helpw).forEach(b => b.disabled = helped.includes(b.dataset.h));
      const n = left().length; if (!say.dataset.lock) say.innerHTML = n ? 'まだ <b>' + n + '枚</b>、置けていない。空きは ' + Object.values(cells).filter(x => !x.fix && !x.card).length + ' つ。' : 'ぜんぶ置けた。……ほんとうに、これで一週間もつだろうか。';
      delete say.dataset.lock;
    };
    def.helpers.forEach(h => helpw.append(el('button', { class: 'chip', 'data-h': h.id, text: h.n, on: { click: () => {
      helped.push(h.id); K.audio.sfx('soft');
      [].concat(h.takes || []).forEach(t => { given[t] = h.id; Object.values(cells).forEach(x => { if (x.card === t) x.card = null; }); });
      if (h.opens){ cells[h.opens] = { fresh: true }; }
      say.innerHTML = '<b>' + K.esc(h.who) + '</b>　' + K.esc(h.line); say.dataset.lock = 1; draw();
    } } })));
    ok.addEventListener('click', () => { p.close(); res({ helped, dropped: left().map(c => c.k), placed: Object.keys(cells).filter(k => cells[k].card).map(k => cells[k].card) }); });
    draw();
    auto(async () => { const want = K.T.want(def.id, { help: [] }); K.T.log.push([def.id, JSON.stringify(want)]);
      (want.help || []).forEach(h => { const b = K.$('.chip[data-h="' + h + '"]', p.root); b && b.click(); });
      let guard = 20; while (guard--){ const c = K.$('.chip[data-card]', p.root), f = K.$$('button.cell', p.root).find(b => !b.classList.contains('set')); if (!c || !f) break; c.click(); K.$$('button.cell', p.root).find(b => !b.classList.contains('set')).click(); }
      ok.click(); });
  }).then(v => { dead(); return v; });
};

/* ---------- 打ちかけの言葉: 消すか、そのまま言うか ---------- */
K.draft = function(def){
  dead(); K.fast = false;
  return K.P(res => {
    const w = el('div', { class: 'spots draftbox', 'data-stop': '' });
    const bb = el('div', { class: 'preview empty', text: '' });
    const row = el('div', { class: 'row' },
      el('button', { class: 'btn ghost', 'data-d': 'del', text: def.del || '消す', on: { click: () => fin('del') } }),
      el('button', { class: 'btn ghost', 'data-d': 'send', text: def.send || '言う', on: { click: () => fin('send') } }));
    w.append(el('div', { class: 'lbl', text: def.label || '口をついて出かけた言葉' }), bb, row); K.app.append(w); K.$('#cast').classList.add('dim');
    let i = 0; const quick = K.T.auto || K.S.set.calm; if (quick) bb.textContent = def.x;
    const id = quick ? 0 : setInterval(() => { i++; bb.textContent = def.x.slice(0, i); if (i >= def.x.length) clearInterval(id); }, 45);
    function fin(v){ clearInterval(id); w.remove(); K.$('#cast').classList.remove('dim'); K.audio.sfx(v === 'del' ? 'tap' : 'send'); K.logs.push(['→', v === 'del' ? '（言いかけて、やめた）' : def.x]); res(v); }
    auto(() => { const want = K.T.want(def.id, 'del'); K.T.log.push([def.id, want]); K.$('[data-d="' + want + '"]', w).click(); });
  }).then(v => { dead(); return v; });
};
})();
