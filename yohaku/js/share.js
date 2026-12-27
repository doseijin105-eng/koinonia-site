/* 帰り道の余白 — 分け合う(v1.4.0) 絵はがきと合言葉
   どちらも、この端末の中で作って、送るかどうかは遊ぶ人が決める。ゲームが自分から外へ送ることはない。
   入れてよいのは「町・星座・スタンプ・町の名前・本人がここで書いた一言」だけ。物語で選んだこと・切符のメモ・明日の一歩・聖書の本文は入れない。 */
(function(){
'use strict';
const el = K.el, img = f => K.art.url('img/' + f + '.webp');
const cut = (s, n) => Array.from(String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '')).slice(0, n).join('');

/* ---------- 合言葉 ---------- */
const b64 = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sum = a => { let x = 1, y = 0; for (const v of a){ x = (x + v) % 251; y = (y + x) % 251; } return [x, y]; };
K.pwMake = function(){
  const t = K.townState(), s = (K.S.side || {}).stars, u = x => Array.from(new TextEncoder().encode(x)), nm = u(cut(t.nm, 10)), at = Object.entries(t.at).filter(([p, id]) => K.TOWNBY[id] && K.PLOTS[p]);
  const L = s && s.lines ? s.lines.slice(0, 40) : [], sn = L.length ? u(cut(s.name, 14)) : [], a = [1, nm.length, ...nm, at.length, ...at.flatMap(([p, id]) => [+p, K.TOWNBY[id].i]), L.length, ...L.flat(), sn.length, ...sn];
  return 'yohaku1.' + b64([...a, ...sum(a)]);
};
/* 読めない・こわれている・知らない番号が入っているときは null */
K.pwRead = function(txt){
  const m = String(txt).replace(/[\s\u200b]+/g, ' ').match(/yohaku1\.([A-Za-z0-9_-]{6,900})/); if (!m) return null;
  try {
    const a = Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), k = a.splice(-2), q = sum(a); if (q[0] !== k[0] || q[1] !== k[1] || a[0] !== 1) return null;
    let i = 1; const take = n => { if (i + n > a.length) throw 0; const r = a.slice(i, i + n); i += n; return r; }, str = n => new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(take(n)));
    const nm = cut(str(take(1)[0]), 10), at = {}; for (let c = take(1)[0]; c > 0; c--){ const [p, id] = take(2); if (!K.PLOTS[p] || !K.TOWN[id]) return null; at[p] = K.TOWN[id][0]; }
    const L = []; for (let c = take(1)[0]; c > 0; c--){ const l = take(2); if (l.some(v => v >= K.PTS.length)) return null; L.push(l); } const sn = cut(str(take(1)[0]), 14);
    if (i !== a.length) return null; return { nm, at, st: L.length ? { lines: L, name: sn || '名前のない星座' } : null, code: 'yohaku1.' + m[1] };
  } catch(e){ return null; }
};
K.copyText = async function(t, ok){
  try { await navigator.clipboard.writeText(t); K.audio.sfx('pen'); K.toast(ok || 'コピーしました'); return true; } catch(e){}
  const a = el('textarea', { class: 'cpy', readonly: true }); a.value = t; K.card({ title: '長押しでコピーしてください', html: '<div class="cpyw"></div>' }).catch(() => {}); const w = K.$('.cpyw'); if (w){ w.append(a); a.select(); try { if (document.execCommand('copy')) K.toast(ok || 'コピーしました'); } catch(e){} } return false;
};
const linkOK = () => /^https?:$/.test(location.protocol) && !/claudeusercontent|claude\.ai|localhost|127\.0/.test(location.hostname);
K.pwd = function(back, readFirst){
  const pad = el('div', { class: 'pad' }), code = K.pwMake(), t = K.townState(), empty = !Object.keys(t.at).length; K.backTo = back; pad.append(...K.topBar('合言葉', 'もどる'));
  const ta = el('textarea', { class: 'memo cpi', id: 'pwin', rows: 3, placeholder: '友だちの合言葉を、ここに貼りつける', 'aria-label': '友だちの合言葉' }), out = el('div', { class: 'cpo', text: code });
  const mine = [el('h2', { class: 'sec', text: '自分の町をわたす' }), el('p', { class: 'note', text: '合言葉に入るのは、町の名前・置いたもの・つないだ星座とその名前だけです。物語で選んだことやメモは入りません。' })];
  if (empty) mine.push(el('p', { text: '町に何か置くと、合言葉ができます。' }));
  else { mine.push(out, el('div', { class: 'row' }, el('button', { class: 'btn', 'data-t': 'copy', text: '合言葉をコピー', on: { click: () => K.copyText('『帰り道の余白』灯りの町「' + (t.nm || '灯りの町') + '」の合言葉\n' + code, '合言葉をコピーしました') } }), linkOK() ? el('button', { class: 'btn ghost', text: 'リンクをコピー', on: { click: () => K.copyText(location.origin + location.pathname + '#m=' + code, 'リンクをコピーしました') } }) : null)); }
  const read = [el('h2', { class: 'sec', text: '友だちの町を読む' }), ta, el('div', { class: 'row' }, el('button', { class: 'btn' + (empty || readFirst ? '' : ' ghost'), 'data-t': 'read', text: '読みこむ', on: { click: () => { const v = K.pwRead(ta.value); if (!v){ K.audio.sfx('no'); K.toast('合言葉を読みとれませんでした。全部コピーできているか、たしかめてください'); return; } K.arrive(v, back); } } }))];
  pad.append(...(readFirst ? [...read, ...mine] : [...mine, ...read])); K.screen(pad, true);
};
/* 友だちの町が届いた。見てから、となり町にするかを決める */
K.arrive = function(v, back){
  const t = K.townState(), ns = K.S.neigh, pad = el('div', { class: 'pad' }), dup = ns.some(n => n.code === v.code); K.backTo = back; pad.append(...K.topBar(v.nm || '名前のない町', 'もどる'), K.townStage(v.at));
  if (v.st) pad.append(el('p', { class: 'note', text: '空には「' + v.st.name + '」が見えるそうです。' }));
  const ids = [...new Set(Object.values(v.at))].filter(i => K.TOWNBY[i].c !== 'k'), own = new Set([...Object.values(t.at), ...t.bag]), g = ids.filter(i => !own.has(i)).concat(ids)[0];
  if (dup) pad.append(el('p', { text: 'この町は、もうとなりにあります。' }));
  else if (ns.length >= 8) pad.append(el('p', { text: 'となり町は八つまでです。どれかをはずすと、入れられます。' }));
  else pad.append(el('div', { class: 'row' }, el('button', { class: 'btn', 'data-t': 'add', text: 'となり町にする', on: { click: () => { ns.push(v); if (g) t.bag.push(g); K.save(); K.audio.sfx('chime'); K.neighbors(back); if (g) K.toast('おみやげに「' + K.TOWNBY[g].n + '」をもらいました'); } } })), g ? el('p', { class: 'note', text: 'となり町にすると、おみやげがひとつ届きます。' }) : null);
  K.boxHide(true); K.screen(pad, true);
};
/* リンクで来たとき(#以降はサーバーへ送られない)。読んだら、住所からは消す */
K.fromLink = function(){
  const m = /[#&]m=([^&]+)/.exec(location.hash || ''); if (!m) return; let v = null; try { v = K.pwRead(decodeURIComponent(m[1])); } catch(e){}
  try { history.replaceState(null, '', location.pathname + location.search); } catch(e){} if (v) K.arrive(v, () => K.town(K.title));
};

/* ---------- 絵はがき ---------- */
const WORD = ['今日も、おつかれさま。', '帰り道に、灯りがひとつ。', '急がなくて、だいじょうぶ。', 'また会えるのを、楽しみに。', 'よい一週間を。', 'おたんじょうび、おめでとう。', 'ありがとう。', ''];
const VIEW = [['town', '灯りの町'], ['stars', '自分の星座'], ['title', '夕暮れの鉄橋'], ['train_night', '夜の電車'], ['river', '川沿いの道'], ['church_day', '春の教会'], ['street_rain', '雨の道'], ['kitchen', '台所'], ['campus', '図書室'], ['desk', '夜の机']];
const FOCUS = { title: [.52, .5], train_night: [.47, .45], river: [.5, .36], church_day: [.5, .45], street_rain: [.5, .5], kitchen: [.5, .4], campus: [.5, .45], desk: [.5, .55] };
const INK = () => getComputedStyle(K.app).getPropertyValue('--inkc').trim() || '#c8432b';
let pc = null;
K.cardPaint = async function(o){
  const W = 1080, H = 1350, P = 46, iw = W - P * 2, ih = 1064, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), F = '"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
  try { await document.fonts.load('600 40px "Shippori Mincho"', (o.word || '') + (o.nm || '')); } catch(e){}
  c.fillStyle = '#f6efdf'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.roundRect ? c.roundRect(P, P, iw, ih, 14) : c.rect(P, P, iw, ih); c.clip(); c.imageSmoothingQuality = 'high';
  const cover = async (f, fx, fy, z) => { const m = await K.loadImg('img/bg_' + f + '.webp'), s = Math.max(iw / m.naturalWidth, ih / m.naturalHeight) * (z || 1), w = m.naturalWidth * s, h = m.naturalHeight * s; c.drawImage(m, P + Math.min(0, Math.max(iw - w, iw / 2 - w * fx)), P + Math.min(0, Math.max(ih - h, ih / 2 - h * fy)), w, h); };
  if (o.view === 'town') await K.townPaint(c, o.at, P, P - iw * .035, iw);
  else if (o.view === 'stars'){ await cover('hill', .5, 0, 1.25); const s = o.stars, X = q => [P + iw * (.1 + q[0] * .8), P + ih * (.05 + q[1] * .55)];
    c.strokeStyle = 'rgba(220,230,255,.6)'; c.lineWidth = 3; c.beginPath(); s.lines.forEach(([a, b]) => { c.moveTo(...X(s.pts[a])); c.lineTo(...X(s.pts[b])); }); c.stroke();
    [...new Set(s.lines.flat())].forEach(i => { const [x, y] = X(s.pts[i]), g = c.createRadialGradient(x, y, 0, x, y, 30); g.addColorStop(0, 'rgba(255,240,205,.95)'); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(x - 30, y - 30, 60, 60); c.fillStyle = '#fffbea'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); });
    c.fillStyle = 'rgba(255,244,214,.92)'; c.font = '600 40px ' + F; c.textAlign = 'center'; c.fillText(s.name, P + iw / 2, P + ih * .71, iw * .85); }
  else await cover(o.view, ...FOCUS[o.view]);
  c.restore();
  if (o.stamp){ const m = await K.loadImg('img/st_' + o.stamp + '.webp'), z = 236, t = document.createElement('canvas'); t.width = t.height = z; const d = t.getContext('2d'); d.drawImage(m, 0, 0, z, z); d.globalCompositeOperation = 'source-in'; d.fillStyle = o.ink; d.fillRect(0, 0, z, z); c.save(); c.translate(W - P - 112, P + ih + 58); c.rotate(-.14); c.globalAlpha = .9; c.beginPath(); c.fillStyle = 'rgba(246,239,223,.82)'; c.arc(0, 0, z * .47, 0, 7); c.fill(); c.drawImage(t, -z / 2, -z / 2); c.restore(); }
  /* 言葉。はがきの幅で折り返す(二行まで) */
  const mw = iw - (o.stamp ? 250 : 20); c.fillStyle = '#2c2a35'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; let fs = 46; const lines = () => { c.font = '600 ' + fs + 'px ' + F; const r = ['']; for (const ch of window.KI18N ? KI18N.words(o.word || '') : o.word || ''){ if (c.measureText(r[r.length - 1] + ch).width > mw && !/[、。」）！？]/.test(ch)) r.push(''); r[r.length - 1] += ch; } return r; };
  let L = lines(); while (L.length > 2 && fs > 26){ fs -= 3; L = lines(); } L.slice(0, 3).forEach((s, i) => c.fillText(s, P + 8, P + ih + (L.length > 1 ? 66 : 88) + i * fs * 1.36, mw + 30));
  c.fillStyle = '#7a6a55'; c.font = '500 27px ' + F; c.fillText((o.view === 'town' && o.nm ? o.nm + '　' : '') + '帰り道の余白', P + 8, H - 42, mw); return cv;
};
K.postcard = function(back){
  const t = K.townState(), s = (K.S.side || {}).stars, hasT = Object.keys(t.at).length > 0, hasS = !!(s && s.lines && s.lines.length); pc = Object.assign({ view: hasT ? 'town' : 'title', w: 0, own: '', stamp: 0 }, pc || {});
  if (pc.view === 'town' && !hasT) pc.view = 'title'; if (pc.view === 'stars' && !hasS) pc.view = 'title';
  const pad = el('div', { class: 'pad pcp' }), box = el('div', { class: 'pcbox', 'aria-live': 'polite' }, el('span', { class: 'note', text: '絵はがきを書いています…' })), msg = el('p', { class: 'note', text: '画像を長押しして保存することもできます。' }); let blob = null, turn = 0, url = '';
  K.backTo = () => { url && URL.revokeObjectURL(url); K.art.scene('hill'); back(); }; K.art.scene('desk'); pad.append(...K.topBar('絵はがき', 'もどる'), box);
  const paint = async () => { const my = ++turn; blob = null; [sv, sh].forEach(b => { b.disabled = true; });
    try { const cv = await K.cardPaint({ view: pc.view, at: t.at, stars: s, nm: t.nm, word: cut(pc.own, 40) || WORD[pc.w], stamp: pc.stamp, ink: INK() }), b = await new Promise((ok, ng) => { try { cv.toBlob(x => x ? ok(x) : ng(0), 'image/jpeg', .9); } catch(e){ ng(e); } });
      if (my !== turn) return; blob = b; url && URL.revokeObjectURL(url); url = URL.createObjectURL(b); box.innerHTML = ''; box.append(el('img', { alt: '絵はがき', src: url, on: { error: e => { if (!e.target.dataset.re){ e.target.dataset.re = 1; e.target.src = cv.toDataURL('image/jpeg', .9); } } } })); [sv, sh].forEach(x => { x.disabled = false; }); }
    catch(e){ if (my !== turn) return; box.innerHTML = ''; box.append(el('p', { text: 'この開き方では、画像にできませんでした。画面の写真(スクリーンショット)をお使いください。' })); } };
  const file = () => new File([blob], 'kaerimichi_ehagaki.jpg', { type: 'image/jpeg' }), save = () => { const a = el('a', { href: url, download: 'kaerimichi_ehagaki.jpg' }); document.body.append(a); a.click(); a.remove(); K.audio.sfx('stamp'); msg.textContent = '保存がはじまらないときは、画像を長押しして保存してください。'; };
  const can = (() => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] })); } catch(e){ return false; } })();
  const sh = el('button', { class: 'btn', 'data-t': 'share', text: '共有する', on: { click: async () => { if (!blob) return; K.audio.sfx('send'); try { await navigator.share({ files: [file()] }); } catch(e){ if (!e || e.name !== 'AbortError') save(); } } } }), sv = el('button', { class: 'btn' + (can ? ' ghost' : ''), 'data-t': 'save', text: '画像を保存', on: { click: () => blob && save() } });
  pad.append(el('div', { class: 'row' }, can ? sh : null, sv), msg);
  const row = (label, list, key) => { const w = el('div', { class: 'chips rstrip' }); pad.append(el('div', { class: 'lbl', text: label }), w); list.forEach(([v, n]) => w.append(el('button', { class: 'chip' + (pc[key] === v ? ' on' : ''), 'data-pc': key + v, text: n, on: { click: () => { pc[key] = v; if (key === 'w'){ pc.own = own.value = ''; } K.$$('.chip', w).forEach(b => b.classList.toggle('on', b.dataset.pc === key + v)); K.audio.sfx('place'); paint(); } } }))); };
  const own = el('input', { class: 'nm', type: 'text', maxlength: 40, placeholder: '自分の言葉で書く（40字まで）', value: pc.own, 'aria-label': '自分の言葉' }); let tm = 0; own.addEventListener('input', () => { pc.own = own.value; clearTimeout(tm); tm = setTimeout(paint, 500); });
  row('絵', VIEW.filter(v => v[0] === 'town' ? hasT : v[0] === 'stars' ? hasS : true), 'view'); row('ひとこと', WORD.map((x, i) => [i, x || '書かない']), 'w'); pad.append(el('div', { class: 'nmr' }, own), el('p', { class: 'note', text: 'ほかの人の名前や、だれかから聞いた話は書かないでください。ここで書いた言葉は、端末にも残しません。' }));
  const st = [1, 2, 3, 4, 5, 6, 7, 8].filter(n => K.S.eps[n] && K.S.eps[n].done); if (st.length) row('スタンプ', [[0, '押さない']].concat(st.map(n => [n, K.ST[n].name])), 'stamp'); else pc.stamp = 0;
  pad.append(el('p', { class: 'note', text: '絵はがきに入るのは、上の画像に見えているものだけです。物語で選んだことやメモは入りません。' })); K.screen(pad, true); paint();
};
K.pcReset = () => { pc = null; };
})();
