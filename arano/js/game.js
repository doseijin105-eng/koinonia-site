/* ==== 00_core.js ==== */
/* 荒野の四十年 — 土台(道具・保存・音・画面の部品)
   物語・聖書の参照先・分岐は 10_〜19_ のデータファイルにあり、ここには表示の仕組みだけを置く。 */
(function(){
'use strict';
const K = window.K40 = { VER:'1.2.0', stages:{}, data:{} };

/* ---------- 小さな道具 ---------- */
const esc = K.esc = t => String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const $ = K.$ = (s, r) => (r||document).querySelector(s);
const el = K.el = function(tag, attrs){
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs){
    const v = attrs[k]; if (v==null || v===false) continue;
    if (k==='class') n.className = v;
    else if (k==='text'){ if (typeof v==='string' && K.EMO && K.EMO.test(v)) n.innerHTML = K.emo(esc(v)); else n.textContent = v; }
    else if (k==='html') n.innerHTML = K.emo ? K.emo(v) : v;
    else if (k==='style') n.style.cssText = v;
    else if (k.slice(0,2)==='on') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v===true ? '' : v);
  }
  for (let i=2;i<arguments.length;i++){
    const c = arguments[i]; if (c==null || c===false) continue;
    if (Array.isArray(c)) c.forEach(x => x!=null && x!==false && n.append(x));
    else n.append(c);
  }
  return n;
};
K.fast = false;                                   // 試験のときだけ待ち時間を縮める
const sleep = K.sleep = ms => new Promise(r => setTimeout(r, K.fast ? Math.min(ms,15) : ms));
const clamp = K.clamp = (v,a,b) => Math.max(a, Math.min(b, v));
K.rng = function(seed){ let s = seed>>>0 || 1; return () => (s = (s*1664525 + 1013904223)>>>0) / 4294967296; };
K.shuffle = function(arr, seed){ const a = arr.slice(), r = K.rng(seed||7); for (let i=a.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
K.A = function(name){                             // 画像・曲の場所(1枚版では埋め込みデータ)
  const m = window.K40A; if (m && m[name]) return m[name];
  return name.indexOf('bgm_')===0 ? 'bgm/'+name+'.mp3' : 'img/'+name+'.webp';
};

/* ---------- 保存 ---------- */
const KEY = 'k40_save_v1';
K.fresh = () => ({ v:1, set:{fs:1, snd:true, motion:true, save:true}, round:1, intro:false,
  st:{}, frag:{}, cards:{}, told:{}, tells:[], study:{}, last:null, seenAbout:false,
  /* v1.1.0: 寄り道・文様・今日の分・青いひも・宿営・見たもののしるし */
  side:{}, gl:{g:{}, ok:{}}, day:{n:0, last:'', weak:[], seen:{}}, cord:[], camp:{}, saw:{}, t:0, vis:0,
  /* v1.2.0: 手ならいと、はじめての遊び方を見たしるし */
  tut:{how:{}} });
K.now = () => new Date();
K.today = () => { const d = K.now(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
K.S = K.fresh();
K.T = false;                                      // 研修・語り継ぎ中(ひとり用の履歴は見せず、保存もしない)
let solo = null;
function store(){ try { return window.localStorage; } catch(e){ return null; } }
K.load = function(){
  const st = store(); if (!st) return;
  try { const raw = st.getItem(KEY); if (raw){ const o = JSON.parse(raw); if (o && o.v===1) K.S = Object.assign(K.fresh(), o, {set:Object.assign(K.fresh().set, o.set||{})}); } } catch(e){}
};
K.save = function(){
  /* 研修・語り継ぎ中は、その場の進みぐあいは書かない。設定(保存する・しない等)だけが、一人用の記録といっしょに残る */
  const me = K.T ? solo : K.S, st = store(); if (!st || !me) return;
  try {
    if (me.set.save) st.setItem(KEY, JSON.stringify(me));
    else { st.removeItem(KEY); st.setItem(KEY+'_set', JSON.stringify(me.set)); }
  } catch(e){}
};
K.loadSet = function(){ const st = store(); if (!st) return; try { const r = st.getItem(KEY+'_set'); if (r && !st.getItem(KEY)) Object.assign(K.S.set, JSON.parse(r)); } catch(e){} };
/* 研修・語り継ぎの途中で消した時も、取っておいた一人用の記録ごと消す */
K.wipe = function(){ K.leaveT(); const set = K.S.set; K.S = K.fresh(); K.S.set = set; const st = store(); try { st && st.removeItem(KEY); } catch(e){} K.save(); };
K.enterT = function(){ if (!K.T){ solo = K.S; K.S = K.fresh(); K.S.set = solo.set; K.S.intro = true; K.T = true; } };
K.leaveT = function(){ if (K.T){ K.S = solo; solo = null; K.T = false; } };
K.applySet = function(){
  const s = K.S.set, r = document.documentElement;
  r.style.setProperty('--fs', [14.5,16,18.5,21][clamp(s.fs,0,3)]+'px');
  const rm = !s.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && s.motion!=='force');
  document.body.classList.toggle('nomotion', !!rm); document.body.classList.toggle('bigf', s.fs>=2);
  K.noMotion = !!rm;
  K.audio.sync();
};

/* ---------- 音 ---------- */
K.audio = (function(){
  let ctx = null, cur = null, curName = null, want = null, unlocked = false;
  const tags = {};
  function ac(){ if (!ctx){ const C = window.AudioContext || window.webkitAudioContext; if (C) try { ctx = new C(); } catch(e){} } return ctx; }
  function tone(f, t0, d, type, g, f2){
    const c = ac(); if (!c) return; const o = c.createOscillator(), a = c.createGain();
    o.type = type||'sine'; o.frequency.setValueAtTime(f, c.currentTime+t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime+t0+d);
    a.gain.setValueAtTime(0.0001, c.currentTime+t0); a.gain.exponentialRampToValueAtTime(g||0.08, c.currentTime+t0+0.015);
    a.gain.exponentialRampToValueAtTime(0.0001, c.currentTime+t0+d);
    o.connect(a).connect(c.destination); o.start(c.currentTime+t0); o.stop(c.currentTime+t0+d+0.05);
  }
  function noise(t0, d, g, hp, lp){
    const c = ac(); if (!c) return; const n = Math.floor(c.sampleRate*d), b = c.createBuffer(1, n, c.sampleRate), ch = b.getChannelData(0);
    for (let i=0;i<n;i++) ch[i] = (Math.random()*2-1) * (1 - i/n);
    const s = c.createBufferSource(); s.buffer = b; const a = c.createGain(); a.gain.value = g||0.05;
    const f1 = c.createBiquadFilter(); f1.type='highpass'; f1.frequency.value = hp||800;
    const f2 = c.createBiquadFilter(); f2.type='lowpass'; f2.frequency.value = lp||6000;
    s.connect(f1).connect(f2).connect(a).connect(c.destination); s.start(c.currentTime+t0);
  }
  const fxs = {
    tap(){ tone(660,0,.06,'triangle',.05); },
    pick(){ tone(520,0,.07,'triangle',.06); },
    place(){ tone(330,0,.09,'sine',.09,220); noise(0,.05,.03,1500,5000); },
    ok(){ tone(659,0,.18,'sine',.07); tone(880,.1,.22,'sine',.07); tone(1175,.22,.4,'sine',.06); },
    ng(){ tone(220,0,.16,'triangle',.07,180); },
    page(){ noise(0,.28,.05,1200,7000); },
    ring(){ tone(1319,0,.5,'sine',.05); tone(1976,.02,.6,'sine',.03); },
    tick(){ tone(990,0,.03,'square',.02); },
    sand(){ noise(0,.16,.035,2500,9000); },
    water(){ noise(0,.5,.04,600,2600); tone(700,0,.3,'sine',.02,1200); },
    star(){ tone(1568,0,.3,'sine',.05); tone(2093,.12,.5,'sine',.04); },
    big(){ tone(523,0,.3,'sine',.07); tone(659,.14,.3,'sine',.07); tone(784,.28,.3,'sine',.07); tone(1047,.42,.7,'sine',.07); }
  };
  /* 環境音: 火・風・水・虫の声(雑音から合成。曲より小さく) */
  let amb = null, ambName = null, ambWant = null;
  function mkAmb(name){
    const c = ac(); if (!c) return null; const len = 3*c.sampleRate, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i=0;i<len;i++){ const w = Math.random()*2-1; if (name==='fire'){ last = .985*last + .015*w; d[i] = last*2.2 + (Math.random()<.00035 ? w*.9 : 0); if (i>40 && Math.abs(d[i-1])>.5) d[i] += d[i-1]*.72; } else { last = .97*last + .03*w; d[i] = last*3.2; } }
    for (let i=0;i<2000;i++){ const k = i/2000; d[i] = d[i]*k + d[len-2000+i]*(1-k); }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 3-2000/c.sampleRate; const f = c.createBiquadFilter(), g = c.createGain(); g.gain.value = 0;
    f.type = name==='water' ? 'highpass' : name==='fire' ? 'highpass' : 'lowpass'; f.frequency.value = {fire:260, wind:420, water:520, sea:640, night:900}[name]||500;
    let lfo = null; if (name==='wind' || name==='sea'){ lfo = c.createOscillator(); const lg = c.createGain(); lfo.frequency.value = name==='sea' ? .13 : .07; lg.gain.value = name==='sea' ? 380 : 220; lfo.connect(lg).connect(f.frequency); lfo.start(); }
    s.connect(f).connect(g).connect(c.destination); s.start(); return {s, g, lfo};
  }
  function amb1(){ if (!unlocked) return; const on = K.S.set.snd && ambWant && !document.hidden;
    if (amb && (!on || ambName!==ambWant)){ const o = amb; amb = null; ambName = null; try { o.g.gain.linearRampToValueAtTime(0, ctx.currentTime+.6); setTimeout(() => { o.s.stop(); o.lfo && o.lfo.stop(); }, 800); } catch(e){} }
    if (on && !amb && ctx && ctx.state==='running'){ try { amb = mkAmb(ambWant); ambName = ambWant; if (amb) amb.g.gain.linearRampToValueAtTime({fire:.16, wind:.09, water:.07, sea:.1}[ambWant]||.06, ctx.currentTime+1.4); } catch(e){} } }
  /* ラッパ: 押しているあいだ鳴る */
  function horn(f){ const c = ac(); if (!c || !unlocked || !K.S.set.snd) return () => {}; const g = c.createGain(), lp = c.createBiquadFilter(), t = c.currentTime; lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2100, t+.12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.075, t+.05);
    const os = [1, 1.004, 2].map((m,i) => { const o = c.createOscillator(), a = c.createGain(); o.type = i<2 ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f*m*.97, t); o.frequency.linearRampToValueAtTime(f*m, t+.07); a.gain.value = i<2 ? .5 : .28; o.connect(a).connect(lp); o.start(); return o; }); lp.connect(g).connect(c.destination);
    return () => { const e = c.currentTime; g.gain.cancelScheduledValues(e); g.gain.setValueAtTime(g.gain.value, e); g.gain.linearRampToValueAtTime(.0001, e+.14); os.forEach(o => o.stop(e+.2)); }; }
  Object.assign(fxs, {
    weave(){ noise(0,.05,.05,300,1800); tone(140,0,.07,'triangle',.08,90); },
    stone(){ tone(150,0,.16,'sine',.16,70); noise(0,.09,.06,200,1400); },
    gold(){ [784,988,1175,1568,1976].forEach((f,i) => tone(f, i*.07, .5, 'sine', .04)); },
    whoosh(){ noise(0,.45,.04,300,2400); },
    cloud(){ tone(392,0,1.1,'sine',.05,523); tone(587,.15,1.1,'sine',.035,784); },
    rest(){ tone(523,0,.9,'sine',.05,392); tone(330,.1,1,'sine',.04); },
    knot(){ noise(0,.12,.05,900,4200); tone(440,.05,.12,'triangle',.05); },
    pluck(){ tone(440+Math.random()*220,0,.35,'triangle',.06); }
  });
  function tag(name){ if (!tags[name]){ const a = new Audio(); a.src = K.A(name); a.loop = true; a.preload = 'auto'; a.volume = 0; tags[name] = a; } return tags[name]; }
  function fade(a, to, ms, then){ const from = a.volume, t0 = performance.now(), my = a._f = (a._f||0)+1;  /* 同じ曲に新しい指示が来たら、前の消し終わりは取りやめる */ (function step(){ if (a._f!==my) return; const p = clamp((performance.now()-t0)/ms,0,1); a.volume = from + (to-from)*p; if (p<1) setTimeout(step, 40); else then && then(); })(); }
  function play(){
    if (!unlocked) return;
    const on = K.S.set.snd && want;
    if (cur && (!on || curName!==want)){ const old = cur; fade(old, 0, 500, () => old.pause()); cur = null; curName = null; }
    if (on && !cur){ const a = tag(want); cur = a; curName = want; a.volume = 0; const p = a.play(); if (p && p.catch) p.catch(()=>{}); fade(a, .5, 900); }
  }
  return {
    unlock(){ if (unlocked) return; unlocked = true; const c = ac(); if (c && c.state==='suspended') c.resume(); play(); },
    /* iPhoneでは指を離したとき(click)でないと音が始まらないことがあるので、止まっていたら始め直す */
    kick(){ if (!unlocked) return; if (ctx && ctx.state==='suspended') ctx.resume(); amb1(); if (cur && cur.paused && K.S.set.snd && !document.hidden){ const p = cur.play(); p && p.catch && p.catch(()=>{}); } },
    bgm(name){ want = name; play(); },
    sfx(n){ if (!unlocked || !K.S.set.snd) return; try { fxs[n] && fxs[n](); } catch(e){} },
    sync(){ play(); amb1(); }, amb(n){ ambWant = n||null; amb1(); }, horn,
    pauseAll(p){ amb1(); if (cur){ if (p) cur.pause(); else if (K.S.set.snd){ const q = cur.play(); q && q.catch && q.catch(()=>{}); } } }
  };
})();
document.addEventListener('pointerdown', () => K.audio.unlock(), {capture:true});
document.addEventListener('keydown', () => K.audio.unlock(), {capture:true});
document.addEventListener('click', () => setTimeout(K.audio.kick, 0)); document.addEventListener('click', () => K.audio.kick(), {capture:true});
document.addEventListener('visibilitychange', () => K.audio.pauseAll(document.hidden));

/* ---------- 光や砂の動き ---------- */
K.fx = function(canvas, kind){
  if (!kind || K.noMotion) return () => {};
  const g = canvas.getContext('2d'); let W=0, H=0, run = true, ps = [], t = 0;
  const P = { stars:{n:46}, fire:{n:38}, dust:{n:34}, dew:{n:30}, water:{n:36}, sea:{n:40}, sun:{n:16} }[kind] || {n:20};
  function size(){ const r = canvas.getBoundingClientRect(); W = canvas.width = Math.max(1, Math.round(r.width)); H = canvas.height = Math.max(1, Math.round(r.height)); }
  function mk(first){
    const r = Math.random;
    if (kind==='stars') return {x:r()*W, y:r()*H*.62, s:.6+r()*1.5, p:r()*6.28, v:.5+r()*1.6};
    if (kind==='fire')  return {x:W*.5+(r()-.5)*W*.1, y:H*.87+r()*8, vx:(r()-.5)*.3, vy:-(.35+r()*.9), s:1+r()*1.8, l:first?r():1, d:.004+r()*.008};
    if (kind==='dust')  return {x:first?r()*W:-10, y:H*.35+r()*H*.6, vx:.25+r()*.8, vy:(r()-.5)*.15, s:.8+r()*1.8, l:.25+r()*.5};
    if (kind==='dew')   return {x:r()*W, y:H*.55+r()*H*.42, s:.8+r()*1.6, p:r()*6.28, v:1+r()*2.2};
    if (kind==='water') return {x:W*.5+(r()-.5)*W*.5, y:first?H*.3+r()*H*.6:H*.3+r()*H*.15, vy:.8+r()*1.6, vx:(r()-.5)*.4, s:1+r()*1.5, l:.4+r()*.5};
    if (kind==='sea')   return {x:first?r()*W:W+10, y:H*.36+r()*H*.3, vx:-(1+r()*2.2), vy:(r()-.4)*.5, s:.8+r()*1.4, l:.3+r()*.5};
    return {x:r()*W, y:r()*H*.5, s:20+r()*60, p:r()*6.28, v:.2+r()*.4};
  }
  function frame(){
    if (!run) return; t += 1/60; g.clearRect(0,0,W,H);
    if (kind==='fire'){ const a = .16 + Math.sin(t*9)*.03 + Math.sin(t*23)*.02; const gr = g.createRadialGradient(W*.5,H*.86,4,W*.5,H*.86,W*.55); gr.addColorStop(0,'rgba(255,170,70,'+a+')'); gr.addColorStop(1,'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(0,H*.45,W,H*.55); }
    if (kind==='sea'){ const a = .1 + Math.sin(t*2.2)*.05; const gr = g.createRadialGradient(W*.5,H*.2,6,W*.5,H*.2,W*.7); gr.addColorStop(0,'rgba(255,90,50,'+a+')'); gr.addColorStop(1,'rgba(255,90,50,0)'); g.fillStyle = gr; g.fillRect(0,0,W,H*.6); }
    for (let i=0;i<ps.length;i++){ const p = ps[i];
      if (kind==='stars' || kind==='dew'){ const a = .25 + .75*Math.abs(Math.sin(t*p.v + p.p)); g.fillStyle = 'rgba(255,255,240,'+(a*(kind==='dew'?.8:.9))+')'; g.beginPath(); g.arc(p.x,p.y,p.s*(.6+a*.5),0,6.28); g.fill(); }
      else if (kind==='sun'){ const a = .04+.03*Math.sin(t*p.v+p.p); g.fillStyle = 'rgba(255,240,190,'+a+')'; g.beginPath(); g.arc(p.x,p.y,p.s,0,6.28); g.fill(); }
      else { p.x += p.vx||0; p.y += p.vy||0;
        if (kind==='fire'){ p.l -= p.d; p.x += Math.sin(t*3+i)*.25; g.fillStyle = 'rgba(255,'+Math.round(150+80*p.l)+',80,'+clamp(p.l,0,1)+')'; if (p.l<=0) ps[i] = mk(); }
        else if (kind==='dust'){ g.fillStyle = 'rgba(240,220,170,'+p.l+')'; if (p.x>W+10) ps[i] = mk(); }
        else if (kind==='water'){ g.fillStyle = 'rgba(235,250,255,'+p.l+')'; if (p.y>H*.98) ps[i] = mk(); }
        else if (kind==='sea'){ g.fillStyle = 'rgba(235,240,255,'+p.l+')'; if (p.x<-10) ps[i] = mk(); }
        g.beginPath(); g.arc(p.x,p.y,p.s,0,6.28); g.fill(); }
    }
    requestAnimationFrame(frame);
  }
  size(); for (let i=0;i<P.n;i++) ps.push(mk(true));
  const onR = () => size(); window.addEventListener('resize', onR);
  requestAnimationFrame(frame);
  return () => { run = false; window.removeEventListener('resize', onR); };
};

/* ---------- 画面 ---------- */
let stopFx = null;
K.app = () => $('#app');
/* 場面をつくる: 背景・動き・上の帯。中身は .layer に入れる */
K.screen = function(o){
  o = o || {};
  const s = el('div', {class:'screen '+(o.cls||'')});
  if (o.bg){ s.append(el('img', {class:'bg'+(o.pan===false?'':' pan'), src:K.A(o.bg), alt:'', style:o.shift?'top:-'+o.shift+'%':null})); }
  const kinds = (Array.isArray(o.fx) ? o.fx : [o.fx]).filter(Boolean), cvs = kinds.map(() => { const c = el('canvas', {class:'fx'}); s.append(c); return c; });
  if (o.bg && o.veil!==false) s.append(el('div', {class:'veil'+(o.veil==='soft'?' soft':'')}));
  if (o.top) s.append(K.top(o.top));
  const layer = el('div', {class:'layer'}); s.append(layer);
  const app = K.app(); const old = app.querySelector('.screen');
  if (stopFx){ stopFx(); stopFx = null; }
  app.querySelectorAll('.toast,.modal,.chap:not(.out)').forEach(n => n.remove());
  if (old) old.remove();
  app.append(s);
  const stops = cvs.map((c, i) => K.fx(c, kinds[i])); stopFx = () => stops.forEach(f => f());
  if (o.bgm!==undefined) K.audio.bgm(o.bgm);
  K.audio.amb(o.amb!==undefined ? o.amb : kinds.includes('fire') ? 'fire' : kinds.includes('sea') ? 'sea' : kinds.includes('water') ? 'water' : kinds.includes('dust') || kinds.includes('sun') ? 'wind' : null);
  if (K.prog && K.prog.id===K.runId && !K.T){ const w = K.prog.i/K.prog.n*100, th = el('div', {class:'thr', role:'img', 'aria-label':'この地点の進み '+K.prog.i+' / '+K.prog.n, style:'width:'+(K.prog.w||0)+'%'}); s.append(th); setTimeout(() => { th.style.width = w+'%'; }, 60); K.prog.w = w; }
  s.layer = layer; K.cur = s; K.howNow = null;
  return s;
};
K.top = function(o){
  const t = el('div', {class:'top'});
  if (o.back) t.append(el('button', {class:'ib', 'aria-label':'もどる', 'data-act':'back', onclick:() => { K.audio.sfx('tap'); o.back(); }}, el('b',{html:K.ic('back','t')}), el('span', {class:'lb', text:o.backLabel||'もどる'})));
  t.append(el('h1', {html:(o.sub?'<small>'+o.sub+'</small>':'')+o.title}));
  if (o.book) t.append(el('button', {class:'ib', 'aria-label':'旅帳をひらく', 'data-act':'book', onclick:() => { K.audio.sfx('page'); K.journal && K.journal(); }}, el('b',{html:K.ic('book','t')}), el('span', {class:'lb', text:'旅帳'})));
  if (o.how!==false && K.howOpen) t.append(el('button', {class:'ib qm', 'aria-label':'この場面の遊び方', 'data-act':'how', onclick:() => { K.audio.sfx('tap'); K.howOpen(); }}, el('b',{text:'？'})));
  t.append(el('button', {class:'ib', 'aria-label':'設定', 'data-act':'set', onclick:() => { K.audio.sfx('tap'); K.settings && K.settings(); }}, el('b',{html:K.ic('gear','t')})));
  return t;
};
/* しるし: 本文・要旨・解釈・適用・創作・推定 */
const BD = { honbun:['■','聖書本文'], yoshi:['□','本文の要旨'], kai:['▲','解釈'], teki:['●','今への適用'], sou:['☆','物語上の創作'], sui:['◇','歴史的な推定'] };
K.bd = function(k, short){ const b = BD[k]; return el('span', {class:'bd '+k, text:b[0]+' '+(short||b[1])}); };
K.bdh = (k, short) => K.bd(k, short).outerHTML;

/* ---------- 会話 ---------- */
const WHO = { cook:{n:'クック', c:'cook'}, haru:{n:'ハル'}, mio:{n:'ミオ'}, yui:{n:'ユイ'}, me:{n:'あなた(語り手)'}, nar:{n:''} };
K.say = function(lines, opt){
  opt = opt || {};
  return new Promise(res => {
    const scr = K.cur; let i = 0;
    const wrap = el('div', {class:'talk'}), face = el('div', {class:'face'}), box = el('div', {class:'box'});
    const who = el('div', {class:'who'}), txt = el('div', {class:'txt', 'aria-live':'polite'}), nx = el('div', {class:'nx', text:'▼ タップ'});
    box.append(who, txt, nx); wrap.append(face, box);
    const tap = el('button', {class:'tapall', 'aria-label':'つぎへ', 'data-act':'next'});
    const prev = el('button', {class:'ib prevb', 'data-act':'prev', text:'↑ まえのことば'});
    function show(){
      const L = lines[i], w = WHO[L.w] || WHO.nar;
      wrap.className = 'talk' + (L.w==='nar' ? ' nar' : '');
      face.innerHTML = ''; face.className = 'face' + (w.c ? ' '+w.c : '');
      let img = null;
      if (L.w==='cook') img = 'cook_'+(L.f||'calm'); else if (WHO[L.w] && L.w!=='me' && L.w!=='nar') img = 'kid_'+L.w+'_'+(L.f||'ask');
      if (img) face.append(el('img', {src:K.A(img), alt:w.n})); face.style.display = img ? '' : 'none';
      who.innerHTML = ''; if (w.n){ who.append(w.n); who.append(K.bd('sou','創作')); }
      txt.textContent = L.t; prev.style.display = i>0 ? '' : 'none';
      if (L.sfx) K.audio.sfx(L.sfx);
      if (L.on) L.on();
    }
    function next(){ K.audio.sfx('tap'); if (i < lines.length-1){ i++; show(); } else { tap.remove(); wrap.remove(); prev.remove(); res(); } }
    tap.onclick = next; prev.onclick = () => { if (i>0){ i--; show(); } };
    scr.append(tap, prev); scr.layer.append(wrap); show();
  });
};
/* クックのひとこと(しばらくして消える) */
K.into = function(n, top){                         // 紙(.sheet)の中だけを動かして見せる
  setTimeout(() => { if (!n || !n.isConnected) return; const sh = n.closest('.sheet'); if (!sh) return;
    const a = sh.getBoundingClientRect(), b = n.getBoundingClientRect(); let d = 0;
    if (top) d = b.top - a.top - 14; else if (b.bottom > a.bottom-8) d = b.bottom - a.bottom + 12; else if (b.top < a.top) d = b.top - a.top - 12;
    if (d) sh.scrollBy({top:d, behavior:K.noMotion||K.fast?'auto':'smooth'}); }, K.fast?5:70);
};
K.toast = function(text, o){
  o = o || {}; const app = K.app(); app.querySelectorAll('.toast').forEach(n => n.remove());
  const t = el('div', {class:'toast'+(o.cook?' cook':''), role:'status', html:text});
  if (o.cook) t.style.setProperty('--cookimg', 'url('+new URL(K.A('cook_'+o.cook), document.baseURI).href+')');
  app.append(t); const kill = () => t.remove(); t.onclick = kill;
  setTimeout(kill, o.ms || clamp(1800 + text.replace(/<[^>]+>/g,'').length*75, 2400, 9000));
  return t;
};
K.modal = function(build, o){
  o = o || {}; K.app().querySelectorAll('.toast').forEach(n => n.remove()); const m = el('div', {class:'modal', role:'dialog', 'aria-modal':'true'}), sh = el('div', {class:'sheet'});
  const close = () => { m.remove(); o.onClose && o.onClose(); };
  sh.append(el('button', {class:'x', 'aria-label':'とじる', 'data-act':'close', text:'×', onclick:close}));
  build(sh, close); m.append(sh); m.addEventListener('click', e => { if (e.target===m) close(); });
  K.app().append(m); return close;
};
K.btn = (label, fn, cls, act) => el('button', {class:'btn '+(cls||''), 'data-act':act||'go', onclick:e => { K.audio.sfx('tap'); fn(e); }, html:label});
/* 「つぎへ」を待つ */
K.wait = function(host, label, cls, stay){ return new Promise(r => {   // stay: 長い読みもの。上から読めるように動かさず、つづきのしるしを出す
  let m = null; const sh = host.closest ? (host.closest('.sheet')||host) : host;
  const b = K.btn(label||'つぎへ', () => { b.remove(); if (m) m.remove(); r(); }, 'wide '+(cls||'')); host.append(b);
  if (!stay){ K.into(b); return; }
  sh.scrollTop = 0; setTimeout(() => { if (!b.isConnected || sh.scrollHeight - sh.clientHeight < 40) return; m = el('div', {class:'more', 'aria-hidden':'true', text:'▼ 下につづきます'}); sh.append(m);
    const f = () => { if (sh.scrollTop + sh.clientHeight > sh.scrollHeight - 90){ m.remove(); sh.removeEventListener('scroll', f); } }; sh.addEventListener('scroll', f); f(); }, 90);
}); };

/* ---------- 聖書のらん(参照先はデータ側) ---------- */
K.ref = function(id, o){
  o = o || {}; const R = K.data.refs[id]; const n = el('div', {class:'ref', 'data-ref':id});
  if (!R){ n.textContent = id; return n; }
  n.append(el('div', {class:'place', text:'📖 '+R.b}));
  if (R.q && K.data.quoteOn){
    n.append(el('div', {}, K.bd('honbun'), el('b', {class:'small', text:R.qb||R.b})), el('q', {text:R.q}), el('div', {class:'src', text:'聖書 新改訳2017 ©2017 新日本聖書刊行会'}));
    if (R.y) n.append(el('div', {class:'small'}, K.bd('yoshi','まわりの要旨'), R.y));
  } else n.append(el('div', {}, K.bd('yoshi'), R.y));
  if (!o.plain) n.append(el('div', {class:'open', text:'ご自分の聖書をひらいて、前後もたしかめてみてください。'}));
  return n;
};
K.note = function(kind, html){ const n = el('div', {class:'note'}); n.append(K.bd(kind)); n.insertAdjacentHTML('beforeend', K.emo ? K.emo(html) : html); return n; };

/* ---------- 札を置く遊びの土台(タップでも、つまんで運んでも) ---------- */
K.placer = function(cfg){
  K.how && K.how(cfg.how||'place');
  const root = el('div', {class:'placer'}), pool = el('div', {class:'pool', 'data-pool':1});
  const chips = {}, tgs = {}, where = {}, locked = {}; let sel = null, miss = 0, finished = false, resolve;
  const done = new Promise(r => resolve = r);
  const mode = cfg.mode || 'instant';
  function chipNode(c){
    const n = el('button', {class:'chip '+(c.cls||''), 'data-chip':c.id, html:c.t + (c.sub ? '<small>'+c.sub+'</small>' : '')});
    n.addEventListener('pointerdown', e => startDrag(e, c.id));
    n.addEventListener('click', e => { if (n._dragged){ n._dragged = false; return; } tapChip(c.id); });
    return n;
  }
  function tgNode(t){
    const n = el('div', {class:'tg '+(t.slot?'slot ':'')+(t.cls||''), 'data-tg':t.id, 'data-acc':(t.accept||[]).join(','), role:'button', tabindex:0, 'aria-label':(t.label||t.id).replace(/<[^>]+>/g,'')+' にここへ置く'});
    if (t.label) n.append(el('div', {class:'tl', html:(t.num?'<i>'+t.num+'</i>':'')+t.label}));
    n.append(el('div', {class:'in'}));
    n.addEventListener('click', e => { if (e.target.closest('.chip')) return; tapTg(t.id); });
    n.addEventListener('keydown', e => { if (e.key==='Enter' || e.key===' '){ e.preventDefault(); tapTg(t.id); } });
    return n;
  }
  cfg.chips.forEach(c => { chips[c.id] = {c, n:chipNode(c)}; });
  cfg.targets.forEach(t => { t.cap = t.cap || (t.slot ? 1 : 99); t.need = t.need==null ? (t.slot ? 1 : (t.accept||[]).length) : t.need; tgs[t.id] = {t, n:tgNode(t)}; });
  if (cfg.build) cfg.build(root, id => tgs[id].n, pool);
  else { cfg.targets.forEach(t => root.append(tgs[t.id].n)); if (cfg.poolLabel) root.append(el('div', {class:'small', html:cfg.poolLabel})); root.append(pool); }
  (cfg.noShuffle ? cfg.chips : K.shuffle(cfg.chips, cfg.seed||11)).forEach(c => pool.append(chips[c.id].n));
  const strip = !cfg.build && cfg.chips.length>4 && window.matchMedia && !matchMedia('(pointer:fine)').matches || (cfg.strip && window.matchMedia && !matchMedia('(pointer:fine)').matches);
  let cap = null; if (strip){ pool.classList.add('strip'); cap = el('div', {class:'stripcap', role:'status'}); pool.before(cap); }
  let checkBtn = null;
  if (mode==='check'){ checkBtn = K.btn(cfg.checkLabel||'これでたしかめる', check, 'wide', 'check'); checkBtn.disabled = true; root.append(checkBtn); }
  function count(tid){ return Object.keys(where).filter(k => where[k]===tid).length; }
  function mark(){
    if (cap){ const n = pool.children.length; cap.textContent = n ? '手もとの札 '+n+'枚'+(n>2?'(横になぞると続きが見えます)':'') : ''; }
    root.querySelectorAll('.chip').forEach(n => n.classList.toggle('sel', n.dataset.chip===sel));
    Object.keys(tgs).forEach(id => tgs[id].n.classList.toggle('can', !!sel && count(id) < tgs[id].t.cap));
    if (checkBtn) checkBtn.disabled = !cfg.targets.every(t => count(t.id) >= t.need);
  }
  function tapChip(id){
    if (finished || locked[id]) return;
    if (where[id]){ put(id, null); K.audio.sfx('pick'); sel = null; mark(); return; }
    sel = (sel===id) ? null : id; K.audio.sfx('pick'); mark();
  }
  function tapTg(tid){ if (finished || !sel) return; const id = sel; sel = null; tryPlace(id, tid); mark(); }
  function put(id, tid){
    const n = chips[id].n;
    if (tid){ where[id] = tid; tgs[tid].n.querySelector('.in').append(n); } else { delete where[id]; pool.append(n); }
  }
  function reject(id, tid){
    miss++; const n = chips[id].n; put(id, null); n.classList.add('shake'); setTimeout(() => n.classList.remove('shake'), 450);
    K.audio.sfx('ng');
    const h = cfg.hint && cfg.hint(chips[id].c, tgs[tid].t, miss);
    K.toast(h || 'うーん、ここではないみたい。もういちど本文を見てみよう。', {cook:'think'});
    cfg.onMiss && cfg.onMiss(chips[id].c, tgs[tid].t, miss);
  }
  function tryPlace(id, tid){
    const T = tgs[tid].t;
    if (count(tid) >= T.cap){
      if (T.slot && mode==='check'){ const other = Object.keys(where).find(k => where[k]===tid && !locked[k]); if (other) put(other, null); else return; }
      else { K.toast('ここは、もういっぱいだよ。'); return; }
    }
    if (mode==='instant'){
      if ((T.accept||[]).indexOf(id) >= 0){ put(id, tid); locked[id] = true; chips[id].n.classList.add('locked'); K.audio.sfx('place'); cfg.onPlace && cfg.onPlace(chips[id].c, T); finish(); }
      else reject(id, tid);
    } else { put(id, tid); K.audio.sfx('place'); }
  }
  function check(){
    let bad = 0;
    Object.keys(where).forEach(id => { const T = tgs[where[id]].t;
      if ((T.accept||[]).indexOf(id) >= 0){ locked[id] = true; chips[id].n.classList.add('locked'); }
      else { bad++; if (bad===1) reject(id, where[id]); else { const n = chips[id].n; put(id, null); n.classList.add('shake'); setTimeout(() => n.classList.remove('shake'), 450); } } });
    mark(); if (!bad) finish(true);
  }
  function finish(force){
    if (finished) return;
    const ok = cfg.targets.every(t => Object.keys(where).filter(k => where[k]===t.id && locked[k]).length >= t.need);
    if (!ok) return;
    finished = true; if (checkBtn) checkBtn.remove(); K.audio.sfx('ok');
    root.classList.add('done'); resolve({where:Object.assign({},where), miss});
  }
  /* つまんで運ぶ */
  function startDrag(e, id){
    if (finished || locked[id] || (e.button && e.button!==0)) return;
    const n = chips[id].n, sx = e.clientX, sy = e.clientY; let g = null, moved = false;
    const mv = ev => {
      if (!moved && (Math.hypot(ev.clientX-sx, ev.clientY-sy) < 9 || (strip && !where[id] && ev.pointerType==='touch' && Math.abs(ev.clientX-sx) > Math.abs(ev.clientY-sy)))) return;
      if (!moved){ moved = true; const r = n.getBoundingClientRect(); g = n.cloneNode(true); g.classList.add('drag'); g.style.width = r.width+'px'; g._ox = sx - r.left; g._oy = sy - r.top; document.body.append(g); n.classList.add('ghost'); sel = id; mark(); }
      g.style.left = (ev.clientX - g._ox)+'px'; g.style.top = (ev.clientY - g._oy)+'px';
      const t = hit(ev.clientX, ev.clientY); Object.keys(tgs).forEach(k => tgs[k].n.classList.toggle('over', k===t));
      ev.preventDefault();
    };
    const up = ev => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!moved) return;
      n._dragged = true; setTimeout(() => { n._dragged = false; }, 60);
      g.remove(); n.classList.remove('ghost'); Object.keys(tgs).forEach(k => tgs[k].n.classList.remove('over'));
      if (ev.type==='pointercancel'){ sel = null; mark(); return; }
      const t = hit(ev.clientX, ev.clientY); sel = null;
      if (t){ if (where[id] && where[id]!==t) put(id, null); if (where[id]!==t) tryPlace(id, t); }
      else if (where[id] && inPool(ev.clientX, ev.clientY)) put(id, null);
      mark();
    };
    window.addEventListener('pointermove', mv, {passive:false}); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function hit(x, y){ let best = null; Object.keys(tgs).forEach(k => { const r = tgs[k].n.getBoundingClientRect(); if (x>=r.left-6 && x<=r.right+6 && y>=r.top-6 && y<=r.bottom+6) best = k; }); return best; }
  function inPool(x, y){ const r = pool.getBoundingClientRect(); return y>=r.top-10 && y<=r.bottom+10; }
  mark();
  return { node:root, done, pool, tg:id => tgs[id].n, chip:id => chips[id].n };
};

/* ---------- 時を映す輪 ---------- */
/* host: 絵のある枠。times: [{label}]。draw(inner, i): 輪の内側に映すもの(枠と同じ大きさの板)をつくる */
K.lens = function(host, cfg){
  const lens = el('div', {class:'lens', role:'slider', tabindex:0, 'aria-label':'時を映す輪'});
  const inn = el('div', {class:'in'}), rim = el('div', {class:'rim'}), cap = el('div', {class:'cap'});
  const board = el('div', {style:'position:absolute;left:0;top:0'});
  inn.append(board); lens.append(inn, rim, cap); host.append(lens);
  let x = cfg.x==null ? 50 : cfg.x, y = cfg.y==null ? 50 : cfg.y, ti = cfg.start||0;
  const times = cfg.times || [{label:''}];
  function place(){
    const r = host.getBoundingClientRect(); const px = r.width*x/100, py = r.height*y/100;
    lens.style.left = px+'px'; lens.style.top = py+'px';
    const lr = lens.getBoundingClientRect();
    board.style.width = r.width+'px'; board.style.height = r.height+'px';
    board.style.transform = 'translate('+(-(px - lr.width/2))+'px,'+(-(py - lr.height/2))+'px)';
    cfg.onMove && cfg.onMove(x, y, ti);
  }
  function setTime(i, quiet){
    ti = (i + times.length) % times.length; rim.style.setProperty('--rot', (ti*360/times.length)+'deg');
    cap.textContent = times[ti].label; cap.style.display = times[ti].label ? '' : 'none';
    board.innerHTML = ''; const bf = times[ti].bf||''; inn.style.webkitBackdropFilter = bf; inn.style.backdropFilter = bf; inn.dataset.t = times[ti].cls||''; cfg.draw && cfg.draw(board, ti);
    if (!quiet){ K.audio.sfx('ring'); }
    cfg.onTime && cfg.onTime(ti); cfg.onMove && cfg.onMove(x, y, ti);
  }
  function moveTo(cx, cy){ const r = host.getBoundingClientRect(); x = clamp((cx - r.left)/r.width*100, 6, 94); y = clamp((cy - r.top)/r.height*100, 8, 92); place(); }
  let dragging = false;
  lens.addEventListener('pointerdown', e => { dragging = true; try { lens.setPointerCapture(e.pointerId); } catch(_){} e.preventDefault(); });
  lens.addEventListener('pointermove', e => { if (dragging) moveTo(e.clientX, e.clientY); });
  const end = () => { dragging = false; cfg.onDrop && cfg.onDrop(x, y, ti); };
  lens.addEventListener('pointerup', end); lens.addEventListener('pointercancel', end);
  lens.addEventListener('keydown', e => { const d = {ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key]; if (d){ x = clamp(x+d[0],6,94); y = clamp(y+d[1],8,92); place(); cfg.onDrop && cfg.onDrop(x,y,ti); e.preventDefault(); } if (e.key==='Enter' || e.key===' '){ setTime(ti+1); e.preventDefault(); } });
  if (cfg.tapMove !== false) host.addEventListener('click', e => { if (e.target.closest('.lens,.hot,button')) return; moveTo(e.clientX, e.clientY); cfg.onDrop && cfg.onDrop(x, y, ti); });
  const onR = () => place(); window.addEventListener('resize', onR); const ro = window.ResizeObserver ? new ResizeObserver(onR) : null; if (ro) ro.observe(host); host.classList.add('lhost');
  setTime(ti, true); setTimeout(place, 0); setTimeout(place, 300);
  const api = { node:lens, setTime, next:() => setTime(ti+1), prev:() => setTime(ti-1), time:() => ti, pos:() => [x,y], moveTo:(px,py) => { x = px; y = py; place(); cfg.onDrop && cfg.onDrop(x,y,ti); }, place, kill:() => { window.removeEventListener('resize', onR); if (ro) ro.disconnect(); lens.remove(); } };
  return api;
};
/* 輪を回すための帯(◀ いまの時 ▶) */
K.lensBar = function(lens, o){
  o = o || {}; const now = el('div', {class:'now'});
  const bar = el('div', {class:'lensbar'},
    el('button', {class:'ib', 'data-act':'ringprev', 'aria-label':'輪を左に回す', onclick:() => { lens.prev(); upd(); }}, el('b',{text:'⟲'})),
    now,
    el('button', {class:'ib', 'data-act':'ringnext', 'aria-label':'輪を右に回す', onclick:() => { lens.next(); upd(); }}, el('b',{text:'⟳'})));
  function upd(){ now.textContent = (o.label ? o.label(lens.time()) : ''); }
  bar.upd = upd; upd(); return bar;
};

/* ---------- 輪あわせ(記念の絵札を元どおりに) ---------- */
K.align = function(host, img, seed){
  K.how && K.how('align');
  return new Promise(res => {
    const r = K.rng(seed||3); const ang = [0,0,0].map(() => (1+Math.floor(r()*5))*60);
    const box = el('div', {class:'align', role:'group', 'aria-label':'三つの輪を回して絵を合わせる'}); const rg = [];
    for (let i=0;i<3;i++){ const d = el('div', {class:'rg r'+i, style:'background-image:url('+img+')'}); rg.push(d); box.append(d); }
    box.append(el('div', {class:'seam'}));
    const names = ['外の輪','中の輪','まんなか'];
    const btns = el('div', {class:'btns'});
    function upd(){ rg.forEach((d,i) => d.style.transform = 'rotate('+ang[i]+'deg)'); }
    function turn(i){ if (box.classList.contains('done')) return; ang[i] += 60; K.audio.sfx('tick'); upd();
      if (ang.every(a => a%360===0)){ box.classList.add('done'); K.audio.sfx('big'); setTimeout(res, K.fast?10:900); } }
    box.addEventListener('click', e => { const b = box.getBoundingClientRect(); const d = Math.hypot(e.clientX-(b.left+b.width/2), e.clientY-(b.top+b.height/2))/(b.width/2); turn(d>.68 ? 0 : d>.38 ? 1 : 2); });
    names.forEach((n,i) => btns.append(el('button', {class:'btn sub', 'data-act':'turn'+i, text:n+'を回す', onclick:() => turn(i)})));
    host.append(box, btns); upd();
  });
};

/* ---------- 砂を払う ---------- */
K.scratch = function(host, imgSrc, o){
  o = o || {};
  if (!o.paper && K.how) K.how('sand');
  return new Promise(res => {
    const box = el('div', {class:'scratch'}), im = el('img', {src:imgSrc, alt:''}), cv = el('canvas');
    if (o.pos) im.style.objectPosition = o.pos;
    box.append(im, cv); host.append(box);
    const G = 8, cells = new Array(G*G).fill(0); let cleared = 0, fin = false, g, W, H;
    function init(){ const r = box.getBoundingClientRect(); W = cv.width = Math.round(r.width); H = cv.height = Math.round(r.height); g = cv.getContext('2d');
      g.fillStyle = o.paper ? '#f7eed6' : '#d8c296'; g.fillRect(0,0,W,H); const rr = K.rng(5);
      for (let i=0;i<(o.paper?160:900);i++){ g.fillStyle = 'rgba('+(150+rr()*70|0)+','+(125+rr()*60|0)+','+(80+rr()*50|0)+',.5)'; g.fillRect(rr()*W, rr()*H, 1+rr()*2.5, 1+rr()*2.5); }
      g.fillStyle = '#4a3726'; g.textAlign = 'center'; g.font = o.paper ? '600 17px serif' : '700 15px sans-serif'; g.fillText(o.label||'指でこすって、砂を払おう', W/2, H/2-(o.label2?8:0)); if (o.label2){ g.font = '12px sans-serif'; g.fillStyle = '#8a7350'; g.fillText(o.label2, W/2, H/2+22); } }
    function rub(cx, cy){ if (fin) return; if (!g) init(); const r = box.getBoundingClientRect(); const x = cx - r.left, y = cy - r.top;
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, Math.max(20, W*.085), 0, 6.28); g.fill(); g.globalCompositeOperation = 'source-over';
      const gx = clamp(Math.floor(x/W*G),0,G-1), gy = clamp(Math.floor(y/H*G),0,G-1);
      [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(d => { const a = gx+d[0], b = gy+d[1]; if (a>=0&&a<G&&b>=0&&b<G&&!cells[b*G+a]){ cells[b*G+a] = 1; cleared++; } });
      if (Math.random()<.2) K.audio.sfx('sand');
      if (cleared > G*G*.5) finish(); }
    function finish(){ if (fin) return; fin = true; cv.style.transition = 'opacity .6s'; cv.style.opacity = 0; K.audio.sfx('ok'); btn.remove(); setTimeout(() => res(box), K.fast?10:650); }
    let down = false;
    cv.addEventListener('pointerdown', e => { down = true; rub(e.clientX, e.clientY); e.preventDefault(); });
    cv.addEventListener('pointermove', e => { if (down) rub(e.clientX, e.clientY); });
    window.addEventListener('pointerup', () => { down = false; });
    const btn = el('button', {class:'btn sub wide', 'data-act':'brush', text:o.btn||'🖌 はけで払う(タップでも払えます)', 'data-bot':'brush', onclick:() => { const r = box.getBoundingClientRect(); for (let k=0;k<14;k++) rub(r.left + Math.random()*r.width, r.top + Math.random()*r.height); }});
    host.append(btn); setTimeout(() => { if (!g) init(); }, 30);
  });
};
})();

/* ==== 10_refs.js ==== */
/* 聖書の参照先。
   b = 箇所、y = 要旨(このゲームのことばでまとめたもの。聖書本文ではありません)、
   q = 聖書 新改訳2017 の本文(照合できた節だけに入れる。v は照合の元)。
   本文を足すときは、紙の聖書と照らしてから q を書き、資料「聖書箇所一覧」の照合表も直してください。 */
(function(){
const K = window.K40;
K.data.quoteOn = true;      // false にすると、すべて「箇所と要旨」だけの表示になる
K.data.refs = {
 /* ---- マナ(出エジプト記16章) ---- */
 ex16_2_3:{b:'出エジプト記 16章2〜3節', y:'荒野に入ると、全会衆はモーセとアロンに不平を言った。エジプトで肉鍋のそばに座り、パンを満ち足りるまで食べていたころに死んでいたらよかった。この荒野で、全集団を飢え死にさせるつもりか、と。'},
 ex16_4_5:{b:'出エジプト記 16章4〜5節', y:'主はモーセに言われた。天からパンを降らせる。民は毎日外に出て、その日の分を集める。主のおしえに従って歩むかどうかを試みるためである。六日目に持ち帰ったものを整えると、日ごとに集める分の二倍になる。'},
 ex16_13_15:{b:'出エジプト記 16章13〜15節', y:'朝、宿営のまわりに露が降りた。露が上がると、荒野の面に、霜のように細かいものがあった。人々は「これは何だろう」と言い合った。モーセは、主が食物として与えてくださったパンだと告げた。'},
 ex16_16_18:{b:'出エジプト記 16章16〜18節', y:'めいめい自分の食べる分に応じ、天幕にいる人数に従って、一人当たり一オメルずつ集めるよう命じられた。多く集めた人も少なく集めた人もいたが、量ってみると、多く集めた人に余ることはなく、少なく集めた人に足りないこともなかった。'},
 ex16_19_20:{b:'出エジプト記 16章19〜20節', y:'モーセは、だれもそれを朝まで残しておいてはならない、と言った。しかし聞き従わず、朝まで残しておいた人たちがいた。それには虫がわき、臭くなった。モーセは彼らに向かって怒った。'},
 ex16_21:{b:'出エジプト記 16章21節', y:'人々は朝ごとに、それぞれ食べる分だけを集めた。日が高くなると、それは溶けた。'},
 ex16_22_24:{b:'出エジプト記 16章22〜24節', y:'六日目には二倍、一人当たり二オメルずつ集めた。モーセは告げた。明日は全き休みの日、主の聖なる安息である。焼きたいものは焼き、煮たいものは煮て、残ったものは朝まで取っておきなさい。そのとおりにすると、それは臭くならず、虫もわかなかった。'},
 ex16_25_30:{b:'出エジプト記 16章25〜30節', y:'七日目、モーセは言った。今日は主の安息だから、野には見つからない。それでも集めに出た人たちがいたが、何も見つからなかった。主は言われた。主があなたがたに安息を与えたのだ。だから六日目に二日分のパンを与えている。民は七日目に休んだ。'},
 ex16_31_35:{b:'出エジプト記 16章31〜35節', y:'イスラエルの家はそれをマナと名づけた。コエンドロの種のように白く、蜜を入れた薄焼きパンのような味がした。一オメル分を壺に入れ、子孫のために保存するよう命じられた。荒野で食べさせたパンを、後の世代が見ることができるためである。人々は四十年の間、マナを食べた。'},
 /* ---- 海辺(出エジプト記14〜15章) ---- */
 ex14_10_12:{b:'出エジプト記 14章10〜12節', y:'ファラオの軍勢が近づくと、イスラエルの子らは非常に恐れて、主に向かって叫んだ。そしてモーセに言った。エジプトに墓がないから、荒野で死なせるために連れて来たのか。荒野で死ぬより、エジプトに仕えるほうがよかった、と。'},
 ex14_13_14:{b:'出エジプト記 14章13〜14節', y:'モーセは民に言った。恐れずにしっかり立って、今日、主があなたがたのために行われる救いを見なさい。戦われるのは主である。あなたがたは静まっていなさい、と。'},
 ex14_19_20:{b:'出エジプト記 14章19〜20節', y:'民の前を進んでいた神の使いと雲の柱が、うしろに移り、エジプトの陣営とイスラエルの陣営の間に立った。一晩中、一方が他方に近づくことはなかった。'},
 ex14_21_22:{b:'出エジプト記 14章21〜22節', y:'モーセが手を海に向けて伸ばすと、主は一晩中、強い東風で海を押し戻し、海を乾いた地とされた。水は分かれ、イスラエルの子らは海の真ん中の乾いた地を進んだ。水は右と左で壁になった。'},
 ex14_26_31:{b:'出エジプト記 14章26〜31節', y:'夜明けに海は元に戻り、追って来た軍勢をおおった。イスラエルは、主がエジプトに行われた大いなる御力を見た。民は主を恐れ、主とそのしもべモーセを信じた。'},
 ex15_1_2:{b:'出エジプト記 15章1〜2節', y:'そのとき、モーセとイスラエルの子らは、主に向かって歌った。主は私の力、ほめ歌、私の救いとなられた、と。'},
 ex15_20_21:{b:'出エジプト記 15章20〜21節', y:'アロンの姉、女預言者ミリアムがタンバリンを手に取ると、女たちもみなタンバリンを持ち、踊りながら続いた。ミリアムは人々に応えて、主に向かって歌え、と歌った。'},
 ex15_22_24:{b:'出エジプト記 15章22〜24節', y:'海を離れて三日、荒野を歩いても水が見つからなかった。マラの水は苦くて飲めず、民は「何を飲んだらよいのか」とモーセに不平を言った。歌のすぐあとの出来事である。'},
 /* ---- 長い列(出エジプト記18章) ---- */
 ex18_13_16:{b:'出エジプト記 18章13〜16節', y:'翌日、モーセは民をさばくために座に着いた。民は朝から夕方まで、モーセのまわりに立っていた。しゅうとがわけを尋ねると、モーセは答えた。民は神のみこころを求めて私のところに来る。私は双方の間をさばき、神の掟とおしえを知らせるのだ、と。'},
 ex18_17_18:{b:'出エジプト記 18章17〜18節', y:'しゅうとは言った。あなたのしていることは良くない。あなたも、あなたとともにいるこの民も、きっと疲れ果ててしまう。このことは荷が重すぎて、あなた一人ではできない。'},
 ex18_19_20:{b:'出エジプト記 18章19〜20節', y:'助言その一。あなたは民に代わって神の前にいて、事件を神のところに持って行きなさい。掟とおしえをもって彼らに教え、歩むべき道と、なすべきわざを知らせなさい。'},
 ex18_21_22:{b:'出エジプト記 18章21〜22節', y:'助言その二。民全体の中から、神を恐れる、力のある人たち、不正の利を憎む誠実な人たちを見つけ、千人の長、百人の長、五十人の長、十人の長として立てなさい。いつもは彼らが民をさばく。大きな事件はあなたのところに持って来させ、小さな事件は彼ら自身がさばく。'},
 ex18_23:{b:'出エジプト記 18章23節', y:'もしあなたがこのことを行い、神があなたにそのように命じるなら、あなたも立ち続けることができ、この民もみな、平安のうちに自分のところに帰ることができる。'},
 ex18_24_27:{b:'出エジプト記 18章24〜27節', y:'モーセはしゅうとの言うことを聞き入れ、言われたとおりにした。力のある人たちを選んで民のかしらとし、難しい事件はモーセのところに持って来させ、小さな事件はみな彼ら自身でさばかせた。モーセはしゅうとを見送り、彼は自分の国へ帰って行った。'},
 dt1_9_18:{b:'申命記 1章9〜18節', y:'四十年目に、モーセはこの出来事を振り返って語った。私ひとりであなたがたを負うことはできない、と言ったこと。部族ごとに、知恵があり、判断力があり、経験のある人たちを出させたこと。身分の低い人にも高い人にも同じように聞くよう命じたこと。さばきは神のものだからである。'},
 nm11_14_17:{b:'民数記 11章14〜17節', y:'モーセは主に訴えた。私ひとりでこの民全体を負うことはできません。私には重すぎます。主は、長老たちのうちから七十人を集めるよう命じ、民の重荷をともに負わせる、と言われた。'},
 /* ---- ぶどうの房(民数記13〜14章) ---- */
 nm13_1_20:{b:'民数記 13章1〜3節・17〜20節', y:'主はモーセに言われた。わたしがイスラエルの子らに与えようとしているカナンの地を偵察させよ。モーセは部族ごとにかしらを一人ずつ遣わし、その地と、住む民と、町々と、土の様子を見て、その地の果物を取って来るよう命じた。'},
 nm13_21_25:{b:'民数記 13章21〜25節', y:'彼らはエシュコルの谷で、ぶどうが一房ついた枝を切り取り、二人で棒で担いだ。ざくろやいちじくも取った。四十日の終わりに、偵察から戻って来た。'},
 nm13_26_29:{b:'民数記 13章26〜29節', y:'彼らは報告した。あなたがお遣わしになった地に行きました。そこには確かに乳と蜜が流れています。これがその果物です。ただ、その地に住む民は力が強く、町々は城壁があって非常に大きい。アナクの子孫も見ました。'},
 nm13_30:{b:'民数記 13章30節', y:'カレブはモーセの前で民を静めて言った。ぜひとも上って行って、そこを占領しましょう。必ず打ち勝つことができます。'},
 nm13_31_33:{b:'民数記 13章31〜33節', y:'ともに上って行った者たちは言った。あの民のところには攻め上れない。私たちより強い。彼らはその地について悪いうわさを広めた。そこは住む者を食い尽くす地だ。私たちの目には自分がバッタのように見えたし、彼らの目にもそう見えただろう、と。'},
 nm14_1_4:{b:'民数記 14章1〜4節', y:'全会衆は大声をあげて叫び、民はその夜、泣き明かした。モーセとアロンに不平を言い、かしらを一人立ててエジプトに帰ろう、と言い合った。'},
 nm14_5_10:{b:'民数記 14章5〜10節', y:'モーセとアロンは全集会の前でひれ伏した。ヨシュアとカレブは衣を引き裂いて言った。私たちが巡り歩いた地は、すばらしく良い地だ。主が私たちを喜んでおられるなら、あの地に導き入れてくださる。主に背いてはならない。主が私たちとともにおられる。恐れてはならない。しかし全会衆は、二人を石で打ち殺そうと言い出した。そのとき、主の栄光が現れた。'},
 nm14_11_19:{b:'民数記 14章11〜19節', y:'主は言われた。この民はいつまでわたしを侮るのか。モーセは、主の御名が国々の間でどう語られるかを思い、怒るのに遅く恵み豊かな主ご自身のことばに訴えて願った。どうかこの民の咎を、あなたの大きな恵みによって赦してください、と。'},
 nm14_20_35:{b:'民数記 14章20〜35節', y:'主は言われた。あなたのことばどおりに、わたしは赦す。しかし、主の栄光としるしを見ながら聞き従わなかった者たちは、約束の地を見ることがない。偵察した四十日の一日を一年と数え、四十年の間、荒野にとどまる。カレブとヨシュアは別である。子どもたちは、その地を知るようになる。'},
 nm14_39_45:{b:'民数記 14章39〜45節', y:'民はひどく嘆き悲しみ、翌朝早く、今度は上って行こうとした。モーセは、主があなたがたのうちにおられないのだから上ってはならない、と止めたが、彼らはかまわず山に登り、打ち負かされた。'},
 /* ---- 二度の岩(出エジプト記17章・民数記20章) ---- */
 ex17_1_4:{b:'出エジプト記 17章1〜4節', y:'レフィディムに宿営したが、民の飲む水がなかった。民はモーセと争い、水を与えよと言った。モーセは、なぜ私と争うのか、なぜ主を試みるのか、と答え、主に叫んだ。この民をどうすればよいのでしょう。今にも私を石で打ち殺そうとしています。'},
 ex17_5_6:{b:'出エジプト記 17章5〜6節', y:'主は言われた。民の前を通り、イスラエルの長老たちを何人か連れ、ナイル川を打ったあの杖を手に取って行け。わたしはホレブの岩の上で、あなたの前に立つ。その岩を打て。岩から水が出て、民はそれを飲む。モーセは長老たちの目の前で、そのとおりに行った。'},
 ex17_7:{b:'出エジプト記 17章7節', y:'その場所はマサ(試み)、またメリバ(争い)と名づけられた。イスラエルの子らが争い、「主は私たちの中におられるのか、おられないのか」と言って主を試みたからである。'},
 nm20_1_5:{b:'民数記 20章1〜5節', y:'第一の月、会衆はツィンの荒野に入り、民はカデシュにとどまった。ミリアムはそこで死んで葬られた。会衆のための水がなく、彼らはモーセとアロンに逆らって集まり、なぜ私たちをこの荒野に連れて来たのか、と争った。'},
 nm20_6_8:{b:'民数記 20章6〜8節', y:'モーセとアロンは会見の天幕の入り口に行き、ひれ伏した。主の栄光が現れ、主は言われた。杖を取れ。あなたと兄弟アロンは会衆を集めよ。彼らの目の前で岩に命じれば、岩は水を出す。'},
 nm20_9_11:{b:'民数記 20章9〜11節', y:'モーセは命じられたとおり主の前から杖を取り、会衆を岩の前に集めて言った。逆らう者たちよ、聞け。この岩から、われわれがあなたがたのために水を出さなければならないのか。モーセは手を上げ、杖で岩を二度打った。すると豊かな水が湧き出て、会衆も家畜も飲んだ。'},
 nm20_12_13:{b:'民数記 20章12〜13節', y:'主はモーセとアロンに言われた。あなたがたはわたしを信頼せず、イスラエルの子らの見ている前で、わたしが聖であることを現さなかった。だから、この集会を、わたしが与えた地に導き入れることはできない。これがメリバの水である。'},
 dt32_48_52:{b:'申命記 32章48〜52節', y:'主はモーセに言われた。ネボ山に登り、カナンの地を見よ。あなたがたはメリバの水のほとりで、わたしを聖なる者としなかった。だからあなたは、その地を遠くから見るだけで、そこに入ることはできない。'},
 ps106_32_33:{b:'詩篇 106篇32〜33節', y:'民はメリバの水のほとりで主を怒らせ、モーセは彼らのゆえに災いを受けた。そのとき彼は軽率なことを口にした、と詩篇は歌う。'},
 co10_1_4:{b:'コリント人への手紙 第一 10章1〜4節', y:'パウロは書く。先祖たちはみな雲の下にいて、海を通り、同じ霊の食べ物を食べ、同じ霊の飲み物を飲んだ。彼らについて来た霊の岩から飲んだのであり、その岩とはキリストである、と。'},
 /* ---- 川の手前(申命記8章・31章・34章) ---- */
 dt8_2_5:{b:'申命記 8章2〜5節', y:'この四十年の間、主が荒野で歩ませられたすべての道を覚えていなさい。主はあなたを苦しめて試み、心のうちにあるものを知ろうとされた。飢えさせ、だれも知らなかったマナで養い、人はパンだけで生きるのではなく、主の口から出るすべてのことばで生きることを分からせた。着物はすり切れず、足は腫れなかった。人がその子を訓練するように、主はあなたを訓練された。'},
 dt8_7_10:{b:'申命記 8章7〜10節', y:'主はあなたを良い地に導き入れようとしておられる。食べて満ち足りたとき、その良い地を与えてくださった主をほめたたえなさい。'},
 dt8_11_18:{b:'申命記 8章11〜18節', y:'気をつけなさい。食べて満ち足り、立派な家に住み、持ち物が増えるとき、心が高ぶって主を忘れないように。荒野を通らせ、岩から水を出し、マナで養ってくださった方を忘れ、「私の力がこの富を築いた」と言わないように。富を築く力を与えるのは主である。'},
 dt31_1_6:{b:'申命記 31章1〜6節', y:'モーセは全イスラエルに語った。私は今日、百二十歳で、もう出入りができない。主は私に、あなたはこのヨルダン川を渡ることはできない、と言われた。主ご自身が先立って渡って行かれる。主が告げられたとおり、ヨシュアが先立って渡る。',
   q:'強くあれ。雄々しくあれ。彼らを恐れてはならない。おののいてはならない。あなたの神、主ご自身があなたとともに進まれるからだ。主はあなたを見放さず、あなたを見捨てない。', qb:'申命記 31章6節', v:'A(2026年7月5日の週報の中心聖句と照合)'},
 dt31_7_8:{b:'申命記 31章7〜8節', y:'モーセはヨシュアを呼び、全イスラエルの目の前で言った。強くあれ。雄々しくあれ。主が先祖たちに誓われた地に、この民とともに入り、それを受け継がせるのはあなただ。主ご自身があなたに先立って進まれる。主があなたとともにおられ、あなたを見放さず、見捨てない。恐れてはならない。'},
 dt31_9_13:{b:'申命記 31章9〜13節', y:'モーセはこのみおしえを書き記し、祭司たちと長老たちに渡した。七年の終わりごとに、男も女も子どもも、町にいる寄留者も集めて、これを読み聞かせる。まだ知らない子どもたちも聞いて、主を恐れることを学ぶためである。'},
 dt34_1_4:{b:'申命記 34章1〜4節', y:'モーセはモアブの草原からネボ山、エリコに向かい合うピスガの頂に登った。主は彼に全地方を見せられた。ギルアデをダンまで、ナフタリの全土、エフライムとマナセの地、ユダの全土を西の海まで、ネゲブと、なつめやしの町エリコの平地をツォアルまで。主は言われた。これが、わたしが先祖に誓った地である。あなたの目に見せたが、あなたがそこへ渡って行くことはできない。'},
 dt34_5_8:{b:'申命記 34章5〜8節', y:'主のしもべモーセは、主の命によってモアブの地で死んだ。主は彼を葬られたが、今日に至るまで、その墓を知る者はいない。モーセは死んだとき百二十歳で、目はかすまず、気力も衰えていなかった。イスラエルの子らは三十日間、泣き悲しんだ。'},
 dt34_9_12:{b:'申命記 34章9〜12節', y:'ヌンの子ヨシュアは、知恵の霊に満たされていた。モーセがかつて彼の上に手を置いたからである。イスラエルの子らは彼に聞き従った。モーセのような預言者は、もう再びイスラエルには起こらなかった。彼は、主が顔と顔を合わせて選び出された人であった。'},
 nm27_15_23:{b:'民数記 27章15〜23節', y:'モーセは主に願った。主の会衆が、羊飼いのいない羊の群れのようにならないよう、会衆の上に一人を立ててください。主は言われた。霊の宿る人、ヌンの子ヨシュアを連れて来て、彼の上に手を置け。モーセは祭司エルアザルと全会衆の前で、そのとおりにした。'},
 /* ---- 語り継ぐこと・新約から ---- */
 dt6_20_25:{b:'申命記 6章20〜25節', y:'後になって、あなたの息子が「この掟や定めは何ですか」と尋ねるとき、こう答えなさい。私たちはエジプトでファラオの奴隷だったが、主が力強い御手で導き出してくださった、と。'},
 ex12_26_27:{b:'出エジプト記 12章26〜27節', y:'あなたがたの子どもたちが「この儀式には、どういう意味があるのですか」と尋ねるとき、主の過越のいけにえだ、と答えなさい。'},
 jos4_6_7:{b:'ヨシュア記 4章6〜7節', y:'後になって子どもたちが「この石は何ですか」と尋ねるとき、ヨルダン川の水が主の契約の箱の前でせき止められたことを語りなさい。この石は、イスラエルの子らにとって永久の記念となる。'},
 jos1_1_9:{b:'ヨシュア記 1章1〜9節', y:'モーセの死後、主はヨシュアに言われた。わたしはモーセとともにいたように、あなたとともにいる。あなたを見放さず、見捨てない。強くあれ。雄々しくあれ。'},
 jos5_12:{b:'ヨシュア記 5章12節', y:'民がその地の産物を食べた翌日から、マナはやんだ。'},
 ps78_1_8:{b:'詩篇 78篇1〜8節', y:'私たちが聞いて知り、先祖が語ってくれたことを、子孫に隠さず、後の世代に語り告げよう。主の誉れと力、主が行われた不思議なみわざを。彼らが神に信頼を置き、神のみわざを忘れず、先祖たちのように強情で逆らう世代とならないためである。'},
 ps78_17_39:{b:'詩篇 78篇17〜39節', y:'彼らはなおも罪を重ね、神は荒野で食卓を整えることができるのか、と言った。それでも神は天の戸を開き、マナを降らせて食べさせた。神はあわれみ深く、咎を赦して滅ぼさず、彼らが肉にすぎないことを覚えておられた。'},
 co10_6_13:{b:'コリント人への手紙 第一 10章6〜13節', y:'これらのことは、私たちを戒める実例として起こった。立っていると思う者は、倒れないように気をつけなさい。神は真実な方である。耐えられない試練にあわせることはなさらず、試練とともに脱出の道も備えてくださる。'},
 heb3_1_6:{b:'ヘブル人への手紙 3章1〜6節', y:'モーセは神の家全体の中で、しもべとして忠実であった。キリストは御子として、神の家を治めることに忠実である。'},
 heb3_7_4_11:{b:'ヘブル人への手紙 3章7節〜4章11節', y:'今日、御声を聞くなら、荒野での試みの日のように心を頑なにしてはならない。「今日」と言われている間、日々互いに励まし合いなさい。神の安息に入る約束は、まだ残っている。同じ不従順の例にならって落ちる者がないように、この安息に入るよう努めよう。'},
 jn6_31_35:{b:'ヨハネの福音書 6章31〜35節', y:'人々は、先祖は荒野でマナを食べた、と言った。イエスは言われた。天からのまことのパンを与えてくださるのは、わたしの父である。わたしがいのちのパンである。'},
 mt4_1_4:{b:'マタイの福音書 4章1〜4節', y:'荒野で試みを受けたイエスは、石をパンに変えよと誘われたとき、申命記8章3節のことばで答えられた。人はパンだけで生きるのではない、と。'},
 mt6_11:{b:'マタイの福音書 6章11節', y:'イエスが教えた祈りには、私たちの日ごとの糧を今日お与えください、という願いがある。'},
 co2_8_13_15:{b:'コリント人への手紙 第二 8章13〜15節', y:'パウロはマナの出来事を引いて、いま余っている人が足りない人を補い、互いに等しくなるように、と勧めた。'},
 /* ---- 解説の年表と人物(v1.2.0で追加) ---- */
 ex7_7:{b:'出エジプト記 7章7節', y:'ファラオに語ったとき、モーセは八十歳、アロンは八十三歳だった。'},
 ex12_31_39:{b:'出エジプト記 12章31〜39節', y:'その夜、ファラオはモーセとアロンを呼び、民に出て行くように言った。民は、パン種の入っていない生地のまま、急いでエジプトを出た。'},
 ex16_1:{b:'出エジプト記 16章1節', y:'民は、エジプトを出た次の月、第二の月の十五日に、エリムとシナイの間にあるシンの荒野に入った。'},
 ex19_1_2:{b:'出エジプト記 19章1〜2節', y:'エジプトを出て第三の月に、民はシナイの荒野に入り、山を前にして宿営した。'},
 nm10_11_13:{b:'民数記 10章11〜13節', y:'二年目の第二の月の二十日に、雲があかしの幕屋から離れて上り、民はシナイの荒野を出発した。'},
 nm13_16:{b:'民数記 13章16節', y:'モーセは、ヌンの子ホセアをヨシュアと名づけた。'},
 nm33_38_39:{b:'民数記 33章38〜39節', y:'祭司アロンは主の命によってホル山に登り、そこで死んだ。エジプトを出てから四十年目の、第五の月の一日のことで、百二十三歳だった。'},
 dt1_3:{b:'申命記 1章3節', y:'四十年目の第十一の月の一日に、モーセは、主が命じられたすべてのことをイスラエルの子らに告げた。'},
 dt1_46:{b:'申命記 1章46節', y:'民は、長い間カデシュにとどまった。'},
 dt2_14:{b:'申命記 2章14節', y:'カデシュ・バルネアを出てからゼレデの谷を渡るまで、三十八年かかった。その間に、戦いに出る世代は宿営の中から絶えた。'},
 jos3_14_17:{b:'ヨシュア記 3章14〜17節', y:'契約の箱を担ぐ祭司たちの足が水ぎわに入ると、川の水がせき止められ、民はエリコに面したところを渡った。祭司たちは、民がみな渡り終えるまで、川の真ん中の乾いた地に立っていた。'},
 /* ---- 寄り道・文様・宿営(v1.1.0で追加) ---- */
 ex13_21_22:{b:'出エジプト記 13章21〜22節', y:'主は、昼は雲の柱、夜は火の柱の中にいて、民の前を進まれた。昼も夜も進んで行けるように、道を導き、照らすためである。昼の雲の柱も、夜の火の柱も、民の前から離れることはなかった。'},
 ex17_8_13:{b:'出エジプト記 17章8〜13節', y:'アマレクがレフィディムに来て、イスラエルと戦った。モーセは神の杖を持って丘の頂に立った。モーセが手を上げている間はイスラエルが優勢になり、手を下ろすとアマレクが優勢になった。手が重くなると、アロンとフルは石を置いてモーセを座らせ、両側から手を支えた。両手は、日が沈むまでしっかり上げられていた。'},
 ex17_14_16:{b:'出エジプト記 17章14〜16節', y:'主はモーセに、このことを書き記し、ヨシュアに読んで聞かせるよう命じられた。モーセは祭壇を築き、「主はわが旗」という意味の名をつけた。'},
 nm9_15_23:{b:'民数記 9章15〜23節', y:'幕屋を建てた日から、雲が幕屋をおおい、夜には火のように見えた。雲が上ると民は旅立ち、雲がとどまると、そこに宿営した。夕方から朝までのことも、二日のことも、ひと月のことも、一年のこともあった。主の命によって宿営し、主の命によって旅立った。'},
 nm10_1_10:{b:'民数記 10章1〜10節', y:'主はモーセに、銀のラッパを二本作り、会衆を集める時と、宿営を出発させる時に使うよう命じられた。二本とも長く吹けば全会衆が、一本だけなら、かしらである族長たちが集まる。短く吹くと東側の宿営が、二度目に短く吹くと南側の宿営が出発する。集会を召集する時は、長く吹き、短くは吹かない。吹くのは、祭司であるアロンの子らである。'},
 nm15_37_41:{b:'民数記 15章37〜41節', y:'主は、衣服の裾の隅に房を作り、その房に青いひもを付けるよう命じられた。それを見て、主のすべての命令を思い起こし、行うためである。'},
 dt1_10:{b:'申命記 1章10節', y:'モーセは民に語った。あなたがたの神、主があなたがたをふやされたので、いまや、あなたがたは空の星のように多い、と。'}
};
})();

/* ==== 11_finale_data.js ==== */
/* 最終章「焚き火の語り」のデータ。
   六つの記念品(創作の絵札)・語り出し・つなぎ・結び・二十の問い・語り落とした記憶での補い・最後のページ。
   子どもとクックのせりふ、記念品は、すべて物語上の創作です。聖書本文の出来事は変えていません。 */
(function(){
const K = window.K40, D = K.data;
D.cards = {
 A:{n:'貝殻', place:'海辺', img:'item_shell', bg:'bg_sea', ref:'出エジプト記 14〜15章', key:'恐れ・救い・歌',
    tell:'海を前に、うしろから軍勢が迫って、みんなはとても怖がった。主は一晩中、強い東風で海を退かせ、民は乾いた地を渡った。それから、歌が生まれた。', refs:['ex14_10_12','ex14_21_22','ex15_1_2'],
    open:'はじめに話したいのは、いちばん怖かった夜のことだよ。',
    close:'だから、この旅は歌で終わったんじゃない。歌から始まったんだ。怖かった夜を、主が朝に変えてくださった。',
    next:'こわい夜に、あなたはだれに叫ぶ？'},
 B:{n:'器', place:'マナ', img:'item_vessel', bg:'bg_manna', ref:'出エジプト記 16章', key:'日ごとの糧と、休む備え',
    tell:'朝ごとに、その日の分のパンが降った。心配して取っておいた分は傷んだ。けれど六日目には二日分が与えられ、七日目には、みんなが休んだ。', refs:['ex16_4_5','ex16_19_20','ex16_22_24'],
    open:'はじめに話したいのは、毎朝のパンのことだよ。',
    close:'だから、この旅は、毎朝のパンで続いたんだ。今日の分は、今日与えられる。',
    next:'きょうの分は、きょう受け取れた？'},
 C:{n:'杖', place:'長い列', img:'item_staff', bg:'bg_tents', ref:'出エジプト記 18章13〜27節', key:'ひとりで抱えない',
    tell:'モーセは朝から夕方まで、ひとりで民の相談を聞いていた。しゅうとの助言を聞き入れて、教え、任せ、難しいことだけを引き受けるようになった。', refs:['ex18_13_16','ex18_17_18','ex18_24_27'],
    open:'はじめに話したいのは、長い長い列のことだよ。',
    close:'だから、この旅は、ひとりの背中では続かなかったんだ。重荷は、分けて担うものだった。',
    next:'その荷物、だれといっしょに持つ？'},
 D:{n:'ぶどうの房', place:'偵察', img:'item_grapes', bg:'bg_grapes', ref:'民数記 13〜14章', key:'見たもの・判断・約束',
    tell:'偵察に行った十二人は、同じ土地と、同じぶどうの房を見た。十人は「上れない」と言い、二人は「主がともにおられる」と言った。民は泣き明かし、旅は四十年になった。', refs:['nm13_26_29','nm13_31_33','nm14_5_10','nm14_20_35'],
    open:'はじめに話したいのは、あの大きなぶどうの房のことだよ。',
    close:'だから、同じものを見ても、何を頼るかで道は分かれた。それでも主は、子どもたちをその地に入れると言われた。',
    next:'見えるものと、約束と、どっちを先に数える？'},
 E:{n:'岩の絵', place:'二度の岩', img:'item_rock', bg:'bg_rock', ref:'出エジプト記 17章1〜7節、民数記 20章1〜13節', key:'水と、リーダーの失敗',
    tell:'水がなくて民が争ったとき、岩から水が出た。それは二度あった。二度目、モーセは命じられたとおりにしなかった。それでも水は出て、民は飲んだ。モーセは、約束の地に入れなくなった。', refs:['ex17_5_6','nm20_6_8','nm20_9_11','nm20_12_13'],
    open:'はじめに話したいのは、水の出た岩のこと。それも、二つの岩のことだよ。',
    close:'だから、水をくださったのは、モーセではなく主なんだ。リーダーが間違えた日にも、民は飲んだ。',
    next:'うまくいった日に、だれがしてくださったのかを覚えている？'},
 F:{n:'旅帳のしおり', place:'川の手前', img:'item_ribbon', bg:'bg_nebo', ref:'申命記 8章、31章1〜8節、34章', key:'引き継ぐ',
    tell:'モーセは山の上から約束の地を見て、川の手前で死んだ。ヨシュアが民を導くことになった。けれど、先に立って進まれるのは主ご自身だと、モーセは言い残した。', refs:['dt34_1_4','dt34_5_8','dt31_7_8'],
    open:'はじめに、旅の終わりから話そう。川の手前の、山の上のことだよ。',
    close:'だから、モーセがいなくなっても、道は終わらなかった。先に立って進まれるのは、主ご自身だから。',
    next:'あなたのあとを歩く人に、何を手渡す？'}
};
/* つなぎのことば: 前の記憶→次の記憶(順番つき30通り)。t=ことば、r=手がかりの箇所 */
D.links = {
 AB:{t:'海を渡って歌ったその人たちが、ひと月ほどで、食べ物のことで不安になったんだ。', r:'ex16_2_3'},
 AC:{t:'海を渡ったあとは、暮らしが始まった。もめごとも、相談も、毎日あったんだ。', r:'ex18_13_16'},
 AD:{t:'海で主の力を見た人たちが、のちに、あの土地の前で、もう一度怖さと向き合うことになった。', r:'nm14_1_4'},
 AE:{t:'海の水は退いた。けれど次に困ったのは、飲む水がないことだった。', r:'ex17_1_4'},
 AF:{t:'海を渡った日から長い年月がたって、旅は川の手前まで来た。', r:'dt8_2_5'},
 BA:{t:'でも、パンの話の前に、あの人たちがどこから助け出されたのかを話さなくちゃね。', r:'ex14_26_31'},
 BC:{t:'毎日のパンは与えられた。けれど毎日の相談ごとは、モーセひとりの前に積み上がっていった。', r:'ex18_13_16'},
 BD:{t:'毎朝のパンで養われていた人たちが、こんどは、目の前の土地を見て考えることになった。', r:'nm13_26_29'},
 BE:{t:'パンは天から降った。では水は？ 水は、岩から出たんだ。', r:'ex17_5_6'},
 BF:{t:'マナは四十年つづいた。その四十年の終わりに、モーセはこう言ったんだ。', r:'dt8_2_5'},
 CA:{t:'その相談の列に並んだ人たちは、みんな、あの海を渡ってきた人たちだった。', r:'ex14_26_31'},
 CB:{t:'相談を聞く人も、聞いてもらう人も、朝になれば同じようにパンを集めに出た。', r:'ex16_16_18'},
 CD:{t:'重荷を分けて担うようになった民は、やがて、十二人の偵察の報告を聞く日を迎えた。', r:'nm13_1_20'},
 CE:{t:'ひとりで抱えない仕組みができた。それでも、モーセが主の前に立つ場面は、なくならなかった。', r:'nm20_6_8'},
 CF:{t:'任せることを学んだモーセは、最後に、いちばん大きなものを次の人に委ねることになった。', r:'nm27_15_23'},
 DA:{t:'あの夜、民は「エジプトに帰ろう」と言った。そのエジプトから、どうやって出て来たのかを思い出してみよう。', r:'nm14_1_4'},
 DB:{t:'荒野の旅は四十年になった。その四十年のあいだ、民はマナで養われつづけた。', r:'ex16_31_35'},
 DC:{t:'大勢がおびえて、声がまとまらないとき、リーダーはどこに立てばいいんだろう。少し前に、こんなことがあった。', r:'ex18_19_20'},
 DE:{t:'四十年の終わり近く、民はまたカデシュにいた。そして、水がなかった。', r:'nm20_1_5'},
 DF:{t:'あのとき「主がともにおられる」と言ったヨシュアが、四十年ののち、モーセのあとを継ぐことになった。', r:'dt34_9_12'},
 EA:{t:'水が出たのは、モーセの力じゃない。海のときも、そうだった。', r:'ex14_21_22'},
 EB:{t:'水も、パンも、民が自分で作り出したものじゃなかった。', r:'dt8_11_18'},
 EC:{t:'岩の前で、モーセは怒りのことばを口にした。重荷は、分けていても重かったのだと思う。', r:'ps106_32_33', k:'kai'},
 ED:{t:'主を信頼しなかった、と言われたこと。それは、あの偵察の夜に民が問われたことと、同じ根を持っていた。', r:'nm14_11_19', k:'kai'},
 EF:{t:'岩の前の出来事のために、モーセは川を渡れなくなった。それでも主は、山の上から約束の地を見せてくださった。', r:'dt32_48_52'},
 FA:{t:'川の手前まで来た民に、モーセは旅のはじまりから語り直した。たとえば、あの海のこと。', r:'ex14_13_14'},
 FB:{t:'モーセは別れのことばの中で、「覚えていなさい」と言った。たとえば、毎朝のパンのこと。', r:'dt8_2_5'},
 FC:{t:'モーセは別れのことばの中で、ひとりでは負いきれなかった日のことも、かくさずに語った。', r:'dt1_9_18'},
 FD:{t:'モーセは別れのことばの中で、あの偵察の日のことも語り直した。', r:'nm14_20_35'},
 FE:{t:'モーセは、自分が川を渡れないわけを、民にかくさなかった。', r:'dt32_48_52'}
};
/* 二十の問い(制作指示書の文のまま)。who=問う子、look=手がかり、sup=選ばなかった一枚を開いたときの補い */
D.qs = {
 ABC:{who:'mio', q:'海を渡った人たちにも、毎日のパンや、相談を聞いてくれる人が必要だったの？', look:['ex16_2_3','ex18_13_16'], sup:{
   D:'そう。そして助けられた人たちも、あの土地の前では、また怖くなった。必要は、一度で終わらなかったんだ。',
   E:'そう。水も必要だった。民が争った日にも、主は岩から水を出して、渇きをいやしてくださった。',
   F:'そう。だからモーセは最後に「覚えていなさい」と言った。大きな救いのあとも、毎日、養われてきたことを。'}},
 ABD:{who:'haru', q:'海やマナのことを覚えていても、あの町を見ると怖くなるのはどうして？', look:['nm13_31_33','nm14_5_10'], sup:{
   C:'怖さは、ひとりで抱えると大きくなる。モーセも、ひとりで抱えていたとき、だれかの助言が必要だった。',
   E:'覚えていても、人は同じところでつまずく。モーセ自身も、二度目の岩の前でそうだった。',
   F:'だからモーセは、川の手前でもう一度語り直した。覚えていることは、語り直されて、今日の力になる。'}},
 ABE:{who:'yui', q:'昨日うまくいったやり方を、今日も使っていいか、何を聞けばわかるの？', look:['ex16_22_24','nm20_6_8'], sup:{
   C:'ひとつは、ほかの人の声。モーセは、外から来たしゅうとのことばを聞き入れた。',
   D:'ヨシュアとカレブは、大勢の声ではなく、主が何と言われたかに聞き直した。',
   F:'モーセはみおしえを書いて渡した。次の人が、前の人のやり方ではなく、ことばに聞けるように。'}},
 ABF:{who:'yui', q:'海を見たことのない子に、毎朝どんなふうに神様のことを話したらいい？', look:['dt6_20_25','ex12_26_27','ps78_1_8'], sup:{
   C:'ひとりで話さなくていい。教えることも、分けて担えるんだ。',
   D:'うまくいった話だけにしないこと。怖くて泣き明かした夜のことも、かくさずに。',
   E:'大人の失敗も話していい。それでも水をくださった主のことが、ちゃんと伝わるように。'}},
 ACD:{who:'mio', q:'海辺で怖がった人なら、偵察から帰って怖がっている人の話をどう聞くかな？', look:['ex14_10_12','nm14_1_4'], sup:{
   B:'毎日パンがあったのに心配した自分を覚えている人は、怖がる人を笑わないと思う。',
   E:'怒って「逆らう者たちよ」と言ってしまう日もある。聖書は、その日のことも書き残している。',
   F:'モーセは最後に、恐れる民に「恐れてはならない」と言い、そのわけを添えた。主がともに進まれるからだ、と。'}},
 ACE:{who:'haru', q:'みんなの相談を聞くモーセさんが困ったとき、だれが話を聞いたの？', look:['ex17_1_4','nm20_6_8'], sup:{
   B:'マナの朝、民の不平を聞いておられたのは主だった。モーセも、困るたびに主に叫んだ。',
   D:'偵察の夜、モーセはひれ伏して、民のために主に願った。聞いてくださる方がおられたんだ。',
   F:'そして主は、モーセのそばにヨシュアを置かれた。ひとりで終わらせないために。'}},
 ACF:{who:'yui', q:'海の話を知っている人がいなくなる前に、だれと一緒に語っておいたらいい？', look:['dt31_9_13','ps78_1_8'], sup:{
   B:'主は、マナを壺に入れて取っておくよう命じられた。あとの世代が、それを見ることができるように。',
   D:'海を渡った世代の多くは、荒野で生涯を終えた。だから、子どもたちに語る人が必要だった。',
   E:'いいところだけを知る人とではなく、岩の前の失敗も知っている人と、いっしょに。'}},
 ADE:{who:'haru', q:'水が出たら、あの町のことも、リーダーが言うとおりにすればいいの？', look:['nm20_12_13','nm14_39_45'], sup:{
   B:'マナのとき、民が従ったのはモーセの思いつきじゃない。その日に主が言われたことばだった。',
   C:'モーセ自身、しゅうとの助言を聞いて直した人だった。リーダーも、聞いて確かめられる人なんだ。',
   F:'だからモーセは最後に、自分にではなく、主とそのみおしえに聞くようにと、書いて渡した。'}},
 ADF:{who:'yui', q:'海を渡った世代の失敗を、次の世代にどこまで話していいの？', look:['ps78_1_8','co10_6_13'], sup:{
   B:'取っておいて傷んだパンのことまで、聖書は書いている。小さな失敗も、かくされなかった。',
   C:'モーセは、ひとりでは負いきれなかったことを、自分の口で次の世代に語った。',
   E:'いちばん大きな、リーダー自身の失敗まで。それでも主が真実だったことと、いっしょに。'}},
 AEF:{who:'haru', q:'海の話も、岩の前で失敗した話も、同じモーセさんのことなの？', look:['ex14_26_31','nm20_12_13'], sup:{
   B:'そうだよ。マナの朝、傷んだパンを見て怒ったのも同じモーセ。聖書は、ひとりの人をまるごと書いている。',
   C:'そうだよ。ひとりで抱えすぎて、助言を受けたのも同じモーセ。助けが必要な人だった。',
   D:'そうだよ。偵察の夜、民のためにひれ伏して祈ったのも、同じモーセなんだ。'}},
 BCD:{who:'mio', q:'食べ物が足りるか怖くなったら、だれに相談して、何を確かめればいい？', look:['ex16_4_5','nm14_5_10'], sup:{
   A:'確かめるのは、だれが助け出してくださったか。海の夜を思い出すと、怖さの向きが変わる。',
   E:'水がなかったとき、民はモーセと争い、モーセは主に叫んだ。同じ困りごとでも、向かう先がちがった。',
   F:'モーセは言い残した。人はパンだけで生きるのではない、と。確かめるのは、主が何と言われたか。'}},
 BCE:{who:'mio', q:'人の相談を聞く人も休んだり、だれかの言葉を聞き直したりするの？', look:['ex16_25_30','ex18_24_27'], sup:{
   A:'海の前で、主はモーセに「なぜわたしに向かって叫ぶのか」と言われた。モーセも、叫び、聞き直す人だった。',
   D:'ヨシュアとカレブは、みんなの声に流されずに、主のことばに聞き直した。',
   F:'モーセは最後に、自分の務めを終えた。休むことも、手放すことも、主から受けるものなんだ。'}},
 BCF:{who:'yui', q:'明日の分を備えるみたいに、次のリーダーのために今日できることはある？', look:['ex16_22_24','nm27_15_23'], sup:{
   A:'海の夜のことを、今日のうちに語っておくこと。見ていない人に、手渡せるように。',
   D:'ヨシュアは若いころからモーセのそばで仕え、偵察にも遣わされた。任せてみることは、備えになる。',
   E:'自分の失敗を、かくさず伝えておくこと。次の人が、同じ岩の前で思い出せるように。'}},
 BDE:{who:'haru', q:'マナの朝も、偵察のあとも、岩の前も、何を覚えていればよかったの？', look:['dt8_2_5','ex17_7'], sup:{
   A:'はじめに、海で主が戦ってくださったこと。「恐れてはならない」は、そこから始まっていた。',
   C:'ひとりで覚えていなくていい、ということ。思い出させてくれる人が、そばにいる。',
   F:'モーセの答えはこうだった。主が歩ませられた、すべての道を覚えていなさい。'}},
 BDF:{who:'mio', q:'いつか食べ物に困らなくなったら、昔の旅を忘れちゃうのかな？', look:['dt8_11_18','jos5_12'], sup:{
   A:'忘れやすいから、歌にしたのかもしれないね。海のほとりの歌は、聖書の中に残っている。',
   C:'忘れないように、教える人たちが立てられた。覚えていることは、みんなの仕事なんだ。',
   E:'満ち足りたときこそ気をつけなさい、とモーセは言った。岩から水を出してくださった方を、忘れないように。'}},
 BEF:{who:'yui', q:'神様が必要なものをくださった話と、リーダーが失敗した話、どっちを先に話す？', look:['ps78_17_39','dt32_48_52'], sup:{
   A:'聖書の順番では、まず救いがあった。海の話が先にあるから、失敗の話も、絶望で終わらない。',
   C:'どちらも、ひとりで語らなくていい。失敗の話は、だれかと一緒のほうが、正直に話せる。',
   D:'偵察の夜の話では、民の失敗と、主の赦しが、同じ章に書かれている。分けずに話していいんだ。'}},
 CDE:{who:'yui', q:'みんなが違うことを言うとき、リーダー自身の思い違いはだれが教えてくれるの？', look:['ex18_17_18','nm20_12_13'], sup:{
   A:'海の前で、主ご自身がモーセに語りかけられた。まず、主のことばに照らされる。',
   B:'その日のことばが、その日の物差しになった。マナの朝、傷んだ器がそれを教えてくれた。',
   F:'だからみおしえは書き記され、みんなの前で読まれた。リーダーも、同じことばの下に立つ。'}},
 CDF:{who:'haru', q:'昔、みんなと違うことを言ったヨシュアさんが、今度はみんなを導くの？', look:['nm14_5_10','dt31_7_8'], sup:{
   A:'そう。そしてヨシュアも、海を渡ったひとりだった。助け出された人が、導く人になる。',
   B:'そう。ヨシュアも四十年、みんなと同じマナを食べた。特別なパンは、なかったんだ。',
   E:'そう。ヨシュアも会衆のひとりとして、岩の前の出来事を見ていた。それでも主は、彼に「ともにいる」と言われた。'}},
 CEF:{who:'yui', q:'前の人を大切にしながら、その人の失敗を繰り返さないためにはどうするの？', look:['dt34_9_12','jos1_1_9'], sup:{
   A:'前の人のやり方ではなく、前の人を助けた方を見ること。海を退かせたのは、主だった。',
   B:'昨日の分を今日に持ち越さないこと。その日のことばを、その日に聞くこと。',
   D:'ヨシュアとカレブのように、見たものは見たと言い、そのうえで約束に立つこと。'}},
 DEF:{who:'mio', q:'ヨシュアさんは、自分が見てきた約束と失敗を、どんな順番で話すと思う？', look:['jos4_6_7','dt31_9_13'], sup:{
   A:'きっと、主がしてくださったことから。ヨシュアものちに、川のほとりに石を立てて、子どもたちに語らせた。',
   B:'きっと、毎日の恵みをはさんで。約束と失敗のあいだに、いつもマナがあった。',
   C:'きっと、ひとりで話さずに。ヨシュアも、長老たちとともに民を導いた。'}}
};
/* 語り出しのあとに子どもが気づくひとこと(最初の一枚で変わる) */
D.firstNote = {
 A:'こわい話から始まるんだね。', B:'パンの話から始まるんだね。', C:'ならんでる人の話から始まるんだね。',
 D:'くだものの話から始まるんだね。', E:'岩が二つも出てくるの？', F:'おわりから話すの？'
};
D.toWhom = [ {id:'sis', t:'いもうとに'}, {id:'friend', t:'ともだちに'}, {id:'unborn', t:'まだ生まれていない子に'}, {id:'self', t:'おとなになった自分に'} ];
D.sets = function(){ const L = 'ABCDEF', out = []; for (let a=0;a<6;a++) for (let b=a+1;b<6;b++) for (let c=b+1;c<6;c++) out.push(L[a]+L[b]+L[c]); return out; };
D.orders = function(set){ const [a,b,c] = set.split(''); return [a+b+c, a+c+b, b+a+c, b+c+a, c+a+b, c+b+a]; };
D.setOf = ord => ord.split('').sort().join('');
/* 選んだ順番から、語りの台本を組み立てる(120通りすべてが別の台本になる) */
D.telling = function(ord){
  const [x,y,z] = ord.split(''), C = D.cards, set = D.setOf(ord);
  return { set, ord, open:C[x].open, parts:[
      {id:x, text:C[x].tell}, {link:D.links[x+y]}, {id:y, text:C[y].tell}, {link:D.links[y+z]}, {id:z, text:C[z].tell} ],
    close:C[z].close, closeBg:C[z].bg, q:D.qs[set], rest:'ABCDEF'.split('').filter(c => ord.indexOf(c)<0) };
};
})();

/* ==== 12_story.js ==== */
/* 物語のデータ(地点の案内・記憶のかけら・旅帳のページ)。
   k: yoshi=本文の要旨 / sui=歴史的な推定 / sou=創作。src: main=地点をたどると得る / sand=砂を払って見つける。
   tell は、焚き火で子どもに見せるときの語りのことば(創作)。 */
(function(){
const K = window.K40, D = K.data;
D.intro = {
 A:{t:'三枚の透かし絵', d:'クックは「歌」の場面から描きはじめていました。その前には、何があったのでしょう。足跡、道、歌。三枚の透かし絵を重ねます。'},
 B:{t:'七日間の器', d:'毎朝、その日の分が降る。あなたなら、一週間をどう過ごすでしょう。ひとり分の七日間を、器でたどります。'},
 C:{t:'任せる一日', d:'朝から夕方まで、相談の列はのびるばかり。しゅうとの助言で、何が変わったのでしょう。'},
 D:{t:'三つに開く報告', d:'クックがひとつに綴じた偵察の報告を、「見たもの」「下した判断」「神の約束」に開いて、読み分けます。'},
 E:{t:'二つの岩', d:'よく似た二つの場面。クックは前の場面を写して下書きしました。輪に映して、ちがいをさがします。'},
 F:{t:'三つの見開き', d:'旅の終わり。モーセがしたこと、ヨシュアに委ねられたこと、神がこれからもなさること。この地点では、モーセの死と別れを扱います。'}
};
D.frags = {
 A:[
  {id:'a1', src:'main', ic:'👣', t:'浜の足跡', k:'yoshi', ref:'ex14_10_12', x:'追いつめられた民は非常に恐れて主に叫び、それからモーセを責めた。', tell:'浜には、行き場をなくした人たちの足跡が残っていた。みんな、こわかったんだ。'},
  {id:'a2', src:'main', ic:'🌬', t:'一晩中の東風', k:'yoshi', ref:'ex14_21_22', x:'主は一晩中、強い東風で海を押し戻された。モーセは手を伸ばした。', tell:'海を退かせたのは、一晩中吹いた強い東風。それを送られたのは、主だった。'},
  {id:'a3', src:'sand', ic:'🥁', t:'ミリアムのタンバリン', k:'yoshi', ref:'ex15_20_21', x:'女預言者ミリアムがタンバリンを手に取り、女たちが踊りながら続いた。', tell:'ミリアムはタンバリンを手に取って歌った。うれしさは、歌になって残った。', pos:'50% 18%'},
  {id:'a4', src:'sand', ic:'☁', t:'うしろに回った雲の柱', k:'yoshi', ref:'ex14_19_20', x:'前を進んでいた雲の柱がうしろに移り、二つの陣営の間に立った。', tell:'その夜、雲の柱は民のうしろに回って、追って来る軍勢とのあいだに立った。', pos:'50% 82%'}],
 B:[
  {id:'b1', src:'main', ic:'❄', t:'霜のような細かいもの', k:'yoshi', ref:'ex16_13_15', x:'露が上がると、荒野の面に霜のように細かいものがあった。人々は「これは何だろう」と言い合った。', tell:'朝、露が上がると、白くて細かいものが地面をおおっていた。みんな「これは何だろう」と言ったんだ。'},
  {id:'b2', src:'main', ic:'🏺', t:'六日目の二日分', k:'yoshi', ref:'ex16_22_24', x:'六日目には二日分が与えられ、取っておいた分は七日目にも傷まなかった。', tell:'六日目だけは二日分。休む日のための分まで、先に用意されていた。'},
  {id:'b3', src:'sand', ic:'🐦', t:'夕方のうずら', k:'sui', ref:'ex16_13_15', x:'夕方にはうずらが飛んで来て、宿営をおおった(出16:13)。春に、うずらがシナイを越えて北へ渡る時期と合う、と注解者は言う(ティンデル聖書注解 民数記)。', tell:'夕方には、うずらも飛んで来た。朝のパンと、夕方の肉と。', pos:'50% 20%'},
  {id:'b4', src:'sand', ic:'⛺', t:'やぎの毛の天幕', k:'sui', x:'荒野の民は天幕で暮らした。今日のベドウィンの天幕に似て、やぎの毛の布を柱と綱と杭で張ったものだったと考えられている。', tell:'みんな、やぎの毛で織った黒っぽい天幕で暮らしていた。朝になると、天幕ごとに人数分のパンを集めに出たんだ。', pos:'50% 62%'}],
 C:[
  {id:'c1', src:'main', ic:'🌅', t:'朝から夕方まで', k:'yoshi', ref:'ex18_13_16', x:'民は朝から夕方まで、モーセのまわりに立っていた。', tell:'朝から夕方まで、モーセの前には人が立ちつづけた。'},
  {id:'c2', src:'main', ic:'👂', t:'聞き入れたモーセ', k:'yoshi', ref:'ex18_24_27', x:'モーセはしゅうとの言うことを聞き入れ、言われたとおりにした。', tell:'モーセは、しゅうとの助言を、ちゃんと聞き入れた。'},
  {id:'c3', src:'sand', ic:'🧔', t:'ミディアンから来たしゅうと', k:'yoshi', ref:'ex18_13_16', x:'助言したのは、ミディアンの祭司でモーセのしゅうと、イテロ。彼は主がイスラエルにされたことを聞いて喜び、主をほめたたえた(出18:1〜12)。', tell:'助言をくれたのは、遠くから訪ねて来たしゅうとだった。外から来た人だから、見えたこともある。', pos:'50% 40%'},
  {id:'c4', src:'sand', ic:'📜', t:'四十年後の語り直し', k:'yoshi', ref:'dt1_9_18', x:'モーセは四十年後、この日のことを「私ひとりでは負いきれない」と言った日として、次の世代に語った。', tell:'四十年たってから、モーセは「ひとりでは負いきれなかった」と、自分の口で子どもたちに話した。', pos:'50% 85%'}],
 D:[
  {id:'d1', src:'main', ic:'🍇', t:'二人で担いだ一房', k:'yoshi', ref:'nm13_21_25', x:'エシュコルの谷で、ぶどうが一房ついた枝を切り、二人で棒で担いだ。', tell:'ぶどうの房は、二人がかりで棒で担ぐほどだった。聞いていたとおり、ゆたかな土地だったんだ。'},
  {id:'d2', src:'main', ic:'🗣', t:'ふたりの声', k:'yoshi', ref:'nm14_5_10', x:'ヨシュアとカレブは言った。主が私たちとともにおられる。恐れてはならない。', tell:'みんなが泣いている中で、ヨシュアとカレブは「主がともにおられる」と言った。'},
  {id:'d3', src:'sand', ic:'🙏', t:'ひれ伏したモーセ', k:'yoshi', ref:'nm14_11_19', x:'モーセは、主の御名と恵み深さに訴えて、民の咎を赦してくださいと願った。', tell:'民が帰ろうと言い出した夜、モーセは主の前で、民を赦してくださいと願った。', pos:'50% 75%'},
  {id:'d4', src:'sand', ic:'🗓', t:'四十日と四十年', k:'yoshi', ref:'nm14_20_35', x:'偵察は四十日。その一日を一年と数えて、荒野の旅は四十年になった。', tell:'偵察は四十日だった。その一日を一年と数えて、旅は四十年になった。', pos:'50% 22%'}],
 E:[
  {id:'e1', src:'main', ic:'💧', t:'二度とも、水は出た', k:'yoshi', ref:'nm20_9_11', x:'レフィディムでも、カデシュでも、岩から水が出て、民は飲んだ。', tell:'二度とも、水は出た。民も家畜も、たっぷり飲んだ。'},
  {id:'e2', src:'main', ic:'✍', t:'命じられたことば', k:'yoshi', ref:'nm20_6_8', x:'一度目は「岩を打て」。二度目は「岩に命じよ」。命じられたことばは、同じではなかった。', tell:'一度目は「岩を打て」。二度目は「岩に命じよ」。似ているけれど、同じじゃなかった。'},
  {id:'e3', src:'sand', ic:'🕊', t:'ミリアムの死', k:'yoshi', ref:'nm20_1_5', x:'二度目の岩の出来事の直前、カデシュでミリアムが死に、葬られた。', tell:'二度目の岩の少し前に、姉のミリアムが亡くなっていた。', pos:'50% 15%'},
  {id:'e4', src:'sand', ic:'🏷', t:'マサとメリバ', k:'yoshi', ref:'ex17_7', x:'一度目の場所は、マサ(試み)、メリバ(争い)と名づけられた。「主は私たちの中におられるのか」と民が試みたからである。', tell:'その場所には「試み」と「争い」という名前がついた。民は「主は私たちの中におられるのか」と言ったんだ。', pos:'50% 80%'}],
 F:[
  {id:'f1', src:'main', ic:'⛰', t:'山の上からの眺め', k:'yoshi', ref:'dt34_1_4', x:'主はモーセに、ネボ山の上から約束の地を見せられた。', tell:'主はモーセに、山の上から、約束の地を見せてくださった。'},
  {id:'f2', src:'main', ic:'🤲', t:'置かれた手', k:'yoshi', ref:'dt34_9_12', x:'ヨシュアは知恵の霊に満たされていた。モーセがかつて彼の上に手を置いたからである。', tell:'モーセは、ヨシュアの上に手を置いた。みんなの見ている前で。'},
  {id:'f3', src:'sand', ic:'👘', t:'すり切れなかった着物', k:'yoshi', ref:'dt8_2_5', x:'四十年のあいだ、着物はすり切れず、足は腫れなかった、とモーセは振り返った。', tell:'四十年歩いても、着物はすり切れず、足も腫れなかった。モーセは「覚えていなさい」と言った。', pos:'30% 86%'},
  {id:'f4', src:'sand', ic:'📖', t:'七年ごとに読む', k:'yoshi', ref:'dt31_9_13', x:'みおしえは書き記され、七年ごとに、子どもたちも寄留者も集めて読み聞かせるよう命じられた。', tell:'モーセはみおしえを書いて渡した。まだ知らない子どもたちも、聞いて学べるように。', pos:'50% 45%'}]
};
D.journal = {
 P:{t:'二つの器', img:'item_vessel', ref:'出エジプト記 16章19〜24節', old:'器が古かったから、傷んだ。', lines:['同じ「朝まで取っておく」でも、その日に与えられたことばがちがった。','ふつうの日は、朝まで残さない。六日目は、休む日のために取っておく。']},
 A:{t:'海辺', img:'bg_sea', ref:'出エジプト記 14〜15章', old:'モーセが海を割った！ みんなは歌った。', lines:['民は恐れて叫んだ。主が、強い東風で海を退かせた。モーセは手を伸ばし、民は乾いた地を進んだ。','恐れ → 救い → 歌。歌は、怖かった夜のあとに生まれた。']},
 B:{t:'マナ', img:'bg_manna', ref:'出エジプト記 16章', old:'毎日、一日分を集める。それだけ。', lines:['毎朝、その日の分を集める。ただし六日目は二日分を集め、七日目は休む。','取っておくことが不信になる日と、備えになる日がある。ちがいは、その日のことば。']},
 C:{t:'任せる一日', img:'bg_tents', ref:'出エジプト記 18章13〜27節', old:'モーセは、ひとりで全部の相談を聞いた。えらい！', lines:['朝から夕方まで。それは良くない、としゅうとは言った。','教える。任せる。難しいことは引き受ける。そして、神の前に持って行く。']},
 D:{t:'ぶどうの房', img:'bg_grapes', ref:'民数記 13〜14章', old:'偵察の報告: あの土地は、むり。', lines:['見たもの: 乳と蜜の流れる地、大きな房、強い民、城壁の町。','下した判断: 「上れない」と「必ず打ち勝てる」。同じものを見て、分かれた。','神の約束: わたしが与えようとしている地。']},
 E:{t:'二つの岩', img:'bg_rock', ref:'出エジプト記 17章1〜7節、民数記 20章1〜13節', old:'二度とも「岩を打て」と言われて、そのとおりにした。水が出た。', lines:['レフィディム: 「岩を打て」。そのとおりにした。水が出た。','カデシュ: 「岩に命じよ」。モーセは怒りのことばを言い、岩を二度打った。それでも水は出た。','結果は同じでも、応答は同じではなかった。']},
 F:{t:'川の手前', img:'bg_nebo', ref:'申命記 31章、34章', old:'モーセは川を渡って、旅を終えた。', lines:['モーセは山の上から地を見て、川の手前で死んだ。','ヨシュアが民とともに渡る。先に立って進まれるのは、主ご自身。']}
};
})();

/* ==== 13_text.js ==== */
/* 場面のせりふと文(すべてこのゲームの創作。聖書の要旨は 10_refs.js にあります)。
   表示の仕組み(2x_〜4x_)とは分けてあります。 */
(function(){
const K = window.K40, D = K.data;
D.tx = D.tx || {};
D.tx.P = {   // せりふと文(創作)。聖書の要旨は refs から引く
  q:'ねえ。モーセさんがいなくなったら、だれが道を教えてくれるの？',
  blank:'……ここ、ぼくもまだ書けないんだ。',
  hold:'ミオが、古い器をさしだした。クックの「時を映す輪」を、器に重ねてみよう。',
  morning:'輪の内がわに、白い粒がうつった。——つぎの朝の、荒野だ。',
  rule:'これは、むかしの旅の朝。ぼくたちは見ることはできるけれど、変えることはできないよ。',
  puzzle:'朝まで取っておいた器が、二つある。ひとつは傷んで、ひとつは無事。どうしてだろう？',
  look:[
    ['朝(いま)。虫がわいて、いやなにおいがする。', '前の晩。これは「三日目」の晩に、取っておいた分。', 'その日のことば: だれも、それを朝まで残しておいてはならない。'],
    ['朝(いま)。きれいなまま。虫もわいていない。', '前の晩。これは「六日目」の晩に、取っておいた分。', 'その日のことば: 明日は全き休みの日、主の聖なる安息。残ったものは、朝まで取っておきなさい。']],
  lookRef:['ex16_19_20','ex16_22_24'],
  times:['翌朝(いま)','前の晩','その日のことば'],
  solved:'そうか！ 同じ「朝まで取っておく」でも、その日に言われたことがちがったんだ。旅帳を書き直すね。',
  rewind:'この朝は、旅のとちゅう。はじまりの海辺まで、輪を巻きもどそう。六つの場所を、いっしょにたどってくれる？'
};
D.tx.B = {
  intro:[
    {w:'mio', f:'ask', t:'毎日食べ物があったのに、どうしてみんな心配したの？'},
    {w:'cook', f:'think', t:'ほんとだね……。ひとり分の七日間を、いっしょにたどってみよう。ぼくは見たままを描くよ。'}],
  word:{
    1:['ex16_4_5','毎日、外に出て、その日の分を集める。ひとり一オメルずつ。'],
    2:['ex16_19_20','だれも、それを朝まで残しておいてはならない。'],
    3:['ex16_19_20','だれも、それを朝まで残しておいてはならない。'],
    4:['ex16_21','朝ごとに、食べる分だけを集める。日が高くなると、それは溶ける。'],
    5:['ex16_21','朝ごとに、食べる分だけを集める。日が高くなると、それは溶ける。'],
    6:['ex16_4_5','六日目に持ち帰ったものを整えると、日ごとに集める分の二倍になる。'],
    7:['ex16_25_30','今日は主の安息。今日は、野には見つからない。']},
  day:{
    2:'となりの天幕の人は、少ししか集められなかったみたい。',
    3:'近くの天幕から、声がする。「あしたは降らないかもしれないよ。多めに取っておきな」',
    4:'きょうは出るのがおそくなった。日が高くなるにつれて、白いものが溶けていく。',
    5:'足が重い。あしたの分まで集めておけば、あすの朝はゆっくり眠れるのに。',
    6:'六日目の朝。いつもより、たくさん集められそうだ。'},
  none:'きょうの分が、器にないよ。その日の分は、その朝に集めよう。',
  spoil:'朝。取っておいた分には虫がわき、臭くなっていた。',
  spoilCook:'……前の晩にもどろう。この日は「朝まで残してはならない」と言われていたね。',
  share:'量ってみると、多く集めた人にも余ることはなく、少なく集めた人にも足りないことはなかった。',
  six0:'七日目の朝。野には、何もない。器も、からっぽだ。',
  six0Cook:'ふつうの日のきまりだけだと、七日目がからっぽになっちゃう……。六日目にもどろう。六日目には、何と言われていたかな。',
  eve6:'夕方。モーセは言った。明日は全き休みの日、主の聖なる安息。焼きたいものは焼き、煮たいものは煮て、残ったものは朝まで取っておきなさい。',
  out:'野に出てみた。けれど、何も見つからなかった。',
  rest:'天幕で休んだ。六日目に取っておいた分は、臭くならず、虫もわかなかった。',
  hoard:'取っておきたくなる気持ち、ぼくにもわかるよ。',
  after:[
    {w:'mio', f:'ask', t:'わかった気がする。心配したのは、あしたの分が、てもとにないからだ。'},
    {w:'cook', f:'listen', t:'うん。足りなかったんじゃなくて、てもとになかったんだね。'},
    {w:'mio', f:'smile', t:'でも六日目は、取っておきなさいって言われた！'},
    {w:'cook', f:'pause', t:'同じ「取っておく」でも、心配でにぎりしめるのと、言われたとおりに休みの備えをするのは、ちがうんだ。……書き直すね。'}],
  kai:'毎日その日の分だけが与えられたことは、日ごとに主に頼ることを教えた、と読まれてきました。イエスが教えた「日ごとの糧」の祈りにも通じます。',
  teki:'備えることと、委ねることは、両立するでしょうか。六日目の備えは、心配からではなく、ことばに聞いた備えでした。あなたの奉仕で「にぎりしめている明日の分」は何でしょう。'
};
})();

/* ==== 14_text_finale.js ==== */
/* 最終章「焚き火の語り」と最後のページのせりふ(すべて創作)。語りの台本そのものは 11_finale_data.js にあります。 */
(function(){
const K = window.K40, D = K.data;
D.tx = D.tx || {};
/* 一枚語るごとの、子どものひとこと */
D.react = {
 A:{w:'yui', f:'smile', t:'こわかったのに、歌になったんだね。'},
 B:{w:'mio', f:'smile', t:'毎朝、ちゃんとあったんだ。'},
 C:{w:'haru', f:'ask', t:'モーセさんでも、ひとりじゃむりだったの？'},
 D:{w:'yui', f:'ask', t:'同じぶどうを見たのに、ちがうことを言ったの？'},
 E:{w:'haru', f:'ask', t:'まちがえたのに、水は出たの？'},
 F:{w:'mio', f:'ask', t:'川を、渡れなかったんだ……。'}
};
D.tx.fin = {
  intro1:[
    {w:'nar', t:'六つの場所をたどり終えて、焚き火のそばにもどってきた。'},
    {w:'cook', f:'givebook', t:'旅帳に、絵札が六枚はさまったね。……でも、今夜ぜんぶは語れない。子どもたちが眠くなる前に、三つだけ。'},
    {w:'cook', f:'think', t:'どの三つを、どの順番で語るか。それは、語る人が決めるんだ。'}],
  introN:[{w:'cook', f:'hello', t:'また焚き火の時間だね。今夜は、どの三つを、どの順番で語ろうか。'}],
  introT:[{w:'cook', f:'hello', t:'焚き火の時間だよ。六つの記憶から三つをえらんで、順番を決めて語ろう。'}],
  pickTitle:'今夜語る、三つの記憶',
  pickLead:'六枚の絵札から、三枚をえらびます。タップした順に、語る順番(1・2・3)がつきます。順番はあとで変えられます。',
  pickFull:'三枚までだよ。入れかえるときは、えらんだ札をもう一度タップして外そう。',
  orderTitle:'語る順番を決める',
  orderLead:'最初の一枚が「語り出し」に、最後の一枚が「結びの絵」になります。同じ三枚でも、順番で物語は変わります。',
  tellPick:'子どもたちに見せる「記憶のかけら」を、ひとつえらぶ',
  closeLabel:'結び',
  qTitle:'子どもの問い',
  qLead:'語り終えると、子どもが問いかけてきました。答えは一つではありません。',
  qOpen:'語らなかった記憶を、一枚ひらいて答える',
  qKeep:'いまは答えずに、問いを旅帳に書いておく',
  qKeepCook:{w:'cook', f:'listen', t:'すぐに答えられない問いは、旅帳に書いておこう。問いも、つぎの人への贈りものだから。'},
  qAfter:{haru:'……そっか。', mio:'……そうなんだ。', yui:'……うん。'},
  last:{
    q:{w:'haru', f:'ask', t:'……ねえ。さっきの、もう一回きいていい？ モーセさんがいなくなったら、だれが道を教えてくれるの？'},
    open:{w:'nar', t:'クックが、旅帳のいちばんうしろをひらいた。そこには、申命記31章の場所が書きとめてある。'},
    me1:'モーセは、いなくなる前に、みんなにこう言い残したんだ。',
    me2:'そしてヨシュアにも、みんなの見ている前で、同じことを言った。先に立って進まれるのは主ご自身だ、と。',
    haru:{w:'haru', f:'smile', t:'……モーセさんがいなくなっても、いっしょに行ってくださる方は、いなくならないんだ。'},
    cook1:{w:'cook', f:'pause', t:'ここ、いまなら書ける気がする。……でも、書くのは、ぼくじゃないほうがいいな。'},
    cook2:{w:'cook', f:'givepencil', t:'ハル。きみなら、だれに、どの話を聞かせたい？'},
    asHaru:'ここからは、ハルになってえらびます。',
    toWhom:'だれに？',
    which:'どの話を？',
    drawn:'ハルは、白いページに絵を描いた。そして、つぎの人への問いを書きそえた。',
    same:'あなたが今夜語った話が、ハルの手で、つぎの人へ渡されます。',
    diff:'あなたが今夜語らなかった話を、ハルはえらびました。聞いた人は、語られなかったことも受け取っていきます。',
    cook3:{w:'cook', f:'joy', t:'いいページだね。旅帳のおしまいは、つぎの人のはじまりだ。'},
    end:{w:'nar', t:'焚き火は小さくなり、星はまだ瞬いている。語る人が替わっても、先に立って進まれる方は変わらない。'}
  },
  endTitle:'今夜の語り',
  endStar:'語りの星',
  endStarLead:'同じ三枚でも、順番を変えると別の語りになります。全部で 20組 × 6通り ＝ 120 の語りがあります。',
  practice:'次に証しや報告をするとき、成功談の中に「助けられた場面」を一つ添えてみる。',
  resume:'前の語りのつづきがあります。'
};
})();

/* ==== 15_text_stages.js ==== */
/* 海辺・長い列・ぶどうの房・二度の岩・川の手前の文。せりふと例題は創作、k:'yoshi' は聖書の要旨。
   r2: 二巡目から出るもの。 */
(function(){
const K = window.K40, D = K.data, X = D.tx;

/* ---------- A 海辺 ---------- */
X.A = {
  intro:[
    {w:'yui', f:'ask', t:'みんな、歌ってる。楽しそう。……その前は、こわくなかったの？'},
    {w:'cook', f:'brush', t:'え。……ぼく、歌の絵から描きはじめたんだ。その前を、見てなかった。'},
    {w:'cook', f:'spin', t:'輪を回すと、夕方・夜・朝がうつるよ。海辺を調べて、手がかりを集めよう。'}],
  times:[{label:'夕方'},{label:'夜'},{label:'朝'}],
  clues:[
    {id:'dust', t:0, x:22, y:34, ic:'dust', n:'うしろの砂ぼこり', x1:'ファラオの軍勢が、うしろから迫って来た。', ref:'ex14_10_12'},
    {id:'foot', t:0, x:60, y:70, ic:'foot', n:'水ぎわで止まった足跡', x1:'前は海。民は非常に恐れて、主に向かって叫んだ。', ref:'ex14_10_12'},
    {id:'wind', t:1, x:26, y:30, ic:'wind', n:'一晩中の東風', x1:'主は一晩中、強い東風で海を押し戻された。', ref:'ex14_21_22'},
    {id:'hand', t:1, x:74, y:36, ic:'hand', n:'海に向けて伸ばされた手', x1:'モーセは手を海に向けて伸ばした。', ref:'ex14_21_22'},
    {id:'path', t:1, x:50, y:68, ic:'path', n:'海の中の乾いた地', x1:'民は、海の真ん中の乾いた地を進んだ。', ref:'ex14_21_22'},
    {id:'sea', t:2, x:28, y:44, ic:'sea', n:'元に戻った海', x1:'夜明けに海は元に戻った。民は、主の大いなる御力を見た。', ref:'ex14_26_31'},
    {id:'song', t:2, x:68, y:62, ic:'song', n:'歌声', x1:'モーセとイスラエルの子らは、主に向かって歌った。', ref:'ex15_1_2'}],
  layTitle:'三枚の透かし絵を、起きた順に重ねる',
  layLead:'クックの透かし絵は、ばらばらに綴じられていました。起きた順に置くと、一枚の絵になります。',
  lays:[{id:'foot', t:'足跡', sub:'こわくて叫んだ夕方'},{id:'path', t:'道', sub:'海の中の乾いた地'},{id:'song', t:'歌', sub:'主に向かって歌った朝'}],
  laySlots:['はじめに','そのつぎに','さいごに'],
  layHint:{foot:'足跡は、水ぎわで止まっていたね。それは、いつのことだったかな。', path:'道がひらけたのは、夜のあいだ。前に何があって、あとに何があったかな。', song:'歌が聞こえたのは、朝だったよ。'},
  sentTitle:'絵のことばを書き直す',
  sentLead:'クックの下書きは「モーセが海を割った！ みんなは歌った」。手がかりを見ながら、だれが何をしたのかを書き直しましょう。',
  sentChips:[{id:'min', t:'民'},{id:'mos', t:'モーセ'},{id:'lord', t:'主'},{id:'east', t:'強い東風'},{id:'brave', t:'民の勇気'},{id:'staff', t:'モーセの力'}],
  sentHint:{brave:'民は、勇気があったから渡れたのかな。夕方の場面を思い出してみよう。', staff:'モーセは手を伸ばした。でも海を退かせたのは、だれだったかな。', _:'夜の手がかりを、もう一度見てみよう。だれが、何をしたかな。'},
  sentOk:'「モーセが海を割った」じゃなかった。手を伸ばしたのはモーセ、海を退かせたのは主。描き直すね。',
  after:[
    {w:'yui', f:'ask', t:'歌うまえに、泣きそうだったんだね。'},
    {w:'cook', f:'listen', t:'うん。歌だけを描いたら、「強い人たちの話」になるところだった。'},
    {w:'yui', f:'smile', t:'こわかった人が、助けてもらって、歌った話だ。'}],
  after2:[
    {w:'yui', f:'ask', t:'ねえ、歌ったあとは、もうずっと、こわくなかった？'},
    {w:'cook', f:'think', t:'……それがね。三日歩いたら、水がなくて、また不平を言ったんだ。歌のすぐあとに。'},
    {w:'yui', f:'smile', t:'じゃあ、何回でも歌わなくちゃ。'}],
  ref2:'ex15_22_24',
  refs:['ex14_10_12','ex14_21_22','ex15_1_2'],
  kai:'14章の民の姿は「非常に人間的」だと注解者は言います。主に叫び、すぐあとでモーセを責めました。それでも主は救ってくださいました。モーセが手を伸ばしたことと、主が東風を用いられたことは、矛盾しません。',
  kaiSrc:'参考: ティンデル聖書注解 出エジプト記(R・A・コール)',
  teki:'証しや報告で「うまくいった話」だけを語っていないでしょうか。恐れていた場面を一つ添えると、助けてくださった方が見えてきます。',
  card:['貝殻の絵札。恐れから救いへ、救いから歌へ。歌の前には、眠れない夜がありました。']
};

/* ---------- C 長い列 ---------- */
X.C = {
  intro:[
    {w:'haru', f:'smile', t:'モーセさん、すごい。みんなの相談を、ぜんぶひとりで聞いてる。'},
    {w:'cook', f:'brush', t:'かっこいいよね。ぼくも「ひとりで全部。えらい！」って描いたところ。'},
    {w:'cook', f:'pause', t:'……でも、列のうしろの人、朝からずっと立ってる。となりに座って、一日見てみようか。'}],
  aloneTitle:'ひとりで聞く一日', aloneLead:'モーセの前に、相談の列ができています。ひとりずつ順に聞いていきましょう。',
  aloneEnd:n => '日が沈んだ。まだ '+n+' 人が、列に残っている。',
  aloneCook:'旅帳の余白に列を描き足したら、紙からはみ出しちゃった。……どれだけがんばっても、列はなくならなかったね。急いだからでも、なまけたからでもない。',
  jethro:'しゅうとは、一日の様子を見て言った。あなたのしていることは良くない。あなたも民も、疲れ果ててしまう。荷が重すぎて、あなた一人ではできない。',
  diaTitle:'しゅうとの助言を、図にする', diaLead:'助言は「休みなさい」だけではありませんでした。四つの矢印に、役目の札を置きましょう。',
  diaT:[{id:'g', label:'モーセ → 神の前へ', accept:['god']},{id:'t', label:'モーセ → 民みんなへ', accept:['teach']},{id:'s', label:'長たち ⇄ 民(いつも)', accept:['small']},{id:'b', label:'長たち → モーセへ', accept:['big']}],
  diaC:[{id:'god', t:'事件を、神のところに持って行く'},{id:'teach', t:'おきてと、歩むべき道を教える'},{id:'small', t:'小さな事件をさばく'},{id:'big', t:'大きな事件を持って来る'},{id:'all', t:'ぜんぶ、ひとりで聞きつづける'},{id:'none', t:'任せたら、もう関わらない'}],
  diaHint:{all:'それが、いままでのやり方だったね。', none:'任せたあとも、難しい事件はモーセのところへ来るようになっていたよ。', _:'だれから、だれへの矢印か、もう一度見てみよう。18章19〜22節が手がかりだよ。'},
  candTitle:'任せる人をえらぶ',
  candLead:'助言にあった条件は「神を恐れる、力のある、誠実な、不正の利を憎む人」。表の評判だけでなく、輪で「日ごろの姿」ものぞいて、三人えらびましょう。',
  candNote:'人物は、すべて教材用の創作です。現実の人に点数をつけるためのものではありません。',
  cands:[
    {id:'k1', n:'声の大きい人', f:'よく通る声で、いつもみんなの中心にいる。', r:'贈り物をくれた人の話を、先に聞いている。', ng:'贈り物で順番が変わるのは「不正の利を憎む」とはちがうみたい。'},
    {id:'k2', n:'口数の少ない人', f:'目立たない。名前を知らない人も多い。', r:'立場の弱い人の話も最後まで聞く。わからないことは、わからないと言う。', ok:1},
    {id:'k3', n:'決めるのが速い人', f:'どんな相談も、すぐに答えを出す。', r:'片方の話だけで決めてしまい、あとから争いが大きくなった。', ng:'速さは条件に入っていなかったね。双方の話を聞いていないみたい。'},
    {id:'k4', n:'水くみ場の世話役', f:'「あの人は、きびしい」と言われている。', r:'自分の身内にも、よその人にも、同じきまりを当てはめる。', ok:1},
    {id:'k5', n:'いちばん忙しい人', f:'何でも引き受ける。断ったことがない。', r:'約束を忘れることがふえ、待っている人に言い出せずにいる。', ng:'力がないわけじゃない。でも今は、荷をふやすより、荷をおろす手伝いが先かもしれない。'},
    {id:'k6', n:'羊の世話をする人', f:'「はなしが長い」と言われている。', r:'祈ってから聞く。難しいときは、ひとりで決めずに相談する。', ok:1}],
  cands2:[
    {id:'k7', n:'モーセと親しい人', f:'モーセの昔からの知り合い。', r:'「モーセの友だちだから」と、順番をとばして入って来る。', ng:'親しいことは、条件には入っていなかったね。'},
    {id:'k8', n:'はた織りの人', f:'まだ若くて、人前では緊張する。', r:'まちがえたとき、自分から言い直しに行った。', ok:1}],
  runTitle:'任せたあとの一日',
  runLead:'同じ朝、同じ長さの列です。こんどは一件ずつ、行き先を決めましょう。',
  runEnd:'日が沈む前に、列はなくなった。民はみな、平安のうちに、自分の天幕へ帰って行った。',
  runFail:'日が沈んでしまった。行き先を変えて、もう一度やってみよう。よく似た問いが、いくつも並んでいなかったかな？',
  routes:{teach:'みんなに教える', small:'長たちに任せる', big:'モーセが聞く'},
  cases:[
    {k:'same', t:'七日目の朝も、マナを集めに出てよいのでしょうか。'},{k:'small', t:'借りた手おけを、こわしてしまいました。'},{k:'same', t:'安息の日の分は、いつ集めればよいですか。'},
    {k:'big', t:'水場をめぐって、二つの部族が争っています。'},{k:'small', t:'となりの天幕の綱が、うちの入り口をふさいでいます。'},{k:'same', t:'七日目に、何も見つからなくて不安です。'},
    {k:'small', t:'羊が、よその水おけから飲んでしまいました。'},{k:'big', t:'このままでは、だれかの身に危険がおよぶかもしれません。'},{k:'small', t:'子どものけんかが、親どうしのけんかになりました。'},
    {k:'same', t:'六日目の残りは、取っておいてよいのですか。'},{k:'small', t:'この子やぎが、どちらの家のものか、わかりません。'},{k:'big', t:'前に同じような争いのさばきが、二つに分かれています。'}],
  res:{
    teach_same:'よく似た問いが、いくつもあった。みんなの前で一度教えると、同じ問いの人たちは、うなずいて帰って行った。',
    teach_x:'これは、その人だけの事情。みんなに話す前に、本人の話を聞く人が必要だった。',
    small_same:'長たちが答えた。でも、同じ問いの人が、まだ列にいる。', small_small:'長たちが、双方の話を聞いてさばいた。',
    small_big:'長たちは「これは難しい」と、モーセのところへ持って来た。それでいい。はじめから持って来てもよかった。',
    big_same:'モーセが答えた。でも、同じ問いの人が、まだ列にいる。', big_small:'モーセが聞いた。解決はした。けれど、そのあいだに日がかたむいた。', big_big:'モーセは、この件を神の前に持って行った。'},
  after:[
    {w:'haru', f:'ask', t:'モーセさん、「助けて」って言えなかったのかな。'},
    {w:'cook', f:'listen', t:'民が来るから、聞かなきゃって思ってたんだね。いいことをしていても、ひとりで抱えると、みんなが立ちつづけることになる。'},
    {w:'haru', f:'smile', t:'しゅうとさんが言ってくれて、よかったね。'}],
  after2:[
    {w:'haru', f:'ask', t:'任せたら、モーセさんは、もう困らなくなった？'},
    {w:'cook', f:'think', t:'ううん。あとでまた「私ひとりでは負いきれません」って主に訴えた日があるんだ。主は七十人の長老を立ててくださった。'},
    {w:'haru', f:'smile', t:'何回でも、言っていいんだ。'}],
  ref2:'nm11_14_17',
  refs:['ex18_17_18','ex18_21_22','ex18_23','ex18_24_27'],
  kai:'しゅうとは助言を押しつけず「神があなたにそのように命じるなら」と添えました。人の知恵を、神の前に持って行って確かめる余地を残したのです。えらぶ条件も、賢さより人格を重んじています。モーセは謙遜に聞き入れました。',
  kaiSrc:'参考: ティンデル聖書注解 出エジプト記(R・A・コール)',
  teki:'いま自分ひとりで聞いていることのうち、「みんなに教えれば済むこと」「だれかに任せられること」「自分が引き受けること」は、それぞれ何でしょう。',
  card:['杖の絵札。寄りかかることも、立ち上がることも助ける一本です。']
};

/* ---------- D ぶどうの房 ---------- */
X.D = {
  intro:[
    {w:'yui', f:'smile', t:'わあ、大きなぶどう！ いいところだったんだね。'},
    {w:'yui', f:'ask', t:'……なのに、どうしてみんな泣いてるの？'},
    {w:'cook', f:'pause', t:'偵察の人たちの話を、ぼくはひとつに綴じちゃったんだ。「あの土地は、むり」って。もう一度、聞き直そう。'}],
  times:[{label:'谷で見たもの'},{label:'宿営で聞いたこと'}],
  clues:[
    {id:'milk', t:0, x:30, y:60, ic:'milk', n:'乳と蜜の流れる地', x1:'偵察の人たちは「そこには確かに乳と蜜が流れている」と報告した。', ref:'nm13_26_29'},
    {id:'grape', t:0, x:62, y:52, ic:'grape', n:'二人で担ぐ一房', x1:'ぶどうが一房ついた枝を、二人で棒で担いで帰った。', ref:'nm13_21_25'},
    {id:'wall', t:0, x:78, y:26, ic:'wall', n:'城壁のある大きな町', x1:'町々は城壁があって非常に大きく、住む民は力が強かった。', ref:'nm13_26_29'},
    {id:'ten', t:1, x:24, y:40, ic:'ten', n:'十人の声', x1:'「攻め上れない。私たちより強い」「自分がバッタのように見えた」', ref:'nm13_31_33'},
    {id:'caleb', t:1, x:70, y:44, ic:'two', n:'カレブの声', x1:'「ぜひとも上って行こう。必ず打ち勝つことができる」', ref:'nm13_30'},
    {id:'word', t:1, x:48, y:70, ic:'word', n:'出発の前のことば', x1:'主は「わたしがイスラエルの子らに与えようとしている地」と言って、偵察を命じられた。', ref:'nm13_1_20'}],
  sortTitle:'報告を、三つに開く',
  sortLead:'ひとつに綴じた報告を、ほどきます。「見たもの」と「下した判断」は、よく混ざります。',
  sortT:[{id:'see', label:'見たもの'},{id:'judge', label:'下した判断'},{id:'prom', label:'神の約束'}],
  sortC:[
    {id:'s1', to:'see', t:'乳と蜜の流れる地だった'},{id:'s2', to:'see', t:'住む民は、力が強かった'},{id:'s3', to:'see', t:'町は城壁があり、非常に大きかった'},
    {id:'j1', to:'judge', t:'「攻め上れない」'},{id:'j2', to:'judge', t:'「必ず打ち勝つことができる」'},{id:'j3', to:'judge', t:'「自分がバッタのように見えた」'},
    {id:'p1', to:'prom', t:'「わたしが与えようとしている地」'}],
  sortC2:[{id:'s4', to:'see', t:'アナクの子孫がいた'},{id:'j4', to:'judge', t:'「住む者を食い尽くす地だ」'},{id:'p2', to:'prom', t:'先祖たちに誓われた地', sub:'申命記 1章8節'}],
  sortHint:{s2:'強い民がいたことは、見て確かめたことだね。こわがったから見えたわけじゃない。', s3:'大きな町があったことは、ほんとうのこと。危険を見たこと自体は、まちがいじゃないよ。', j3:'鏡で見たわけじゃないよね。それは、自分をどう見たか、という受けとめ方だよ。', j2:'カレブのことばは力強いけれど、これも「見たもの」ではなく、くだした判断だね。', p1:'これは、だれが言ったことばだったかな。', s4:'そこにいた、と見て報告したことだね。', _:'「目で見て確かめたこと」か、「だからこうだ、と決めたこと」か、「神が言われたこと」か。'},
  cmpTitle:'同じものを見て、なぜ分かれたのだろう',
  cmpLead:'輪を回して、十人と二人を重ねて見ます。ちがっていたのは、どこでしょう。',
  cmpRows:[
    {k:'見た土地', a:'同じ谷、同じぶどうの房', b:'同じ谷、同じぶどうの房', d:0},
    {k:'住む民のこと', a:'力が強い、と報告した', b:'その報告を、打ち消さなかった', d:0},
    {k:'くらべた相手', a:'自分たちと、あの民をくらべた', b:'あの民と、ともにおられる主をくらべた', d:1},
    {k:'出した答え', a:'攻め上れない。エジプトに帰ろう', b:'主がともにおられる。恐れてはならない', d:1}],
  cmpSame:'そこは、十人も二人も同じだったよ。輪を回して、くらべてみよう。',
  cmpOk:'危険が見えていたのは、同じ。ちがったのは、何を数に入れたか、だったんだ。',
  yearTitle:'四十日と、四十年', yearLead:'民は帰ろうと言い、主は、偵察の一日を一年と数えると言われました。輪を回して、年を進めます。',
  years:[
    [0,'宿営で、民は一晩中泣いた。モーセは主の前に、民の赦しを願った。','nm14_11_19'],
    [1,'荒野の暮らしがつづく。毎朝のパンは、やまなかった。','ex16_31_35'],
    [20,'あの夜、親の腕で泣いていた子どもたちが、もう親になっている。',null],
    [38,'海を渡った大人たちの世代は、ほとんどいなくなった。','nm14_20_35'],
    [40,'子どもだった人たちが、あの土地の前に立つ。「子どもたちは、その地を知るようになる」と言われた、そのとおりに。','nm14_20_35']],
  after:[
    {w:'yui', f:'ask', t:'こわいって言ったのが、いけなかったの？'},
    {w:'cook', f:'listen', t:'ううん。強い人がいるのは、ほんとうだった。こわいものを見たら、こわいよ。'},
    {w:'cook', f:'think', t:'でもね、報告に、主が何と言われたかが抜けてた。……ぼくの旅帳も、抜けてたんだ。'}],
  after2:[
    {w:'yui', f:'ask', t:'十人と二人だったら、十人のほうが正しそうに見えるよ。'},
    {w:'cook', f:'think', t:'人数では決まらないんだね。でも、少ないほうがいつも正しい、というのもちがう。'},
    {w:'yui', f:'smile', t:'「何と言われていたっけ」って、聞けばいいんだ。'}],
  ref2:'heb3_7_4_11',
  refs:['nm13_26_29','nm14_5_10','nm14_20_35'],
  kai:'ヨシュアとカレブは、住民の強さについての報告には反論していません。二人が訴えたのは「恐れるな。主がともにおられる」ということでした。住民がいることは、以前から約束とともに語られていました。十人はそれを、越えられない壁と見たのです。',
  kaiSrc:'参考: ティンデル聖書注解 民数記(G・J・ウェナム)',
  teki:'会議で危険を指摘する声は、大切な声です。そのうえで「見たもの」「判断」「神のことば」を、分けて書き出してみてください。どれが抜けているでしょう。',
  card:['ぶどうの房の絵札。二人がかりで担いだ、約束の地のゆたかさのしるしです。']
};

/* ---------- E 二度の岩 ---------- */
X.E = {
  intro:[
    {w:'haru', f:'ask', t:'水が出たなら、よかったんじゃないの？ みんな飲めたんでしょ。'},
    {w:'cook', f:'brush', t:'うん、二度とも水が出たんだ。だから二つめの絵は、前の絵をそのまま写したの。'},
    {w:'cook', f:'pause', t:'……でも、なんだか合わないところがある。輪で二つを重ねて、見くらべてくれる？'}],
  times:['レフィディム(旅のはじめ)','カデシュ(四十年の終わり近く)'],
  cmpTitle:'二つの岩を見くらべる', cmpLead:'輪を回すと、二つの場面が入れかわります。ちがっているところを、三つ見つけてタップしましょう。',
  rows:[
    {k:'困っていたこと', a:'飲む水がなかった', b:'会衆のための水がなかった', d:0},
    {k:'民の声', a:'モーセと争った', b:'モーセとアロンに逆らって集まり、争った', d:0},
    {k:'主が命じられたこと', a:'杖を取り、岩を打て', b:'杖を取り、会衆を集め、岩に命じよ', d:1},
    {k:'モーセが民に言ったこと', a:'なぜ私と争うのか。なぜ主を試みるのか', b:'逆らう者たちよ、聞け。この岩から、われわれが水を出さなければならないのか', d:1},
    {k:'モーセがしたこと', a:'長老たちの前で、そのとおりに行った', b:'手を上げ、杖で岩を二度打った', d:1},
    {k:'水は', a:'出て、民は飲んだ', b:'豊かに湧き出て、会衆も家畜も飲んだ', d:0}],
  same:'そこは、二つともよく似ているね。',
  found:{2:'一度目は「打て」。二度目は「命じよ」。……ぼく、写しまちがえてた。', 3:'一度目は、民の目を主に向けていた。二度目は「われわれが水を出さなければならないのか」。だれが水を出すのか、入れかわって聞こえる。', 4:'二度、打った。言われたのは、岩に命じることだったのに。'},
  draftTitle:'写しまちがいを直す', draftLead:'カデシュのページです。線で消したところに、正しい札を置き直しましょう。',
  draftC:[{id:'say', t:'岩に命じよ'},{id:'hit', t:'岩を打て'},{id:'we', t:'われわれが水を出さなければならないのか'},{id:'thx', t:'主が水をくださる'},{id:'two', t:'杖で岩を二度打った'},{id:'did', t:'そのとおりに行った'},{id:'out', t:'豊かに湧き出た'},{id:'no', t:'出なかった'}],
  draftHint:{hit:'それは、一度目の岩のときのことばだよ。', did:'それは、レフィディムでのこと。カデシュでは、どうだったかな。', thx:'そう言ってほしかったね。でも、本文に書かれていることばは……。', no:'水は、出たんだ。そこが、この話の考えどころなんだよ。', _:'もう一度、二つの場面を見くらべてみよう。'},
  gridTitle:'結果だけで、わかるだろうか', gridLead:'二つの岩について、マスをタップして ○ か × を入れましょう。',
  gridAns:[[1,1],[0,1]], gridCols:['命じられたとおりだった','水は出た'],
  gridBad:'「水が出た」だけを見ると、二つは同じに見えるね。もう一つの列は、どうだったかな。',
  judgeTitle:'「水が出た」ことから、言えること・言えないこと',
  judgeT:[{id:'yes', label:'言える', accept:['c1','c2']},{id:'no', label:'これだけでは言えない', accept:['c3','c4']}],
  judgeC:[{id:'c1', t:'主は、渇いた民に水をくださった'},{id:'c2', t:'民も家畜も、飲むことができた'},{id:'c3', t:'リーダーのしたことは、正しかった'},{id:'c4', t:'同じやり方を、次もすればよい'}],
  judgeHint:{c3:'カデシュでも水は出た。でも主は、わたしを信頼しなかった、と言われたよ。', c4:'一度目と二度目では、言われたことがちがったよね。', _:'水が出たことで、確かになったのは何だろう。'},
  after:[
    {w:'haru', f:'ask', t:'モーセさん、あんなにがんばってきたのに、入れなくなったの？'},
    {w:'cook', f:'sad', t:'うん。ぼくも、ここは描くのがつらかった。……でも、消さないでおくね。'},
    {w:'haru', f:'ask', t:'まちがえたら、もうおしまい？'},
    {w:'cook', f:'listen', t:'おしまいには、ならなかったんだ。民は水を飲んだし、主はこのあとも、モーセと話してくださった。次の場所で、続きを見よう。'}],
  after2:[
    {w:'haru', f:'ask', t:'どうして、聖書は、モーセさんの失敗まで書いたの？'},
    {w:'cook', f:'think', t:'書いてあるから、水をくださったのが、だれなのかがわかる。すごい人の話だけなら、わからなかったかもしれない。'},
    {w:'haru', f:'smile', t:'ぼくたちが倒れないように、でもあるのかな。'}],
  ref2:'co10_6_13',
  refs:['nm20_6_8','nm20_9_11','nm20_12_13'],
  kai:'20章を読む鍵は、「神の指示」と「その実行」をくらべることだ、と注解者は言います。水は出ましたが、主が命じられた方法ではありませんでした。モーセの怒りのことば(詩篇106篇は「軽率なこと」と呼びます)と、二度打ったこと。それらを合わせて、主は「わたしを信頼せず、聖であることを現さなかった」と言われました。何がいちばんの問題だったかには、いくつかの見方があります。',
  kaiSrc:'参考: ティンデル聖書注解 民数記(G・J・ウェナム)',
  teki:'「うまくいったから、正しかった」と言いそうになった場面はないでしょうか。人への怒りがたまっているとき、だれの前に持って行けるでしょう。',
  card:['岩の絵の絵札。水は、岩からも、モーセからも出たのではありません。くださったのは主です。']
};

/* ---------- F 川の手前 ---------- */
X.F = {
  warn:'この地点では、モーセの死と、民との別れを扱います。静かに描いていますが、いまつらい時は、とばして先に進むこともできます。',
  intro:[
    {w:'mio', f:'ask', t:'モーセさん、ここまで来たのに、川を渡れないの？'},
    {w:'cook', f:'sad', t:'うん。……ぼくは「モーセは川を渡って、旅を終えた」って書いちゃったんだ。そうだったらいいなって。'},
    {w:'cook', f:'spin', t:'でも、ほんとうのことを見に行こう。山の上から、輪で遠くをのぞいてみて。'}],
  panTitle:'山の上からの眺め', panLead:'主がモーセに見せられた土地の名を、輪でさがします。',
  clues:[
    {id:'gil', t:0, x:86, y:52, ic:'place', n:'ギルアデ、ダンまで', x1:'まず、ギルアデからダンまで。', ref:'dt34_1_4'},
    {id:'naf', t:0, x:62, y:24, ic:'place', n:'ナフタリの全土', x1:'北の、ナフタリの全土。', ref:'dt34_1_4'},
    {id:'efr', t:0, x:42, y:34, ic:'place', n:'エフライムとマナセの地', x1:'なだらかな山地、エフライムとマナセの地。', ref:'dt34_1_4'},
    {id:'jud', t:0, x:20, y:28, ic:'place', n:'ユダの全土、西の海まで', x1:'ユダの全土を、西の海まで。', ref:'dt34_1_4'},
    {id:'neg', t:0, x:14, y:58, ic:'place', n:'ネゲブ', x1:'南の乾いた地、ネゲブ。', ref:'dt34_1_4'},
    {id:'jer', t:0, x:48, y:64, ic:'palm', n:'なつめやしの町エリコ、ツォアルまで', x1:'川の向こうの低地、エリコの平地をツォアルまで。', ref:'dt34_1_4'}],
  panNote:'地名の置き場所は、絵の上の目安です。実際の見え方や方角を正確に表したものではありません。',
  panEnd:'主は言われた。これが、わたしがアブラハム、イサク、ヤコブに誓った地である。あなたの目に見せたが、あなたがそこへ渡って行くことはできない。',
  eraseTitle:'クックの一行を消す', eraseLead:'「モーセは川を渡って、旅を終えた」。クックは、この一行を消すことにしました。', eraseLabel:'指でこすって、一行を消そう', eraseBtn:'消しゴムで消す(タップでも消せます)',
  spTitle:'三つの見開きに書く', spLead:'消したあとに、三つの見開きができました。札を、合うページに置きましょう。',
  spT:[{id:'mo', label:'モーセがしたこと'},{id:'jo', label:'ヨシュアに委ねられたこと'},{id:'go', label:'神が、これからもなさること'}],
  spC:[
    {id:'m1', to:'mo', t:'みおしえを書き記して、渡した'},{id:'m2', to:'mo', t:'ヨシュアの上に手を置いた'},{id:'m3', to:'mo', t:'山の上から、地を見た'},
    {id:'j1', to:'jo', t:'民とともに、その地に入る'},{id:'j2', to:'jo', t:'民に、地を受け継がせる'},
    {id:'g1', to:'go', t:'先に立って進まれる'},{id:'g2', to:'go', t:'見放さず、見捨てない'}],
  spC2:[{id:'m4', to:'mo', t:'「覚えていなさい」と、道のりを語り直した'},{id:'g3', to:'go', t:'先祖に誓われたことを、果たされる'}],
  spDecoy:{id:'x1', t:'モーセが、ヨルダン川を渡る'},
  spHint:{x1:'モーセは、川を渡らなかった。渡れないことを、民にも、自分の口で伝えたんだ。この札は、机の上に置いておこう。', m2:'手を置いたのは、だれだったかな。', g1:'ヨシュアも民の先頭に立つ。でも「先に立って進まれる」と言われた方は……。', _:'だれが、だれに、したことだろう。申命記31章と34章が手がかりだよ。'},
  spOk:'三つに分けたら、はっきりした。モーセの仕事には終わりがあって、ヨシュアの仕事には始まりがある。神さまのところには……終わりがない。',
  after:[
    {w:'mio', f:'ask', t:'モーセさん、かわいそう。'},
    {w:'cook', f:'listen', t:'うん。三十日間、みんなも泣いたって書いてある。悲しんでいいんだと思う。'},
    {w:'mio', f:'ask', t:'……でも、見せてもらえたんだね。'},
    {w:'cook', f:'pause', t:'うん。見せてもらって、葬っていただいた。……ここから先、ぼくの鉛筆は止まったまま。続きは、焚き火のところで書こう。'}],
  after2:[
    {w:'mio', f:'ask', t:'ヨシュアさんは、モーセさんみたいにならなきゃいけなかったの？'},
    {w:'cook', f:'think', t:'主は「モーセとともにいたように、あなたとともにいる」って言われた。モーセと同じ人になれ、とは言われなかったんだ。'},
    {w:'mio', f:'smile', t:'おなじなのは、いっしょにいてくださる方なんだね。'}],
  ref2:'jos1_1_9',
  refs:['dt31_1_6','dt31_7_8','dt34_5_8','dt34_9_12'],
  kai:'申命記31章について、注解者は「イスラエルの指導者は、主であり続ける」と書いています。ヨシュアは、その主に仕える人として立てられました。のちにヘブル人への手紙は、しもべとして忠実だったモーセと、御子キリストをくらべ、キリストに目を向けるよう招きます(3章1〜6節)。',
  kaiSrc:'参考: ティンデル聖書注解 申命記(J・A・トンプソン)',
  teki:'自分がいなくなったあとも続いてほしい働きは何でしょう。それを次の人に渡すとき、「やり方」のほかに、どなたのことを伝えますか。',
  card:['旅帳のしおりの絵札。どこまで読んだかを、次に読む人に知らせるしるしです。']
};

/* ---------- B 二巡目 ---------- */
X.B.after2 = [
  {w:'mio', f:'ask', t:'天幕に四人いたら、いちばん小さい子の分は、だれが集めるの？'},
  {w:'cook', f:'think', t:'天幕にいる人数に従って、だったね。集められない人の分も、だれかが集めたんだ。'},
  {w:'mio', f:'smile', t:'量ってみたら、足りない人がいなかった！'}];
X.B.ref2 = 'co2_8_13_15';
})();

/* ==== 16_text_modes.js ==== */
/* 探索・研究・研修・語り継ぎの文。k:'sui'=歴史的な推定(参考にした本を src に) */
(function(){
const K = window.K40, D = K.data, HB = 'ビムソン『わかりやすい旧約時代の生活ハンドブック』', AT = 'バレット『コンサイス聖書歴史地図』', TE = 'ティンデル聖書注解 出エジプト記', TN = 'ティンデル聖書注解 民数記', TD = 'ティンデル聖書注解 申命記';
/* 探索: 輪で調べるもの(各地点4つ)＋砂の下の記憶のかけら2つ */
D.look = {
 A:[
  {id:'LA1', x:24, y:62, ic:'rock', n:'海はどこか', k:'sui', x1:'渡った場所には複数の説があり、確定していない。この絵は特定の場所を描いたものではない。', src:AT},
  {id:'LA2', x:74, y:58, ic:'cloth', n:'厚い外套', k:'sui', x1:'旅する人の外套は、夜には掛け布団の代わりになった。急いで出て来た人たちの、大切な持ち物だったと考えられる。', src:HB+'、出エジプト記22章26〜27節'},
  {id:'LA3', x:50, y:30, ic:'fire', n:'雲の柱、火の柱', k:'yoshi', x1:'主は、昼は雲の柱、夜は火の柱の中にいて、民の前を進まれた。', src:'📖 出エジプト記 13章21〜22節'},
  {id:'LA4', x:46, y:78, ic:'mill', n:'種なしのパン', k:'yoshi', x1:'エジプトを急いで出たので、民はパン種の入っていない生地のまま、パンを焼いた。', src:'📖 出エジプト記 12章39節'}],
 B:[
  {id:'LB1', x:26, y:70, ic:'milk', n:'オメルとは', k:'yoshi', x1:'一オメルは、一エパの十分の一。いまの量にすると二リットル前後と考えられるが、推定には幅がある。', src:'📖 出エジプト記 16章36節(量の換算は推定)'},
  {id:'LB2', x:76, y:52, ic:'plant', n:'マナの正体?', k:'kai', x1:'荒野の木に付く甘い分泌物ではないか、という説もある。注解者は、神がどんな手段を用いられたかをせんさくするより、神が養われたことに目を向けるよう勧める。', src:TE},
  {id:'LB3', x:48, y:34, ic:'star', n:'荒野の夜つゆ', k:'sui', x1:'空気中の水分が、冷えた夜に露になる。雨の少ない土地では、露も大切な水だった。', src:HB},
  {id:'LB4', x:58, y:80, ic:'mill', n:'ひき臼と平たいパン', k:'sui', x1:'当時の人は、石の臼で粉をひき、平たいパンを焼いた。民はマナも、ひいたり、鍋で煮たりした。', src:HB+'、民数記11章8節'}],
 C:[
  {id:'LC1', x:50, y:58, ic:'tent', n:'天幕のつくり', k:'sui', x1:'今日のベドウィンの天幕に似た、横長の形だったと考えられている。やぎの毛の布や皮を、柱と綱と杭で張った。', src:HB},
  {id:'LC2', x:20, y:44, ic:'goat', n:'やぎと羊', k:'yoshi', x1:'民は、羊や牛など、多くの家畜を連れて旅に出た。乳や毛や皮が、荒野の暮らしを支えたと考えられる。', src:'📖 出エジプト記 12章38節'},
  {id:'LC3', x:80, y:42, ic:'fire', n:'夕暮れの火', k:'sou', x1:'天幕のそばの火で、その日の分を焼く。……クックは、ここでにおいを描こうとして、うまくいかなかった。', src:'物語上の場面'},
  {id:'LC4', x:38, y:82, ic:'hand', n:'羊飼いの杖', k:'yoshi', x1:'モーセの杖は、もとは羊を飼うときの杖だった。', src:'📖 出エジプト記 3章1節・4章2節'}],
 D:[
  {id:'LD1', x:28, y:66, ic:'plant', n:'ざくろといちじく', k:'yoshi', x1:'偵察の人たちは、ぶどうのほかに、ざくろといちじくも持ち帰った。', src:'📖 民数記 13章23節'},
  {id:'LD2', x:76, y:28, ic:'wall', n:'高い城壁の町', k:'sui', x1:'カナンの町には、丘の上に城壁をめぐらしたものがあった。天幕で暮らす人たちには、とても大きく見えただろう。', src:'📖 民数記 13章28節をもとにした推定'},
  {id:'LD3', x:50, y:46, ic:'grape', n:'「エシュコル」', k:'yoshi', x1:'「エシュコル」は「房」という意味。切り取ったぶどうの房にちなんで、谷の名になった。', src:'📖 民数記 13章24節'},
  {id:'LD4', x:62, y:76, ic:'foot', n:'四十日の道のり', k:'yoshi', x1:'南のネゲブから北のレホブのあたりまで、四十日かけて見て回った。', src:'📖 民数記 13章21〜25節、'+AT}],
 E:[
  {id:'LE1', x:30, y:30, ic:'rock', n:'二つの「岩」', k:'kai', x1:'出エジプト記17章と民数記20章では、もとのことばで「岩」を表す語がちがう。二つは別の出来事として読むのがふさわしい、と注解者は言う。', src:TE},
  {id:'LE2', x:74, y:60, ic:'skin', n:'皮袋', k:'sui', x1:'飲みものは、動物の皮で作った袋に入れて運んだ。袋がからになれば、つぎの水場まで何もない。', src:HB},
  {id:'LE3', x:48, y:76, ic:'plant', n:'水ぎわの草', k:'sui', x1:'岩の割れ目や涸れ谷の近くには、水があると草木が育つ。荒野でも、生きものは水のそばに集まる。', src:'地形についての一般的な推定'},
  {id:'LE4', x:66, y:28, ic:'word', n:'「カデシュ」', k:'kai', x1:'「カデシュ」は「聖なる」ということばと響き合う。主はその場所で、ご自分が聖であることを示された。', src:TN+'、民数記20章13節'}],
 F:[
  {id:'LF1', x:50, y:62, ic:'palm', n:'なつめやしの町', k:'yoshi', x1:'エリコは「なつめやしの町」と呼ばれた。', src:'📖 申命記 34章3節'},
  {id:'LF2', x:22, y:26, ic:'place', n:'見えるはずのない海', k:'kai', x1:'ネボの山から西の海までは、ふつうは見えないとされる。見えた範囲は、与えられる地の全体を表している、と注解者は読む。', src:TD},
  {id:'LF3', x:78, y:44, ic:'star', n:'百二十年', k:'kai', x1:'モーセの百二十年は、四十年が三つ。エジプトで四十年、ミディアンで四十年、荒野で四十年と数えられてきた。', src:TD+'、使徒の働き7章23・30・36節'},
  {id:'LF4', x:38, y:46, ic:'cloth', n:'ヨルダン川の草むら', k:'sui', x1:'川の両岸は低地で、緑が濃かったと考えられる。渡るのは、刈り入れのころ、水があふれる季節だった。', src:'📖 ヨシュア記 3章15節'}]
};
/* 研究: 文脈・観察・福音・適用・祈り・次の一歩 */
D.study = {
 A:{ctx:'エジプトの奴隷だった民が、過越の夜に導き出された直後の出来事です(出12〜13章)。この救いは、旧約聖書の中で何度も思い起こされ、語り直されます。',
  obs:['民は、だれに向かって叫びましたか。そのあと、だれを責めましたか。(14:10〜12)','海を退かせたのはだれで、何が用いられましたか。(14:21)','歌の中で、ほめたたえられているのはだれですか。(15:1〜18)'],
  gos:'民は、強かったから救われたのではなく、叫ぶことしかできない時に救われました。新約聖書は、キリストが私たちのために成し遂げてくださった救いを、恵みによる神の賜物と語ります(エペソ2章8〜9節)。', gr:['ex14_13_14','ex14_26_31'],
  app:['会の歴史を語るとき、だれの働きとして語っているだろう。','怖がっている人に「信仰がない」と言う前に、できることは何だろう。'], pray:'こわい時に、あなたに叫ぶことを教えてください。救ってくださったことを、歌い、語る者にしてください。', step:'今週、自分が助けられた場面を一つ思い出して、三行で書いてみる。'},
 B:{ctx:'海を渡って約一か月後。民は食べ物のことで不平を言いました。十戒が与えられる前に、マナを通して安息日のリズムが教えられています。',
  obs:['主は、何のために「その日の分」を集めさせましたか。(16:4)','多く集めた人と少なく集めた人は、どうなりましたか。(16:17〜18)','ふつうの日と六日目では、言われたことがどうちがいましたか。(16:19・23)'],
  gos:'イエスは、荒野のマナを引いて「わたしがいのちのパンです」という意味のことを語られました(ヨハネ6章)。養いは、パンだけで終わりません。神ご自身が、御子を与えてくださいました。', gr:['jn6_31_35','mt4_1_4','mt6_11'],
  app:['休むための準備を、だれかひとりに背負わせていないだろうか。','「足りないかもしれない」という不安で、にぎりしめているものは何だろう。'], pray:'日ごとの糧を、今日もお与えください。休む日を、感謝して受け取らせてください。', step:'次の休みの日のために、前もって済ませること・人に頼むことを一つずつ決める。'},
 C:{ctx:'出エジプト記の順序では、シナイで律法を受け取る直前です。しゅうとイテロは、主がしてくださったことを聞いて喜び、主をほめたたえたあとで、モーセの一日を見ました(18:1〜12)。',
  obs:['モーセは、なぜひとりで聞いていると答えましたか。(18:15〜16)','助言の中で、モーセが続けるべきことは何ですか。(18:19〜20・22)','えらぶ人の条件は何ですか。(18:21)'],
  gos:'モーセは民のために神の前に立ちましたが、彼も疲れる人でした。聖書は、神と人との間の仲介者として、キリスト・イエスを示します(Ⅰテモテ2章5節)。リーダーは救い主ではない、ということは、重荷ではなく福音です。', gr:['ex18_19_20','nm11_14_17'],
  app:['自分がいないと止まる仕事は何だろう。','助言してくれる「外からの目」を、持っているだろうか。'], pray:'私は、すべてを担える者ではありません。ともに担う人を見る目と、頼む勇気をください。', step:'今週、仕事を一つえらび、「何を・どこまで・困ったらだれに」を添えて人に任せる。'},
 D:{ctx:'シナイを出て、約束の地の入口カデシュまで来た時のことです。偵察は、主が「与えようとしている地」を見るためのものでした(13:1〜2)。',
  obs:['偵察の報告のうち、見て確かめたことはどれですか。(13:27〜29)','カレブとヨシュアは、住民の強さを否定しましたか。(13:30、14:6〜9)','モーセは、何を根拠に赦しを願いましたか。(14:13〜19)'],
  gos:'民が拒んだ夜にも、主は「怒るのに遅く、恵み豊か」な方として赦しを示されました。しかし、不信の結果も残りました。ヘブル人への手紙は、この出来事を引いて「今日」御声を聞くように招きます。', gr:['nm14_11_19','heb3_7_4_11'],
  app:['反対意見を「不信仰」と決めつけていないだろうか。','約束と、自分たちの願望を、取りちがえていないだろうか。'], pray:'見えるものに目をふさがず、あなたのおことばを忘れない目をください。', step:'次の話し合いで、紙を三つに分け「見たこと・判断・聖書のことば」を書いてみる。'},
 E:{ctx:'一度目は旅のはじめ、二度目は四十年の終わり近くです。二度目の直前に、姉ミリアムが亡くなっています(民20:1)。',
  obs:['二つの場面で、主が命じられたことばはどうちがいますか。(出17:6、民20:8)','モーセは民に何と言いましたか。(民20:10)','主は、何が問題だったと言われましたか。(民20:12)'],
  gos:'パウロは、荒野の民が飲んだ岩を、キリストを指すものとして読みました(Ⅰコリ10:4)。リーダーが失敗した日にも、主は渇いた民に水をくださいました。ヘブル人への手紙は、しもべとして忠実だったモーセにまさって、御子キリストに目を向けるよう招きます(3章1〜6節)。', gr:['co10_1_4','heb3_1_6'],
  app:['結果が良かったために、ふり返らずにいることはないだろうか。','失敗したリーダーに、責任と、支えの両方をどう用意できるだろう。'], pray:'怒りが先に立つ時、口をひらく前に、あなたの前にひれ伏させてください。', step:'最近うまくいったことを一つ、「だれが助けてくださったか」という目でふり返る。'},
 F:{ctx:'モアブの草原。約束の地を前に、モーセは新しい世代に語り直し、律法を書いて渡し、ヨシュアを立てました(申1〜34章)。',
  obs:['民に先立って進むのはだれだと、モーセは言いましたか。(31:3・8)','律法は、いつ、だれに読み聞かせるよう命じられましたか。(31:10〜13)','モーセのしたこと、できなかったことは何ですか。(34章)'],
  gos:'モーセは地に入れず、ヨシュアもやがて死にました。ヘブル人への手紙は、ヨシュアが与えた安息よりもさらに先の、神の安息が残っていると語ります(4章8〜11節)。導き続けてくださるのは、いつまでも変わらない主です(13章8節)。', gr:['dt8_7_10','dt31_7_8','heb3_1_6'],
  app:['次の人に渡していない「名前・鍵・理由」はないだろうか。','引き継ぐ相手に、任せるだけでなく、励ましのことばを伝えただろうか。'], pray:'終わりのある者として、忠実に仕えさせてください。次に歩む人とともに、あなたがいてください。', step:'担っている奉仕を一つえらび、引き継ぎの紙を一枚書きはじめる。'}
};
/* 研修: 30分(導入2・試遊8・聖書7・再挑戦5・対話と次の一歩8) */
D.train = {
 A:{aim:'救いの証しを、恐れの場面もふくめて語る', q0:'最近聞いた証しや報告で、いちばん心に残っているのは、どんな場面ですか。', read:'出エジプト記 14章10〜22節、15章1〜2節', again:'参加者のひとりが「歌の場面」だけで話し、もうひとりが「恐れ・救い・歌」の順で話す。聞こえ方のちがいを比べる。', talk:['民が恐れてモーセを責めたことを、聖書が書き残しているのはなぜだと思いますか。','私たちの会の歴史を語るなら、どの「眠れない夜」を省かずに話しますか。']},
 B:{aim:'備えることと、委ねること', q0:'「明日の分」を心配して、つい抱えこんでしまうものは何ですか。', read:'出エジプト記 16章4〜5節、16〜30節', again:'六日目だけを取り出し、「取っておかない」場合と「取っておく」場合を、隣の人と一日ずつ演じて比べる。', talk:['同じ「取っておく」が、不信になる日と備えになる日があるのはなぜでしょう。','奉仕のチームに「休む日」を守るため、六日目の備えにあたることは何ですか。']},
 C:{aim:'抱えこまず、教え、任せ、引き受ける', q0:'自分がいないと止まってしまう仕事が、いくつありますか。', read:'出エジプト記 18章13〜27節', again:'いま抱えている仕事を三つ付せんに書き、「みんなに教える・任せる・自分が引き受ける」に置き直す。', talk:['モーセが「聞き入れた」ことの難しさは、どこにあったでしょう。','任せたあとに「もう関わらない」にならないため、何を決めておきますか。']},
 D:{aim:'見たもの・判断・神のことばを読み分ける', q0:'会議で、反対意見を言いにくいと感じたことはありますか。', read:'民数記 13章25〜33節、14章6〜9節', again:'実際の議題を一つえらび、紙を三つに折って「見たこと・判断・聖書のことば」に書き分ける。', talk:['十人の報告のうち、正しかった部分はどこですか。','「約束」と「私たちの希望」を取りちがえないために、何ができますか。']},
 E:{aim:'結果だけで評価しない。失敗を語る', q0:'「うまくいったから、よし」と流してしまったことはありますか。', read:'出エジプト記 17章1〜7節、民数記 20章1〜13節', again:'最近の行事を一つえらび、「目標どおりか」「大切な約束どおりか」の二つの欄で、○×ではなく一言ずつ書く。', talk:['モーセは、どんな重荷をかかえていたでしょう。本文から言えることと、想像とを分けて話してください。','失敗したリーダーに、責任と支えの両方をどう用意しますか。']},
 F:{aim:'次の人に渡す', q0:'前の担当の人から受け取って、うれしかったものは何ですか。', read:'申命記 31章1〜13節、34章1〜9節', again:'自分の奉仕を一つえらび、「私がしたこと・次の人に委ねること・神がなさること」の三つの見開きを書く。', talk:['モーセが「渡れない」ことを自分の口で伝えたのは、なぜ大切だったでしょう。','引き継ぎで、やり方のほかに伝えたいことは何ですか。']}
};
D.trainFlow = [
 {t:'導入', m:2, how:'今日の場面と目当てを読み、最初の問いを出します。', wait:'問いを出したら、10秒は何も足さずに待ちます。最初の人が話し終えたら、「ほかには」とだけ言って、もう一度待ちます。'},
 {t:'試遊', m:8, how:'画面を囲んで、ひとりが操作し、ほかの人が助言します。', wait:'まちがえても、進行役はすぐに答えを言いません。「何を見て、そう思いましたか」と聞いて待ちます。'},
 {t:'聖書を開く', m:7, how:'紙の聖書で本文を声に出して読みます。画面の要旨ではなく、本文で確かめます。', wait:'読み終えたら、1分間の黙読の時間をとります。沈黙は失敗ではありません。'},
 {t:'別の方法で再挑戦', m:5, how:'もう一度、別のやり方で取り組みます。', wait:'話していない人がいたら、「聞いていて気づいたことはありますか」と一度だけ招き、話さない自由も守ります。'},
 {t:'対話と次の一歩', m:8, how:'問いを一つえらんで話し合い、次の一歩をひとりずつ決めます。', wait:'自分の失敗談を求めません。話したい人が、話せる範囲で話します。聞いた話は、この場に置いて帰ります。'}];
D.tx.modes = {
  study:['文脈','観察','福音','適用','祈り','次の一歩'],
  studyMemo:'気づいたことを書く(この端末の中だけ。外には送られません)',
  hand:{
    lead:'ふたりで一台のスマートフォンを使います。親子でも、世代のちがう友だちでも。六枚の絵札から、相手に見えないように三枚ずつえらびます。',
    pass:(a) => a+'に、スマートフォンを渡してください。',
    pick:(a) => a+'の番。相手に話したい三つを、話す順にえらびます。',
    same:'ふたりとも、同じ三つをえらびました。では、順番を変えると、話はどう変わるでしょう。どちらかひとりが、順番を入れかえてみてください。',
    diff:'えらんだ三つが、ちがいました。相手がえらんで、自分がえらばなかった札を見てください。',
    tell:(a, b) => a+'が話し、'+b+'が聞きます。画面のことばは、手がかりです。自分のことばで話してください。',
    ask:(a) => a+'へ。いまの話でいちばん心に残ったことを、相手に一つだけ返してください。',
    practice:'次回、成功談の中に、助けられた場面を一つ添える。',
    end:'今日聞いた話の中で、だれかに伝えたいものはありましたか。'}
};
})();

/* ==== 17_text_side.js ==== */
/* v1.1.0 の文: 寄り道・文様・十二の石・宿営・今日の分・青いひも・夜空。
   せりふ、文様、布、石塚、飾り、ひもは、すべて物語上の創作。聖書の要旨は 10_refs.js から引く。 */
(function(){
const K = window.K40, D = K.data; D.tx = D.tx || {};
const X = D.tx.side = {};

/* ---------- 寄り道 ---------- */
X.cloud = {t:'雲の柱を追って', no:'寄り道 一', ref:'民数記 9章15〜23節', d:'雲が動けば歩き、とどまれば宿営する。いつ動くかは、だれにも分かりません。', after:'A', time:'約2分',
  intro:[{w:'cook', f:'hello', t:'ちょっと寄り道。この旅には、「いつ出発するか」を自分では決められない日が、たくさんあったんだ。'},{w:'yui', f:'ask', t:'「じゃあ、だれが決めたの？」'},{w:'cook', f:'calm', t:'雲だよ。雲が上ったら歩く。とどまったら、待つ。やってみよう。'}],
  go:'雲が上った。押しているあいだ、歩きます', wait:'雲がとどまった。ここで宿営します', early:'雲は、まだとどまっている。', slow:'雲が、前で待っている。', bar:'歩く',
  rests:[{d:'夕方から朝まで', n:0, u:'一夜'},{d:'二日', n:2, u:'日'},{d:'ひと月', n:30, u:'日'},{d:'一年', n:365, u:'日'}],
  life:[[['tent','天幕の綱を張り直す','綱がゆるむと、風で鳴る。'],['fire','火のそばで話す','「あしたは、歩くのかな。」']],[['goat','羊に水を飲ませる','朝の仕事は、待つ日にもある。'],['mill','粉をひく','ごろごろ、と石の音がする。']],[['cloth','着物のほころびを縫う','隣の天幕の人が、糸を分けてくれた。'],['speak','子どもに話して聞かせる','「海を渡った夜のことを、もう一回。」'],['ear','だれかの話を聞く','急がない日は、よく聞ける。']],[['plant','草の生える場所をおぼえる','四つの季節を、同じ場所で見た。'],['song','歌をおぼえる','小さかった子が、いっしょに歌っている。'],['hand','年をとった人の手を引く','歩幅を合わせるのが、上手になった。']]],
  end:'進む日も、とどまる日も', endT:'あなたは、四つの宿営を歩きました。とどまった長さは、毎回ちがいました。',
  kai:'本文は、「主の命によって」という言い方を、くり返しています。早く着くことより、いっしょに動くことが、この旅の歩き方だった、と読めます。いまの私たちに雲の柱が見える、という意味ではありません。',
  teki:'いまは進むときでしょうか、とどまるときでしょうか。待つ日に、だれと何をして暮らしますか。'};
X.hill = {t:'丘の上の手', no:'寄り道 二', ref:'出エジプト記 17章8〜13節', d:'モーセの手は、ひとりでは上げつづけられませんでした。両側から支えます。ふたりで遊ぶのがおすすめです。', after:'B', time:'約2分',
  intro:[{w:'cook', f:'think', t:'この丘の上の絵、はじめは「モーセひとりが、ずっと手を上げていた」って描いたんだ。'},{w:'haru', f:'ask', t:'「ずっと？ ぼく、手を上げてるだけで、すぐ疲れるよ。」'},{w:'cook', f:'spin', t:'そう。だから、確かめに行こう。'}],
  solo:'まず、ひとりで。ボタンを押しているあいだ、手が上がります', solo2:'だんだん、重くなってきた……', tired:'手が、下がってしまう。……アロンとフルが、石を運んできた。', stone:'石をすすめる', sit:'モーセは石に腰掛けた。こんどは、両側から支えよう',
  both:'左右を押さえて、日が沈むまで', bothP:'ふたりで遊ぶなら、ひとりが片側ずつ。ひとりなら、両手の親指で。かわるがわる押しても支えられます。', keyP:'キーボードでは F と J でも支えられます。', left:'アロンの側', right:'フルの側', droopL:'こちらの手が、下がってきた', done:'日が沈んだ。手は、最後まで上がっていた。',
  valley:['谷: 押されている','谷: 持ちこたえている','谷: 押し返している'],
  end:'支えられていた手', endT:'ひとりで上げた手は、下がりました。支えられた手は、日が沈むまで上がっていました。(ここでの操作は、このゲームの創作です)',
  kai:'手を上げることは、祈りのしぐさとして説明されることが多い、と注解者は言います。戦いの合図と見る説もあります。本文には「祈った」とは書かれていません。はっきり書かれているのは、手が重くなったことと、二人が支えたことです。',
  kaiSrc:'参考: ティンデル聖書注解 出エジプト記(17章8〜16節)',
  teki:'いま、だれの手が下がりかけていますか。あなたの手を支えてくれているのは、だれでしょう。'};
X.horn = {t:'銀のラッパ', no:'寄り道 三', ref:'民数記 10章1〜10節', d:'二本か、一本か。長くか、短くか。合図がちがえば、集まる人も変わります。', after:'C', time:'約3分',
  intro:[{w:'cook', f:'listen', t:'これだけたくさんの人に、どうやって「集まって」や「出発」を伝えたと思う？'},{w:'mio', f:'ask', t:'「大声で？」'},{w:'cook', f:'joy', t:'銀のラッパだよ。吹いたのは祭司たち。ぼくらは、旅帳の中で合図の稽古をしてみよう。'}],
  table:[['二本で、長く','全会衆が、天幕の入り口に集まる'],['一本で、長く','かしらである族長たちが集まる'],['短く(一度目)','東側の宿営が出発する'],['短く(二度目)','南側の宿営が出発する']],
  how:'長く＝押しつづけて、はなす。短く＝トントンと続けて押す。', btnL:'一本目', btnR:'二本目', btnB:'二本いっしょに', peek:'合図の表を見る', hide:'表をしまう', start:'表をしまって、稽古をはじめる',
  asks:[{q:'全会衆を、天幕の入り口に集めたい。', a:'all'},{q:'族長たちだけに、集まってほしい。', a:'chief'},{q:'東側の宿営に、出発を知らせたい。', a:'east'},{q:'つづけて、南側の宿営にも出発を知らせたい。', a:'south'},{q:'みんなに、もう一度、天幕の前に集まってほしい。', a:'all'},{q:'小さな相談だ。かしらたちだけ、来てほしい。', a:'chief'}],
  got:{all:'全会衆が集まった。', chief:'族長たちが集まった。', east:'東側の宿営が、出発した。', south:'南側の宿営が、出発した。'},
  miss:{all:'あれ、みんなが集まってきた。', chief:'あれ、かしらたちだけが来た。', short:'あれ、宿営が出発しかけた。', none:'音が、うまくとどかなかった。もう一度。'},
  end:'とどく合図', endT:'同じラッパでも、吹き方がちがえば、伝わることもちがいました。',
  kai:'集める時は長く、短くは吹かない、と本文は使い分けをはっきりさせています。どんな音色だったかは、よく分かっていません。西と北の宿営の合図は、この箇所には書かれていません。',
  kaiSrc:'参考: ティンデル聖書注解 民数記(10章1〜10節)',
  teki:'「集まってほしい」と「出発しよう」が、まざって伝わっていませんか。だれに、何をしてほしいのか、合図を一つに決めてみましょう。'};

/* ---------- 織り手の文様(創作の図形。ヘブル語でも、実在の文字でもない) ---------- */
X.glyph = {t:'文様帳', lead:'旅の布には、織り手の文様が織りこまれていました。絵と見くらべて、意味を推理しましょう。',
  rule:'意味の見当がついたら、文様をタップして、ことばを当てます。正しい見当が三つそろうと、金の糸でとまります。', note:'この文様は、このゲームが作った図形です。ヘブル語や、実際の古代の文字ではありません。',
  words:['夜','海','道','朝','パン','民','聞く','山','岩','水','子','語る','火','歌'], ans:{g1:'夜',g2:'海',g3:'道',g4:'朝',g5:'パン',g6:'民',g7:'聞く',g8:'山',g9:'岩',g10:'水',g11:'子',g12:'語る'},
  three:'三つそろった。金の糸でとまった。', few:'当てた見当のうち、正しいものは、まだ三つそろっていない。', all:'すべての文様が、読めるようになった。',
  strips:{A:{g:['g1','g2','g3'], n:'海辺の布', img:'bg_sea', c:'クックの走り書き「暗いうちに、これができた」'},B:{g:['g4','g5','g6'], n:'マナの布', img:'bg_manna', c:'クックの走り書き「目がさめると、みんなの分が」'},C:{g:['g4','g1','g6','g7'], n:'長い列の布', img:'bg_tents', c:'クックの走り書き「日の出から、日の入りまで。最後の文様は、しゅうとの前のモーセ」'},D:{g:['g6','g8','g3'], n:'ぶどうの布', img:'bg_grapes', c:'クックの走り書き「十二人が、のぼって、帰ってきた」'},E:{g:['g9','g10','g6'], n:'二度の岩の布', img:'bg_rock', c:'クックの走り書き「のどがかわいた人たちに」'},F:{g:['g8','g11','g12'], n:'川の手前の布', img:'bg_nebo', c:'クックの走り書き「高いところから見て、あとの人たちに」'},
    cloud:{g:['g1','g3','g6'], n:'雲の柱の布', img:'bg_dawn', c:'クックの走り書き「暗くても、進めるように」'},hill:{g:['g8','g9','g6'], n:'丘の上の布', img:'bg_hill', c:'クックの走り書き「てっぺんで、腰掛けたもの」'},horn:{g:['g6','g7','g4'], n:'銀のラッパの布', img:'bg_tents', c:'クックの走り書き「合図に、みんなの耳が」'}},
  hem:[['g1','g2','g3'],['g4','g5','g6'],['g8','g9','g10'],['g11','g7','g12']], read:['夜、海に、道。','朝、パンが、民に。','山の岩から、水。','子よ、聞いて、語れ。'],
  end:[{w:'cook', f:'surprise', t:'読めた！ これ、織物のふちに、ずっと織ってあったんだ。'},{w:'yui', f:'smile', t:'「夜、海に、道。朝、パンが、民に。山の岩から、水。」'},{w:'cook', f:'joy', t:'「子よ、聞いて、語れ。」……ぼくらのことだね。'}],
  hemNote:'このことばは、六つの地点をまとめた、このゲームの創作です(手がかり: 詩篇78篇1〜8節)。'};

/* ---------- 十二の石(遊びの思い出。信仰の点数ではない) ---------- */
X.stone = {t:'十二の石', lead:'歩いた思い出が、石になって積まれます。石にさわると、クックがたずねます。', q:'「この石は、何ですか？」', note:'この石塚は創作です。ヨシュア記4章の十二の石は、部族ごとに一人ずつが、ヨルダン川の真ん中から取った石でした。ここにあるのは、あなたの遊びの思い出で、信仰を量るものではありません。',
  list:[{id:'A', ic:'sea', t:'海辺', a:'怖かった夜のあとに、歌が生まれた。それを、順番どおりに並べ直した石。'},{id:'B', ic:'jar', t:'マナ', a:'同じ器でも、残してよい日と、残さない日があった。七日間を過ごした石。'},{id:'C', ic:'staff', t:'長い列', a:'ひとりで抱えていた相談を、分けて担えるようにした石。'},{id:'D', ic:'grape', t:'偵察', a:'見たものと、判断と、約束を、ひらいて読み分けた石。'},{id:'E', ic:'water', t:'二度の岩', a:'よく似た二つの場面の、ちがうところを見つけた石。'},{id:'F', ic:'mount', t:'川の手前', a:'渡らなかった人と、渡っていく人を見送った石。'},{id:'tell', ic:'fire', t:'はじめての語り', a:'焚き火のそばで、三つの記憶を子どもたちに語った石。'},{id:'cloud', ic:'cloud', t:'雲の柱', a:'進む日と、とどまる日を、いっしょに歩いた石。'},{id:'hill', ic:'hands', t:'支えた手', a:'日が沈むまで、だれかの手を支えた石。'},{id:'horn', ic:'horn', t:'銀のラッパ', a:'合図を聞き分けた石。'},{id:'glyph', ic:'glyph', t:'文様', a:'織り手の文様を、全部読めるようになった石。'},{id:'day', ic:'bread', t:'六つの朝', a:'「今日の分」を、六回集めた石。間があいても、数は消えない。'}],
  how:{A:'「海辺」をたどる',B:'「マナ」をたどる',C:'「長い列」をたどる',D:'「偵察」をたどる',E:'「二度の岩」をたどる',F:'「川の手前」をたどる',tell:'焚き火で、はじめて語る',cloud:'寄り道「雲の柱を追って」',hill:'寄り道「丘の上の手」',horn:'寄り道「銀のラッパ」',glyph:'文様帳を、すべて読む',day:'「今日の分」を六回'}};

/* ---------- 宿営の飾り ---------- */
X.camp = {t:'宿営', lead:'旅で手に入れたものを、好きなところに置けます。つまんで動かし、下の棚にもどすと、しまえます。', empty:'まだ、何もありません。地点をたどると、飾りが増えます。',
  items:[{id:'dc_drum', from:'A', n:'タンバリン', k:'yoshi', x:'海を渡ったあと、ミリアムと女たちが手に取って踊った楽器(出エジプト記15章20節)。', p:[74,60]},{id:'dc_bread', from:'B', n:'かごのパン', k:'sou', x:'朝の分を焼いたもの。マナを焼いた形は分からないので、絵は創作。', p:[42,66]},{id:'dc_stool', from:'C', n:'相談の腰掛け', k:'sou', x:'ひとりで座りつづける椅子ではなくて、交代で座る椅子。', p:[21,60]},{id:'dc_fruit', from:'D', n:'ざくろといちじく', k:'yoshi', x:'偵察の人たちが、ぶどうといっしょに持ち帰った実(民数記13章23節)。', p:[60,68]},{id:'dc_skin', from:'E', n:'水の皮袋', k:'sui', x:'飲みものは、動物の皮で作った袋に入れて運んだ。', p:[82,67]},{id:'dc_scroll', from:'F', n:'書き記したもの', k:'yoshi', x:'モーセは、みおしえを書き記して渡した(申命記31章9節)。巻物の形は推定。', p:[27,71]},{id:'dc_rug', from:'cloud', n:'縞の敷物', k:'sou', x:'どこに宿営しても、これを敷けば、うちになる。', p:[50,78]},{id:'dc_lamp', from:'hill', n:'土のともしび', k:'sui', x:'油を入れて、口のところに火をともす、土の小さな皿のような明かり。', p:[41,58]},{id:'dc_harp', from:'horn', n:'竪琴', k:'sou', x:'合図の音のあとに、だれかが静かに弾きはじめる。', p:[79,81]},{id:'dc_goat', from:'tell', n:'子やぎ', k:'sou', x:'語りを聞きに来た、いちばん小さなお客さん。', p:[20,83]},{id:'dc_jar', from:'day3', n:'水がめ', k:'sou', x:'「今日の分」を三回集めた朝に、宿営にやって来た。', p:[66,84]},{id:'dc_tree', from:'day7', n:'アカシヤの若木', k:'sui', x:'荒野に生える木。幕屋の材料にも、アカシヤ材が使われた(出エジプト記25章)。七回目の、休みの朝の贈り物。', p:[83,57.5]}],
  from:{A:'「海辺」',B:'「マナ」',C:'「長い列」',D:'「偵察」',E:'「二度の岩」',F:'「川の手前」',cloud:'「雲の柱を追って」',hill:'「丘の上の手」',horn:'「銀のラッパ」',tell:'はじめての語り',day3:'今日の分・三回',day7:'今日の分・七回'},
  kids:{haru:['「ねえ、海の話、もう一回して。」','「ぼく、火の番、できるよ。」','「石って、積むとき、下のほうが大事なんだよ。」'],mio:['「お話の順番って、変えてもいいんだね。」','「この布の文様、毎日見てたのに、意味があったなんて。」','「あした動くのかな。雲、見てくる。」'],yui:['「タンバリン、鳴らしていい？」','「星、ぜんぶ数えられる？」','「クックの輪っか、さわってみたい。」']}};

/* ---------- 今日の分 ---------- */
X.day = {t:'今日の分', lead:'クックの旅帳に、書きまちがいが一つずつあります。ちがうところをタップしてください。', find:'どこがちがう？', hit:'見つけた。正しくは、何だったでしょう。', recall:'思い出してから、めくる', knew:'おぼえていた', weak:'あやふやだった', weakNote:'では、また別の日に出しますね。', no:'そこは、合っているよ。もう一度、読んでみよう。',
  done:'今日の分は、これでおしまい。', done2:'あすの分は、あすの朝に。', again:'今日の分は、もう集めました。', cnt:n => '集めた朝 '+n+' 回', cntNote:'続けた日数は数えていません。間があいても、減りません。', six:'六回目の朝なので、二日分です。', rest:'七回目の朝は、お休みです。', restT:'きょうは、書きまちがいをさがさなくていいよ。お茶でもいれて、ひと息つこう。', restRef:'ex16_25_30', gift:'宿営に、贈り物が届いています。', sou:'器の絵と回数は、マナの出来事にちなんだ遊びです。',
  words:['集めすぎなくていい、って、けっこう気楽だね。','きのう忘れたことを、きょう思い出した。それで十分。','同じ話でも、きのうと違うところに目がとまる。','急いで読むと、ぼくみたいに書きまちがえる。','だれかに話すと、自分がわかっていないところが、わかる。','小さい声で聞かれた質問ほど、大事だったりする。','描き直した線のほうが、好きになることもある。','荷物をおろすのも、旅の一部だね。','だれかの分まで集めようとすると、朝が終わっちゃう。','あしたの朝の自分に、少し残しておこう。宿題じゃなくて、楽しみを。'],
  /* s=文(区切り) w=ちがう区切りの番号 a=正しいことば */
  q:[
   {id:'q1', l:'A', r:'ex14_10_12', s:['軍勢が近づくと、','民は','喜んで、','主に向かって叫んだ。'], w:2, a:'非常に恐れて'},
   {id:'q2', l:'A', r:'ex14_21_22', s:['主は','一晩中、','強い西風で','海を押し戻された。'], w:2, a:'強い東風で'},
   {id:'q3', l:'A', r:'ex14_21_22', s:['民は','海の真ん中の','ぬかるんだ地を','進んだ。'], w:2, a:'乾いた地を'},
   {id:'q4', l:'A', r:'ex14_19_20', s:['雲の柱は','前からうしろに移り、','二つの陣営の','上に立った。'], w:3, a:'間に立った'},
   {id:'q5', l:'A', r:'ex15_20_21', s:['アロンの母、','ミリアムは','タンバリンを','手に取った。'], w:0, a:'アロンの姉'},
   {id:'q6', l:'A', r:'ex15_22_24', s:['海を離れて','十日の間、','荒野を歩いても','水が見つからなかった。'], w:1, a:'三日'},
   {id:'q7', l:'B', r:'ex16_13_15', s:['朝、','雨が上がると、','荒野の面に','細かいものがあった。'], w:1, a:'露が上がると'},
   {id:'q8', l:'B', r:'ex16_22_24', s:['六日目には、','一人当たり','三オメルを','集めた。'], w:2, a:'二オメルを'},
   {id:'q9', l:'B', r:'ex16_31_35', s:['人々は','荒野で','四年の間、','マナを食べた。'], w:2, a:'四十年の間'},
   {id:'q10', l:'B', r:'ex16_31_35', s:['マナは','コエンドロの','種のように','黒かった。'], w:3, a:'白かった'},
   {id:'q11', l:'B', r:'ex16_16_18', s:['多く集めた人に','余ることはなく、','少なく集めた人は','足りなかった。'], w:3, a:'足りないこともなかった'},
   {id:'q12', l:'B', r:'ex16_21', s:['日が高くなると、','地面の','マナは','固くなった。'], w:3, a:'溶けた'},
   {id:'q13', l:'C', r:'ex18_13_16', s:['民は','朝から昼まで、','モーセのまわりに','立っていた。'], w:1, a:'朝から夕方まで'},
   {id:'q14', l:'C', r:'ex18_17_18', s:['しゅうとは言った。','あなたの','していることは','りっぱだ。'], w:3, a:'良くない'},
   {id:'q15', l:'C', r:'ex18_21_22', s:['大きな事件は','長老たちのところに、','小さな事件は','彼ら自身がさばく。'], w:1, a:'モーセのところに'},
   {id:'q16', l:'C', r:'ex18_21_22', s:['千人の長、','百人の長、','三十人の長、','十人の長を立てた。'], w:2, a:'五十人の長'},
   {id:'q17', l:'C', r:'ex18_24_27', s:['モーセは','しゅうとの','言うことを','聞き流した。'], w:3, a:'聞き入れた'},
   {id:'q18', l:'D', r:'nm13_21_25', s:['彼らは','七日の','終わりに、','偵察から戻った。'], w:1, a:'四十日の'},
   {id:'q19', l:'D', r:'nm13_21_25', s:['ぶどうの','一房の枝を、','一人で','棒で担いだ。'], w:2, a:'二人で'},
   {id:'q20', l:'D', r:'nm13_26_29', s:['その地には','油と蜜が','流れている、と','報告した。'], w:1, a:'乳と蜜が'},
   {id:'q21', l:'D', r:'nm14_5_10', s:['「主がともにおられる」と','言ったのは、','ヨシュアと','アロンだった。'], w:3, a:'カレブだった'},
   {id:'q22', l:'D', r:'nm14_1_4', s:['報告を聞いて、','民は','その夜、','踊り明かした。'], w:3, a:'泣き明かした'},
   {id:'q23', l:'E', r:'ex17_5_6', s:['レフィディムで、','主は','「岩に命じよ」と','言われた。'], w:2, a:'「岩を打て」と'},
   {id:'q24', l:'E', r:'nm20_6_8', s:['カデシュで、','主は','「岩を打て」と','言われた。'], w:2, a:'「岩に命じよ」と'},
   {id:'q25', l:'E', r:'nm20_9_11', s:['カデシュで、','モーセは','杖で岩を','一度打った。'], w:3, a:'二度打った'},
   {id:'q26', l:'E', r:'nm20_1_5', s:['二度目の岩の','少し前に、','兄のアロンが','死んで葬られた。'], w:2, a:'姉のミリアムが'},
   {id:'q27', l:'F', r:'dt34_1_4', s:['モーセは','シナイ山の上から','約束の地を','見た。'], w:1, a:'ネボ山の上から'},
   {id:'q28', l:'F', r:'dt34_9_12', s:['モーセが','手を置いたので、','カレブは','知恵の霊に満たされていた。'], w:2, a:'ヨシュアは'},
   {id:'q29', l:'F', r:'dt34_5_8', s:['民は','三日の間、','モーセのために','泣き悲しんだ。'], w:1, a:'三十日の間'},
   {id:'q30', l:'F', r:'dt31_1_6', s:['モーセは','ヨルダン川を','渡ってから、','死んだ。'], w:2, a:'渡らずに'},
   {id:'q31', l:'hill', r:'ex17_8_13', s:['モーセの両手は','昼まで、','しっかり','上げられていた。'], w:1, a:'日が沈むまで'},
   {id:'q32', l:'horn', r:'nm10_1_10', s:['集会を','召集する時は、','ラッパを','短く吹いた。'], w:3, a:'長く吹いた'},
   {id:'q33', l:'cloud', r:'nm9_15_23', s:['雲が','上ると、','民は','宿営した。'], w:3, a:'旅立った'},
   {id:'q34', l:'cloud', r:'nm9_15_23', s:['幕屋の上の雲は、','夜には','水のように','見えた。'], w:2, a:'火のように'}
  ]};

/* 英語(en.js)のときは、語の順がちがうので、文の区切りごと取りかえる */
if (window.KI18N && KI18N.arano) X.day.q.forEach(q => Object.assign(q, KI18N.arano[q.id]));

/* ---------- 青いひも(現実の小さな一歩) ---------- */
X.cord = {t:'青いひもの結び目', lead:'話してみたい相手を思い浮かべて、結び目を一つ作ります。「いつになったら、だれに、何を」まで決めておくと、思い出しやすくなります。',
  ref:'nm15_37_41', refNote:'民数記の房は、主の命令を思い起こすためのしるしでした。このひもは、それにヒントを得た、ゲームの中の覚え書きです。',
  when:['つぎに、いっしょにご飯を食べるとき','寝る前の、静かな時間','教会からの帰り道','こんど、ふたりになったとき','つぎの集まりの、はじめの五分'], who:['自分の子ども','後輩','いっしょに奉仕する人','友だち','家族','まだ信じていない友だち'],
  what:[{c:'A', t:'こわかった夜に、だれに叫んだかを話す'},{c:'B', t:'「今日の分は足りた？」と聞く'},{c:'C', t:'「それ、いっしょに持とうか」と言う'},{c:'D', t:'見えているものと、頼りにしているものを分けて話す'},{c:'E', t:'うまくいった日に、だれのおかげかを話す'},{c:'F', t:'手渡したいことを、一つだけ話す'},{c:'', t:'何も教えずに、最後まで話を聞く'}],
  h:['いつになったら','だれに','何をする'], priv:'名前や、くわしい事情は書かないでください。書いたことは、この端末の中だけに残ります。', own:'自分のことばで書く', tie:'ひもを結ぶ', tied:'結び目ができた。宿営の天幕に、かけておくよ。',
  ask:'このひも、どうなった？', opt:[['done','ほどいた(やってみた)'],['keep','まだ。このままかけておく'],['redo','結び直す'],['away','そっと、しまう']],
  res:{done:'そうか。うまく話せても、話せなくても、相手のところまで行ったんだね。', keep:'だいじょうぶ。ひもは、逃げないよ。', away:'わかった。しまっておくね。また結びたくなったら、いつでも。'}, sens:'むりに話さなくていい相手や、時もあります。身の安全が心配なことは、ひとりで抱えず、相談先を使ってください。'};

/* ---------- 夜空 ---------- */
X.sky = {t:'語りの夜空', lead:'三つの記憶の組が二十の星座に、語った順番が六つの星になります。星座をタップすると、その三枚で語りはじめられます。', none:'まだ星はありません。焚き火で語ると、最初の星がともります。', ref:'dt1_10', all:'すべてをうめる必要はありません。'};
/* ---------- 織物 ---------- */
X.loom = {t:'旅の織物', lead:'地点をたどるたびに、布が一段ずつ織りあがります。寄り道は細い帯に、焚き火の語りは、両わきの金の糸になります。', note:'織物は、このゲームの創作です。'};
/* ---------- しおり(つぎにできること)・おかえり・今日はここまで ---------- */
X.wel = {same:['おかえり。火は、まだ消えてないよ。','おかえり。つづきのページ、ひらいておいたよ。'], day:['おかえり。きのうの話、もう一回したくなった？','おかえり。きょうは、どこから歩こうか。'], long:['ひさしぶり。旅帳は、そのままにしてあるよ。','おかえり。間があいても、道はなくならないよ。']};
X.stop = {t:'今日は、ここまで', lead:'つづきは、いつでも。ここまでの旅は、この端末に残っています。', nosave:'「記録を保存しない」設定なので、閉じると、この旅の記録は残りません。', next:'つぎに開くと、ここから', words:['火を小さくして、もう休もう。','話の途中でやめると、つづきが楽しみになるね。','きょう歩いた分で、十分だよ。']};
X.chap = {A:['第一の記憶','恐れと、歌'],B:['第二の記憶','七日間の器'],C:['第三の記憶','任せる一日'],D:['第四の記憶','三つに開く報告'],E:['第五の記憶','二つの岩'],F:['第六の記憶','三つの見開き']};
})();

/* ==== 18_text_guide.js ==== */
/* v1.2.0 の文: 手ならい(チュートリアル)・その場の「？」・遊び方と解説の手引き。
   k: yoshi=本文の要旨 / kai=解釈 / sui=歴史的な推定 / sou=創作。聖書の要旨は 10_refs.js から引く。 */
(function(){
const K = window.K40, D = K.data, G = D.guide = {};

/* ---------- 手ならい ---------- */
G.tut = {
  t:'クックの手ならい', ask:'はじめに、手ならいをしますか？', askT:'この旅で使う手の動きを、クックといっしょに練習します。操作が五つと、画面のしるしの見分け方で、約2分。とちゅうでやめても、あとからでもできます。',
  yes:'手ならいをする(約2分)', no:'すぐに物語をはじめる', skip:'この練習をとばす', quit:'手ならいを終える',
  intro:[{w:'cook', f:'hello', t:'来てくれて、ありがとう。ぼくはクック。旅の記録係だよ。'},{w:'cook', f:'brush', t:'出発の前に、この帳面のすみっこで、手をならしておこう。まちがえても、なにも減らないからね。'}],
  steps:[
    {id:'ring', t:'輪で、のぞく', d:'「時を映す輪」を指でつまんで、光っているところに重ねます。少し待つと、見つかります。', ok:'見つけた！ 光るところに、しばらく重ねるのがこつだよ。'},
    {id:'turn', t:'輪を、回す', d:'右の ⟳ を押すと、輪の中の時間が変わります。夜のあいだは見えないものを、朝にしてさがしましょう。', ok:'時間を変えると、見えるものも変わるんだ。'},
    {id:'place', t:'札を、置く', d:'下の札を、合うところへ運びます。札をタップしてから、置く場所をタップしても同じです。', ok:'ちがう所に置いても、札はもどってくるだけ。ヒントも出るよ。'},
    {id:'rub', t:'なでて、集める', d:'地面を指でなでると、小さな粒が器に集まります。器がいっぱいになるまで集めましょう。', ok:'さらさらって、いい音。'},
    {id:'hold', t:'押しつづける', d:'ボタンを押しているあいだ、火が育ちます。はなすと、少しずつ小さくなります(短いタップをくり返しても、育ちます)。', ok:'あったかいね。押しつづける遊びは、寄り道に出てくるよ。'}],
  mark:{t:'しるしを見分ける', d:'このゲームでは、聖書のことばと、ゲームが作ったことばを、しるしで分けています。それぞれの札は、どのしるしでしょう。', ok:'これだけは、覚えておいてね。ぼくのせりふは、ぜんぶ「☆ 創作」だよ。',
    chips:[{id:'q', t:'聖書の本文を、そのまま写したことば'},{id:'y', t:'聖書の箇所を、ゲームのことばで短くまとめたもの'},{id:'s', t:'クックや子どもたちの、せりふや出来事'}], hint:'「そのまま」か、「まとめた」か、「作った」か。札のことばを、もう一度見てみよう。'},
  end:[{w:'cook', f:'joy', t:'これで、ぜんぶ。忘れても大丈夫。こまったら、右上の「？」を押してね。'},{w:'cook', f:'calm', t:'さあ、焚き火のところへ行こう。子どもたちが待ってる。'}], endBack:'手ならいは、これでおしまい。またいつでも、できるからね。',
  ringClue:{n:'星', x:'クックが帳面にかいた、いちばん星。'}, turnClue:{n:'朝の花', x:'夜は閉じていた、小さな花。'},
  chips:[{id:'skin', t:'水の入った皮袋'},{id:'coat', t:'厚い外套'},{id:'lamp', t:'ともしび'}], slots:[{id:'a', label:'のどがかわいた時', accept:['skin']},{id:'b', label:'夜、寒い時', accept:['coat']},{id:'c', label:'夜、暗い時', accept:['lamp']}], placeHint:'その札で、こまっていることは助かるかな。', holdB:'火を育てる',
  map:[['.map .pt.now','光っている地点が、つぎの行き先です。タップすると、遊ぶ・調べる・聖書と照らす、から選べます。'],['.map .pt.fire','六つの地点をたどると、焚き火で語れます。ここが、この旅の行き先です。'],['.hub','寄り道や、遊びの思い出が増えていく場所です。赤いしるしは「新しいものがあるよ」の合図。見なくても、旅は進みます。'],['.top [data-act=how]','操作にまよったら、いつでもここ。その場の遊び方が出ます。']]
};

/* ---------- その場の遊び方(「？」とはじめての時のカード) ---------- */
/* a: はじめての時に自分から出す */
G.how = {
  ring2:{t:'輪を、器に重ねる', d:'turn', l:['輪をつまんで、器に重ねます(器をタップしても重なります)。','⟲ ⟳ で時間を回し、二つの器の「その日のことば」を見くらべます。'], c:'何が入っていたかより、「何と言われた日だったか」を見てみよう。'},
  search:{t:'輪で、手がかりをさがす', d:'move', a:1, l:['輪をつまんで動かし、光っているところに少しの間重ねます。','⟲ ⟳ があるときは、時間を回すと、べつの手がかりが見えます。'], c:'見つからない時は「クックに聞く」。輪が近くまで動くよ。'},
  place:{t:'札を、合うところへ置く', d:'place', a:1, l:['札をつまんで運ぶか、札→置く場所の順にタップします。','札がたくさんある時は、札の列を横になぞると続きが見えます。'], c:'ちがう所に置くと、札がもどってヒントが出るよ。何度でも大丈夫。'},
  week:{t:'七日間、器で集める', d:'rub', a:1, l:['朝、地面をなでて集めます。「＋ すくう」「－ もどす」でも調節できます。','集めたら「日が高くなる」を押し、夕方に、残った分をどうするか決めます。','その日のことばは、□ のらんに書いてあります。'], c:'うまくいかなかったら、前の晩や朝にもどれるよ。'},
  alone:{t:'ひとりで聞く一日', d:'tap', l:['「つぎの人の話を聞く」を押すと、日がかたむき、列が動きます。','四人ほど聞くと、夕方まで進めるボタンも出ます。'], c:'ここは、うまくやる場面じゃないよ。列がどうなるか、見ていてね。'},
  cand:{t:'輪でのぞいて、人をえらぶ', d:'cand', l:['「輪でのぞく」を押すと、評判と、日ごろの姿が入れかわります。','よいと思う人を「えらぶ」。人数がそろうと、決められます。'], c:'助言に出てきた条件と、日ごろの姿をくらべてみよう。'},
  run:{t:'三つの道に分ける', d:'run', a:1, l:['いちばん前の人の話を読み、だれが聞くとよいかを選びます。','「みんなに教える」「長に任せる」「モーセが聞く」で、日の進みかたが変わります。','日が沈むまでに列がなくなれば、できあがりです。'], c:'同じことを聞きに来た人は、何人いるかな。'},
  cmp:{t:'二つを見くらべる', d:'cmp', a:1, l:['⟲ ⟳ を押すと、二つの内容が入れかわります。','ちがうところを見つけたら、その行をタップします。'], c:'何度入れかえても大丈夫。まず一行だけ、じっと見てみよう。'},
  year:{t:'年を進める', d:'year', a:1, l:['輪を時計回りになぞると、年が進みます。','「輪を回して、年を進める」ボタンでも進みます。'], c:'四十年を、急がずに回してみて。'},
  grid:{t:'○か×かを決める', d:'grid', l:['ますをタップするたびに、○と×が入れかわります。','四つとも入れると、答えが合っているか分かります。'], c:'「水が出たか」と「言われたとおりにしたか」は、べつべつに考えてみよう。'},
  align:{t:'絵札を、もとどおりに', d:'align', a:1, l:['三つの輪をタップすると、少しずつ回ります。','絵がつながったら、できあがりです。下のボタンでも回せます。'], c:'まんなかから合わせると、わかりやすいよ。'},
  sand:{t:'砂を払う', d:'rub', l:['砂のところを、指でこすります。','半分ほど見えたら、下にあるものが出てきます。'], c:'見つけたかけらは、焚き火で子どもたちに見せられるよ。'},
  pick:{t:'三枚をえらぶ', d:'pick', a:1, l:['六枚の絵札から、語りたい三枚をタップします。もう一度タップすると外れます。','組み合わせで、子どもの問いが変わります。順番は、このあとで決めます。'], c:'正しい三枚は、ないよ。話したいものからどうぞ。'},
  order:{t:'語る順番を決める', d:'order', l:['札を二枚タップすると、入れかわります。つまんで重ねても同じです。','はじめの札で語り出しが、さいごの札で結びが変わります。'], c:'下に、語り出しと結びのことばが出ているよ。'},
  tell:{t:'かけらを見せ、糸でつなぐ', d:'thread', a:1, l:['記憶のかけらを一つえらんで、子どもたちに見せます。','左の札から右の札へ指をすべらせると、話がつながります(右の札のタップでも)。'], c:'かけらは、地点をたどったり、砂の下をさがしたりすると増えるよ。'},
  quest:{t:'子どもの問いに答える', d:'tap', l:['語らなかった三枚のうち、一枚をひらいて答えます。','「問いのまま持って帰る」こともできます。まちがいではありません。'], c:'手がかりの聖書箇所も見られるよ。'},
  cloud:{t:'雲といっしょに歩く', d:'hold', l:['雲が動いているあいだ、下のボタンを押しつづけます。','雲がとどまったら手をはなし、宿営の仕事を一つずつタップします。'], c:'とどまる長さは、毎回ちがうんだ。'},
  hill:{t:'両側から、手を支える', d:'two', l:['はじめは一つのボタンを押して、手を上げます。','あとは左右の二つを、日が沈むまで押しつづけます。二人で片方ずつ持っても遊べます。'], c:'はなすと少しずつ下がる。押し直せば、また上がるよ。'},
  horn:{t:'合図を、吹き分ける', d:'horn', l:['長く押すと長い音、二回短く押すと短い音の合図です。','まんなかのボタンは、二本いっしょに吹きます。','はじめは自由に試せます。用意ができたら始めます。'], c:'まよったら「合図の表を見る」。何度見てもいいよ。'},
  glyph:{t:'文様の意味を、推理する', d:'glyph', l:['布の絵と、クックの走り書きを手がかりに、文様の意味を選びます。','正しい見当が三つそろうと、まとめて金の糸でとまります。一つずつの正解は、知らされません。'], c:'同じ文様が、べつの布にも出ていないかな。'},
  camp:{t:'宿営を飾る', d:'camp', l:['棚の品をタップすると、宿営に置かれます。置いたものは、つまんで動かせます。','クックや子どもたちをタップすると、話してくれます。'], c:'飾りは、旅をすすめると増えるよ。'},
  loom:{t:'旅の織物', d:'tap', l:['地点をたどるたびに一段、寄り道で細い帯、語りで金の糸が増えます。','織物をタップすると、どの旅の段かが分かります。'], c:'点数じゃなくて、思い出のしるしだよ。'},
  cairn:{t:'十二の石', d:'tap', l:['遊びの思い出が、一つずつ石になります。石をタップすると、何の石かをたずねられます。'], c:'ぜんぶそろえなくても、大丈夫。'},
  sky:{t:'語りの夜空', d:'tap', l:['焚き火で語ると、星がともります。星座は、三枚の組み合わせです。','星座をタップすると、その三枚で語りはじめられます。'], c:'星をうめることが、目的ではないよ。'},
  day:{t:'今日の分', d:'wrong', l:['文の中の、まちがっているところをタップします。','正しいことばを思い出してから、めくって確かめます。','一日に三つ。六回目は二日分、七回目はお休みです。'], c:'思い出せなくても、めくっていいよ。べつの日に、また出てくるからね。'},
  explore:{t:'荒野を、自由に調べる', d:'move', l:['輪でのぞくと、暮らしや土地のことが分かります。','左右のすみの、砂に埋もれたところもタップしてみましょう。'], c:'ここには、終わりの合図はないよ。好きなだけどうぞ。'}
};

/* ---------- 遊び方(手引きの一枚目) ---------- */
G.flow = [['bg_fire','焚き火の問い','子どもたちが、旅のことをたずねます。旅帳の最後のページは、まだ白いままです。'],['map','六つの地点をたどる','海辺から川の手前まで。地点ごとに遊びがちがい、終わると記念の絵札が一枚もどります。'],['bg_tents','焚き火で語る','六枚から三枚をえらび、順番を決めて、子どもたちに語ります。問いにも答えます。'],['bg_dawn','最後のページ','子どもが、最後のページを描きます。二巡目は、同じ場所にちがう遊びも加わります。']];
G.basic = ['ring:輪で、のぞく','turn:輪を、回す','place:札を、置く','rub:なでて、集める','hold:押しつづける'];
G.play = {
  A:['夕方・夜・朝の三つの時をのぞいて、手がかりを集める','三枚の透かし絵を、起きた順に重ねる','だれが、何をしたのか。ことばを入れて文を直す','「歌」の前に何があったかを、いちばん後ろから逆にたどると、順番が見えます。'],
  B:['朝、地面をなでて、ひとり分を器に集める','夕方、残った分をどうするか決める。これを七日くり返す','七日間のきまりを、ことばにする','「□」のらんの、その日のことばが手がかりです。六日目だけ、ことばがちがいます。'],
  C:['ひとりで聞く一日を、体験する','しゅうとの助言を、図に置く','任せる人を、輪でのぞいてえらぶ','相談を三つの道に分け、日が沈むまでに聞き終える','同じ相談が何人もいる時は、一度に教えると早く進みます。'],
  D:['偵察の道と宿営で、手がかりを集める','報告を「見たこと」「どう受けとめたか」などに分ける','二つの報告を見くらべ、ちがうところをさがす','輪を回して、四十年を進める','「事実」は、二つの報告で同じです。ちがうのは、そのあとに続くことばです。'],
  E:['一度目と二度目を入れかえて、ちがいをさがす','まちがった写しを直す','水が出たか、言われたとおりか。○と×で表にする','結果と、従ったかどうかは、べつの列で考えます。'],
  F:['山の上から、遠くをのぞく','旅帳の、思いこみで書いた一行を消す','三つの見開きを仕上げる','死をあつかう場面です。はじめに「いまは、とばす」もえらべます。']
};
G.keep = [['tl_bowl','今日の分','「マナ」のあとから。一日一回、一分ほどのまちがいさがし','day'],['tl_shuttle','織物と文様解き','地点をたどるごとに布が増え、文様の意味を推理できます','glyph'],['tl_cairn','十二の石','はじめてできたことが、一つずつ石になります','cairn'],['tl_map','語りの夜空','120通りの語りが、20の星座になって残ります','sky'],['tl_vessel','宿営の飾り','増えた品を、好きなところに置けます','camp'],['tl_cord','青いひも','「いつ、だれに、何を」を一つだけ決めて結びます。端末の外には出ません',null]];
G.use = [['一分だけ','「今日の分」。または、地図の「あたりを調べる」'],['十分くらい','地点を一つか、寄り道を一つ。とちゅうでやめても、続きから遊べます'],['ひとりで、じっくり','冒険。ぜんぶで約60分。何日かに分けるのがおすすめです'],['聖書研究会・リーダー会で','リーダー研修(30分)。進行役の手引きつき。ひとり用の記録は映りません'],['親子や、友だちとふたりで','語り継ぎ。寄り道の「丘の上の手」も、ふたりで遊べます'],['聖書を、くわしく読みたい','研究。紙の聖書をひらきながら、文脈・観察・福音・適用・祈りの順に進みます']];
G.trouble = [['つぎに何をすればいいか、分からない','右上の「？」を押すと、その場の遊び方が出ます。地図では、光っている地点がつぎの行き先です。'],['答えが、どうしても合わない','ちがう所に置くと、ヒントが変わります。「クックに聞く」がある場面では、それも使ってください。罰も、時間切れもありません。'],['音が出ない','画面を一度さわると、鳴りはじめます。設定の「音」と、スマートフォンの消音・音量も確かめてください。音がなくても、最後まで遊べます。'],['文字が小さい・動きが気になる','設定(右上の歯車)で、文字の大きさは四段階、動きは「少なく」にできます。'],['記録が、なくなった','記録は、この端末の、このブラウザの中だけにあります。別のブラウザや、履歴を残さないモードでは、続きが出ません。'],['やめたい・休みたい','いつ閉じても大丈夫です。場面の区切りごとに記録しています。つらい話題があれば、とばしてかまいません。']];

/* ---------- 解説(二枚目から) ---------- */
G.about = '出エジプト記・民数記・申命記に書かれた、エジプトを出てから約束の地の手前までの四十年が舞台です。ここでは、遊びに出てくる場面を、聖書の流れの中に置き直します。';
G.time = [
  ['一年目・第一の月','過越の夜、民はエジプトを出る','ex12_31_39',null],
  ['まもなく','海の中の、乾いた地を進む','ex14_21_22','A'],
  ['第二の月','シンの荒野で、マナが与えられる','ex16_1','B'],
  ['そのあと','レフィディムで、岩から水が出る。アマレクと戦う','ex17_5_6','E'],
  ['シナイの山のふもと','しゅうとの助言。律法が与えられる(しゅうとが来た時期には、いくつかの見方があります)','ex19_1_2','C'],
  ['二年目・第二の月','雲が上り、シナイを出発する','nm10_11_13',null],
  ['カデシュ','十二人の偵察。民は、地に入ることを拒む','nm13_21_25','D'],
  ['三十八年ほど','荒野の年月。出た時に大人だった世代が、世を去っていく','dt2_14','D'],
  ['終わりのころ','ミリアムが死ぬ。カデシュで、二度目の岩','nm20_1_5','E'],
  ['四十年目・第五の月','アロンが、ホル山で死ぬ','nm33_38_39',null],
  ['四十年目・第十一の月','モアブの草原で、モーセが語りはじめる','dt1_3','F'],
  ['そのあと','モーセが死に、ヨシュアが民と川を渡る','jos3_14_17','F']];
G.timeN = '月の数え方は、聖書の中の暦です。年代は、前15世紀ごろとする説と、前13世紀ごろとする説があり、確定していません。「二度目の岩」の年は本文に書かれていませんが、四十年の終わりごろと読まれています。';
G.fact = {
  A:[['民は恐れて主に叫び、モーセを責めた(14:10〜12)','主が一晩中、強い東風で海を退かせ、民は乾いた地を進んだ(14:21〜22)','そのあとで、モーセと民は主に向かって歌った(15:1)'],['時を映す輪、三枚の透かし絵、貝殻の絵札','手がかりの置き場所。渡った場所は、特定していません']],
  B:[['朝ごとに、それぞれが食べる分を集めた(16:21)','ふつうの日に翌朝まで残したものは、虫がわいて臭くなった(16:20)','六日目は二倍を集め、七日目は休んだ(16:22〜30)','四十年の間、マナを食べた(16:35)'],['器を使って量る遊びと、残りを足りない人の器へ移す場面','一オメルを二リットル前後とするのは、推定です']],
  C:[['モーセは朝から夕方まで、ひとりで民をさばいていた(18:13〜14)','しゅうとは「良くない」と言い、任せることを助言した(18:17〜22)','モーセは、その言うことを聞き入れた(18:24)'],['相談に来た人たちの話と、候補の人たちの姿','列の人数と、日の進みかた']],
  D:[['十二人は、四十日かけて同じ地を見た(13:25)','カレブとヨシュアは、住民が強いという報告を打ち消してはいない(13:30、14:6〜9)','荒野の年月は、偵察の四十日に合わせて四十年になった(14:34)'],['聞き込みをする場面と、年を進める輪','四十年の間の暮らしのようすの一部(☆ のしるしのことば)']],
  E:[['一度目は「岩を打て」、二度目は「岩に命じよ」と言われた(出17:6、民20:8)','二度目、モーセは民に激しいことばを言い、岩を二度打った(民20:10〜11)','それでも、水は豊かにわき出た(民20:11)'],['まちがった写しを直す遊び','○と×の表。人の一生に点をつける表ではありません']],
  F:[['モーセは山の上から地を見たが、渡ることはなかった(申34:1〜5)','百二十歳で死に、民は三十日の間、泣き悲しんだ(申34:7〜8)','先に立って進むのは主ご自身だと、モーセは語った(申31:3・8)'],['旅帳の書き直しと、しおりの絵札','本文に書かれていないモーセの気持ちは、言い切らないようにしました']]
};
G.who = [
  ['モーセ','staff','民を率いた人。ファラオに語った時は八十歳、死んだ時は百二十歳でした。','ex7_7'],
  ['アロン','robe','モーセの兄。三つ年上で、はじめの大祭司です。ホル山で死にました。','nm33_38_39'],
  ['ミリアム','drum','モーセとアロンの姉。女預言者と呼ばれ、海を渡ったあと、タンバリンを手に踊りました。','ex15_20_21'],
  ['しゅうと(イテロ)','ear','ミディアンの祭司。モーセの妻の父です。ひとりで抱えるモーセに、任せることを助言しました。','ex18_17_18'],
  ['ヨシュア','path','ヌンの子。もとの名はホセアで、モーセがヨシュアと呼びました。偵察の一人で、モーセのあとを継ぎました。','nm13_16'],
  ['カレブ','grape','エフンネの子で、ユダ部族の人。偵察から戻って、「上って行こう」と民に呼びかけました。','nm13_30'],
  ['フル','hands','アロンといっしょに、丘の上でモーセの手を支えた人。くわしいことは、あまり書かれていません。','ex17_8_13'],
  ['クックと子どもたち','fire','土星うさぎのクック、ハル、ミオ、ユイは、このゲームが作った登場人物です。聖書には出てきません。',null]];
G.word = [
  ['マナ','朝、露が上がったあとに残っていた、白くて細かいもの。民が「これは何だろう」と言い合ったことばと、名前が結びつけられています。','ex16_13_15'],
  ['オメル','かさをはかる単位。一人の、一日分です。いまの量にすると二リットル前後と考えられますが、幅があります。',null],
  ['安息日','週の七日目。仕事をやめて休む日です。十戒より前に、マナを通して教えられています。','ex16_25_30'],
  ['会見の天幕','神が民と会われるしるしの天幕。宿営のまん中に置かれました。','nm9_15_23'],
  ['マサとメリバ','「試み」と「争い」という意味の名。水のことで民が争った、レフィディムの場所につけられました。','ex17_7'],
  ['カデシュ','偵察が送り出され、のちに二度目の岩の出来事があった、荒野の中の場所。','nm20_1_5'],
  ['ネボ山','モアブの草原から上る山。モーセはここから、約束の地を見ました。','dt34_1_4'],
  ['約束の地','神が、アブラハム、イサク、ヤコブに与えると誓われた、カナンの地です。','dt34_1_4']];
G.faq = [
  ['モーセは、なぜ約束の地に入れなかったのですか','kai','主は、モーセとアロンが「主を信頼せず、聖であることを現さなかった」ことを理由にあげられました。怒りのことばだったのか、岩を打ったことだったのか、どこが一番の問題だったかには、いくつかの見方があります。','nm20_12_13'],
  ['民は、四十年間ずっと歩いていたのですか','yoshi','歩きつづけていたわけではありません。カデシュに長くとどまったことや、雲がとどまる間は宿営していたことが書かれています。','dt1_46'],
  ['なぜ「四十年」だったのですか','yoshi','偵察の四十日の、一日を一年と数えて四十年、と告げられました。一方で申命記は、その年月を、主が民を養い、教えられた時としても語っています。','dt8_2_5'],
  ['マナの正体は、何ですか','sui','荒野の木に付く甘い分泌物とする説もありますが、確定していません。注解者は、手段をせんさくするより、神が養われたことに目を向けるよう勧めています。','ex16_31_35'],
  ['渡った海は、どこですか','sui','いくつかの説があり、分かっていません。このゲームの地図は模式図で、場所を特定するものではありません。',null],
  ['二つの「岩」は、同じ出来事ですか','kai','時も場所もちがう、別の出来事として読むのがふさわしい、と注解者は言います。もとのことばでも「岩」を表す語がちがいます。このゲームも、別の出来事として扱っています。',null],
  ['焚き火の語りに、正解はありますか','sou','ありません。三枚のえらび方も順番も自由です。変わるのは聖書の出来事ではなく、あなたが何をどの順に語るかです。',null],
  ['クックの話は、聖書に書いてありますか','sou','書いてありません。クックと子どもたち、記念の絵札、織物や文様は創作です。「□ 要旨」と「■ 本文」のしるしがあるところで、聖書と照らしてください。',null]];
G.src = '解説は、ゲームの中で使ったものと同じ本をもとにしています: ティンデル聖書注解『出エジプト記』(コール)・『民数記』(ウェナム)・『申命記』(トンプソン)、ビムソン『わかりやすい旧約時代の生活ハンドブック』、バレット『コンサイス聖書歴史地図』。要旨は、このゲームのことばです。ご自分の聖書でたしかめながらお読みください。';
})();

/* ==== 20_flow.js ==== */
/* 題名・地図・旅帳・設定・地点の進行役 */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data;
K.runId = 0;
K.sleep = function(ms){ const id = K.runId; return new Promise(r => setTimeout(() => { if (id===K.runId) r(); }, K.fast ? Math.min(ms,15) : ms)); };
const ORDER = K.ORDER = ['A','B','C','D','E','F'];

/* ---------- 題名 ---------- */
K.title = function(){
  K.runId++; K.leaveT();
  const s = K.screen({cls:'title', bg:'bg_title', fx:['stars'], bgm:'bgm_fire', amb:'fire', veil:false}), S = K.S, started = S.intro, done = ORDER.filter(K.has).length;
  const logo = el('div', {class:'logo'},
    el('div', {class:'s', text:'クリスチャンリーダーのためのゲーム 4'}),
    el('div', {class:'mark'}, el('div', {class:'orbit', 'aria-hidden':'true', html:'<svg viewBox="0 0 320 120"><ellipse cx="160" cy="60" rx="152" ry="27"/><ellipse class="b" cx="160" cy="60" rx="140" ry="22"/><circle cx="304" cy="51" r="4"/></svg>'}), el('h1', {text:'荒野の四十年'})),
    el('h2', {text:'土星うさぎのクックと六つの記憶'}));
  const menu = el('div', {class:'menu'});
  if (started){
    menu.append(K.btn('<span>つづきから</span><small>'+(done<6 ? '記憶 '+done+' / 6' : '語りの星 '+Object.keys(S.told).length)+(S.round>1 ? '・'+S.round+'巡目' : '')+'</small>', () => { K.track('start'); K.map(); }, 'wide warm big', 'continue'));
  } else menu.append(K.btn('旅帳をひらく', () => K.start(), 'wide warm big', 'start'));
  const row = el('div', {class:'btns'});
  row.append(K.btn('モードをえらぶ', () => K.modes(), 'gls', 'modes'), K.btn('遊び方と解説', () => K.guide(0), 'gls', 'guide'));
  menu.append(row);
  const row2 = el('div', {class:'mini'});
  const snd = K.btn('', () => { K.S.set.snd = !K.S.set.snd; K.save(); K.applySet(); lab(); }, 'txt', 'snd');
  function lab(){ snd.innerHTML = K.ic(K.S.set.snd ? 'snd' : 'mute','i')+(K.S.set.snd ? '音あり' : '音なし'); }
  lab();
  row2.append(snd, K.btn('⚙ 設定', () => K.settings(), 'txt', 'set2'), K.btn('このゲームについて', () => K.about(), 'txt', 'about'));
  menu.append(row2, el('div', {class:'cred', html:'焚き火・子どもたち・クック・記念品は創作です。聖書の出来事は変えていません。 ver '+K.VER}));
  s.append(el('div', {class:'shoot', 'aria-hidden':'true'})); s.layer.append(logo, el('div', {class:'cooks'}, el('img', {class:'cookt', src:K.A('cook_read'), alt:'土星うさぎのクック'})), menu);
};

/* ---------- 遊び方 ---------- */
K.modes = function(){
  K.runId++; K.leaveT();
  const s = K.screen({cls:'modesr', bg:'bg_title', pan:false, veil:'soft', fx:'stars', bgm:'bgm_fire', amb:null, top:{title:'モードをえらぶ', how:false, back:() => K.title()}});
  const sh = el('div', {class:'cloth full'}); s.layer.append(sh);
  sh.append(el('p', {class:'lead', text:'どこから始めても大丈夫です。ひとりの旅の記録は、研修や語り継ぎの場面には表示されません。'}));
  const g = el('div', {class:'mgrid'});
  const tile = (bg, pos, ic, t, d, fn, act, big) => g.append(el('button', {class:'mtile'+(big?' bigt':''), 'data-act':act, style:'--bg:url('+new URL(K.A(bg), document.baseURI).href+');--pos:'+pos, onclick:() => { K.audio.sfx('tap'); fn(); }}, el('i', {html:K.ic(ic,'m')}), el('b', {text:t}), el('span', {text:d})));
  tile('bg_dawn', '50% 70%', 'map', '冒険', 'クックと六つの地点をたどり、焚き火で語る。ひとりで約60分、中断できます', () => K.S.intro ? K.map() : K.start(), 'm_adv', 1);
  tile('bg_manna', '50% 62%', 'lens', '探索', '荒野を自由に調べ、記憶のかけらを集める', () => K.explore(), 'm_exp');
  tile('bg_nebo', '50% 70%', 'scroll', '研究', '聖書と照らす。文脈・観察・福音・適用・祈り', () => K.study(), 'm_study');
  tile('bg_tents', '50% 45%', 'hands', 'リーダー研修', '一場面をえらぶ30分。進行役の手引きつき', () => K.training(), 'm_train');
  tile('bg_fire', '50% 82%', 'fire', '語り継ぎ', 'ふたりで、親子で。相手の記憶を聞く', () => K.handover(), 'm_hand');
  tile('bg_loom', '50% 50%', 'cards', '図鑑', '記念品・記憶のかけら・問い・語りの星をふりかえる', () => K.zukan(), 'm_zukan');
  tile('bg_manna', '50% 88%', 'hand', '手ならい', '手を動かして覚える練習。約2分', () => K.tut(K.S.intro ? null : K.prologue), 'm_tut');
  tile('bg_title', '50% 78%', 'book', '遊び方と解説', '操作の見本、地点ごとのこつ、四十年の年表、人物とことば、よくある疑問', () => K.guide(0), 'm_guide', 1);
  sh.append(g);
  sh.append(el('div', {class:'btns'}, K.btn('⚙ 設定', () => K.settings(), 'sub', 'set2'), K.btn('このゲームについて', () => K.about(), 'sub', 'about'), K.S.intro ? K.btn('はじめの場面を見る', () => K.prologue(), 'sub', 'restart') : ''));
};

/* ---------- 旅の地図(絵地図・模式図) ---------- */
const PTS = { A:[47,86.5], B:[41,61.5], C:[67,73], D:[47,46.5], E:[78,53.5], F:[58,23.5] }, SP = { cloud:[64.5,88], hill:[24,49], horn:[88.5,68] }, FIRE = [86,91];
const WAY = ['M 141.0 346.0 C 132.0 312.0 129.0 280.0 123.0 246.0','M 123.0 246.0 C 144.0 264.0 174.0 264.0 201.0 292.0','M 201.0 292.0 C 198.0 248.0 174.0 208.0 141.0 186.0','M 141.0 186.0 C 168.0 176.0 204.0 188.0 234.0 214.0','M 234.0 214.0 C 240.0 168.0 210.0 128.0 174.0 94.0'];
K.map = function(){
  K.runId++; K.here = null;
  const S = K.S, free = K.T || K.freeMap, next = ORDER.find(id => !(S.st[id] && S.st[id].done)), allDone = ORDER.every(id => S.st[id] && S.st[id].done);
  const s = K.screen({cls:'hubs mapr', bgm:'bgm_journey', amb:'wind', top:{title:'旅の地図', sub: K.T ? '研修・語り継ぎ(記録は残りません)' : (S.round>1 ? S.round+'巡目の旅' : null), back:() => K.T ? K.modes() : K.title(), backLabel: K.T ? 'もどる' : '題名', book:!K.T}});
  const body = el('div', {class:'hubbody'}); s.layer.append(body);
  const map = el('div', {class:'map'}, el('img', {class:'mapimg', src:K.A('map'), alt:'荒野の旅の絵地図'})); const nd = ORDER.filter(id => S.st[id] && S.st[id].done).length;
  map.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">'+WAY.map((d, i) => '<path class="wy" d="'+d+'"/>'+(i < (free ? 5 : nd-(nd===6?1:0)) ? '<path class="wd2'+(i===nd-1 && nd<6 ? ' nw' : '')+'" pathLength="1" d="'+d+'"/>' : '')).join('')+'</svg>');
  [['エジプト',22,71.5],['シナイのあたり',86,83.9],['カデシュのあたり',27,41],['モアブの草原',36,20.5],['ヨルダン川',79,23.5],['約束の地',88,15.5]].forEach(l => map.append(el('span', {class:'lb', style:'left:'+l[1]+'%;top:'+l[2]+'%', text:l[0]})));
  map.append(el('div', {class:'cshadow', 'aria-hidden':'true'}));
  ORDER.forEach(id => {
    const p = PTS[id], st = S.st[id] || {}, open = free || st.done || id===next;
    const b = el('button', {class:'pt'+(st.done?' done':'')+(open?'':' lock')+(id===next && !free?' now':''), style:'left:'+p[0]+'%;top:'+p[1]+'%', 'data-pt':id, 'aria-label':D.cards[id].place+(st.done?'(たどった)':open?'':'(まだ行けません)')},
      el('img', {src:K.A(D.cards[id].img), alt:''}), el('span', {text:D.cards[id].place}));
    b.onclick = () => { K.audio.sfx('tap'); if (!open){ K.toast('先に「'+D.cards[next].place+'」をたどろう。', {cook:'calm'}); return; } K.place(id); };
    map.append(b);
  });
  if (!K.T) ['cloud','hill','horn'].forEach(id => { const op = K.sideOpen(id), ok = !!S.side[id], T = D.tx.side[id]; if (!op) return; map.append(el('button', {class:'spt'+(ok?' done':''), style:'left:'+SP[id][0]+'%;top:'+SP[id][1]+'%', 'data-side':id, 'aria-label':'寄り道 '+T.t, onclick:() => { K.audio.sfx('tap'); K.sideCard(id); }, html:K.ic({cloud:'cloud',hill:'hands',horn:'horn'}[id],'m')+'<span>'+T.t+'</span>'})); });
  const fire = el('button', {class:'pt fire'+(allDone||free?(S.tells.length?'':' now'):' lock'), style:'left:'+FIRE[0]+'%;top:'+FIRE[1]+'%', 'data-pt':'fire', 'aria-label':'焚き火'}, el('i', {html:K.ic('fire','m')}), el('span', {text:'焚き火'}));
  fire.onclick = () => { K.audio.sfx('tap'); if (allDone || free) K.finale(); else K.toast('六つの地点をたどると、焚き火で語れるよ。いまは '+nd+' / 6。', {cook:'calm'}); };
  map.append(fire);
  if (!free){ const at = next ? PTS[ORDER[Math.max(0, ORDER.indexOf(next)-1)]] : FIRE, to = next ? PTS[next] : FIRE, ck = el('div', {class:'mcook', style:'left:'+at[0]+'%;top:'+at[1]+'%', 'aria-hidden':'true'}, el('img', {src:K.A('cook_calm'), alt:''})); map.append(ck); setTimeout(() => { ck.style.left = to[0]+'%'; ck.style.top = to[1]+'%'; }, K.fast||K.noMotion?0:420); }
  body.append(map);
  if (!free){ const sg = K.suggestRow(); if (sg) body.append(el('div', {class:'sugh', text:'寄ってみる？(どれでも、どれもしなくても)'}), sg); }
  body.append(el('p', {class:'small mapn'}, K.bd('sui','模式図'), '絵地図なので、方角・距離・形は実際とちがいます。道すじや年代には諸説があり、確定していません(年代は前15世紀ごろとする説と、前13世紀ごろとする説があります)。'));
  if (next && !free) setTimeout(() => { body.scrollTop = Math.max(0, map.offsetTop+map.offsetHeight*PTS[next][1]/100 - body.clientHeight*.52); }, 0);
  if (!free){ const ft = el('div', {class:'hubfoot'});
    if (next) ft.append(K.btn((nd ? 'つぎは' : 'はじめは')+'「'+D.cards[next].place+'」へ', () => K.place(next), 'wide warm', 'gonext'));
    else ft.append(K.btn(S.tells.length ? '🔥 もう一度、焚き火で語る' : '🔥 焚き火へ行く', () => K.finale(), 'wide warm', 'gofire'));
    s.layer.append(ft); K.hubBar(s, 'map'); K.welcome(); K.mapTour(s); }
};
/* 地点のしおり */
K.place = function(id){
  const C = D.cards[id], st = K.S.st[id] || {}, I = D.intro[id];
  K.modal((sh, close) => {
    sh.append(el('div', {class:'hero', style:'background-image:url('+K.A(C.bg)+')'}, el('img', {src:K.A(C.img), alt:''})), el('h2', {text:C.place+' — '+I.t}), el('p', {class:'small', text:'📖 '+C.ref+'　／　約7分'}), el('p', {text:I.d}));
    sh.append(el('p', {class:'small', text:'記憶のかけら: '+(D.frags[id]||[]).filter(f => K.S.frag[f.id]).length+' / '+(D.frags[id]||[]).length}));
    const b = el('div', {class:'btns'});
    b.append(K.btn(st.done ? 'もう一度たどる' : (st.step ? 'つづきをたどる' : '物語をたどる'), () => { close(); K.run(id); }, 'warm', 'run'));
    b.append(K.btn('あたりを調べる', () => { close(); K.explore(id); }, 'sub', 'look'));
    b.append(K.btn('聖書と照らす', () => { close(); K.study(id); }, 'sub', 'study'));
    sh.append(b);
  });
};

/* ---------- 地点を進める ---------- */
K.run = async function(id, o){
  o = o || {}; K.runId++; const my = K.runId;
  const stg = K.stages[id]; const S = K.S; const rec = S.st[id] = S.st[id] || {step:0};
  if (rec.done && !rec.step){ Object.keys(rec).forEach(k => { delete rec[k]; }); rec.done = true; rec.step = 0; }  /* たどり終えた地点は、はじめの状態からもう一度(とちゅうなら続きから) */
  S.last = id; K.save();
  const ctx = { id, rec, back:() => (o.back || K.map)() };
  const firstTime = !S.cards[id];
  if (!rec.step && !K.T){ await K.chapter(id); if (my!==K.runId) return; }
  K.prog = {id:my, i:0, n:stg.steps.length, w:0};
  for (let i = rec.step||0; i < stg.steps.length; i++){
    K.prog.i = i+.35;
    await stg.steps[i](ctx);
    if (my!==K.runId) return;
    rec.step = i+1; K.save();
  }
  rec.done = true; rec.step = 0; S.cards[id] = true;
  (D.frags[id]||[]).forEach(f => { if (f.src==='main') S.frag[f.id] = true; });
  K.save();
  if (o.after) o.after(); else if (firstTime) K.ceremony(id, () => K.map()); else K.map();
};
/* 記憶のかけらを得る */
K.gain = function(fid, quiet){
  if (K.S.frag[fid]) return false; K.S.frag[fid] = true; K.save();
  if (!quiet){ const f = K.fragById(fid); K.audio.sfx('star'); K.toast('記憶のかけら「'+f.t+'」を旅帳にはさんだ。', {ms:2600}); }
  return true;
};
K.fragById = function(fid){ for (const k in D.frags){ const f = D.frags[k].find(x => x.id===fid); if (f) return f; } return null; };
/* 地点の場面づくり(上に絵、下に旅帳の紙) */
K.stage = function(ctx, o){
  const C = D.cards[ctx.id]; K.here = ctx.id;
  const s = K.screen({bg:o.bg || C.bg, fx:o.fx, shift:o.shift, veil:'soft', bgm:o.bgm===undefined ? 'bgm_journey' : o.bgm, top:{title:C.place, sub:D.intro[ctx.id].t, back:ctx.back, book:!K.T}});
  const pic = el('div', {class:'grow', style:'position:relative;min-height:'+(o.pic||'24vh')}); s.layer.append(pic);
  const sh = el('div', {class:'sheet', style:'max-height:'+(o.sheet||'68%')}); s.layer.append(sh);
  s.pic = pic; s.sh = sh; return s;
};
/* 記念の絵札を元どおりにする(各地点の終わり) */
K.cardStep = async function(ctx, lines){
  const C = D.cards[ctx.id];
  const s = K.screen({bg:C.bg, fx:'dust', top:{title:C.place+' — 記念の絵札', back:ctx.back}});
  const sh = el('div', {class:'sheet', style:'margin-top:auto'}); s.layer.append(sh);
  sh.append(el('h2', {text:'ばらばらの絵札「'+C.n+'」'}), el('p', {class:'lead'}, K.bd('sou','創作'), 'クックの輪は三重になっている。輪をタップして回し、絵をもとどおりに合わせよう。'));
  await K.align(sh, K.A(C.img), ctx.id.charCodeAt(0));
  sh.innerHTML = '';
  sh.append(el('h2', {text:'記念の絵札「'+C.n+'」'}));
  sh.append(el('div', {class:'cards'}, K.cardNode(ctx.id)));
  sh.append(el('p', {class:'center'}, K.bd('sou','創作の絵札'), 'この絵札は、物語を思い出すためのしるしです。聖書に出てくる品そのものではありません。'));
  (lines||[]).forEach(t => sh.append(el('p', {text:t})));
  await K.wait(sh, '旅帳にはさむ');
};
K.cardNode = function(id, o){
  o = o || {}; const C = D.cards[id];
  const n = el(o.tag||'div', {class:'card '+(o.cls||''), 'data-card':id}, el('img', {src:K.A(C.img), alt:''}), el('b', {text:C.n}), el('small', {text:C.place}));
  return n;
};

/* ---------- 旅帳 ---------- */
K.journal = function(){
  const S = K.S;
  K.modal(sh => {
    sh.append(el('h2', {text:'クックの旅帳'}), el('p', {class:'small'}, K.bd('sou','創作'), 'クックが描き、あなたといっしょに書き直した記録です。'));
    if (K.here && document.querySelector('.screen [data-act=book]')){ const C = D.cards[K.here], d = el('details', {class:'look'}, el('summary', {text:'「'+C.place+'」の聖書箇所をひらく'})), st = D.study[K.here]; d.append(el('p', {class:'small', text:'この場面の全体: '+D.train[K.here].read}), el('p', {class:'small', text:st.ctx})); C.refs.forEach(r => d.append(K.ref(r, {plain:true}))); sh.append(d); }
    let any = false;
    ['P'].concat(ORDER).forEach(id => {
      const J = D.journal[id]; if (!J) return;
      const done = id==='P' ? S.intro : (S.st[id] && S.st[id].done); if (!done) return; any = true;
      const p = el('div', {class:'jpage'}); p.append(el('img', {class:'sk', src:K.A(J.img), alt:''}), el('h3', {text:J.t}));
      if (J.old) p.append(el('p', {class:'del', text:J.old}));
      J.lines.forEach(t => p.append(el('p', {text:t})));
      p.append(el('p', {class:'small', text:'📖 '+J.ref})); sh.append(p);
    });
    ['cloud','hill','horn'].forEach(id => { if (!S.side[id]) return; const T = D.tx.side[id]; sh.append(el('div', {class:'jpage'}, el('img', {class:'sk', src:K.A({cloud:'bg_dawn',hill:'bg_hill',horn:'bg_tents'}[id]), alt:''}), el('h3', {text:T.no+' ― '+T.t}), el('p', {text:T.end+'。'+T.endT}), el('p', {class:'small', text:'📖 '+T.ref}))); });
    if (!any) sh.append(el('p', {class:'lead', text:'まだ何も描かれていません。'}));
    const L = S.lastPage;
    if (L){ const p = el('div', {class:'last'}); p.append(el('div', {class:'small', text:'最後のページ(子どもが描いた)'}), el('img', {src:K.A(D.cards[L.card].img), alt:D.cards[L.card].n}), el('div', {class:'qq', text:'「'+D.cards[L.card].next+'」'}), el('div', {class:'small', text:L.to+'、「'+D.cards[L.card].n+'」の話を。'})); sh.append(p); }
    else sh.append(el('div', {class:'jpage blank', text:'最後のページは、まだ白い。'}));
  });
};

/* ---------- 設定 ---------- */
K.settings = function(){
  K.modal((sh, close) => {
    const S = K.S.set;
    sh.append(el('h2', {text:'設定'}));
    const seg = (label, opts, get, set, act) => { const r = el('div', {class:'setrow'}), g = el('div', {class:'seg', style:'flex:1.6'});
      opts.forEach(o => { const b = el('button', {text:o[1], 'data-act':act+o[0], onclick:() => { set(o[0]); K.save(); K.applySet(); upd(); K.audio.sfx('tap'); }}); b._v = o[0]; g.append(b); });
      function upd(){ [...g.children].forEach(b => b.classList.toggle('on', b._v===get())); }
      upd(); r.append(el('span', {text:label}), g); sh.append(r); };
    seg('文字の大きさ', [[0,'小'],[1,'標準'],[2,'大'],[3,'特大']], () => S.fs, v => S.fs = v, 'fs');
    seg('音(曲と効果音)', [[true,'あり'],[false,'なし']], () => S.snd, v => S.snd = v, 'snd');
    seg('動き(星・砂・ゆれ)', [[true,'あり'],[false,'少なく']], () => S.motion, v => S.motion = v, 'mo');
    seg('この端末に記録を保存', [[true,'する'],[false,'しない']], () => S.save, v => S.save = v, 'sv');
    sh.append(el('p', {class:'small', text:'記録はこの端末の中だけに保存され、外には送られません。「しない」にすると、閉じたときに旅の記録は残りません。'}));
    const box = el('div', {class:'btns'}); sh.append(box);
    const del = K.btn('旅の記録を消す', () => { box.innerHTML = ''; box.append(el('p', {class:'small', style:'flex-basis:100%', text:'旅帳・絵札・かけら・語りの星が、すべて消えます。もとに戻せません。'}), K.btn('消す', () => { K.wipe(); close(); K.title(); }, 'warm', 'wipe2'), K.btn('やめる', () => close(), 'sub', 'cancel')); }, 'sub', 'wipe');
    box.append(del, K.btn('遊び方と解説', () => { close(); K.guide(0); }, 'sub', 'guide2'), K.btn('このゲームについて', () => { close(); K.about(); }, 'sub', 'about'), K.btn('こまったとき・相談先', () => { close(); K.help(); }, 'sub', 'help'));
  });
};
K.help = function(){
  K.modal(sh => {
    sh.append(el('h2', {text:'こまったとき'}), el('p', {text:'ゲームの場面で、つらいことを思い出したら、いつでもやめて大丈夫です。話すことも、だれかと向き合うことも、むりにしなくてかまいません。'}));
    sh.append(el('p', {text:'だれかの身に危険があるかもしれない時は、「秘密にする」と約束せず、まず安全を確かめてください。教会や団体の中だけで抱えず、外の窓口にもつながれます。'}));
    const t = el('table', {class:'tbl'}); [['いま危険がある','110(警察)・119(救急)'],['子どもの虐待かもしれない','189(児童相談所 虐待対応ダイヤル)'],['警察に相談したい(急がない)','#9110'],['配偶者や恋人からの暴力','#8008(DV相談ナビ)'],['気持ちや暮らしの悩み','0120-279-338(よりそいホットライン・24時間)']].forEach(r => t.append(el('tr', {}, el('th', {text:r[0]}), el('td', {text:r[1]})))); sh.append(t);
    sh.append(el('p', {class:'small', text:'番号は2026年12月25日に、政府広報オンライン・内閣府・厚生労働省のページで確かめました。変わることがあるので、最新の案内もご確認ください。所属する教会や団体の保護方針も、あわせてご確認ください。'}));
  });
};
/* サイトに置いた時だけ、はじめた・語りおえた回数を数える合図を出す(入力や選択の中身は渡さない)。1枚版・確認用ページでは何もしない */
K.track = function(n){ try { if (window.kTrack) window.kTrack('game/arano/'+n); } catch(e){} };
K.about = function(){
  K.modal(sh => {
    sh.append(el('h2', {text:'このゲームについて'}));
    sh.append(el('p', {html:'『荒野の四十年 ― 土星うさぎのクックと六つの記憶』は、モーセとイスラエルの民の四十年の歩みをたどり、次の世代に何をどう語り継ぐかを考える、クリスチャンリーダーのためのゲームです。'}));
    sh.append(el('h3', {text:'画面のしるし'}));
    const ul = el('div'); [['honbun','新改訳2017の本文をそのまま引いたところ(照合できた節だけ)'],['yoshi','聖書の箇所を、このゲームのことばでまとめたもの。「」の中も、■のしるしがなければ要旨です'],['kai','語り手や注解にもとづく読み方。ほかの読み方もありえます'],['teki','いまの奉仕に当てはめて考えるための問い'],['sou','焚き火・子どもたち・クック・記念品・織物・文様・石塚・相談の例など、このゲームが作ったもの'],['sui','暮らしや地理についての、研究にもとづく推定']].forEach(r => ul.append(el('p', {}, K.bd(r[0]), r[1])));
    sh.append(ul);
    sh.append(el('h3', {text:'たいせつにしていること'}));
    sh.append(el('p', {html:'聖書の出来事は変えていません。あなたが海を分けたり、神の評価を書きかえたりすることはありません。変わるのは、あなたが何に気づき、何をどの順に語るかです。信仰や神の愛を点数にしません。織物・石・星・宿営の飾りは、遊びの思い出のしるしです。来ない日があっても、減ったり消えたりしません。地図は模式図で、道すじや年代は断定していません。土星うさぎのクックは創作上の案内役で、聖書の時代に実在した同行者ではありません。'}));
    sh.append(el('p', {html:'ゲームの中の選択は、現実の個別の相談への助言ではありません。身の安全や心身のことで困っているときは、ひとりで抱えず、信頼できる人や、外の相談窓口に相談してください。'}), K.btn('こまったとき・相談先', () => K.help(), 'sub wide', 'help'));
    sh.append(el('h3', {text:'制作'}));
    sh.append(el('p', {class:'small', html:'企画: 新井智也 ／ 制作指示: ChatGPT ／ 設計・文章・プログラム: Claude ／ 背景・地図・絵札・石・宿営の飾り・子どもたち・クックの新しいポーズ・曲: Gemini(Google)で作成 ／ 織物・文様・星座・線画のしるし: Claudeがプログラムで作成 ／ 見出しの書体: Zen Antique、しっぽり明朝B1(どちらも SIL Open Font License 1.1) ／ クックの基本の姿: 『土星うさぎのクックと喫茶ひとやすみ』の正式イラスト ／ 効果音: プログラムで合成<br>聖書 新改訳2017 ©2017 新日本聖書刊行会(本文の引用は照合できた節のみ。ほかは箇所と要旨)<br>入力や記録を外へ送る仕組みはありません。'+(window.kTrack ? 'このサイトでは、ページを開いた回数と、はじめた・語りおえた回数だけを、だれか分からない形で数えています(Cookieは使いません)。「アンケート」は、押した時だけGoogleフォームが開きます。' : '')}));
  });
};
})();

/* ==== 21_prologue.js ==== */
/* 最初の一分: 焚き火 → 白いページ → 輪を古い器に重ねる → 翌朝の荒野 → 二つの器のなぞ */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data;
const T = D.tx.P;
K.prologue = async function(){
  K.runId++; const my = K.runId; K.leaveT(); K.track('start');
  /* 1. 焚き火と問い */
  let s = K.screen({bg:'bg_fire', fx:['stars','fire'], bgm:'bgm_fire', top:{title:'焚き火のそばで', sub:'物語上の創作', back:() => K.title()}});
  const pageHost = el('div', {style:'margin:auto .8rem 0'}); s.layer.append(pageHost);
  await K.say([
    {w:'haru', f:'ask', t:T.q},
    {w:'cook', f:'pause', t:T.blank, sfx:'page', on:() => { if (!pageHost.firstChild) pageHost.append(el('div', {class:'jpage blank', style:'min-height:5.2rem;margin:0;animation:fadein .6s both', text:'旅帳の最後のページ(まだ白い)'})); }}
  ]);
  if (my!==K.runId) return;
  /* 2. 輪を器に重ねる(ここから操作) */
  s = K.screen({bg:'bg_fire', fx:['stars','fire'], top:{title:'焚き火のそばで', sub:'物語上の創作', back:() => K.title()}});
  const host = el('div', {class:'grow', style:'position:relative', 'data-host':'ring1'}); s.layer.append(host);
  const tip = el('div', {class:'talk nar', style:'margin-bottom:.9rem'}, el('div', {class:'box'}, el('div', {class:'txt', style:'min-height:0', text:T.hold})));
  s.layer.append(tip);
  const ves = el('button', {class:'vessel', 'data-act':'vessel', 'aria-label':'古い器(タップすると輪が重なる)', style:'position:absolute;left:50%;top:70%;margin:-3.1rem 0 0 -4.3rem'}, el('img', {src:K.A('tl_vessel'), alt:''}));
  host.append(ves);
  await new Promise(res => {
    let hit = false, done = false, grains = null, lens = null;
    function finish(){ if (done) return; done = true; K.audio.sfx('ring'); lens.node.classList.add('zoomin'); setTimeout(res, K.fast ? 20 : 950); }
    lens = K.lens(host, {x:50, y:26, tapMove:false, times:[{label:'時を映す輪'}],
      draw(board){ board.innerHTML = ''; grains = el('div', {style:'position:absolute;inset:0;opacity:0;transition:opacity .4s;background:radial-gradient(circle at 50% 70%,#fff 0,#fffbe9 14%,#ffffff00 40%)'}); board.append(grains);
        for (let i=0;i<26;i++) grains.append(el('i', {style:'position:absolute;left:'+(38+Math.random()*24)+'%;top:'+(60+Math.random()*18)+'%;width:5px;height:5px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff'})); },
      onMove(x, y){ hit = Math.hypot((x-50)*.6, y-70) < 9; if (grains) grains.style.opacity = hit ? 1 : 0; },
      onDrop(){ if (hit) finish(); } });
    ves.onclick = () => { lens.moveTo(50, 70); };
  });
  if (my!==K.runId) return;
  /* 3. 翌朝の荒野 */
  s = K.screen({bg:'bg_manna', fx:'dew', bgm:'bgm_journey', top:{title:'つぎの朝の荒野', sub:'出エジプト記 16章', back:() => K.title()}});
  await K.say([{w:'nar', t:T.morning}, {w:'cook', f:'spin', t:T.rule}, {w:'cook', f:'think', t:T.puzzle}]);
  if (my!==K.runId) return;
  /* 4. 二つの器のなぞ */
  s = K.screen({bg:'bg_manna', fx:'dew', veil:'soft', top:{title:'二つの器', sub:'輪を器に重ね、回して、前の晩をのぞく', back:() => K.title()}});
  const pic = el('div', {class:'grow', style:'position:relative;min-height:30vh', 'data-host':'ring2'}); s.layer.append(pic);
  const sh = el('div', {class:'sheet', style:'max-height:62%'}); s.layer.append(sh);
  K.how('ring2'); const vs = [0,1].map(i => { const v = el('button', {class:'vessel'+(i===0?' bad':''), 'data-act':'ves'+i, style:'position:absolute;left:'+(i?72:28)+'%;top:62%;margin:-3.1rem 0 0 -4.3rem;transform:scale(.82)', 'aria-label':(i?'ふたつめ':'ひとつめ')+'の器'}, el('img', {src:K.A('tl_vessel'), alt:''}), el('div', {class:'gr n1'})); pic.append(v); return v; });
  const seen = [[1,0,0],[1,0,0]]; let cur = -1, placed = false, lens = null, bar = null;
  const out = el('div', {class:'note', 'aria-live':'polite'}); const need = el('p', {class:'small'}); const zone = el('div');
  let finRes; const fin = new Promise(res => { finRes = res; });
  function show(ti){
    out.innerHTML = '';
    if (cur<0){ out.append('輪を、どちらかの器に重ねてみよう(器をタップしても重なります)。'); }
    else { seen[cur][ti] = 1; out.append(el('b', {text:(cur?'ふたつめ':'ひとつめ')+'の器 ― '+T.times[ti]}), el('br'));
      if (ti===2){ out.append(K.bd('yoshi')); out.append(T.look[cur][ti]); out.append(el('div', {class:'small', text:'📖 '+D.refs[T.lookRef[cur]].b})); }
      else { out.append(K.bd(ti===1?'sou':'yoshi', ti===1?'輪に映った場面':null)); out.append(T.look[cur][ti]); } }
    const ok = seen[0][2] && seen[1][2];
    need.textContent = ok ? '' : 'ヒント: 輪を回して(⟲ ⟳)、二つの器の「その日のことば」を見くらべよう。';
    if (ok && !placed) startPlace();
  }
  function startPlace(){
    placed = true;
    zone.append(el('h3', {text:'どうして、ひとつだけ傷んだのだろう'}));
    const P = K.placer({
      chips:[{id:'wk', t:'ふつうの日の取り置き', sub:'残してはならない、と言われた日'}, {id:'six', t:'六日目の備え', sub:'取っておきなさい、と言われた日'}, {id:'old', t:'器が古かった'}, {id:'much', t:'入れすぎた'}],
      targets:[{id:'v0', label:'ひとつめの器(傷んだ)', num:'1', accept:['wk']}, {id:'v1', label:'ふたつめの器(無事)', num:'2', accept:['six']}],
      hint:(c) => (c.id==='old' || c.id==='much') ? '器も、入れた量も、同じだったよ。輪を回して「その日のことば」をくらべてみよう。' : 'その器は、何日目の晩のものだったかな。輪で前の晩をのぞいてみよう。'
    });
    zone.append(P.node); P.done.then(finRes);
    K.into(zone, true);
  }
  lens = K.lens(pic, {x:50, y:24, times:T.times.map((t, i) => ({label:t, bf:['','brightness(.42) saturate(.8) hue-rotate(190deg)','sepia(.8) brightness(1.15)'][i], cls:['','night','word'][i]})), onMove:(x, y, ti) => { cur = y>40 ? (x<50 ? 0 : 1) : -1; show(ti); }});
  bar = K.lensBar(lens, {label:i => T.times[i]}); sh.append(bar, out, need, zone);
  lens.node.addEventListener('pointerup', () => bar.upd());
  vs.forEach((v, i) => v.onclick = () => { lens.moveTo(i?72:28, 62); K.audio.sfx('tap'); });
  show(0);
  await fin; if (my!==K.runId) return;
  lens.kill();
  K.S.intro = true; K.save();
  sh.innerHTML = '';
  sh.append(el('h2', {text:'旅帳を書き直す'}));
  const J = D.journal.P, pg = el('div', {class:'jpage'}); pg.append(el('h3', {text:J.t}), el('p', {class:'del', text:J.old})); J.lines.forEach(t => pg.append(el('p', {text:t}))); sh.append(pg);
  sh.append(K.ref('ex16_19_20', {plain:true}), K.ref('ex16_22_24'));
  K.toast(T.solved, {cook:'joy'});
  await K.wait(sh, 'つぎへ', '', true); if (my!==K.runId) return;
  /* 5. 海辺まで巻きもどす */
  s = K.screen({bg:'bg_manna', fx:'dew', top:{title:'時を巻きもどす', back:() => K.title()}});
  await K.say([{w:'cook', f:'spin', t:T.rewind, sfx:'ring'}]);
  if (my!==K.runId) return;
  K.map();
};
})();

/* ==== 22_parts.js ==== */
/* 地点で使う共通の部品: さがす輪(K.search)・見くらべ(K.compare)・旅帳の書き直し(K.insight)・線画 */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data;
/* 輪の中にうつる線画(このゲームのための自作SVG) */
const G = {
  dust:'<path d="M6 40q6-14 16-8 4-12 14-6 12-6 14 6 10 0 8 10z"/><path d="M12 48h38M20 54h26"/>',
  foot:'<path d="M20 46c-5-3-5-13 0-15s7 5 5 9 0 7-5 6zM40 30c-5-3-5-13 0-15s7 5 5 9 0 7-5 6z"/><path d="M8 58q8-5 16 0t16 0 16 0"/>',
  wind:'<path d="M6 24h32q9 0 9-7t-7-7-6 6M6 34h44q8 0 8 7t-7 7-6-5M6 44h24"/>',
  hand:'<path d="M12 54L40 26M40 26l4-10M40 26l10-6M40 26l11 0M40 26l8 6"/><path d="M8 58q14-8 24 0"/>',
  path:'<path d="M24 56L30 12h6l6 44z"/><path d="M6 20q8 6 6 16t6 20M60 20q-8 6-6 16t-6 20"/>',
  sea:'<path d="M4 26q8-8 15 0t15 0 15 0 13 0M4 38q8-8 15 0t15 0 15 0 13 0M4 50q8-8 15 0t15 0 15 0 13 0"/>',
  song:'<path d="M22 46V18l24-6v28"/><ellipse cx="17" cy="47" rx="6" ry="5"/><ellipse cx="41" cy="41" rx="6" ry="5"/>',
  milk:'<path d="M20 26h26l-3 26q-10 6-20 0zM18 26q15-10 30 0"/><path d="M33 8c5 6 5 10 0 10s-5-4 0-10z"/>',
  grape:'<path d="M4 16h58"/><path d="M33 16v8"/><g><circle cx="26" cy="29" r="5"/><circle cx="36" cy="29" r="5"/><circle cx="45" cy="30" r="5"/><circle cx="31" cy="38" r="5"/><circle cx="41" cy="39" r="5"/><circle cx="36" cy="48" r="5"/></g>',
  wall:'<path d="M8 56V26h6v6h6v-6h6v6h6v-6h6v6h6v-6h6v6h6v24zM28 56V44q6-7 12 0v12"/>',
  ten:'<g><circle cx="14" cy="22" r="5"/><circle cx="28" cy="18" r="5"/><circle cx="42" cy="18" r="5"/><circle cx="55" cy="23" r="5"/></g><path d="M6 44q8-14 16 0M20 40q8-14 16 0M34 40q8-14 16 0M46 44q8-14 14 0M10 54h46"/>',
  two:'<circle cx="24" cy="20" r="6"/><circle cx="44" cy="20" r="6"/><path d="M13 48q11-24 21-4 10-20 21 4z"/>',
  word:'<path d="M12 14h36q6 0 6 6v32H18q-6 0-6-6z"/><path d="M20 24h26M20 32h26M20 40h16"/>',
  place:'<path d="M33 56C20 40 16 32 16 25a17 17 0 0 1 34 0c0 7-4 15-17 31z"/><circle cx="33" cy="25" r="6"/>',
  palm:'<path d="M34 56q-4-18 0-32M34 24q-12-10-22 0M34 24q12-10 22 0M34 24q-14-1-18 12M34 24q14-1 18 12M34 24V10"/>',
  tent:'<path d="M6 52L32 16l28 36zM32 16v36M24 52l8-16 8 16"/>', fire:'<path d="M33 10c12 14 14 20 14 28a14 14 0 0 1-28 0c0-6 4-10 7-14 1 5 3 7 5 7 2-6-1-12 2-21z"/>',
  bird:'<path d="M8 34q12-16 24-2 8-6 18-2l8-4-6 10q-4 14-20 12-14 0-24-14z"/><circle cx="48" cy="32" r="1.5"/>', plant:'<path d="M32 56V24M32 40q-14 0-16-14 14 0 16 14zM32 32q14 0 16-14-14 0-16 14z"/>',
  goat:'<path d="M14 54V36q0-8 10-8h16l6-12 8 6-4 8q2 6-4 10v14M24 54V42M40 54V42M46 16l-6-8M50 18l4-8"/>', cloth:'<path d="M20 12h26l10 12-8 6v26H18V30l-8-6zM26 12q7 10 14 0"/>',
  mill:'<path d="M8 46q24 12 48 0l-4-10H12zM22 34q10-14 20 0"/><ellipse cx="32" cy="30" rx="13" ry="6"/>', skin:'<path d="M22 14h12l2 8q14 8 10 24-6 12-24 10-14-4-10-22 4-10 10-12z"/>', star:'<path d="M32 8l6 17h18L42 36l5 18-15-11-15 11 5-18L8 25h18z"/>', rock:'<path d="M8 52l8-24 16-12 18 10 8 26z"/><path d="M32 30v22M28 38q4 4 8 0"/>', pen:'<path d="M14 52l4-14 28-28 10 10-28 28zM42 14l10 10"/>'
};
K.icons = G;
K.ic = (n, c) => '<svg class="lic '+(c||'')+'" viewBox="0 0 66 66" aria-hidden="true">'+(G[n]||G.star)+'</svg>';

/* さがす輪: 手がかりの上に輪をしばらく置くと見つかる。場面のタップでも輪が動く */
K.search = function(s, cfg){ K.how(cfg.how||'search'); return new Promise(res => {
  const host = s.pic, sh = s.sh, times = cfg.times || [{label:cfg.label||''}], left = cfg.clues.slice(), got = cfg.got || {}; let lens, tm = null, on = null, ended = false;
  const cnt = el('p', {class:'small center', role:'status'}), out = el('div', {class:'note', 'aria-live':'polite', style:'min-height:5.4rem'}), list = el('div', {class:'found'});
  out.append(cfg.first || '輪を動かして、光っているあたりを、ゆっくりのぞいてみよう。');
  const marks = {}; cfg.clues.forEach(c => { const m = el('i', {class:'glint', style:'left:'+c.x+'%;top:'+c.y+'%'}); host.append(m); marks[c.id] = m; });
  function look(x, y, ti){
    const r = host.getBoundingClientRect(), c = left.find(c => c.t===ti && Math.hypot((c.x-x)*r.width, (c.y-y)*r.height)/100 < 46);
    if (c===on) return; on = c; clearTimeout(tm); if (c){ tm = setTimeout(() => find(c), K.fast?10:420); }
  }
  function draw(b, ti){ b.innerHTML = ''; if (cfg.draw) cfg.draw(b, ti); cfg.clues.filter(c => c.t===ti).forEach(c => b.append(el('div', {class:'clue'+(got[c.id]?' got':''), style:'left:'+c.x+'%;top:'+c.y+'%', html:K.ic(c.ic)}))); }
  function find(c){ if (got[c.id] || ended) return; got[c.id] = 1; left.splice(left.indexOf(c),1); on = null; K.audio.sfx('star');
    out.innerHTML = ''; out.append(el('b', {text:c.n}), el('br'), K.bd(c.k||'yoshi'), c.x1); if (c.ref) out.append(el('div', {class:'small', text:'📖 '+D.refs[c.ref].b})); else if (c.src) out.append(el('div', {class:'small', text:c.src}));
    list.append(el('span', {class:'fchip', html:K.ic(c.ic,'s')+c.n})); draw(lens.node.querySelector('.in > div'), lens.time()); upd(); cfg.onFind && cfg.onFind(c); }
  function upd(){ const ti = lens ? lens.time() : 0; cfg.clues.forEach(c => { marks[c.id].style.display = (c.t===ti && !got[c.id]) ? '' : 'none'; });
    cnt.textContent = '手がかり '+(cfg.clues.length-left.length)+' / '+cfg.clues.length+(left.length && times.length>1 ? '　(ここで残り '+left.filter(c => c.t===ti).length+')' : '');
    if (!left.length && !ended){ ended = true; hint.remove(); K.wait(sh, cfg.next||'つぎへ', 'warm').then(() => { lens.kill(); Object.values(marks).forEach(m => m.remove()); res(got); }); } }
  const hint = K.btn('クックに聞く', () => { const c = left.find(c => c.t===lens.time()) || left[0]; if (!c) return; if (c.t!==lens.time()) lens.setTime(c.t); bar.upd(); lens.moveTo(c.x, c.y); }, 'sub wide', 'askcook'); hint.dataset.bot = 'search';
  let bar = {upd(){}};
  lens = K.lens(host, {x:cfg.x||50, y:cfg.y||18, times:times.map((t,i) => Object.assign({}, t, {bf:(cfg.bf||[])[i]})), draw, onMove:(x,y,ti) => { if (lens) look(x,y,ti); }, onTime:() => { if (lens){ upd(); bar.upd(); } }});
  if (times.length>1){ bar = K.lensBar(lens, {label:i => times[i].label}); sh.append(bar); }
  sh.append(cnt, out, list, hint); upd();
}); };

/* 見くらべ: 輪を回すと右左が入れかわる表。ちがう行をさがす */
K.compare = function(sh, o){ K.how('cmp'); return new Promise(res => {
  const need = o.rows.filter(r => r.d).length; let side = 0, n = 0;
  const now = el('div', {class:'now'}), bar = el('div', {class:'lensbar'}, el('button', {class:'ib', 'data-act':'flip', 'aria-label':'輪を回して入れかえる', onclick:flip}, el('b', {text:'⟲'})), now, el('button', {class:'ib', 'data-act':'flip2', 'aria-label':'輪を回して入れかえる', onclick:flip}, el('b', {text:'⟳'})));
  const box = el('div', {class:'cmp'}), c = el('p', {class:'small center', role:'status'}); sh.append(bar, box, c);
  const rows = o.rows.map((r, i) => { const b = el('button', {class:'cmprow', 'data-act':'row'+i}, el('small', {text:r.k}), el('span'));
    b.onclick = () => { if (b._ok) return; if (r.d){ b._ok = 1; delete b.dataset.bot; b.classList.add('ok'); K.audio.sfx('ok'); n++; show(); if (o.found && o.found[i]) K.toast(o.found[i], {cook:'surprise'}); if (n===need) setTimeout(res, K.fast?5:900); } else { K.audio.sfx('ng'); K.toast(o.same, {cook:'calm'}); } };
    if (r.d) b.dataset.bot = 'row'+i; box.append(b); return b; });
  function flip(){ side = 1-side; K.audio.sfx('ring'); box.classList.remove('sw'); void box.offsetWidth; box.classList.add('sw'); show(); }
  function show(){ now.textContent = o.labels[side]; box.dataset.side = side; rows.forEach((b, i) => { const r = o.rows[i], sp = b.querySelector('span'); if (b._ok) sp.innerHTML = '<em>'+o.short[0]+'</em>'+r.a+'<br><em>'+o.short[1]+'</em>'+r.b; else sp.textContent = side ? r.b : r.a; }); c.textContent = 'ちがうところ '+n+' / '+need; }
  o.onFlip && 0; show(); K.into(bar);
}); };

/* 旅帳の書き直しと、聖書・解釈・適用 */
K.insight = async function(ctx, X){
  const r2 = K.S.round>1 && X.after2, C = D.cards[ctx.id];
  let s = K.stage(ctx, {pic:'30vh', sheet:'0', fx:X.fx}); s.sh.style.display = 'none';
  await K.say(r2 ? X.after2 : X.after);
  s = K.stage(ctx, {pic:'10vh', sheet:'86%', fx:X.fx}); const sh = s.sh, J = D.journal[ctx.id];
  sh.append(el('h2', {text:'旅帳を書き直す'}));
  const pg = el('div', {class:'jpage'}); pg.append(el('img', {class:'sk', src:K.A(C.bg), alt:''}), el('h3', {text:J.t}), el('p', {class:'del', text:J.old})); J.lines.forEach(t => pg.append(el('p', {text:t}))); sh.append(pg);
  const all = (r2 ? [X.ref2] : []).concat(X.refs), top = r2 ? 0 : all.length-1; sh.append(K.ref(all[top]));
  const det = el('details', {class:'look'}, el('summary', {text:'この場面の聖書箇所を、ほかも見る('+(all.length-1)+')'})); all.forEach((r, i) => { if (i!==top) det.append(K.ref(r, {plain:true})); }); sh.append(det);
  const kai = K.note('kai', X.kai); if (X.kaiSrc) kai.append(el('div', {class:'small', text:X.kaiSrc}));
  sh.append(kai, K.note('teki', X.teki));
  await K.wait(sh, 'つぎへ', '', true);
};
})();

/* ==== 22b_icons.js ==== */
/* 線画のしるしを足す(自作SVG)。端末ごとに形の変わる絵文字は、画面ではすべてこの線画に置きかえる */
(function(){
'use strict';
const K = window.K40;
Object.assign(K.icons, {
  back:'<path d="M40 12L18 33l22 21M20 33h34"/>',
  book:'<path d="M33 16C26 10 16 9 8 11v40c8-2 18-1 25 5 7-6 17-7 25-5V11c-8-2-18-1-25 5zM33 16v40"/><path d="M16 21c4 0 8 1 11 3M16 31c4 0 8 1 11 3M50 21c-4 0-8 1-11 3"/>',
  gear:'<circle cx="33" cy="33" r="9"/><path d="M33 8v9M33 49v9M8 33h9M49 33h9M15 15l7 7M44 44l7 7M51 15l-7 7M22 44l-7 7"/>',
  snd:'<path d="M10 26h10l14-12v38L20 40H10z"/><path d="M43 24q6 9 0 18M50 17q11 16 0 32"/>', mute:'<path d="M10 26h10l14-12v38L20 40H10z"/><path d="M44 25l14 16M58 25L44 41"/>',
  map:'<path d="M8 16l16-6 18 6 16-6v40l-16 6-18-6-16 6zM24 10v40M42 16v40"/><path d="M13 40q6-8 12-4t10-6 10-6" stroke-dasharray="3 5"/>',
  loom:'<path d="M12 8v50M54 8v50M6 14h54M6 52h54"/><path d="M20 14v38M27 14v38M34 14v38M41 14v38M48 14v38" stroke-width="2"/><path d="M16 28h34M16 34h34M16 40h34"/>',
  cairn:'<ellipse cx="33" cy="52" rx="22" ry="7"/><ellipse cx="33" cy="39" rx="16" ry="6"/><ellipse cx="33" cy="27" rx="11" ry="5.5"/><ellipse cx="33" cy="16" rx="6.5" ry="4.5"/>',
  sky:'<path d="M44 40A22 22 0 1 1 28 10a18 18 0 0 0 16 30z"/><path d="M48 10v10M43 15h10M56 28v6M53 31h6"/>',
  drum:'<ellipse cx="33" cy="24" rx="24" ry="11"/><path d="M9 24v14c0 6 11 12 24 12s24-6 24-12V24"/><circle cx="17" cy="42" r="2.5"/><circle cx="33" cy="47" r="2.5"/><circle cx="49" cy="42" r="2.5"/>',
  cloud:'<path d="M18 30c-9 0-11-13 0-14 3-9 19-10 22-1 12-3 16 13 4 15zM22 38v14M33 38v20M44 38v14"/>',
  frost:'<path d="M33 10v46M13 21l40 24M53 21L13 45M33 18l-6-6M33 18l6-6M33 48l-6 6M33 48l6 6"/>',
  jar:'<path d="M24 10h18M26 10v7c-12 6-16 16-12 28 3 8 9 11 19 11s16-3 19-11c4-12 0-22-12-28v-7"/><path d="M17 32q16 6 32 0"/>',
  dawn:'<path d="M6 46h54M16 46a17 17 0 0 1 34 0M33 12v9M12 24l6 6M54 24l-6 6"/>',
  ear:'<path d="M20 28c0-22 30-20 28 0-1 10-9 11-10 20-1 9-13 9-14 1"/><path d="M27 29c0-11 14-11 14 0-1 6-7 6-6 12"/>',
  staff:'<path d="M20 56L40 18c6-12-10-14-10-4"/><path d="M27 43l5 3"/>',
  speak:'<path d="M12 14h42v28H34L20 54V42h-8z"/><path d="M21 24h24M21 32h16"/>',
  bow:'<circle cx="45" cy="24" r="6"/><path d="M8 52h50M14 52c0-12 10-18 24-18l-6 18M38 34l12 10"/>',
  cal:'<path d="M10 16h46v38H10zM10 26h46M20 10v10M46 10v10"/><path d="M20 35h6M32 35h6M44 35h4M20 44h6M32 44h6"/>',
  water:'<path d="M33 8c12 16 17 23 17 32a17 17 0 0 1-34 0c0-9 5-16 17-32z"/><path d="M24 42a9 9 0 0 0 9 8"/>',
  tag:'<path d="M12 54V24l12-12h30v42z"/><circle cx="25" cy="25" r="3"/><path d="M24 38h20M24 46h14"/>',
  mount:'<path d="M4 54l20-34 9 14 8-12 21 32z"/><path d="M18 31l6 5 5-6"/>',
  give:'<path d="M8 40c8-6 14-6 22 0h12c5 0 5 7 0 7H28M8 54c12 6 26 6 34 0l16-13c-3-5-8-3-16 4"/><path d="M33 10v16M25 18h16"/>',
  robe:'<path d="M24 10h18l14 12-6 8-6-4v30H22V26l-6 4-6-8zM24 10q9 9 18 0M33 20v36"/>',
  scroll:'<path d="M18 12h34v36c0 8-10 8-10 0H12c0 8 6 8 6 8h28M18 12c-8 0-8 10 0 10v26"/><path d="M26 24h18M26 32h18M26 40h10"/>',
  sandglass:'<path d="M16 8h34M16 58h34M20 8c0 14 10 18 13 25-3 7-13 11-13 25M46 8c0 14-10 18-13 25 3 7 13 11 13 25"/><path d="M26 52q7-8 14 0"/>',
  horn:'<path d="M6 34l36-6M6 38l36 6M42 28c8-2 12-8 16-14v44c-4-6-8-12-16-14zM18 32v8M30 30v12"/>',
  knot:'<path d="M10 20c12-10 22 6 14 14s-20 0-10-8 26-2 34 6-6 18-12 10 2-20 18-18"/><path d="M34 44l-4 14M40 45l0 13M46 42l4 14"/>',
  bread:'<ellipse cx="33" cy="36" rx="25" ry="15"/><path d="M20 30q4 6 0 11M33 28q4 7 0 14M46 30q4 6 0 11"/>',
  lens:'<circle cx="28" cy="28" r="18"/><path d="M41 41l16 16"/><path d="M18 26a11 11 0 0 1 10-9"/>', lock:'<path d="M14 30h38v26H14zM22 30v-8a11 11 0 0 1 22 0v8M33 40v8"/>',
  check:'<path d="M12 34l14 14 28-32"/>', hill:'<path d="M4 54q14-22 29-22t29 22z"/><path d="M33 32v-6M33 26l-10-14M33 26l10-14"/><circle cx="33" cy="22" r="4"/>',
  brush:'<path d="M50 8L28 32M22 34c8-4 14 4 10 10-4 8-14 10-22 10 6-4 4-14 12-20z"/>', hands:'<path d="M6 30l14-10 13 8 13-8 14 10M20 20L10 44l12 10 11-12M46 20l10 24-12 10-11-12"/><path d="M26 36l7 6 7-6"/>',
  glyph:'<path d="M33 6l27 27-27 27L6 33z"/><path d="M33 18v30M18 33h30M25 25l16 16M41 25L25 41"/>', cards:'<path d="M10 16h26v38H10zM30 12l26 6-8 38"/><path d="M17 30l6-6 6 6-6 8z"/>', sleep:'<path d="M14 22h16L14 40h16M38 12h14L38 28h14M36 40h12L36 54h12"/>'
});
const MAP = {'📖':'book','⚙':'gear','🔥':'fire','🔈':'snd','🔇':'mute','🖌':'brush','🧭':'map','🔍':'lens','🤝':'hands','🗂':'cards','👣':'foot','🌬':'wind','🥁':'drum','☁':'cloud','❄':'frost','🏺':'jar','🐦':'bird','⛺':'tent','🌅':'dawn','👂':'ear','🧔':'staff','📜':'scroll','🍇':'grape','🗣':'speak','🙏':'bow','🗓':'cal','💧':'water','✍':'pen','🕊':'bird','🏷':'tag','⛰':'mount','🤲':'give','👘':'robe','⌛':'sandglass'};
const RX = new RegExp('('+Object.keys(MAP).join('|')+')\\ufe0f? ?', 'g');
K.EMO = new RegExp(Object.keys(MAP).join('|'));
K.emo = h => typeof h==='string' && K.EMO.test(h) ? h.replace(RX, (_, e) => K.ic(MAP[e], 'i')) : h;
K.emoName = e => MAP[e]||'star';
})();

/* ==== 23_stageB.js ==== */
/* B マナ「七日間の器」: ひとり分の七日間を、器でたどる(資源の配分)。
   罰や速さくらべはなし。まちがえたら、その前の朝や晩にもどる。聖書の出来事は変えない。 */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data;
const T = D.tx.B;
function ask(host, opts){ return new Promise(r => { const b = el('div', {class:'btns'}); opts.forEach(o => b.append(K.btn(o[1], () => r(o[0]), o[2]||'', 'opt_'+o[0]))); host.append(b); K.into(b); }); }

const whole = g => g>=1.7 ? 2 : g>=.8 ? 1 : 0;
/* 朝の野: 地面をなでると、白い粒が器に集まる */
function field(s, d, take){
  const f = el('div', {class:'mfield', 'aria-hidden':'true'}), r = K.rng(d*97+5), N = d===6 ? 54 : 38, gs = [];
  for (let i=0;i<N;i++){ const n = el('i', {style:'left:'+(5+r()*90)+'%;top:'+(36+r()*60)+'%;transform:scale('+(.7+r()*.7)+')'}); f.append(n); gs.push(n); }
  if (d===1) f.append(el('span', {class:'mhint', text:'指で地面をなでて、集めよう'}));
  s.pic.append(f); let down = false, tm = null;
  const gone = n => { n.classList.add('go'); n._g = 1; };
  const rub = e => { const h = f.querySelector('.mhint'); let any = false; gs.forEach(n => { if (n._g) return; const b = n.getBoundingClientRect(); if (Math.hypot(b.left+b.width/2-e.clientX, b.top+b.height/2-e.clientY) < 30 && take(1/12)){ gone(n); any = true; } }); if (any){ if (h) h.remove(); if (Math.random()<.5) K.audio.sfx('sand'); } };
  f.addEventListener('pointerdown', e => { down = true; rub(e); }); f.addEventListener('pointermove', e => { if (down) rub(e); });
  const up = () => { down = false; }; window.addEventListener('pointerup', up);
  if (d===4 && !K.noMotion) tm = setInterval(() => { const l = gs.filter(n => !n._g); if (l.length>16) gone(l[Math.floor(Math.random()*l.length)]); }, 700);   // 日が高くなると溶ける(集められる分は残す)
  return { take:k => gs.filter(n => !n._g).slice(0,k).forEach(gone), back:k => gs.filter(n => n._g).slice(0,k).forEach(n => { n._g = 0; n.classList.remove('go'); }), kill(){ clearInterval(tm); window.removeEventListener('pointerup', up); f.remove(); } };
}
async function intro(ctx){
  K.stage(ctx, {fx:'dew', pic:'30vh', sheet:'0'}).sh.style.display = 'none';
  await K.say(T.intro);
}
async function week(ctx){
  const rec = ctx.rec; rec.day = rec.day || 1; rec.stock = rec.stock || 0;
  const unit = K.S.round > 1 ? 4 : 1, U = unit>1 ? '四人分' : 'ひとり分';
  const s = K.stage(ctx, {fx:'dew', pic:'22vh', sheet:'68%', shift:34}), sh = s.sh;
  const ves = el('div', {class:'vessel', style:'position:absolute;left:50%;bottom:.4rem;margin-left:-4.3rem'}, el('img', {src:K.A('tl_vessel'), alt:'器'}), el('div', {class:'gr'}));
  s.pic.append(ves); if (rec.day<=7) K.how('week');
  const days = el('div', {class:'dayrow', role:'list'}), body = el('div', {'aria-live':'polite'});
  for (let d=1; d<=7; d++) days.append(el('i', {class:d===7?'sab':'', text:d===7?'7 休':String(d)}));
  sh.append(el('h2', {text:(unit>1?'天幕の四人分':'ひとり分')+'の七日間'}), days, body);
  function setV(n, bad){ ves.classList.toggle('bad', !!bad); ves.querySelector('.gr').className = 'gr' + (n>=2?' n2':n>=1?' n1':''); }
  function mark(d){ [...days.children].forEach((n, i) => { n.classList.toggle('on', i+1===d); n.classList.toggle('ok', i+1<d); }); }
  function head(t){ body.innerHTML = ''; body.append(el('h3', {text:t})); }
  function word(d){ const w = T.word[d]; const n = K.note('yoshi', w[1]); n.append(el('div', {class:'small', text:'📖 '+D.refs[w[0]].b})); body.append(n); }
  let eve = null;   // まちがえたときに、前の晩へもどるための器の中身
  while (rec.day <= 7){
    const d = rec.day; mark(d);
    if (d < 7){
      /* 朝 */
      let g = eve; if (eve===null){ g = 0; setV(0); head('第'+d+'日の朝'); word(d);
      if (T.day[d]) body.append(K.note('sou', T.day[d]));
      const meter = el('div', {class:'omer', role:'status'}, el('div', {class:'bar'}, el('i'), el('b', {style:'left:50%'}), el('b', {style:'left:98.6%'})), el('span')); body.append(meter);
      const upd = () => { const n = whole(g); meter.querySelector('i').style.width = Math.min(100, g*50)+'%'; meter.querySelector('span').textContent = n===0 ? 'まだ '+U+' に足りない' : n===1 ? U+'('+unit+'オメル)' : U+'の二倍('+(2*unit)+'オメル)'; setV(n); };
      const fld = field(s, d, x => { if (g>=2) return false; g = Math.min(2, g+x); upd(); return true; });
      const row = el('div', {class:'btns'});
      row.append(K.btn('＋ すくう', () => { if (whole(g)<2){ g = whole(g)+1; fld.take(12); K.audio.sfx('sand'); upd(); } else K.toast('器がいっぱいだよ。'); }, 'sub', 'plus'),
                 K.btn('－ もどす', () => { g = Math.max(0, whole(g)-1); fld.back(12); upd(); }, 'sub', 'minus'));
      body.append(row); upd();
      await K.wait(body, '日が高くなる(朝をおえる)', 'warm'); fld.kill(); g = whole(g); }
      eve = null;
      if (g===0){ K.toast(T.none, {cook:'think'}); continue; }
      /* 夕方 */
      const left = g - 1; let keep = false; setV(left);
      head('第'+d+'日の夕方');
      body.append(el('p', {text:'きょうの分('+U+')を食べた。'+(left ? '器には、'+U+'が残っている。' : '器は、からになった。')}));
      if (d===6) body.append(K.note('yoshi', T.eve6));
      if (left){ keep = (await ask(body, [['keep','朝まで取っておく','sub'],['give','残さない(足りない人の器へ)','sub']]))==='keep'; }
      else await K.wait(body, '夜があける');
      /* 翌朝のたしかめ */
      if (d < 6){
        if (keep){ rec.hoard = true; setV(1, true); head('第'+(d+1)+'日の朝'); body.append(el('p', {text:T.spoil})); body.append(K.ref('ex16_19_20', {plain:true})); K.toast(T.spoilCook, {cook:'sad'}); K.audio.sfx('ng');
          await K.wait(body, '前の晩(第'+d+'日の夕方)にもどる', 'sub'); eve = g; continue; }
        if (left) K.toast(K.bdh('yoshi')+T.share+'<br><span style="opacity:.8">📖 '+D.refs.ex16_16_18.b+'</span>', {ms:5200});
      } else {
        if (!keep){ setV(0); mark(7); head('第7日の朝'); body.append(el('p', {text:T.six0})); body.append(K.ref('ex16_22_24', {plain:true})); K.toast(T.six0Cook, {cook:'think'}); K.audio.sfx('ng');
          await K.wait(body, left ? '前の晩(第6日の夕方)にもどる' : '第6日の朝にもどる', 'sub'); eve = left ? g : null; continue; }
        rec.stock = 1;
      }
      rec.day = d + 1; K.save();
    } else {
      /* 七日目 */
      setV(1); head('第7日の朝'); word(7);
      body.append(el('p', {text:'器には、きのう取っておいた分がある。'}));
      const a = await ask(body, [['rest','天幕で休む','warm'],['out','野に探しに行く','sub']]);
      if (a==='out'){ head('第7日の朝'); body.append(el('p', {text:T.out}), K.ref('ex16_25_30', {plain:true})); await K.wait(body, '天幕にもどって休む'); }
      setV(0); head('第7日'); body.append(el('p', {text:T.rest}), K.ref('ex16_22_24', {plain:true}));
      K.audio.sfx('ok');
      await K.wait(body, '七日間をふりかえる', 'warm');
      rec.day = 8; K.save();
    }
  }
  /* ふりかえり */
  mark(8); setV(0); body.innerHTML = '';
  body.append(el('h3', {text:'クックが描いた七日間'}));
  const tb = el('table', {class:'tbl'}); tb.innerHTML = '<tr><th>日</th>'+[1,2,3,4,5,6,'7(休)'].map(x => '<th>'+x+'</th>').join('')+'</tr><tr><th>集めた</th>'+[1,1,1,1,1,2,0].map(x => '<td>'+(x*unit)+'</td>').join('')+'</tr><tr><th>朝まで</th>'+[0,0,0,0,0,1,0].map(x => '<td>'+(x?(x*unit):'—')+'</td>').join('')+'</tr>';
  body.append(tb, el('p', {class:'small', text:'数字はオメル。'+(unit>1?'天幕の四人で数えました。':'ひとり分で数えました。')}));
  if (rec.hoard) body.append(K.note('sou', 'クック: 「'+T.hoard+'」'));
  K.gain('b1', true);
  await K.wait(body, 'きまりをことばにする', 'warm');
}
async function rule(ctx){
  const s = K.stage(ctx, {fx:'dew', pic:'14vh', sheet:'80%'}), sh = s.sh;
  sh.append(el('h2', {text:'七日間のきまりを、ひと文に'}), el('p', {class:'lead'}, 'クックの下書きは「毎日、一日分を集める。それだけ」。これでは、六日目と七日目が説明できません。札を置いて、書き直しましょう。'));
  const P = K.placer({ seed:23, strip:true,
    chips:[{id:'m', t:'毎朝'}, {id:'t', t:'その日の分'}, {id:'d6', t:'六日目'}, {id:'x2', t:'二日分'}, {id:'d7', t:'七日目'}, {id:'rest', t:'休む'}, {id:'any', t:'好きなだけ'}, {id:'wk', t:'一週間分'}, {id:'d3', t:'三日目'}],
    targets:[{id:'s1', slot:true, accept:['m'], label:'いつ'}, {id:'s2', slot:true, accept:['t'], label:'どれだけ'}, {id:'s3', slot:true, accept:['d6'], label:'例外の日'}, {id:'s4', slot:true, accept:['x2'], label:'その日の量'}, {id:'s5', slot:true, accept:['d7'], label:'もうひとつの日'}, {id:'s6', slot:true, accept:['rest'], label:'どうする'}],
    build(root, tg, pool){ const p = el('div', {class:'sent'}); p.append(tg('s1'), '、', tg('s2'), 'を集める。ただし', tg('s3'), 'は', tg('s4'), 'を集め、', tg('s5'), 'は', tg('s6'), '。'); root.append(p, el('div', {class:'small', text:'札をタップしてから、あいている所をタップ(つまんで運ぶこともできます)。'}), pool); },
    hint:(c) => c.id==='any' ? '好きなだけ、ではなかったね。朝まで残した分は、どうなったかな。' : c.id==='wk' ? 'まとめて集めることは、できなかったね。日ごとだった。' : c.id==='d3' ? '三日目は、ふつうの日だったよ。' : 'その札は、別の場所かもしれない。七日間の表を思い出そう。'
  });
  sh.append(P.node); await P.done;
  K.gain('b2', true);
  K.toast('書けた！ 平日のきまりと、安息日の備え。両方そろって、七日間になるんだね。', {cook:'joy'});
  await K.wait(sh, 'つぎへ');
}
async function insight(ctx){
  let s = K.stage(ctx, {fx:'dew', pic:'30vh', sheet:'0'}); s.sh.style.display = 'none';
  await K.say(K.S.round>1 ? T.after2 : T.after);
  s = K.stage(ctx, {fx:'dew', pic:'12vh', sheet:'84%'}); const sh = s.sh;
  sh.append(el('h2', {text:'旅帳を書き直す'}));
  const J = D.journal.B, pg = el('div', {class:'jpage'}); pg.append(el('h3', {text:J.t}), el('p', {class:'del', text:J.old})); J.lines.forEach(t => pg.append(el('p', {text:t}))); sh.append(pg);
  if (K.S.round>1) sh.append(K.ref(T.ref2, {plain:true}));
  sh.append(K.ref('ex16_4_5', {plain:true}), K.ref('ex16_25_30', {plain:true}), K.ref('dt8_2_5'));
  sh.append(K.note('kai', T.kai + '<div class="small">📖 '+D.refs.mt6_11.b+'</div>'), K.note('teki', T.teki));
  await K.wait(sh, 'つぎへ', '', true);
}
K.stages.B = { steps:[intro, week, rule, insight, ctx => K.cardStep(ctx, ['器の絵札。「今日の分は、今日」。そして「休みの前の日には、二日分」。'])] };
})();

/* ==== 24_stages.js ==== */
/* A 海辺 / C 長い列 / D ぶどうの房 / E 二度の岩 / F 川の手前。文は 15_text_stages.js */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data, TX = D.tx, r2 = () => K.S.round>1;
const talk = (id, fx) => async ctx => { const s = K.stage(ctx, {fx, pic:'30vh', sheet:'0'}); s.sh.style.display = 'none'; await K.say(TX[id].intro); };
const H = (sh, t, l) => sh.append(el('h2', {text:t}), el('p', {class:'lead', text:l}));
const hintBy = h => c => h[c.id] || h._;
const card = id => ctx => K.cardStep(ctx, TX[id].card);

/* ===== A 海辺: 三つの時をさがす → 透かし絵を重ねる → 主語を直す ===== */
const LAY = {
  foot:'<g fill="none" stroke="#6b3f25" stroke-width="2.4" stroke-linecap="round"><path d="M22 128c-5-3-4-11 1-12s6 5 4 8-1 5-5 4zM48 116c-5-3-4-11 1-12s6 5 4 8-1 5-5 4zM72 124c-5-3-4-11 1-12s6 5 4 8-1 5-5 4zM96 110c-5-3-4-11 1-12s6 5 4 8-1 5-5 4zM120 118c-5-3-4-11 1-12s6 5 4 8-1 5-5 4z"/></g>',
  path:'<path d="M136 128L168 44h14l34 84z" fill="#e2c78f" stroke="#8a5a2b" stroke-width="1.6"/><g fill="#2e3f6e" opacity=".82"><path d="M130 128Q140 84 164 44q-30 6-42 34t-8 50z"/><path d="M222 128Q212 84 186 44q30 6 42 34t8 50z"/></g><g fill="none" stroke="#dfeaf2" stroke-width="1.6"><path d="M128 74q8-8 16-4M122 94q9-8 17-3M222 74q-8-8-16-4M228 94q-9-8-17-3"/></g>',
  song:'<circle cx="268" cy="38" r="17" fill="#f0a35a"/><g stroke="#f0a35a" stroke-width="2.4" stroke-linecap="round"><path d="M268 12v-6M243 24l-5-4M293 24l5-4M240 42h-6M296 42h6"/></g><g fill="none" stroke="#a8442f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M246 98V78l16-4v18M276 112V92l16-4v18"/></g><g fill="#a8442f"><ellipse cx="242" cy="99" rx="5" ry="4"/><ellipse cx="258" cy="93" rx="5" ry="4"/><ellipse cx="272" cy="113" rx="5" ry="4"/><ellipse cx="288" cy="107" rx="5" ry="4"/></g>'};
async function aLook(ctx){ const X = TX.A, s = K.stage(ctx, {fx:'sea', pic:'40vh', sheet:'56%', shift:18});
  await K.search(s, {times:X.times, clues:X.clues, y:50, bf:['sepia(.45) hue-rotate(-12deg) brightness(1.05)','brightness(1.35) contrast(1.05)','brightness(1.9) sepia(.35) saturate(.7)']}); K.gain('a1', true); K.gain('a2', true); }
async function aLayer(ctx){ const X = TX.A, s = K.stage(ctx, {fx:'sea', pic:'8vh', sheet:'88%'}), sh = s.sh; H(sh, X.layTitle, X.layLead);
  const fr = el('div', {class:'overlay', role:'img', 'aria-label':'重ねた透かし絵'}); sh.append(fr); X.lays.forEach(l => fr.append(el('div', {class:'ov', 'data-l':l.id, html:'<svg viewBox="0 0 310 140">'+LAY[l.id]+'</svg>'})));
  const P = K.placer({seed:4, strip:true, chips:X.lays, targets:X.laySlots.map((t, i) => ({id:'l'+i, num:String(i+1), label:t, accept:[X.lays[i].id]})), hint:hintBy(X.layHint), onPlace:c => { fr.querySelector('[data-l='+c.id+']').classList.add('on'); K.audio.sfx('page'); }});
  sh.append(P.node); await P.done; fr.classList.add('full'); await K.wait(sh, 'つぎへ', 'warm'); }
async function aSent(ctx){ const X = TX.A, s = K.stage(ctx, {fx:'sea', pic:'14vh', sheet:'82%'}), sh = s.sh; H(sh, X.sentTitle, X.sentLead);
  const P = K.placer({seed:9, strip:true, chips:X.sentChips, targets:[{id:'t1', slot:true, accept:['min'], label:'叫んだ人'},{id:'t2', slot:true, accept:['mos'], label:'手を伸ばした人'},{id:'t3', slot:true, accept:['lord'], label:'海を退かせた方'},{id:'t4', slot:true, accept:['east'], label:'用いられたもの'}],
    build(root, tg, pool){ root.append(el('div', {class:'sent'}, tg('t1'), 'は、恐れて叫んだ。', el('br'), tg('t2'), 'は、手を海に向けて伸ばした。', el('br'), tg('t3'), 'が、', tg('t4'), 'で海を退かせ、みなは乾いた地を進んだ。'), pool); }, hint:hintBy(X.sentHint)});
  sh.append(P.node); await P.done; K.toast(X.sentOk, {cook:'joy'}); sh.append(K.ref('ex14_21_22', {plain:true})); await K.wait(sh, 'つぎへ', 'warm'); }
K.stages.A = {steps:[talk('A','sea'), aLook, aLayer, aSent, ctx => K.insight(ctx, Object.assign({fx:'sea'}, TX.A)), card('A')], play:[1,2,3]};

/* ===== C 長い列: ひとりの一日 → 助言を図に → 人をえらぶ → 任せた一日 ===== */
function dayUI(sh, n, kinds){ const sun = el('div', {class:'sun', role:'img', 'aria-label':'太陽の位置'}, el('i')), q = el('div', {class:'q'}), tm = el('p', {class:'small center', role:'status'}); sh.append(sun, q, tm); let t = 0;
  const api = {n, add(k){ for (let i=0;i<k;i++) q.append(el('span')); api.n += k; }, pop(k){ const a = [...q.children].filter(x => !x.classList.contains('go')); for (let i=0;i<k && i<a.length;i++){ a[i].classList.add('go'); setTimeout(() => a[i].remove(), K.fast?1:400); } api.n -= k; },
    time(d){ t = Math.min(100, t+d); sun.firstChild.style.left = t+'%'; api.lab(); return t; }, get t(){ return t; }, lab(){ tm.textContent = (t<15?'朝':t<45?'昼まえ':t<70?'昼すぎ':t<100?'夕方':'日没')+'　列に '+api.n+' 人'; }};
  const k = n; api.n = 0; api.add(k); api.time(3); return api; }
async function cAlone(ctx){ const X = TX.C, s = K.stage(ctx, {fx:'dust', pic:'26vh', sheet:'66%', shift:22}), sh = s.sh; H(sh, X.aloneTitle, X.aloneLead); K.how('alone');
  const day = dayUI(sh, 12), box = el('div', {class:'note', 'aria-live':'polite', style:'min-height:4.6rem'}), b = el('div'); sh.append(box, b); let i = 0;
  const cs = X.cases; box.append('いちばん前の人が、口をひらこうとしています。');
  while (day.t<100){ await new Promise(r => { b.innerHTML = ''; b.append(K.btn('つぎの人の話を聞く', () => r(), 'wide', 'go')); if (i>=4) b.append(K.btn('このまま夕方まで聞きつづける', () => { i = 99; r(); }, 'sub wide', 'skip')); });
    if (i===99){ while (day.t<100){ day.pop(1); if (day.t<78) day.add(1); day.time(11); await K.sleep(260); } break; }
    const c = cs[i%cs.length]; box.innerHTML = ''; box.append(K.bd('sou','教材の例'), '「'+c.t+'」', el('div', {class:'small', text:c.k==='big' ? '長い話になった。日がかたむいていく。' : 'モーセは答えた。うしろに、また一人ならんだ。'})); day.pop(1); if (day.t<78) day.add(1); day.time(c.k==='big'?17:10); K.audio.sfx('tick'); i++; }
  b.innerHTML = ''; box.innerHTML = ''; box.append(el('b', {text:X.aloneEnd(day.n)}), el('p', {text:'クック「'+X.aloneCook+'」'})); K.gain('c1', true);
  await K.wait(b, 'しゅうとの声を聞く', 'warm'); sh.innerHTML = ''; sh.append(el('h2', {text:'しゅうとの助言'}), K.note('yoshi', X.jethro), K.ref('ex18_17_18')); await K.wait(sh, '助言を図にする', 'warm', true); }
async function cDia(ctx){ const X = TX.C, s = K.stage(ctx, {fx:'dust', pic:'8vh', sheet:'88%'}), sh = s.sh; H(sh, X.diaTitle, X.diaLead);
  const P = K.placer({seed:6, strip:true, chips:X.diaC, targets:X.diaT, hint:hintBy(X.diaHint), build(root, tg, pool){ root.append(el('div', {class:'dia'}, el('div', {class:'nd g', text:'神'}), tg('g'), el('div', {class:'nd', text:'モーセ'}), el('div', {class:'lk'}, tg('b'), tg('t')), el('div', {class:'nd', style:'background:var(--olive)', text:'千人・百人・五十人・十人の長'}), tg('s'), el('div', {class:'nd', style:'background:var(--ink2)', text:'民'})), pool); }});
  sh.append(P.node); await P.done; sh.append(K.ref('ex18_19_20', {plain:true}), K.ref('ex18_21_22', {plain:true})); await K.wait(sh, '任せる人をさがす', 'warm'); }
async function cPick(ctx){ const X = TX.C, s = K.stage(ctx, {fx:'dust', pic:'6vh', sheet:'90%'}), sh = s.sh; H(sh, X.candTitle, X.candLead); K.how('cand'); sh.append(K.note('sou', X.candNote));
  const L = r2() ? X.cands.slice(1,5).concat(X.cands2) : X.cands, need = L.filter(c => c.ok).length, sel = new Set(), g = el('div', {class:'cand'}); sh.append(g);
  sh.querySelector('.lead').textContent = X.candLead.replace('三人', ['','一人','二人','三人','四人'][need]);
  L.forEach(c => { const face = el('p'), pk = el('button', {class:'btn sub', 'data-act':'peek', 'aria-label':c.n+'を輪でのぞく', html:'<i class="mring"></i>輪でのぞく'}), ch = el('button', {class:'btn sub', 'data-act':'cand', 'aria-pressed':'false', text:'えらぶ'}), n = el('div', {class:'cd'}, el('b', {text:c.n}), face, el('div', {class:'btns'}, pk, ch)); let seen = false; if (c.ok) ch.dataset.bot = 'cand';
    const draw = () => { face.innerHTML = '<small>'+(seen?'日ごろの姿':'表の評判')+'</small>'+(seen?c.r:c.f); n.classList.toggle('in', seen); };
    pk.onclick = () => { seen = !seen; K.audio.sfx('ring'); draw(); }; ch.onclick = () => { if (sel.has(c)) sel.delete(c); else if (sel.size>=need){ K.toast(need+'人までにしよう。'); return; } else sel.add(c); const on = sel.has(c); n.classList.toggle('sel', on); ch.setAttribute('aria-pressed', String(on)); ch.textContent = on ? '✓ えらんだ' : 'えらぶ'; if (on) delete ch.dataset.bot; K.audio.sfx('pick'); ok.disabled = sel.size!==need; }; draw(); g.append(n); });
  let ok; await new Promise(r => { ok = K.btn('この人たちに任せる', () => { const bad = [...sel].find(c => !c.ok); if (bad){ K.audio.sfx('ng'); K.toast('「'+bad.n+'」… '+bad.ng, {cook:'think'}); return; } K.audio.sfx('ok'); r(); }, 'wide warm', 'candok'); ok.disabled = true; ok.dataset.bot = 'candok'; sh.append(ok); });
  ok.remove(); }
async function cRun(ctx){ const X = TX.C;
  for (;;){ const s = K.stage(ctx, {fx:'dust', pic:'20vh', sheet:'74%', shift:22}), sh = s.sh; H(sh, X.runTitle, X.runLead); K.how('run');
    let L = r2() ? K.shuffle(X.cases, 31) : X.cases.slice(); const day = dayUI(sh, L.length), box = el('div', {class:'note', 'aria-live':'polite', style:'min-height:4rem'}), res = el('p', {class:'small', style:'min-height:3.4em'}), rt = el('div', {class:'routes'}); sh.append(box, rt, res);
    while (L.length && day.t<100){ const c = L[0]; box.innerHTML = ''; box.append(K.bd('sou','教材の例'), '「'+c.t+'」');
      const a = await new Promise(r => { rt.innerHTML = ''; [['teach','word'],['small','ten'],['big','hand']].forEach(o => { const b = el('button', {class:'btn sub', 'data-act':'rt_'+o[0], html:K.ic(o[1],'m')+X.routes[o[0]]}); if (o[0]===({same:'teach', small:'small', big:'big'})[c.k]) b.dataset.bot = 'route'; b.onclick = () => r(o[0]); rt.append(b); }); });
      let msg, d; if (a==='teach'){ if (c.k==='same'){ const k = L.filter(x => x.k==='same').length; L = L.filter(x => x.k!=='same'); day.pop(k); d = 14; msg = X.res.teach_same; K.audio.sfx('ok'); } else { d = 9; msg = X.res.teach_x; K.audio.sfx('ng'); } }
      else if (a==='small'){ L.shift(); if (c.k==='big'){ L.push(Object.assign({}, c)); d = 7; msg = X.res.small_big; K.audio.sfx('tick'); } else { day.pop(1); d = 4; msg = X.res['small_'+c.k]; K.audio.sfx('place'); } }
      else { L.shift(); day.pop(1); d = c.k==='big' ? 12 : 13; msg = X.res['big_'+c.k]; K.audio.sfx('place'); }
      day.time(d); res.textContent = msg; }
    rt.innerHTML = ''; box.innerHTML = '';
    if (L.length){ box.append(X.runFail); await K.wait(sh, '朝にもどる', 'sub'); continue; }
    box.append(K.bd('yoshi'), X.runEnd, el('div', {class:'small', text:'📖 '+D.refs.ex18_23.b})); K.audio.sfx('big'); K.gain('c2', true); await K.wait(sh, 'つぎへ', 'warm'); return; } }
K.stages.C = {steps:[talk('C','dust'), cAlone, cDia, cPick, cRun, ctx => K.insight(ctx, Object.assign({fx:'dust'}, TX.C)), card('C')], play:[2,4]};

/* ===== D ぶどうの房: 聞き込み → 三つに開く → 見くらべ → 四十年を進める ===== */
async function dLook(ctx){ const X = TX.D, s = K.stage(ctx, {fx:'sun', pic:'40vh', sheet:'56%', shift:14});
  await K.search(s, {times:X.times, clues:X.clues, y:14, x:44, bf:['brightness(1.12)',''], draw:(b, ti) => { if (ti===1) b.append(el('div', {style:'position:absolute;inset:0;background:url('+K.A('bg_tents')+') 50% 72%/cover'})); }}); K.gain('d1', true); }
async function dSort(ctx){ const X = TX.D, s = K.stage(ctx, {fx:'sun', pic:'6vh', sheet:'90%'}), sh = s.sh; H(sh, X.sortTitle, X.sortLead); const C = X.sortC.concat(r2() ? X.sortC2 : []);
  const P = K.placer({seed:12, chips:C, targets:X.sortT.map((t, i) => ({id:t.id, num:String(i+1), label:t.label, accept:C.filter(c => c.to===t.id).map(c => c.id)})), hint:hintBy(X.sortHint)});
  sh.append(P.node); await P.done; sh.append(K.note('kai', '危険を見て、そのまま報告したこと自体は、まちがいではありませんでした。')); await K.wait(sh, 'つぎへ', 'warm'); }
async function dCmp(ctx){ const X = TX.D, s = K.stage(ctx, {fx:'sun', pic:'10vh', sheet:'86%'}), sh = s.sh; H(sh, X.cmpTitle, X.cmpLead);
  await K.compare(sh, {rows:X.cmpRows, labels:['十人の報告','ヨシュアとカレブ'], short:['十人','二人'], same:X.cmpSame}); K.gain('d2', true); K.toast(X.cmpOk, {cook:'think'}); sh.append(K.ref('nm14_5_10', {plain:true})); await K.wait(sh, 'つぎへ', 'warm'); }
async function dYear(ctx){ const X = TX.D, s = K.stage(ctx, {bg:'bg_dawn', fx:['stars','dust'], pic:'22vh', sheet:'72%'}), sh = s.sh; H(sh, X.yearTitle, X.yearLead); K.how('year');
  const ring = el('div', {class:'yring', role:'slider', tabindex:0, 'aria-label':'年を進める輪', 'aria-valuemin':0, 'aria-valuemax':40}), yn = el('b'), out = el('div', {class:'note', 'aria-live':'polite', style:'min-height:5.6rem'}); ring.append(el('i'), el('div', {}, yn, el('small', {text:'年'}))); sh.append(ring, out);
  await new Promise(res => { let y = 0, ang = 0, last = null, done = false; const seen = new Set();
    const btn = K.btn('輪を回して、年を進める', () => { const nx = X.years.find(r => r[0]>Math.floor(y)); set(nx ? nx[0] : 40); }, 'sub wide', 'year'); btn.dataset.bot = 'year'; sh.append(btn);
    function set(v){ y = K.clamp(v, 0, 40); const f = Math.floor(y); yn.textContent = f; ring.setAttribute('aria-valuenow', f); ring.style.setProperty('--p', (y/40*360)+'deg'); ring.firstChild.style.transform = 'rotate('+(y*27)+'deg)'; const r = X.years.filter(r => r[0]<=f).pop();
      if (!seen.has(r[0])){ seen.add(r[0]); K.audio.sfx('ring'); out.innerHTML = ''; out.append(K.bd(r[2]?'yoshi':'sou'), r[1]); if (r[2]) out.append(el('div', {class:'small', text:'📖 '+D.refs[r[2]].b})); }
      if (f>=40 && !done){ done = true; btn.remove(); K.wait(sh, 'つぎへ', 'warm').then(res); } }
    const a = e => { const b = ring.getBoundingClientRect(); return Math.atan2(e.clientY-b.top-b.height/2, e.clientX-b.left-b.width/2)*180/Math.PI; };
    ring.addEventListener('pointerdown', e => { last = a(e); try { ring.setPointerCapture(e.pointerId); } catch(_){} e.preventDefault(); });
    ring.addEventListener('pointermove', e => { if (last===null) return; const n = a(e); let d = n-last; if (d>180) d -= 360; if (d<-180) d += 360; last = n; set(y + d/36); });
    ring.addEventListener('pointerup', () => { last = null; }); ring.addEventListener('pointercancel', () => { last = null; });
    ring.addEventListener('keydown', e => { const k = {ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]; if (k){ set(y+k); e.preventDefault(); } }); set(0); }); }
K.stages.D = {steps:[talk('D','sun'), dLook, dSort, dCmp, dYear, ctx => K.insight(ctx, Object.assign({fx:'sun'}, TX.D)), card('D')], play:[2,3]};

/* ===== E 二度の岩: まちがいさがし → 写しを直す → 結果だけで言えるか ===== */
async function eCmp(ctx){ const X = TX.E, s = K.stage(ctx, {fx:'water', pic:'14vh', sheet:'84%', shift:20}), sh = s.sh; H(sh, X.cmpTitle, X.cmpLead);
  await K.compare(sh, {rows:X.rows, labels:X.times, short:['一度目','二度目'], same:X.same, found:X.found}); K.gain('e2', true); sh.append(K.ref('ex17_5_6', {plain:true}), K.ref('nm20_6_8', {plain:true})); await K.wait(sh, 'つぎへ', 'warm'); }
async function eDraft(ctx){ const X = TX.E, s = K.stage(ctx, {fx:'water', pic:'12vh', sheet:'84%'}), sh = s.sh; H(sh, X.draftTitle, X.draftLead); const del = t => el('span', {class:'del', text:t});
  const P = K.placer({seed:15, strip:true, chips:X.draftC, targets:[{id:'d1', slot:true, accept:['say'], label:'主が言われたこと'},{id:'d2', slot:true, accept:['we'], label:'モーセのことば'},{id:'d3', slot:true, accept:['two'], label:'モーセがしたこと'},{id:'d4', slot:true, accept:['out'], label:'水は'}], hint:hintBy(X.draftHint),
    build(root, tg, pool){ root.append(el('div', {class:'jpage sent'}, '主は、', del('岩を打て'), tg('d1'), 'と言われた。', el('br'), 'モーセは民に、「逆らう者たちよ。', tg('d2'), '」と言い、', del('そのとおりに行った'), tg('d3'), '。', el('br'), '水は、', tg('d4'), '。'), pool); }});
  sh.append(P.node); await P.done; sh.append(K.ref('nm20_9_11', {plain:true})); await K.wait(sh, 'つぎへ', 'warm'); }
async function eGrid(ctx){ const X = TX.E, s = K.stage(ctx, {fx:'water', pic:'8vh', sheet:'88%'}), sh = s.sh; H(sh, X.gridTitle, X.gridLead); K.how('grid');
  const v = [[null,null],[null,null]], tb = el('table', {class:'tbl'}); tb.append(el('tr', {}, el('th'), X.gridCols.map(c => el('th', {text:c})))); let res; const fin = new Promise(r => { res = r; });
  ['レフィディム(一度目)','カデシュ(二度目)'].forEach((n, i) => tb.append(el('tr', {}, el('th', {text:n}), [0,1].map(j => { const b = el('button', {class:'tog', 'data-act':'tog'+i+j, 'aria-label':n+' '+X.gridCols[j], text:'・'}); b.dataset.bot = 'tog'; b.onclick = () => { v[i][j] = v[i][j]===1 ? 0 : 1; b.textContent = v[i][j] ? '○' : '×'; K.audio.sfx('pick'); if (v[i][j]===X.gridAns[i][j]) delete b.dataset.bot; else b.dataset.bot = 'tog'; if (v.every(r => r.every(x => x!==null))){ if (v.every((r, a) => r.every((x, c) => x===X.gridAns[a][c]))) res(); else K.toast(X.gridBad, {cook:'think'}); } }; return el('td', {}, b); }))));
  sh.append(tb); await fin; K.audio.sfx('ok'); tb.querySelectorAll('button').forEach(b => { b.disabled = true; }); K.gain('e1', true);
  sh.append(el('h3', {text:X.judgeTitle})); const P = K.placer({seed:5, chips:X.judgeC, targets:X.judgeT, hint:hintBy(X.judgeHint)}); sh.append(P.node); K.into(P.node); await P.done; sh.append(K.ref('nm20_12_13', {plain:true})); await K.wait(sh, 'つぎへ', 'warm'); }
K.stages.E = {steps:[talk('E','water'), eCmp, eDraft, eGrid, ctx => K.insight(ctx, Object.assign({fx:'water'}, TX.E)), card('E')], play:[1,2,3]};

/* ===== F 川の手前: 前ぶれ → 山の上の眺め → 一行を消す → 三つの見開き ===== */
async function fWarn(ctx){ const X = TX.F; const s = K.stage(ctx, {fx:'sun', pic:'30vh', sheet:'60%'}), sh = s.sh; sh.append(el('h2', {text:'はじめに'}), el('p', {text:X.warn}));
  const skip = await new Promise(r => sh.append(el('div', {class:'btns'}, K.btn('たどる', () => r(0), 'warm', 'go'), K.btn('いまは、とばす', () => r(1), 'sub', 'skipF')))); ctx.skip = skip; if (skip){ sh.innerHTML = ''; sh.append(el('h2', {text:'川の手前(みじかく)'}), el('p', {text:'モーセは、山の上から約束の地を見せていただき、川の手前でその生涯を終えました。ヨシュアが、民とともに進みます。先に立って進まれるのは、主ご自身です。'}), K.ref('dt31_1_6')); await K.wait(sh, '絵札を受け取る', 'warm'); } }
const unless = f => async ctx => { if (!ctx.skip) await f(ctx); };
async function fPan(ctx){ const X = TX.F, s = K.stage(ctx, {fx:'sun', pic:'42vh', sheet:'54%', shift:6}); 
  await K.search(s, {label:'遠くを見る輪', clues:X.clues, y:84, bf:['brightness(1.12) saturate(1.25)'], first:X.panLead+' '+X.panNote}); K.gain('f1', true); s.sh.innerHTML = ''; s.sh.append(el('h2', {text:X.panTitle}), K.note('yoshi', X.panEnd), K.ref('dt34_1_4')); await K.wait(s.sh, 'つぎへ', 'warm', true); }
async function fErase(ctx){ const X = TX.F, s = K.stage(ctx, {fx:'sun', pic:'20vh', sheet:'74%'}), sh = s.sh; H(sh, X.eraseTitle, X.eraseLead); await K.scratch(sh, K.A('bg_nebo'), {label:'モーセは川を渡って、旅を終えた。', label2:X.eraseLabel, paper:true, btn:X.eraseBtn, pos:'50% 60%'}); sh.append(el('p', {text:'消したあとに、川の手前の景色が残った。'})); await K.wait(sh, 'つぎへ', 'warm'); }
async function fSpread(ctx){ const X = TX.F, s = K.stage(ctx, {fx:'sun', pic:'6vh', sheet:'90%'}), sh = s.sh; H(sh, X.spTitle, X.spLead); const C = X.spC.concat(r2() ? X.spC2 : []);
  const P = K.placer({seed:21, chips:C.concat([X.spDecoy]), targets:X.spT.map((t, i) => ({id:t.id, num:String(i+1), label:t.label, accept:C.filter(c => c.to===t.id).map(c => c.id)})), hint:hintBy(X.spHint)}); sh.append(P.node); await P.done; K.gain('f2', true); sh.append(K.note('sou', 'クック「'+X.spOk+'」')); await K.wait(sh, 'つぎへ', 'warm'); }
K.stages.F = {steps:[fWarn, unless(talk('F','sun')), unless(fPan), unless(fErase), unless(fSpread), unless(ctx => K.insight(ctx, Object.assign({fx:'sun'}, TX.F))), card('F')], play:[2,4]};
K.stages.B.play = [1,2];
})();

/* ==== 25_deco.js ==== */
/* 飾りと仕掛けの土台: 絵に合わせて重ねる台(K.cover)・章の扉・織物・たどりおえた時の場面・宿営などの切りかえ帯 */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data, X = D.tx.side, PL = 'ABCDEF', SIDE = ['cloud','hill','horn'];

/* ---------- 何を得たか(進み具合から計算する。前の版の記録でも、そのまま使える) ---------- */
const sum = o => Object.keys(o||{}).length;
K.has = function(k){ const S = K.S;
  if (k.length===1) return !!S.cards[k]; if (SIDE.includes(k)) return !!S.side[k];
  return { tell:sum(S.told)>0, glyph:sum(S.gl.ok)>=12, day:S.day.n>=6, day3:S.day.n>=3, day7:S.day.n>=7 }[k]||false; };
K.got = { stones:() => X.stone.list.filter(s => K.has(s.id)), items:() => X.camp.items.filter(i => K.has(i.from)), strips:() => Object.keys(X.glyph.strips).filter(K.has) };
/* まだ見ていないものがあるか(切りかえ帯の点) */
K.news = () => { const w = K.S.saw; return { camp:K.got.items().some(i => !w['c'+i.id]), loom:K.got.strips().some(i => !w['g'+i]) || PL.split('').concat(SIDE).some(i => K.has(i) && !w['w'+i]), stone:K.got.stones().some(i => !w['s'+i.id]), sky:sum(K.S.told)>(w.sky||0) }; };
const see = K.see = (p, ids) => { ids.forEach(i => { K.S.saw[p+i] = 1; }); K.save(); };

/* ---------- 絵の上の決まった場所に、ものを重ねる台 ---------- */
K.cover = function(host, img, o){
  o = o || {}; const r = o.ratio||9/16, c = el('div', {class:'cover'}, el('img', {class:'cimg', src:K.A(img), alt:''})); host.prepend(c);
  function fit(){ if (!c.isConnected){ ro && ro.disconnect(); return; } const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return; const w = Math.max(W, H*r)*(o.zoom||1), h = w/r, f = o.focus||[50,50];
    c.style.width = w+'px'; c.style.height = h+'px'; c.style.left = K.clamp(W/2-w*f[0]/100, W-w, 0)+'px'; c.style.top = K.clamp(H*(o.at||.5)-h*f[1]/100, H-h, 0)+'px'; o.onFit && o.onFit(w, h); }
  const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; if (ro) ro.observe(host); fit(); setTimeout(fit, 0); c.fit = fit; return c;
};
/* 光の粒がはじける(うれしい時だけ、短く) */
K.burst = function(host, x, y, n){ if (K.noMotion) return; const b = el('div', {class:'burst', style:'left:'+x+'%;top:'+y+'%', 'aria-hidden':'true'}); for (let i=0;i<(n||14);i++){ const a = i/(n||14)*6.283+Math.random()*.4, d = 46+Math.random()*54; b.append(el('i', {style:'--dx:'+Math.cos(a)*d+'px;--dy:'+Math.sin(a)*d+'px;--d:'+(Math.random()*.18)+'s;--s:'+(3+Math.random()*4)+'px'})); } host.append(b); setTimeout(() => b.remove(), 1300); };
K.orn = c => '<svg class="orn '+(c||'')+'" viewBox="0 0 240 16" aria-hidden="true"><path d="M4 8h84M152 8h84"/><path d="M96 8l8-6 8 6-8 6zM128 8l8-6 8 6-8 6z"/><path class="f" d="M112 8l8-7 8 7-8 7z"/><circle class="f" cx="4" cy="8" r="2"/><circle class="f" cx="236" cy="8" r="2"/></svg>';

/* ---------- 章の扉 ---------- */
K.chapter = function(id){ return new Promise(res => {
  const C = D.cards[id], c = X.chap[id], o = el('div', {class:'chap', role:'status'}, el('img', {class:'bg pan', src:K.A(C.bg), alt:''}), el('div', {class:'cbar a'}), el('div', {class:'cbar b'}),
    el('div', {class:'cin'}, el('div', {class:'cno', text:c[0]}), el('div', {class:'cname', text:C.place}), el('div', {html:K.orn('w')}), el('div', {class:'csub', text:c[1]}), el('div', {class:'cref', text:C.ref})));
  let fin = false; const end = () => { if (fin) return; fin = true; o.classList.add('out'); setTimeout(() => o.remove(), K.fast?5:420); res(); };
  const tap = el('button', {class:'tapall', 'data-act':'next', 'aria-label':'はじめる', onclick:end}); o.append(tap); K.app().append(o); K.audio.sfx('whoosh'); K.audio.bgm('bgm_journey'); setTimeout(end, K.fast?15:3400);
}); };

/* ---------- 織物 ---------- */
const COL = 52, BW = 14, SW = 4;
const P = { n:'#1f2e5e', b:'#3f6fa6', c:'#85b6cf', w:'#f6eedb', r:'#b2452f', m:'#8c3626', s:'#e3c48c', o:'#cf9632', g:'#f2c75c', v:'#6b3f78', l:'#6d7f3a', d:'#4b3322', t:'#bf6b43', k:'#241a2c', p:'#e2a58c', y:'#9b7a4d', q:'#d9d6cd' };
const man = ['..h..','..h..','.xxx.','xxxxx','.xxx.','.xxx.','.xxx.','.xxxs','.x.x.'];
const band = {
  A(x,y){ const d = Math.abs(x-22.5), z = (x+100)%8; if (y<2) return (x+y)%3===0 ? 'r' : 'n'; if (y>11) return y===12 && x%3===0 ? 's' : 'n'; if (d < 1.5+(y-2)*.28) return 's'; const h = 5+Math.abs(z-3.5)*.9; return y<h-1 ? (y<4 && x%7===2 && d>8 ? 'w' : 'n') : y<h ? 'w' : y<h+3 ? 'b' : 'c'; },
  B(x,y){ const d = Math.abs(x-22.5), w = [0,4.6,3.6,3.6,5.6,7.6,8.6,8.6,8.6,7.6,6.6,4.6,0,0][y]; if (d<w) return d>w-1.1 ? 'd' : y===1 ? 'w' : y===6 ? 'o' : y===7 ? 'm' : 't'; if (y<1||y>12) return x%2 ? 'o' : 'm'; return (x*2+y*3)%10===0 && d>9 ? 'w' : (y>9 ? 's' : 'p'); },
  C(x,y){ if (y<2) return (x>>1)%2 ? 'o' : 'r'; if (y>11) return y===12 ? 'd' : 'o'; const i = Math.floor((x+1)/6), c = (x+1)%6, m = man[y-3]; if (m && c<5){ const q = m[c]; if (q==='h') return 'd'; if (q==='x') return ['n','m','l','v'][i%4]; if (q==='s') return 'd'; } return 's'; },
  D(x,y){ const c = ((x+3)%13)-6, a = Math.abs(c); if (y===0||y===13) return x%2 ? 'l' : 'd'; if (y===2) return 'd'; if (y===1) return 's'; if (y===3) return a<1 ? 'd' : a>1&&a<5 ? 'l' : 's'; if (y===4) return a<1 ? 'd' : a>2&&a<5 ? 'l' : 's'; const w = [4.5,4.5,3.6,3.6,2.6,1.6,.6][y-5]; return a<(w||0) ? ((x+y)%2 ? 'v' : 'k') : 's'; },
  E(x,y){ const d = Math.abs(x-22.5); if (y<1||y>12) return x%4<2 ? 'r' : 'd'; const riv = 1.4+y*.34+((y%4<2)?.9:0); if (d<riv) return (x+y)%3===0 ? 'w' : 'c'; const top = 2+Math.abs(d-12)*.62+((x*7)%5)*.25; return y>top ? ((x+y*2)%7===0 ? 'm' : (y>9 ? 'm' : 't')) : 's'; },
  F(x,y){ const d = Math.abs(x-22.5), z = Math.abs(((x+4)%15)-7); if (y>12) return 'g'; if (y===12) return 'l'; if (y>8) return (y===10 && x%8<5)||(y===11 && x%8>3) ? 'c' : 'b'; if (y>1+z*.95) return (z+y)%4===0 ? 'o' : 'l'; if (Math.hypot(x-22.5,(y-6)*1.1)<6.4) return 'g'; return d<9 && (x+y)%4===0 ? 'g' : 'p'; },
  cloud(x,y){ return (y+(x%8<4?0:1))%4<2 ? (x%8<4 ? 'q' : 'w') : (y===3 ? 'g' : 'n'); }, hill(x,y){ const z = Math.abs((x%8)-3.5); return y>=z ? (y===3 ? 'g' : 'r') : 'd'; }, horn(x,y){ const z = x%9; return z<y*1.6+1.5 ? 'q' : (y===0||y===3 ? 'g' : 'k'); },
  day(x,y){ const z = x%7; return z===6 ? 'g' : (y>0&&y<3 ? 'w' : 't'); }, tell(x,y){ return (x+y)%4===0 || (x-y+40)%4===0 ? 'g' : 'm'; }, hem(x,y){ return y===0 ? 'g' : (x%6===y||x%6===6-y) ? 'g' : 'n'; }, top(x,y){ return y===3 ? 'g' : (x%4<2)===(y%2===0) ? 'r' : 'n'; }
};
/* 下から上へ織りあがる順 */
const ORDER = [['hem',SW],['A',BW],['cloud',SW],['B',BW],['hill',SW],['C',BW],['horn',SW],['D',BW],['day',SW],['E',BW],['tell',SW],['F',BW],['top',SW]];
K.bandRows = ORDER.reduce((a, b) => a+b[1], 0); K.bandCols = COL;
const on = k => k==='hem' ? K.has('glyph') : k==='top' ? PL.split('').every(K.has) : K.has(k);
const rgb = {}; Object.keys(P).forEach(k => { const v = parseInt(P[k].slice(1),16); rgb[k] = [v>>16, v>>8&255, v&255]; });
function cellAt(g, px, py, s, k, x, y){ const c = rgb[k], up = (x+y)%2, f = up ? 1.05 : .9; g.fillStyle = 'rgb('+(c[0]*f|0)+','+(c[1]*f|0)+','+(c[2]*f|0)+')'; g.fillRect(px, py, s+.5, s+.5); g.fillStyle = 'rgba(255,255,255,'+(up?.16:.07)+')'; up ? g.fillRect(px+s*.15, py+s*.12, s*.7, s*.2) : g.fillRect(px+s*.12, py+s*.15, s*.2, s*.7); g.fillStyle = 'rgba(20,8,0,.24)'; g.fillRect(px, py+s*.86, s, s*.14); g.fillRect(px+s*.88, py, s*.12, s); }
function rowCells(k, r, x){ if (x<3 || x>=COL-3) return x===0||x===COL-1 ? 'd' : 'n'; return band[k](x-3, r); }
/* 一段だけを大きく描く。prog=0..1 */
K.drawBand = function(cv, k, prog){ const h = ORDER.find(o => o[0]===k)[1], g = cv.getContext('2d'), s = cv.width/COL; cv.height = Math.round(s*h); g.clearRect(0,0,cv.width,cv.height); g.fillStyle = 'rgba(247,238,214,.10)'; for (let x=0;x<COL;x++) g.fillRect(x*s+s*.35, 0, s*.3, cv.height);
  const total = h*COL, n = Math.round(total*prog); for (let i=0;i<n;i++){ const r = h-1-Math.floor(i/COL), z = (h-1-r)%2 ? COL-1-(i%COL) : i%COL; cellAt(g, z*s, r*s, s, rowCells(k, r, z), z, r); } return n%COL/COL; };
/* 全体 */
K.drawCloth = function(cv, o){ o = o || {}; const g = cv.getContext('2d'), s = cv.width/COL; cv.height = Math.round(s*K.bandRows); g.clearRect(0,0,cv.width,cv.height); let y0 = K.bandRows; const at = {};
  ORDER.forEach(([k, h]) => { y0 -= h; at[k] = [y0/K.bandRows, h/K.bandRows]; if (!on(k)) return; for (let r=0;r<h;r++) for (let x=0;x<COL;x++) cellAt(g, x*s, (y0+r)*s, s, rowCells(k, r, x), x, y0+r); });
  if (K.has('glyph')){ const hy = (K.bandRows-SW)*s; X.glyph.hem.flat().forEach((gid, i) => { g.save(); const w = cv.width/12; g.translate(i*w+w*.1, hy-1); g.scale(w*.8/40, SW*s/40); g.restore(); }); }
  const n = sum(K.S.told); for (let i=0;i<n;i++){ const r = K.bandRows-1-Math.floor(i/2)*1.8|0, x = i%2 ? COL-2 : 1; cellAt(g, x*s, r*s, s, 'g', x, r); g.fillStyle = 'rgba(255,240,180,.5)'; g.fillRect(x*s, r*s, s, s*.3); }
  return at; };

/* ---------- たどりおえた時の場面 ---------- */
K.ceremony = async function(key, next, o){
  o = o || {}; if (K.T){ next(); return; } K.runId++; const my = K.runId, isP = key.length===1, C = D.cards[key], S = K.S;
  const s = K.screen({cls:'cere', bg:isP ? C.bg : {cloud:'bg_dawn',hill:'bg_hill',horn:'bg_tents'}[key], fx:'stars', veil:'soft', bgm:'bgm_fire', amb:'night'});
  s.insertBefore(el('div', {class:'rays', 'aria-hidden':'true'}), s.layer); const box = el('div', {class:'cbox'}); s.layer.append(box);
  box.append(el('div', {class:'cno', text:isP ? 'たどりおえた' : '寄り道'}), el('h2', {class:'cname2', text:isP ? C.place : X[key].t}), el('div', {html:K.orn('w')}));
  const cv = el('canvas', {width:COL*14}), sh = el('img', {class:'shut', src:K.A('tl_shuttle'), alt:''}), lm = el('div', {class:'bandbox'}, cv, sh); box.append(lm, el('p', {class:'cap2', text:'旅の織物に、一段'+(isP ? '' : 'の細い帯')+'が加わりました。'}));
  const list = el('div', {class:'gains'}); box.append(list); K.drawBand(cv, key, 0);
  const T = K.fast||K.noMotion ? 1 : isP ? 2300 : 1300; await new Promise(r => { const t0 = performance.now(); let lastRow = -1; (function f(){ if (my!==K.runId) return; const p = Math.min(1, (performance.now()-t0)/T), q = K.drawBand(cv, key, p), h = isP?BW:SW, row = Math.floor(p*h); if (row!==lastRow){ lastRow = row; if (row<h) K.audio.sfx('weave'); } sh.style.left = (row%2 ? 100-q*100 : q*100)+'%'; sh.style.top = (100-Math.min(p*h/h,1)*100)+'%'; if (p<1) requestAnimationFrame(f); else { sh.remove(); r(); } })(); });
  if (my!==K.runId) return; K.audio.sfx('gold'); K.burst(lm, 50, 50, 18); lm.classList.add('fin');
  const gains = []; const st = X.stone.list.findIndex(x => x.id===key), it = X.camp.items.find(i => i.from===key), g = X.glyph.strips[key];
  if (isP) gains.push([C.img, C.n, '絵札']); if (st>=0) gains.push(['st_'+String(st+1).padStart(2,'0'), X.stone.list[st].t, '石塚の石']); if (it) gains.push([it.id, it.n, '宿営の飾り']); if (g) gains.push([null, g.n, '織り手の布', g.g]);
  for (const a of gains){ const n = el('div', {class:'gain'}, a[0] ? el('img', {src:K.A(a[0]), alt:''}) : el('div', {class:'gsw', html:a[3].map(K.gl).join('')}), el('b', {text:a[1]}), el('small', {text:a[2]})); list.append(n); K.audio.sfx('place'); await K.sleep(230); if (my!==K.runId) return; }
  see('w', [key]); const bt = el('div', {class:'btns'}); bt.append(K.btn(o.label||'地図へもどる', () => next(), 'warm', 'go'), K.btn('今日は、ここまで', () => K.stop(next), 'sub', 'stop')); box.append(bt); setTimeout(() => bt.scrollIntoView({block:'nearest', behavior:'auto'}), 30);
};
K.stop = function(next){ K.runId++; const S = K.S, W = X.stop, s = K.screen({cls:'cere', bg:'bg_camp', fx:'stars', bgm:'bgm_fire', amb:'fire'}), b = el('div', {class:'cbox low'}); s.layer.append(b);
  const nx = 'ABCDEF'.split('').find(i => !(S.st[i]&&S.st[i].done)); b.append(el('h2', {class:'cname2', text:W.t}), el('div', {html:K.orn('w')}), el('p', {class:'cap2', text:S.set.save ? W.lead : W.nosave}), el('div', {class:'talkin'}, el('img', {src:K.A('cook_calm'), alt:'クック'}), el('p', {text:'「'+W.words[new Date().getDate()%W.words.length]+'」'})), el('p', {class:'cap2', text:W.next+': '+(nx ? D.cards[nx].place : '焚き火のそば')}), el('div', {class:'btns'}, K.btn('題名へ', () => K.title(), 'warm', 'stopend'), K.btn('もう少し歩く', () => next(), 'sub', 'stopback'))); };

/* ---------- 切りかえ帯(地図・宿営・織物・石塚・夜空) ---------- */
const TABS = [['map','地図','map',() => K.map()],['camp','宿営','tent',() => K.camp()],['loom','織物','loom',() => K.loom()],['stone','石塚','cairn',() => K.cairn()],['sky','夜空','sky',() => K.sky()]];
K.hubBar = function(s, cur){ if (K.T) return; const nw = K.news(), n = el('nav', {class:'hub', 'aria-label':'場所の切りかえ'}); TABS.forEach(t => n.append(el('button', {class:t[0]===cur?'on':'', 'data-act':'hub_'+t[0], 'aria-current':t[0]===cur?'page':null, 'aria-label':t[1]+(nw[t[0]] && t[0]!==cur?'(新しいものがあります)':''), onclick:() => { if (t[0]===cur) return; K.audio.sfx('page'); t[3](); }, html:K.ic(t[2],'h')+'<span>'+t[1]+'</span>'+(nw[t[0]] && t[0]!==cur ? '<i class="dot"></i>' : '')}))); s.layer.append(n); return n; };
K.hub = function(cur, o){ const s = K.screen(Object.assign({cls:'hubs', top:{title:o.title, sub:o.sub, back:() => K.title(), backLabel:'題名', book:true}}, o)); K.how && K.how({stone:'cairn'}[cur]||cur); return s; };
})();

/* ==== 26_side.js ==== */
/* 寄り道の三つの遊び: 雲の柱を追って・丘の上の手・銀のラッパ。文は 17_text_side.js */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data, X = D.tx.side;
const live = my => my===K.runId;
/* 押しているあいだ/離した を、指・マウス・キーで受ける */
function hold(b, dn, up, key){
  let on = false; const d = e => { if (e && e.button) return; if (on) return; on = true; b.classList.add('dn'); dn(); }, u = () => { if (!on) return; on = false; b.classList.remove('dn'); up(); };
  b.addEventListener('pointerdown', e => { d(e); try { b.setPointerCapture(e.pointerId); } catch(_){} e.preventDefault(); }); ['pointerup','pointercancel','lostpointercapture'].forEach(t => b.addEventListener(t, u)); b.addEventListener('contextmenu', e => e.preventDefault());
  const kd = e => { if (!b.isConnected){ window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); return; } if (e.repeat || !(e.key||'').length) return; if ((e.key||'').toLowerCase()===key || (e.target===b && (e.key===' '||e.key==='Enter'))){ d(); if (e.target===b) e.preventDefault(); } }, ku = e => { if ((e.key||'').toLowerCase()===key || e.key===' ' || e.key==='Enter') u(); };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); return { is:() => on, off:u };
}
/* おわりの紙: 本文の要旨・解釈・適用 */
async function finish(id, bg, refs, my, fx){
  const T = X[id], s = K.screen({bg, fx, veil:'soft', bgm:'bgm_play', top:{title:T.t, sub:T.no+'　'+T.ref, back:() => K.map(), book:!K.T}}), sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:88%'}); s.layer.append(sh);
  sh.append(el('h2', {text:T.end}), el('p', {text:T.endT})); refs.forEach((r, i) => sh.append(K.ref(r, {plain:i<refs.length-1}))); const kai = K.note('kai', T.kai); if (T.kaiSrc) kai.append(el('div', {class:'small', text:T.kaiSrc})); sh.append(kai, K.note('teki', T.teki));
  await K.wait(sh, '旅帳にはさむ', 'warm', true); if (!live(my)) return;
  const first = !K.S.side[id]; K.S.side[id] = (K.S.side[id]||0)+1; K.save(); if (first) K.ceremony(id, () => K.map()); else K.map();
}
K.sideOpen = id => K.freeMap || !!K.S.cards[X[id].after];
K.sideCard = function(id){ const T = X[id], op = K.sideOpen(id); K.modal((sh, close) => { sh.append(el('div', {class:'hero', style:'background-image:url('+K.A({cloud:'bg_dawn',hill:'bg_hill',horn:'bg_tents'}[id])+')'}), el('h2', {text:T.t}), el('p', {class:'small', text:'📖 '+T.ref+'　／　'+T.time}), el('p', {text:T.d}));
  sh.append(op ? K.btn(K.S.side[id] ? 'もう一度遊ぶ' : '寄り道する', () => { close(); K.side[id](); }, 'wide warm', 'run') : el('p', {class:'note', text:'「'+D.cards[T.after].place+'」をたどると、行けるようになります。'})); }); };
K.side = {};

/* ---------- 一. 雲の柱 ---------- */
K.side.cloud = async function(){
  K.runId++; const my = K.runId, T = X.cloud;
  K.screen({bg:'bg_dawn', fx:'dust', bgm:'bgm_play', top:{title:T.t, sub:T.no+'　'+T.ref, back:() => K.map()}}); await K.say(T.intro); if (!live(my)) return;
  const s = K.screen({cls:'march', bgm:'bgm_play', amb:'wind', top:{title:T.t, sub:T.no+'　'+T.ref, back:() => K.map()}});
  K.how('cloud'); const sky = el('div', {class:'msky'}, el('div', {class:'nt'}), el('div', {class:'mstars'}), el('i', {class:'sunm'})), rg = el('div', {class:'mrange', style:'background-image:url('+K.A('range')+')'}), gd = el('div', {class:'mground'}), pl = el('div', {class:'mpil'}, el('i', {class:'c', style:'background-image:url('+K.A('pl_cloud')+')'}), el('i', {class:'f', style:'background-image:url('+K.A('pl_fire')+')'})), cv = el('div', {class:'mcar'}, el('img', {src:K.A('caravan'), alt:'歩いていく民の列(影絵)'})), camp = el('div', {class:'mcamp', html:tents()}), life = el('div', {class:'mlife'});
  const field = el('div', {class:'mfieldx'}, sky, pl, gd, rg, camp, cv, life); s.insertBefore(field, s.firstChild);
  const msg = el('div', {class:'mmsg', role:'status', 'aria-live':'polite'}), days = el('div', {class:'mdays'}), dots = el('div', {class:'mdots', html:'<i></i><i></i><i></i><i></i>'}), bt = el('button', {class:'holdb', 'data-act':'walk', 'data-bot':'walk'}, el('span', {html:K.ic('foot','m')}), el('b', {text:T.bar}));
  s.layer.append(dots, days, el('div', {class:'grow', style:'pointer-events:none'}), msg, bt);
  let leg = 0, st = 'move', pr = 0, x = 0, night = 0, nightTo = 0, until = 0, held = false, lifeLeft = 0, last = performance.now(), early = 0;
  const LEN = 5.2; const fin = new Promise(res => {
    const h = hold(bt, () => { held = true; until = performance.now()+900; if (st==='rest'){ early++; say(T.early); K.audio.sfx('ng'); } }, () => { held = false; }, ' ');
    bt.addEventListener('click', () => { if (K.fast && st==='move') pr = 1; });
    function say(t){ msg.textContent = t; msg.classList.remove('in'); void msg.offsetWidth; msg.classList.add('in'); }
    function toMove(){ st = 'move'; pr = 0; s.classList.remove('rest'); bt.dataset.bot = 'walk'; delete bt.dataset.off; bt.classList.add('go'); say(T.go); K.audio.sfx('cloud'); days.textContent = ''; life.innerHTML = ''; nightTo = leg%2 ? 1 : 0; [...dots.children].forEach((d,i) => d.classList.toggle('on', i<leg)); }
    async function toRest(){ st = 'rest'; s.classList.add('rest'); delete bt.dataset.bot; bt.classList.remove('go'); K.audio.sfx('rest'); say(T.wait); const R = T.rests[leg], L = T.life[leg]; nightTo = leg===0 ? .85 : leg===2 ? .15 : nightTo; days.innerHTML = '<small>とどまった長さ</small><b></b>'; const b = days.querySelector('b');
      if (R.n){ const N = 14; for (let i=1;i<=N;i++){ b.textContent = Math.round(R.n*i/N)+R.u; await K.sleep(R.n>30 ? 70 : 45); if (!live(my)) return; } } b.textContent = R.d; lifeLeft = L.length;
      L.forEach((l, i) => { const px = [18,50,82][L.length===1 ? 1 : L.length===2 ? i*2 : i]; const n = el('button', {class:'lifeb', 'data-act':'life'+i, 'data-bot':'life', style:'left:'+px+'%', 'aria-label':l[1], html:K.ic(l[0],'m')+'<span>'+l[1]+'</span>'}); n.onclick = () => { if (n._d) return; n._d = 1; delete n.dataset.bot; n.classList.add('ok'); K.audio.sfx('pluck'); say(l[2]); if (--lifeLeft===0) setTimeout(up, K.fast?10:1500); }; life.append(n); }); }
    function up(){ if (!live(my)) return; leg++; if (leg>=4){ [...dots.children].forEach(d => d.classList.add('on')); res(); return; } toMove(); }
    function frame(now){ if (!live(my) || !s.isConnected) return; const dt = Math.min(.05, (now-last)/1000); last = now; night += (nightTo-night)*Math.min(1, dt*1.2);
      const walk = st==='move' && (held || now<until); cv.classList.toggle('walk', walk); if (walk){ x += dt; pr += dt/LEN; if (Math.floor(x*2.4)!==Math.floor((x-dt)*2.4)) K.audio.sfx('sand'); } else if (st==='move' && now-until>5200 && !msg._w){ msg._w = 1; say(T.slow); setTimeout(() => { msg._w = 0; }, 5200); }
      rg.style.backgroundPositionX = (-x*34)+'px'; gd.style.backgroundPositionX = (-x*120)+'px'; field.style.setProperty('--n', night.toFixed(3)); field.style.setProperty('--sx', (12+((x*7)%80))+'%'); if (st==='move' && pr>=1){ held = false; toRest(); } requestAnimationFrame(frame); }
    toMove(); requestAnimationFrame(frame);
  });
  await fin; if (!live(my)) return; await K.sleep(500); if (!live(my)) return; K.audio.sfx('ok'); await finish('cloud', 'bg_dawn', ['ex13_21_22','nm9_15_23'], my, 'dust');
};
function tents(){ const t = (x, s) => '<g transform="translate('+x+' 70) scale('+s+')"><path d="M-30 0L-20-20 0-30 20-20 30 0z"/><path d="M-5 0L0-19 5 0z" fill="#ffb95e"/></g>'; return '<svg viewBox="0 0 360 80" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g fill="#1d1420">'+t(38,.8)+t(98,1)+t(262,1)+t(322,.8)+'<g transform="translate(180 70)"><path d="M-40 0V-34H40V0z"/><path d="M-44-34H44V-40H-44z"/><path d="M-12 0V-28H12V0z" fill="#7a5a86"/></g></g></svg>'; }

/* ---------- 二. 丘の上の手 ---------- */
/* 影絵の人(創作の絵)。腕は肩から回る */
function fig(){ const rim = 'stroke="#ffcf8a" stroke-opacity=".55" stroke-width="1.6"', b = 'fill="#1b1220" '+rim;
  const stand = (x, f, id) => '<g class="'+id+'" transform="translate('+x+' 0) scale('+f+' 1)"><path '+b+' d="M-19 226C-23 180-22 146-13 122c4-9 22-9 26 0 9 24 11 58 8 104z"/><path '+b+' d="M-10 106c0-15 21-15 21 0 0 9-3 16-10 18-8-2-11-9-11-18z"/><path '+b+' d="M-13 108c0-20 27-20 27 0l-1 14-5-12H-6l-5 14z"/><path class="arm" '+b+' d="M-6 128c10-8 20-14 34-34l9 6c-10 20-20 34-34 42z"/></g>';
  return '<svg class="figs" viewBox="0 0 300 250" aria-hidden="true"><g class="mo"><g class="armL"><path '+b+' d="M136 126C122 116 108 100 99 74l-3-14 8-2 5 13c8 16 20 28 36 36z"/></g><g class="armR"><path d="M203 22L190 96" stroke="#1b1220" stroke-width="5" stroke-linecap="round"/><path '+b+' d="M164 126c14-10 28-26 37-52l3-14-8-2-5 13c-8 16-20 28-36 36z"/></g><path class="bdy" '+b+' d="M122 226c-4-30 0-70 12-98 6-12 26-12 32 0 12 28 16 68 12 98z"/><path '+b+' d="M138 106c0-18 24-18 24 0 0 14-5 26-12 28-7-2-12-14-12-28z"/><path '+b+' d="M134 110c-1-26 33-26 32 0l-1 16-5-15h-20l-5 15z"/></g>'+stand(70,1,'aa')+stand(230,-1,'hu')+'</svg>'; }
K.side.hill = async function(){
  K.runId++; const my = K.runId, T = X.hill, fine = window.matchMedia && matchMedia('(pointer:fine)').matches;
  K.screen({bg:'bg_hill', fx:'sun', bgm:'bgm_play', top:{title:T.t, sub:T.no+'　'+T.ref, back:() => K.map()}}); await K.say(T.intro); if (!live(my)) return;
  const s = K.screen({cls:'hill', bgm:'bgm_play', amb:'wind', top:{title:T.t, sub:T.no+'　'+T.ref, back:() => K.map()}}), c = K.cover(s, 'bg_hill', innerHeight<700 ? {focus:[50,60], at:.36, zoom:1.3} : {focus:[50,60], at:.43, zoom:1.04}), F = el('div', {class:'figbox', html:fig()}), dusk = el('div', {class:'dusk'}); c.append(dusk, F);
  K.how('hill'); const mo = F.querySelector('.mo'), aL = F.querySelector('.armL'), aR = F.querySelector('.armR'), aa = F.querySelector('.aa'), hu = F.querySelector('.hu');
  const val = el('div', {class:'valley', role:'status'}, el('i'), el('span')), tip = el('div', {class:'mmsg in', role:'status', 'aria-live':'polite'}), sun = el('div', {class:'sunbar', 'aria-label':'日が沈むまで'}, el('i')), pad = el('div', {class:'pads'}), sub = el('p', {class:'padnote'}); s.layer.append(sun, val, el('div', {class:'grow', style:'pointer-events:none'}), tip, pad, sub); sun.style.visibility = 'hidden';
  let L = 1, R = 1, tire = .16, mode = 0, hl = false, hr = false, t = 0, last = performance.now(), cyc = 0; const say = x => { tip.textContent = x; tip.classList.remove('in'); void tip.offsetWidth; tip.classList.add('in'); };
  function draw(){ const a = v => (1-v)*78; aL.style.transform = 'rotate('+(-a(L))+'deg)'; aR.style.transform = 'rotate('+a(R)+'deg)'; aa.querySelector('.arm').style.transform = 'rotate('+(a(L)*.62)+'deg)'; hu.querySelector('.arm').style.transform = 'rotate('+(a(R)*.62)+'deg)';
    const m = Math.min(L,R), k = m>.62 ? 2 : m>.35 ? 1 : 0; val.dataset.k = k; val.querySelector('span').textContent = T.valley[k]; val.querySelector('i').style.setProperty('--v', (m*100)+'%'); }
  const wait = n => new Promise(res => { const f = () => { if (!live(my)) return; if (n()) res(); else requestAnimationFrame(f); }; f(); });
  (function frame(now){ if (!live(my) || !s.isConnected) return; now = now||performance.now(); const dt = Math.min(.05, (now-last)/1000); last = now; const up = mode===1 ? Math.max(.25, 1.5-tire*1.6) : 1.9, dn = mode===2 ? .2 : tire;
    if (mode===1 || mode===2){ L = K.clamp(L+(hl ? up : -dn)*dt, 0, 1); R = K.clamp(R+(hr ? up : -dn*(mode===2 ? 1.12 : 1))*dt, 0, 1); if (mode===1) tire += dt*.075; if (mode===2 && L>.55 && R>.55){ t += dt/20; sun.querySelector('i').style.left = (t*100)+'%'; dusk.style.opacity = Math.min(1, t); } pad.querySelectorAll('.pad').forEach((b, i) => b.classList.toggle('low', (i ? R : L)<.62)); }
    draw(); requestAnimationFrame(frame); })();
  /* ひとりで */
  const solo = el('button', {class:'pad one', 'data-act':'solo', 'data-bot':'solo', html:K.ic('hill','m')+'<b>手を上げる</b>'}); pad.append(solo); hold(solo, () => { hl = hr = true; }, () => { hl = hr = false; cyc++; }, 'f'); solo.addEventListener('click', () => { if (K.fast) tire = 2; }); say(T.solo); mode = 1; L = R = .5;
  await wait(() => tire>.75); if (!live(my)) return; say(T.solo2); await wait(() => tire>1.25 || K.fast); if (!live(my)) return; mode = 0; hl = hr = false; for (let i=0;i<30;i++){ L = Math.max(.08, L-.05); R = Math.max(.08, R-.05); await K.sleep(26); if (!live(my)) return; }
  pad.innerHTML = ''; K.audio.sfx('ng'); say(T.tired); F.classList.add('came'); await new Promise(r => { const b = K.btn(T.stone, () => { b.remove(); r(); }, 'warm wide', 'stoneb'); b.dataset.bot = 'stone'; pad.append(b); }); if (!live(my)) return;
  K.audio.sfx('stone'); F.classList.add('sit'); say(T.sit); await K.sleep(1100); if (!live(my)) return;
  const pL = el('button', {class:'pad', 'data-act':'padL', html:K.ic('hands','m')+'<b>'+T.left+'</b>'}), pR = el('button', {class:'pad', 'data-act':'padR', html:K.ic('hands','m')+'<b>'+T.right+'</b>'}); pad.append(pL, pR); hold(pL, () => { hl = true; K.audio.sfx('pick'); }, () => { hl = false; }, 'f'); hold(pR, () => { hr = true; K.audio.sfx('pick'); }, () => { hr = false; }, 'j'); pL.dataset.bot = 'pad'; [pL, pR].forEach(b => b.addEventListener('click', () => { if (K.fast){ L = R = 1; t += .35; } }));
  sub.textContent = T.bothP+(fine ? T.keyP : ''); say(T.both); sun.style.visibility = ''; mode = 2; await wait(() => t>=1); if (!live(my)) return; mode = 0; L = R = 1; K.audio.sfx('gold'); say(T.done); pad.innerHTML = ''; sub.textContent = ''; await K.sleep(1700); if (!live(my)) return;
  await finish('hill', 'bg_hill', ['ex17_8_13','ex17_14_16'], my, 'sun');
};

/* ---------- 三. 銀のラッパ ---------- */
K.side.horn = async function(){
  K.runId++; const my = K.runId, T = X.horn;
  K.screen({bg:'bg_tents', fx:'dust', bgm:'bgm_play', top:{title:T.t, sub:T.no+'　'+T.ref, back:() => K.map()}}); await K.say(T.intro); if (!live(my)) return;
  const s = K.screen({cls:'horn', bg:'bg_tents', pan:false, veil:'soft', bgm:null, amb:'wind', top:{title:T.t, sub:T.no+'　'+T.ref, back:() => K.map()}}), sh = el('div', {class:'sheet full hornsh'}); s.layer.append(sh);
  K.how('horn'); const bd = el('div', {class:'hcamp'}), g = campBoard(bd), q = el('div', {class:'hq', role:'status', 'aria-live':'polite'}), tb = el('table', {class:'tbl htab'}); T.table.forEach(r => tb.append(el('tr', {}, el('th', {text:r[0]}), el('td', {text:r[1]})))); const peek = K.btn(T.peek, () => { tb.hidden = !tb.hidden; peek.innerHTML = tb.hidden ? T.peek : T.hide; }, 'sub', 'peek');
  const pads = el('div', {class:'horns'}), mk = (n, id, k) => el('button', {class:'hornb '+id, 'data-act':'h_'+id}, el('i', {class:'len'}), el('img', {src:K.A('tl_horn'), alt:''}), id==='B' ? el('img', {src:K.A('tl_horn'), alt:''}) : null, el('b', {text:n})), bL = mk(T.btnL,'L'), bB = mk(T.btnB,'B'), bR = mk(T.btnR,'R'); pads.append(bL, bB, bR);
  sh.append(bd, q, tb, pads, el('p', {class:'small center', text:T.how}), el('div', {class:'btns'}, peek)); q.textContent = '合図の表を見ながら、吹いてみよう。'; peek.style.display = 'none';
  /* 吹いた長さと本数から、合図を聞き分ける */
  let act = {}, start = 0, both = 0, shorts = 0, tm = null, busy = false, onSig = null; const stopF = {};
  function press(ids){ if (busy) return; clearTimeout(tm); if (!Object.keys(act).length){ start = performance.now(); both = 0; } ids.forEach(i => { if (act[i]) return; act[i] = 1; stopF[i] = K.audio.horn(i==='L' ? 294 : 440); }); if (act.L && act.R && !both) both = performance.now(); sh.querySelectorAll('.len').forEach(n => n.classList.add('on')); }
  function release(ids){ const now = performance.now(), had = Object.keys(act).length===2; ids.forEach(i => { if (act[i]){ delete act[i]; stopF[i] && stopF[i](); } }); if (had && Object.keys(act).length && both) both = now-both>420 ? -1 : 0; if (Object.keys(act).length || busy) return; sh.querySelectorAll('.len').forEach(n => n.classList.remove('on')); const d = now-start; if (d<20) return;
    if (d<430){ shorts++; tm = setTimeout(() => { const n = shorts; shorts = 0; onSig && onSig(n>=2 ? 'short' : 'none'); }, 520); } else { shorts = 0; const two = both===-1 || (both>0 && now-both>420); onSig && onSig(two ? 'all' : 'chief'); } }
  hold(bL, () => press(['L']), () => release(['L']), 'f'); hold(bR, () => press(['R']), () => release(['R']), 'j'); hold(bB, () => press(['L','R']), () => release(['L','R']), 'g');
  let want = null; bB.addEventListener('click', () => { if (K.fast && want) onSig(want==='east'||want==='south' ? 'short' : want); });
  /* 稽古の前: 自由に試す */
  const free = { all:0, chief:0, short:0 }; let ph = 0; onSig = async k => { if (busy || k==='none'){ if (k==='none') q.textContent = T.miss.none; return; } busy = true; const real = k==='short' ? (free.short%2 ? 'south' : 'east') : k; free[k]++; q.textContent = T.got[real]; K.audio.sfx('ok'); await g.play(real); busy = false; if (free.all && free.chief && free.short) go.classList.add('pulse'); };
  const go = K.btn(T.start, () => {}, 'wide warm', 'go'); sh.append(go); await new Promise(r => { go.onclick = () => { K.audio.sfx('page'); r(); }; }); if (!live(my)) return; go.remove(); bB.dataset.bot = 'horn'; tb.hidden = true; peek.style.display = ''; g.reset(); K.into(bd, true);
  for (let i=0;i<T.asks.length;i++){ const A = T.asks[i]; want = A.a; busy = false; q.innerHTML = '<small>'+(i+1)+' / '+T.asks.length+'</small>'+A.q; if (A.a==='all' || A.a==='east') g.reset();
    await new Promise(r => { onSig = async k => { if (busy) return; if (k==='none'){ K.toast(T.miss.none); return; } const real = k==='short' ? (A.a==='south' ? 'south' : 'east') : k, ok = real===A.a; busy = true; q.innerHTML = '<small>'+(i+1)+' / '+T.asks.length+'</small>'+(ok ? T.got[real] : T.miss[k]); K.audio.sfx(ok ? 'ok' : 'ng'); await g.play(real); if (!live(my)) return; await K.sleep(ok ? 500 : 700); if (!ok){ if (A.a!=='south') g.reset(); else g.play('eastonly'); q.innerHTML = '<small>'+(i+1)+' / '+T.asks.length+'　もう一度</small>'+A.q; busy = false; return; } busy = false; r(); }; }); if (!live(my)) return; }
  K.audio.sfx('gold'); await K.sleep(500); if (!live(my)) return; await finish('horn', 'bg_tents', ['nm10_1_10'], my, 'dust');
};
/* 宿営の模式図: 中央の天幕と、東西南北の宿営。人が動く */
const TN = '<svg viewBox="0 0 40 26"><path d="M1 24L9 9 20 2l11 7 8 15z" fill="#2a2024" stroke="#120b0e"/><path d="M15 24l5-13 5 13z" fill="#ffc070"/><path d="M9 9l-6 15M31 9l6 15" stroke="#6b5560" fill="none"/></svg>';
const man = c => '<svg viewBox="0 0 16 28"><circle cx="8" cy="5" r="4" fill="#d9a27a"/><path d="M4 5a4 4 0 0 1 8 0l1 6H3z" fill="'+c+'"/><path d="M2 27C2 16 4 10 8 10s6 6 6 17z" fill="'+c+'"/></svg>';
const CT = '<svg viewBox="0 0 110 56"><path d="M6 50V16h98v34z" fill="#6a4a78" stroke="#2f1f38" stroke-width="2"/><path d="M6 16h98M6 27h98M6 39h98" stroke="#a5454a" stroke-width="3" opacity=".8"/><path d="M82 50V16h22v34z" fill="#f2d28c" stroke="#8a5a2b" stroke-width="2"/><path d="M89 50V16M97 50V16" stroke="#8a5a2b"/><path d="M2 16h106l-5-8H7z" fill="#3a2a44"/></svg>';
function campBoard(host){
  const S = [['E',82,50],['S',50,83],['W',18,50],['N',50,17]], names = {E:'東',S:'南',W:'西',N:'北'}, dots = [], tn = {}; host.innerHTML = '<div class="ctent">'+CT+'会見の天幕</div>'; const r = K.rng(9), col = ['#3d5190','#7a4a2a','#6d7f3a','#8a5a78','#b0793a'];
  S.forEach(([k, x, y]) => { host.append(el('span', {class:'cname', style:'left:'+x+'%;top:'+y+'%', text:names[k]})); tn[k] = [[-11,-5],[-5.5,-9.5],[5.5,-9.5],[11,-5]].map(o => { const t = el('i', {class:'tn', style:'left:'+(x+o[0])+'%;top:'+(y+o[1])+'%', html:TN}); host.append(t); return t; });
    for (let i=0;i<8;i++){ const d = el('i', {class:'pd'+(i===0?' chf':''), html:man(i===0 ? '#b3341d' : col[(i+k.charCodeAt(0))%5])}); d._h = i===0 ? [x+7.5, y+3] : [x-10+i*2.6+r()*1.6, y+7+r()*4.5]; d._k = k; d._i = i; host.append(d); dots.push(d); } });
  const put = (d, x, y) => { d.style.left = x+'%'; d.style.top = y+'%'; d.style.opacity = x>103||y>105 ? 0 : 1; }, reset = () => { dots.forEach(d => put(d, d._h[0], d._h[1])); Object.values(tn).flat().forEach(t => t.classList.remove('out')); host.dataset.s = ''; }; reset();
  const gone = k => dots.filter(d => d._k===k).forEach(d => put(d, k==='E' ? 110 : 88, k==='E' ? 50 : 112)), leave = k => { tn[k].forEach(t => t.classList.add('out')); dots.filter(d => d._k===k).forEach((d, i) => setTimeout(() => put(d, k==='E' ? 107+i : 72+i*4, k==='E' ? 48+i : 108), K.fast?0:i*70)); }, door = () => { const a = r()*2.6-1.3; return [64+Math.cos(a)*(1+r()*10), 53+Math.sin(a)*(4+r()*17)]; };
  return { reset, play:async k => { host.dataset.s = k; if (k==='all') dots.forEach((d, i) => setTimeout(() => { const p = door(); put(d, p[0], p[1]); }, K.fast?0:i*18)); if (k==='chief') dots.filter(d => d._i===0).forEach((d, i) => put(d, 64+i%2*4, 47+i*5)); if (k==='east') leave('E'); if (k==='eastonly'){ reset(); tn.E.forEach(t => t.classList.add('out')); gone('E'); } if (k==='south'){ tn.E.forEach(t => t.classList.add('out')); gone('E'); leave('S'); } await K.sleep(1150); } };
}
})();

/* ==== 27_loom.js ==== */
/* 旅の織物と、織り手の文様解き */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data, X = D.tx.side, G = X.glyph;
/* 文様(このゲームのための創作図形) */
const S = {
  g1:'<path d="M5 18h30M12 18a8 8 0 0 0 16 0M20 6v4"/>', g4:'<path d="M5 26h30M12 26a8 8 0 0 1 16 0M20 8v5M8 12l4 4M32 12l-4 4"/>',
  g2:'<path d="M3 13l7 6 7-6 7 6 7-6 6 5M3 25l7 6 7-6 7 6 7-6 6 5"/>', g10:'<path d="M3 27l7 6 7-6 7 6 7-6 6 5"/><path class="f" d="M20 4l6 8-6 7-6-7z"/>',
  g3:'<path d="M9 36L16 4M31 36L24 4M13 26h14M15 16h10"/>', g5:'<path d="M20 5l16 15-16 15L4 20z"/><path class="f" d="M20 14l7 6-7 6-7-6z"/>',
  g6:'<path d="M2 33l7-15 7 15M12 33l8-20 8 20M24 33l7-15 7 15"/><path class="f" d="M9 9l2.5 2.5L9 14l-2.5-2.5zM20 4l2.5 2.5L20 9l-2.5-2.5zM31 9l2.5 2.5L31 14l-2.5-2.5z"/>',
  g11:'<path d="M12 33l8-15 8 15"/><path class="f" d="M20 8l3 3-3 3-3-3z"/>', g7:'<path d="M3 9l10 11L3 31M37 9L27 20l10 11"/><path class="f" d="M20 15l5 5-5 5-5-5z"/>',
  g12:'<path d="M13 9L3 20l10 11M27 9l10 11-10 11"/><path class="f" d="M20 15l5 5-5 5-5-5z"/>', g8:'<path d="M3 34L20 5l17 29zM12 34l8-13 8 13"/>', g9:'<path d="M7 9h26v23H7zM18 9l5 9-7 6 4 8"/>'
};
K.gl = (id, c) => '<svg class="gl '+(c||'')+'" viewBox="0 0 40 40" aria-hidden="true">'+S[id]+'</svg>';
const IDS = Object.keys(G.ans);
const seenG = () => { const o = {}; K.got.strips().forEach(k => G.strips[k].g.forEach(g => { o[g] = 1; })); return o; };
K.glyphNote = () => { const s = seenG(), S0 = K.S.gl; return { seen:Object.keys(s).length, ok:Object.keys(S0.ok).length, can:Object.keys(s).filter(g => !S0.ok[g]).length }; };

/* ---------- 織物の部屋 ---------- */
K.loom = function(){
  K.runId++; K.here = null; const s = K.hub('loom', {title:X.loom.t, bgm:'bgm_fire', amb:'fire', cls:'hubs loomr'}), c = K.cover(s, 'bg_loom', {zoom:1.34, focus:[50,49], at:.405}); c.append(el('div', {class:'lampf a'}), el('div', {class:'lampf b'}));
  const cv = el('canvas', {width:K.bandCols*8, class:'cloth', role:'img'}), at = K.drawCloth(cv), done = 'ABCDEF'.split('').filter(K.has).length; cv.setAttribute('aria-label', '織物 '+done+' / 6 段'); c.append(cv, el('img', {class:'cimg bars', src:K.A('bg_loom'), alt:''}));
  const nw = K.news().loom; cv.onclick = e => { const r = cv.getBoundingClientRect(), y = (e.clientY-r.top)/r.height, k = Object.keys(at).find(k => y>=at[k][0] && y<at[k][0]+at[k][1]), n = {hem:'ふちの文様', top:'上のふち', day:'六つの朝の帯', tell:'はじめての語りの帯'}[k] || (k.length===1 ? '「'+D.cards[k].place+'」の段' : '「'+X[k].t+'」の帯'), ok = k==='hem' ? K.has('glyph') : k==='top' ? done===6 : K.has(k); K.audio.sfx('pluck'); K.toast(n+(ok ? (k==='hem' ? '。'+G.read.join('') : '。') : '。まだ、たて糸のまま。')); };
  s.layer.append(el('div', {class:'grow', style:'pointer-events:none'})); const N = K.glyphNote(), p = el('div', {class:'plate'}); s.layer.append(p);
  p.append(el('p', {}, el('b', {text:done+' / 6 段'}), '　金の糸 '+Object.keys(K.S.told).length+' 本'), el('p', {class:'small tallonly', text:X.loom.lead}));
  p.append(K.btn('<span class="nw">'+K.ic('glyph','i')+'文様帳をひらく</span>'+(N.seen ? '<span class="ct">読めた '+N.ok+' / 12</span>' : ''), () => K.glyphs(), 'warm wide'+(nw && N.can ? ' pulse' : ''), 'glyphs')); K.hubBar(s, 'loom'); K.see('w', 'ABCDEF'.split('').concat(['cloud','hill','horn']).filter(K.has));
};

/* ---------- 文様帳: 布と絵から、意味を推理する ---------- */
K.glyphs = function(){
  K.runId++; const s = K.screen({cls:'gbook', bg:'bg_loom', pan:false, veil:'soft', bgm:'bgm_fire', amb:'fire', top:{title:G.t, back:() => K.loom()}}), sh = el('div', {class:'sheet full'}); s.layer.append(sh); const st = K.S.gl, strips = K.got.strips(); K.see('g', strips);
  K.how('glyph'); sh.append(el('p', {class:'lead', text:G.lead}));
  if (!strips.length){ sh.append(el('div', {class:'jpage blank', text:'まだ、布がありません。地点を一つたどると、はじめの布が手に入ります。'}), K.btn('地図へ', () => K.map(), 'wide warm', 'tomap')); return; }
  const seen = seenG(), grid = el('div', {class:'ggrid'}), cnt = el('p', {class:'small center', role:'status'}), rest = 9-strips.length;
  const lab = g => st.ok[g] ? G.ans[g] : st.g[g] || '？';
  const strip = el('div', {class:'gstrips'}); sh.append(el('h3', {text:'集めた布 '+strips.length+' / 9'}), strip, el('h3', {text:'文様'}), el('p', {class:'small', text:G.rule}), grid, cnt);
  function draw(){ strip.innerHTML = ''; grid.innerHTML = ''; strips.forEach(k => { const T = G.strips[k]; strip.append(el('div', {class:'gstrip'}, el('img', {src:K.A(T.img), alt:''}), el('div', {}, el('b', {text:T.n}), el('div', {class:'gcloth'}, T.g.map(g => el('span', {class:st.ok[g]?'ok':'', html:K.gl(g)+'<em>'+lab(g)+'</em>'}))), el('small', {text:T.c})))); });
    IDS.filter(g => seen[g]).sort((a,b) => (st.ok[a]?1:0)-(st.ok[b]?1:0)).forEach(g => { const b = el('button', {class:'gcell'+(st.ok[g]?' ok':st.g[g]?' g':''), 'data-act':'g_'+g, 'aria-label':'文様 '+lab(g), html:K.gl(g)+'<em>'+lab(g)+'</em>'}); if (!st.ok[g] && st.g[g]!==G.ans[g]) b.dataset.bot = 'glyph'; b.onclick = () => { if (st.ok[g]){ K.toast('「'+G.ans[g]+'」。金の糸でとまっています。'); return; } K.audio.sfx('pick'); pick(g); }; grid.append(b); });
    const o = Object.keys(st.ok).length; cnt.innerHTML = '読めた文様 <b>'+o+'</b> / 12'+(rest>0 && o<12 ? '　(のこりの布 '+rest+' 枚は、地点や寄り道で)' : ''); }
  function pick(g){ K.modal((m, close) => { m.append(el('h2', {text:'この文様の意味は？'}), el('div', {class:'gbig', html:K.gl(g)})); const w = strips.filter(k => G.strips[k].g.includes(g)); m.append(el('p', {class:'small center', text:'出てくる布: '+w.map(k => G.strips[k].n).join('、')}));
      const used = {}; IDS.forEach(i => { if (st.ok[i]) used[G.ans[i]] = 'ok'; else if (st.g[i]) used[st.g[i]] = i; }); const p = el('div', {class:'pool'}); G.words.forEach(t => { if (used[t]==='ok') return; const b = el('button', {class:'chip'+(st.g[g]===t?' sel':'')+(used[t] && used[t]!==g ? ' usd' : ''), 'data-act':'w_'+t, text:t}); if (t===G.ans[g]) b.dataset.bot = 'gword'; b.onclick = () => { if (used[t] && used[t]!==g) delete st.g[used[t]]; st.g[g] = t; K.save(); close(); K.audio.sfx('place'); check(); }; p.append(b); }); m.append(p); if (st.g[g]) m.append(K.btn('見当を外す', () => { delete st.g[g]; K.save(); close(); draw(); }, 'sub', 'gclear')); }); }
  function check(){ const good = IDS.filter(g => !st.ok[g] && st.g[g]===G.ans[g]); if (good.length>=3){ good.slice(0,3).forEach(g => { st.ok[g] = 1; delete st.g[g]; }); K.save(); draw(); K.audio.sfx('gold'); K.toast(G.three, {cook:'joy'}); K.burst(s.layer, 50, 45, 20); if (Object.keys(st.ok).length>=12) setTimeout(all, K.fast?10:1500); } else draw(); }
  async function all(){ if (!sh.isConnected) return; K.runId++; const my = K.runId; K.screen({bg:'bg_loom', fx:'stars', bgm:'bgm_fire', amb:'fire', top:{title:G.t, back:() => K.loom()}}); await K.say(G.end); if (my!==K.runId) return;
    const s2 = K.screen({cls:'cere', bg:'bg_loom', pan:false, bgm:'bgm_fire', amb:'fire'}), b = el('div', {class:'cbox'}); s2.insertBefore(el('div', {class:'rays'}), s2.layer); s2.layer.append(b); b.append(el('div', {class:'cno', text:G.all}), hem(), el('p', {class:'cap2'}, K.bd('sou'), G.hemNote), el('div', {class:'btns'}, K.btn('織物を見る', () => K.loom(), 'warm', 'go'))); K.audio.sfx('gold'); K.burst(b, 50, 30, 24); }
  draw(); if (Object.keys(st.ok).length>=12) sh.append(hem(), el('p', {class:'small'}, K.bd('sou'), G.hemNote)); sh.append(el('p', {class:'small'}, K.bd('sou','創作の文様'), G.note));
};
function hem(){ return el('div', {class:'hem'}, G.hem.map((r, i) => el('div', {class:'hemr'}, el('div', {class:'gcloth'}, r.map(g => el('span', {class:'ok', html:K.gl(g)}))), el('b', {text:G.read[i]})))); }
})();

/* ==== 28_camp.js ==== */
/* 宿営・十二の石・語りの夜空・今日の分・青いひも・つぎにできること */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data, X = D.tx.side, ALL = 'ABCDEF'.split('');
const pick = a => a[Math.floor(Math.random()*a.length)];

/* ---------- つぎにできること(えらぶのは自分。最大三つ) ---------- */
K.suggest = function(){
  const S = K.S, r = [], g = K.glyphNote(); if (K.T || K.freeMap) return r;
  const c = K.cordDue(); if (c) r.push({k:'cord', t:'青いひも、どうなった？', d:'結んだ一歩をたしかめる', img:'tl_cord', fn:() => K.cordAsk(c)});
  if (S.cards.B || S.day.n) r.push({k:'day', t:K.dayDone() ? '今日の分は集めました' : '今日の分', d:K.dayDone() ? 'つぎは、あすの朝' : 'まちがいさがし・一分ほど', img:'tl_bowl', off:K.dayDone(), fn:() => K.day()});
  const sd = ['cloud','hill','horn'].find(i => K.sideOpen(i) && !S.side[i]); if (sd) r.push({k:'side', t:X[sd].t, d:'寄り道・'+X[sd].time, img:{cloud:'pl_cloud',hill:'tl_cairn',horn:'tl_horn'}[sd], fn:() => K.sideCard(sd), dk:sd==='cloud'});
  if (g.can>=3 && g.ok<12) r.push({k:'gl', t:'文様を読む', d:'読めた '+g.ok+' / 12', img:'tl_shuttle', fn:() => K.glyphs()});
  if (Object.keys(S.told).length && !S.cord.some(x => x.s==='on')) r.push({k:'tie', t:'青いひもを結ぶ', d:'だれかに話す、小さな約束', img:'tl_cord', fn:() => K.cord()});
  const sand = ALL.find(i => S.cards[i] && D.frags[i].some(f => f.src==='sand' && !S.frag[f.id])); if (sand) r.push({k:'sand', t:'「'+D.cards[sand].place+'」の砂の下', d:'記憶のかけらをさがす', img:D.cards[sand].img, fn:() => K.explore(sand)});
  return r.sort((a,b) => (a.off?1:0)-(b.off?1:0)).slice(0,3);
};
K.suggestRow = function(){ const L = K.suggest(); if (!L.length) return null; const n = el('div', {class:'sugs'}); L.forEach(o => n.append(el('button', {class:'sug'+(o.off?' off':''), 'data-act':'sug_'+o.k, onclick:() => { K.audio.sfx('tap'); o.fn(); }}, el('img', {src:K.A(o.img), alt:'', class:o.dk?'dk':null}), el('span', {}, el('b', {text:o.t}), el('small', {text:o.d}))))); return n; };
K.welcome = function(){ if (K.T || K.wel) return; K.wel = true; const S = K.S, now = K.now().getTime(), gap = S.t ? (now-S.t)/864e5 : -1; S.t = now; S.vis = (S.vis||0)+1; K.save(); if (gap<0 || K.fast) return; const w = X.wel[gap>=7 ? 'long' : gap>=.6 ? 'day' : 'same']; setTimeout(() => K.toast(pick(w), {cook:'hello', ms:3200}), 500); };

/* ---------- 宿営 ---------- */
K.camp = function(){
  K.runId++; K.here = null; const S = K.S, s = K.hub('camp', {title:X.camp.t, bgm:'bgm_fire', amb:'fire', cls:'hubs campr'}), c = K.cover(s, 'bg_camp', {focus:[50,62], at:.55}), items = K.got.items(), fresh = items.filter(i => !S.saw['c'+i.id]); K.see('c', items.map(i => i.id));
  c.append(el('div', {class:'fireg', 'aria-hidden':'true'})); const fxc = el('canvas', {class:'fx campfx'}); c.append(fxc); const stop = K.fx(fxc, 'fire'); K.stopOnLeave(s, stop);
  const say = el('div', {class:'mmsg campmsg', role:'status', 'aria-live':'polite'}), tell = t => { say.textContent = t; say.classList.remove('in'); void say.offsetWidth; say.classList.add('in'); };
  const who = (img, x, y, h, name, fn) => { const b = el('button', {class:'folk', style:'left:'+x+'%;top:'+y+'%;height:'+h+'%', 'data-act':'folk_'+img, 'aria-label':name+'に話しかける', onclick:() => { K.audio.sfx('pluck'); fn(b); }}, el('img', {src:K.A(img), alt:name})); c.append(b); return b; };
  let ci = 0; who('cook_calm', 32, 51, 10.5, 'クック', b => { const L = K.suggest().filter(o => !o.off), nx = ALL.find(i => !K.has(i)), t = nx ? 'つぎは「'+D.cards[nx].place+'」。いつでも出発できるよ。' : 'ぜんぶの地点を歩いたね。焚き火で、ちがう順にも話してみる？'; const lines = L.map(o => o.t+'……どう？ '+o.d+'。').concat([t]); tell('クック「'+lines[ci++%lines.length]+'」'); });
  who('kid_haru_smile', 66.5, 52, 7.2, 'ハル', () => tell('ハル'+pick(X.camp.kids.haru))); who('kid_mio_smile', 75, 50.5, 7.2, 'ミオ', () => tell('ミオ'+pick(X.camp.kids.mio))); who('kid_yui_smile', 82.5, 53, 6.6, 'ユイ', () => tell('ユイ'+pick(X.camp.kids.yui)));
  if (S.cord.some(x => x.s==='on') || Object.keys(S.told).length) c.append(el('button', {class:'cordh'+(S.cord.some(x => x.s==='on')?'':' none'), 'data-act':'cord', 'aria-label':'青いひも', onclick:() => { K.audio.sfx('knot'); K.cordList(); }}, el('img', {src:K.A('tl_cord'), alt:''})));
  /* 飾り: 棚から出して、好きな場所へ */
  const shelf = el('div', {class:'shelf'}), sc = y => .62+(K.clamp(y,46,92)-46)/46*.62; const nodes = {};
  function put(it, n, x, y){ x = K.clamp(x, 17, 83); y = K.clamp(y, 47, 90); n.style.left = x+'%'; n.style.top = y+'%'; n.style.zIndex = Math.round(y); n.style.setProperty('--k', sc(y)); S.camp[it.id] = [Math.round(x*10)/10, Math.round(y*10)/10]; }
  function outN(it){ const n = el('button', {class:'deco', 'data-deco':it.id, 'aria-label':it.n}, el('img', {src:K.A(it.id), alt:''})); drag(n, it, true); n.onclick = () => { if (n._mv) return; K.audio.sfx('tap'); K.modal((sh, close) => sh.append(el('div', {class:'dcv'}, el('img', {src:K.A(it.id), alt:''})), el('h2', {text:it.n}), el('p', {}, K.bd(it.k), it.x), el('p', {class:'small', text:'手に入れたところ: '+X.camp.from[it.from]}), K.btn('棚にしまう', () => { close(); delete S.camp[it.id]; K.save(); draw(); }, 'sub wide', 'putaway'))); }; return n; }
  function drag(n, it, placed){ n.addEventListener('pointerdown', e => { if (e.button) return; const x0 = e.clientX, y0 = e.clientY; let mv = false, g = null; const m = ev => { if (!mv && Math.hypot(ev.clientX-x0, ev.clientY-y0)<8) return; if (!mv && !placed && ev.pointerType==='touch' && Math.abs(ev.clientX-x0)>Math.abs(ev.clientY-y0)) return; if (!mv){ mv = true; n._mv = true; if (!placed){ g = el('img', {class:'dghost', src:K.A(it.id), alt:''}); K.app().append(g); } K.audio.sfx('pick'); } const r = c.getBoundingClientRect(); if (placed) put(it, n, (ev.clientX-r.left)/r.width*100, (ev.clientY-r.top)/r.height*100); else { const a = K.app().getBoundingClientRect(); g.style.left = (ev.clientX-a.left)+'px'; g.style.top = (ev.clientY-a.top)+'px'; } ev.preventDefault(); };
      const u = ev => { window.removeEventListener('pointermove', m); window.removeEventListener('pointerup', u); window.removeEventListener('pointercancel', u); setTimeout(() => { n._mv = false; }, 60); if (g) g.remove(); if (!mv) return; const b = shelf.getBoundingClientRect(), r = c.getBoundingClientRect(), low = ev.clientY>b.top; if (low){ delete S.camp[it.id]; } else if (!placed && ev.type!=='pointercancel') S.camp[it.id] = [K.clamp((ev.clientX-r.left)/r.width*100,17,83), K.clamp((ev.clientY-r.top)/r.height*100,47,90)]; K.audio.sfx('place'); K.save(); draw(); };
      window.addEventListener('pointermove', m, {passive:false}); window.addEventListener('pointerup', u); window.addEventListener('pointercancel', u); }); }
  function draw(){ Object.values(nodes).forEach(n => n.remove()); shelf.innerHTML = ''; items.forEach(it => { const p = S.camp[it.id]; if (p){ const n = nodes[it.id] = outN(it); c.append(n); put(it, n, p[0], p[1]); } else { const n = el('button', {class:'shi'+(fresh.includes(it)?' new':''), 'data-act':'shelf', 'aria-label':it.n+'を置く'}, el('img', {src:K.A(it.id), alt:''}), el('small', {text:it.n})); drag(n, it, false); n.onclick = () => { if (n._mv) return; S.camp[it.id] = it.p.slice(); K.audio.sfx('place'); K.save(); draw(); K.burst(c, it.p[0], it.p[1], 8); }; shelf.append(n); } });
    if (!items.length) shelf.append(el('p', {class:'small', text:X.camp.empty})); else if (!shelf.children.length) shelf.append(el('p', {class:'small', text:'飾りは、みんな置きました('+items.length+' / 12)。つまむと動かせます。'})); }
  s.layer.append(el('div', {class:'grow', style:'pointer-events:none'}), say, shelf); K.hubBar(s, 'camp'); draw(); tell(items.length ? (fresh.length ? '「'+fresh[0].n+'」が増えた。棚から出して、置いてみよう。' : X.camp.lead) : 'クック「ここが、ぼくらの宿営。歩くたびに、にぎやかになるよ。」');
};
K.stopOnLeave = (s, f) => { const t = setInterval(() => { if (!s.isConnected){ clearInterval(t); f(); } }, 700); };

/* ---------- 十二の石 ---------- */
K.cairn = function(){
  K.runId++; K.here = null; const s = K.hub('stone', {title:X.stone.t, bg:'bg_nebo', pan:false, veil:'soft', bgm:'bgm_fire', amb:'wind', cls:'hubs cairnr'}), have = K.got.stones(), w = K.S.saw, nw = have.filter(x => !w['s'+x.id]).map(x => x.id); K.see('s', have.map(x => x.id));
  const pile = el('div', {class:'pile', role:'group', 'aria-label':'石塚 '+have.length+' / 12'}); /* 下から 4・3・3・2 */
  const pt = [[13,87],[37,89],[62,89],[87,87],[25,66],[50,68],[75,66],[30,45],[53,47],[74,45],[40,25],[62,25]];
  X.stone.list.forEach((o, i) => { const ok = have.includes(o), p = pt[i], b = el('button', {class:'stn'+(ok?'':' un')+(nw.includes(o.id)?' new':''), style:'left:'+p[0]+'%;top:'+p[1]+'%;z-index:'+(20-i)+';--i:'+i, 'data-act':'stone'+i, 'aria-label':ok?o.t+'の石':'まだない石'}, el('img', {src:K.A('st_'+String(i+1).padStart(2,'0')), alt:''}), ok ? el('span', {html:K.ic(o.ic,'e')}) : null); b.onclick = () => { K.audio.sfx('stone'); K.modal(sh => { if (!ok){ sh.append(el('h2', {text:'まだ、ない石'}), el('p', {text:X.stone.how[o.id]+'と、ここに積まれます。'})); return; } sh.append(el('div', {class:'dcv st'}, el('img', {src:K.A('st_'+String(i+1).padStart(2,'0')), alt:''}), el('span', {html:K.ic(o.ic,'e')})), el('p', {class:'bigq center', text:X.stone.q}), el('h2', {class:'center', text:o.t}), el('p', {class:'center', text:o.a})); }); }; pile.append(b); });
  s.layer.append(el('div', {class:'grow pilebox'}, pile)); const p = el('div', {class:'plate'}); p.append(el('p', {}, el('b', {text:have.length+' / 12'})), el('p', {class:'small', text:X.stone.lead}), K.btn('この石塚のもとになった箇所', () => K.modal(sh => sh.append(el('h2', {text:'十二の石'}), K.ref('jos4_6_7'), el('p', {}, K.bd('sou'), X.stone.note))), 'sub wide', 'stref')); s.layer.append(p); K.hubBar(s, 'stone');
};

/* ---------- 語りの夜空 ---------- */
/* 二十の星座の形(創作)。六つの星 */
const SH = [[[14,60],[30,38],[46,52],[60,28],[74,46],[88,30]],[[50,14],[72,34],[64,62],[36,62],[28,34],[50,40]],[[20,24],[36,50],[50,26],[64,50],[80,24],[50,74]],[[16,70],[34,56],[50,40],[66,26],[82,40],[70,60]],[[50,12],[50,36],[28,48],[72,48],[50,62],[50,84]]];
const pts = i => { const b = SH[i%5], r = K.rng(i*37+11), fx = i%2, fy = (i>>2)%2; return b.map(p => [(fx?100-p[0]:p[0])+(r()-.5)*9, (fy?96-p[1]:p[1])+(r()-.5)*9]); };
const LN = [[[0,1],[1,2],[2,3],[3,4],[4,5]],[[0,1],[1,2],[2,3],[3,4],[4,0],[5,0]],[[0,1],[1,2],[2,3],[3,4],[1,5],[3,5]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]],[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5]]];
K.starMap = function(o){ o = o || {}; const S = K.S, g = el('div', {class:'zodiac'+(o.mini?' mini':''), role:o.fn?'group':'img', 'aria-label':'語りの星 '+Object.keys(S.told).length+' / 120'});
  D.sets().forEach((set, i) => { const od = D.orders(set), n = od.filter(x => S.told[x]).length, P = pts(i), cs = set.split(''); let h = '<svg viewBox="0 0 100 96" aria-hidden="true"><g class="ln">'+LN[i%5].map(l => '<path class="'+(S.told[od[l[0]]] && S.told[od[l[1]]] ? 'on' : '')+'" d="M'+P[l[0]].map(Math.round)+'L'+P[l[1]].map(Math.round)+'"/>').join('')+'</g>'+P.map((p, j) => { const on = S.told[od[j]]; return '<circle class="'+(on?'on':'')+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(on?3.8:2.5)+'"/>'+(on ? '<path class="ray" d="M'+(p[0]-8).toFixed(1)+' '+p[1].toFixed(1)+'h16M'+p[0].toFixed(1)+' '+(p[1]-8).toFixed(1)+'v16"/>' : ''); }).join('')+'</svg>';
    const c = el(o.fn?'button':'div', {class:'cons n'+n, 'data-set':set, 'data-act':o.fn?'cons'+i:null, 'aria-label':cs.map(x => D.cards[x].n).join('・')+' '+n+'/6', html:h}); if (!o.mini) c.append(el('span', {class:'cti'}, cs.map(x => el('img', {src:K.A(D.cards[x].img), alt:''})))); if (o.fn) c.onclick = () => o.fn(set, n, od); g.append(c); }); return g; };
K.sky = function(){
  K.runId++; K.here = null; const S = K.S, s = K.hub('sky', {title:X.sky.t, bg:'bg_title', pan:false, veil:false, fx:'stars', bgm:'bgm_fire', amb:'night', cls:'hubs skyr'}), n = Object.keys(S.told).length; S.saw.sky = n; K.save(); const open = ALL.every(K.has);
  const box = el('div', {class:'skybox'}); s.layer.append(box); box.append(el('p', {class:'skyl'}, el('b', {text:'語りの星 '+n+' / 120'}), el('br'), n ? X.sky.lead : X.sky.none), K.starMap({fn:(set, m, od) => K.modal((sh, close) => { const cs = set.split(''); sh.append(el('h2', {text:cs.map(c => D.cards[c].n).join('・')}), el('div', {class:'pic3'}, cs.map(c => K.cardNode(c))), el('p', {class:'center', text:'語った順番 '+m+' / 6'}), m ? el('p', {text:'この組の問い: 「'+D.qs[set].q+'」'}) : el('p', {class:'small', text:'この三枚では、まだ語っていません。'})); const nx = od.find(x => !S.told[x])||od[0]; sh.append(open ? K.btn('この三枚で語りはじめる', () => { close(); K.finale({preset:nx}); }, 'wide warm', 'pre') : el('p', {class:'note', text:'六つの地点をたどりおえると、ここから語りはじめられます。'})); })}));
  box.append(el('p', {class:'skyl small'}, X.sky.all, el('br'), K.bd('yoshi'), '申命記1章10節: '+D.refs.dt1_10.y)); K.hubBar(s, 'sky');
};

/* ---------- 今日の分(一日一回・一分ほど。続けた日数は数えない) ---------- */
K.dayDone = () => K.S.day.last===K.today();
K.day = async function(){
  K.runId++; const my = K.runId, S = K.S.day, T = X.day, n = S.n+1, d7 = n%7===0, back = () => K.map(); const s = K.screen({cls:'dayr', bg:'bg_manna', fx:'dew', veil:'soft', bgm:'bgm_play', amb:'wind', top:{title:T.t, sub:K.S.day.n ? T.cnt(K.S.day.n) : null, back, book:true}}), pic = el('div', {class:'grow daypic'}), sh = el('div', {class:'sheet', style:'max-height:74%'}); s.layer.append(pic, sh); K.how('day');
  const bowl = el('div', {class:'bowl'}, el('img', {src:K.A('tl_vessel'), alt:''}), el('i')); pic.append(bowl); const lv = f => bowl.style.setProperty('--f', f);
  const row = () => { const c = S.n%7, r = el('div', {class:'mornings', 'aria-label':T.cnt(S.n)}); for (let i=0;i<7;i++) r.append(el('i', {class:(i<(c||(S.n && K.dayDone()?7:0))?'on':'')+(i===6?' sab':'')+(i===5?' two':'')})); return r; };
  function foot(first){ sh.innerHTML = ''; lv(1); sh.append(el('h2', {text:first ? T.done : T.again}), row(), el('p', {class:'center', text:T.cnt(S.n)+'　'}, el('small', {text:T.cntNote})), el('div', {class:'talkin lt'}, el('img', {src:K.A('cook_calm'), alt:'クック'}), el('p', {text:'「'+T.words[S.n%T.words.length]+' '+T.done2+'」'}))); const it = X.camp.items.find(i => (i.from==='day3' && S.n===3)||(i.from==='day7' && S.n===7)); if (first && it) sh.append(el('div', {class:'gains'}, el('div', {class:'gain'}, el('img', {src:K.A(it.id), alt:''}), el('b', {text:it.n}), el('small', {text:'宿営の飾り'}))), el('p', {class:'center small', text:T.gift})); if (first && S.n===6) sh.append(el('p', {class:'center', text:'石塚に、「六つの朝」の石が積まれました。'})); sh.append(el('p', {class:'small'}, K.bd('sou'), T.sou), el('div', {class:'btns'}, K.btn('地図へ', back, 'warm', 'go'), K.btn('今日は、ここまで', () => K.stop(back), 'sub', 'stop'))); sh.scrollTop = 0; }
  if (K.dayDone()){ foot(false); return; }
  const end = () => { S.n++; S.last = K.today(); K.save(); K.audio.sfx('gold'); K.burst(pic, 50, 60, 16); foot(true); };
  if (d7){ lv(0); sh.append(el('h2', {text:T.rest}), row(), el('div', {class:'talkin lt'}, el('img', {src:K.A('cook_calm'), alt:'クック'}), el('p', {text:'「'+T.restT+'」'})), K.ref(T.restRef)); await K.wait(sh, 'ゆっくりする', 'warm'); if (my===K.runId) end(); return; }
  /* 出す問い: あやふやだったもの → まだ見ていないもの → 前に見たもの */
  const pool = T.q.filter(q => K.has(q.l)), weak = S.weak.map(i => pool.find(q => q.id===i)).filter(Boolean), nw = K.shuffle(pool.filter(q => !S.seen[q.id]), n*13+5), old = K.shuffle(pool.filter(q => S.seen[q.id] && !S.weak.includes(q.id)), n*7+3).sort((a,b) => S.seen[a.id]-S.seen[b.id]); const N = n%7===6 ? 6 : 3; let list = weak.slice(0,1).concat(nw, weak.slice(1), old).slice(0, N); if (!list.length) list = T.q.filter(q => q.l==='B').slice(0,3); lv(0);
  for (let i=0;i<list.length;i++){ const q = list[i]; sh.innerHTML = ''; sh.append(el('div', {class:'qhead'}, el('b', {text:(i+1)+' / '+list.length}), el('span', {text:D.cards[q.l] ? D.cards[q.l].place : X[q.l].t}))); if (i===0){ sh.append(el('p', {class:'lead', text:T.lead})); if (N===6) sh.append(el('p', {class:'note', text:T.six})); }
    const line = el('div', {class:'jpage wrong', role:'group', 'aria-label':T.find}), out = el('div'); sh.append(line, out); sh.scrollTop = 0;
    await new Promise(r => { q.s.forEach((t, j) => { const b = el('button', {class:'wd', 'data-act':'wd'+j, text:t}); if (j===q.w) b.dataset.bot = 'wd'; b.onclick = () => { if (line._d) return; if (j===q.w){ line._d = 1; delete b.dataset.bot; b.classList.add('hit'); K.audio.sfx('ok'); r(); } else { b.classList.add('okw'); K.audio.sfx('pick'); K.toast(T.no, {cook:'calm', ms:1700}); } }; line.append(b); }); }); if (my!==K.runId) return;
    out.append(el('p', {class:'center', text:T.hit})); await K.wait(out, T.recall, 'warm'); if (my!==K.runId) return; K.audio.sfx('page'); out.innerHTML = ''; const w = line.children[q.w]; w.classList.add('fix'); w.innerHTML = '<s>'+K.esc(q.s[q.w])+'</s><ins>'+K.esc(q.a+(/[、。]$/.test(q.s[q.w]) ? q.s[q.w].slice(-1) : ''))+'</ins>';
    const det = el('details', {class:'look'}, el('summary', {text:D.refs[q.r].b+'(要旨)'}), el('p', {}, K.bd('yoshi'), D.refs[q.r].y)); out.append(det); const kn = await new Promise(r => { const b = el('div', {class:'btns'}); const k = K.btn(T.knew, () => r(1), '', 'knew'); k.dataset.bot = 'knew'; b.append(k, K.btn(T.weak, () => r(0), 'sub', 'weak')); out.append(b); K.into(b); }); if (my!==K.runId) return;
    S.seen[q.id] = (S.seen[q.id]||0)+1; S.weak = S.weak.filter(x => x!==q.id); if (!kn){ S.weak.push(q.id); K.toast(T.weakNote, {ms:1600}); } K.save(); lv((i+1)/list.length); K.audio.sfx('sand'); }
  end();
};

/* ---------- 青いひも ---------- */
const DAY = 864e5; K.cordDue = () => K.S.cord.find(c => c.s==='on' && K.now().getTime()-(c.a||c.d) > DAY*.75);
K.cordText = c => (c.w||'……')+(!c.w || /とき$/.test(c.w) ? '、' : 'に、')+(c.p||'……')+'に ―― '+(c.t||'……')+'。';
K.cord = function(){ const T = X.cord, v = {w:null, p:null, t:null, c:''}; K.modal((sh, close) => { sh.append(el('div', {class:'dcv'}, el('img', {src:K.A('tl_cord'), alt:''})), el('h2', {text:T.t}), el('p', {class:'lead', text:T.lead})); const pv = el('div', {class:'jpage cordp', 'aria-live':'polite'}), ok = K.btn(T.tie, () => { K.S.cord.push({w:v.w, p:v.p, t:v.t, c:v.c, d:K.now().getTime(), s:'on'}); if (K.S.cord.length>30) K.S.cord.shift(); K.save(); K.audio.sfx('knot'); sh.innerHTML = ''; sh.append(el('div', {class:'dcv tie'}, el('img', {src:K.A('tl_cord'), alt:''})), el('p', {class:'bigq center', text:K.cordText(v)}), el('p', {class:'center', text:T.tied}), K.ref(T.ref, {plain:true}), el('p', {class:'small', text:T.refNote}), K.btn('とじる', close, 'wide', 'cordok')); sh.scrollTop = 0; }, 'wide warm', 'tie'); ok.disabled = true;
    const upd = () => { pv.textContent = v.w||v.p||v.t ? K.cordText(v) : '(三つえらぶと、ここに文ができます)'; ok.disabled = !(v.w&&v.p&&v.t); };
    [['w',T.when],['p',T.who],['t',T.what]].forEach(([k, L], i) => { sh.append(el('h3', {text:(i+1)+'. '+T.h[i]})); const p = el('div', {class:'pool'}); const own = el('input', {type:'text', maxlength:30, 'aria-label':T.h[i]+'(自分のことば)', placeholder:T.own}); L.forEach((o, j) => { const t = o.t||o, b = el('button', {class:'chip', 'data-act':'c_'+k+j, 'aria-pressed':'false', text:t}); b.onclick = () => { v[k] = t; if (k==='t') v.c = o.c||''; own.value = ''; [...p.children].forEach(x => { x.classList.toggle('sel', x===b); x.setAttribute('aria-pressed', String(x===b)); }); K.audio.sfx('pick'); upd(); }; p.append(b); }); own.oninput = () => { const t = own.value.trim(); [...p.children].forEach(x => x.classList.remove('sel')); v[k] = t||null; if (k==='t') v.c = ''; upd(); }; sh.append(p, own); });
    sh.append(el('p', {class:'small', text:T.priv}), pv, ok, el('p', {class:'small', text:T.sens})); upd(); }); };
K.cordAsk = function(c){ const T = X.cord; K.modal((sh, close) => { sh.append(el('div', {class:'dcv'}, el('img', {src:K.A('tl_cord'), alt:''})), el('p', {class:'bigq center', text:K.cordText(c)}), el('div', {class:'talkin lt'}, el('img', {src:K.A('cook_hello'), alt:'クック'}), el('p', {text:'「'+T.ask+'」'}))); const b = el('div', {class:'btns col'}); T.opt.forEach(o => b.append(K.btn(o[1], () => { if (o[0]==='redo'){ c.s = 'away'; K.save(); close(); K.cord(); return; } if (o[0]==='keep') c.a = K.now().getTime(); else { c.s = o[0]; c.e = K.now().getTime(); } K.save(); K.audio.sfx(o[0]==='done'?'gold':'knot'); sh.innerHTML = ''; sh.append(el('div', {class:'talkin lt', style:'margin-top:1rem'}, el('img', {src:K.A(o[0]==='done'?'cook_joy':'cook_calm'), alt:'クック'}), el('p', {text:'「'+T.res[o[0]]+'」'})), K.btn('とじる', () => { close(); refresh(); }, 'wide', 'cordok')); }, o[0]==='done'?'warm':'sub', 'co_'+o[0]))); sh.append(b, el('p', {class:'small', text:T.sens})); }); };
function refresh(){ const c = K.cur; if (c && c.classList.contains('campr')) K.camp(); else if (c && c.classList.contains('mapr')) K.map(); }
K.cordList = function(){ const on = K.S.cord.filter(c => c.s==='on'); if (!on.length){ K.cord(); return; } K.modal((sh, close) => { sh.append(el('h2', {text:'かけてある青いひも'})); on.forEach(c => sh.append(el('button', {class:'frag', 'data-act':'cordi', onclick:() => { close(); K.cordAsk(c); }}, el('i', {class:'med', html:K.ic('knot','m')}), el('div', {}, el('b', {text:K.cordText(c)}), el('span', {text:'タップして、どうなったかを伝える'}))))); sh.append(K.btn('もう一つ結ぶ', () => { close(); K.cord(); }, 'sub wide', 'cordnew'), el('p', {class:'small', text:X.cord.priv})); }); };
})();

/* ==== 29_guide.js ==== */
/* 手ならい(チュートリアル)・その場の「？」・遊び方と解説の手引き。文は 18_text_guide.js */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data, G = D.guide, T = G.tut, ORD = 'ABCDEF'.split('');

/* ---------- 動く見本(自作の線画) ---------- */
const HD = '<path d="M0 0c3-3 7-1 8 3l4 13 3-2c4-2 8 0 9 4l2 12c1 8-4 14-12 15-6 1-11-1-14-6l-8-11c-2-4 2-8 6-5l4 4-7-22C-6 3-3 1 0 0z" fill="#fff8e6" stroke="#3b2417" stroke-width="2" stroke-linejoin="round"/>';
const hd = (c, x, y) => '<g transform="translate('+x+' '+y+')"><g class="hd '+c+'">'+HD+'</g></g>';
const star = (x, y, c) => '<path class="'+(c||'')+'" transform="translate('+x+' '+y+')" d="M0-10l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#e0a02c"/>';
const cd = (x, y, w, h, t, c) => '<g class="'+(c||'')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="#fffaf0" stroke="#b98a34" stroke-width="1.6"/>'+(t ? '<text x="'+(x+w/2)+'" y="'+(y+h/2+5)+'">'+t+'</text>' : '')+'</g>';
const rg = (x, y, r, c) => '<g transform="translate('+x+' '+y+')"><circle class="'+(c||'')+'" r="'+r+'" fill="#24325f22" stroke="#c8922e" stroke-width="5"/></g>';
const dots = (n, x0, x1, y0, y1, s) => { const r = K.rng(s); let h = ''; for (let i=0;i<n;i++){ const x = x0+(x1-x0)*i/(n-1); h += '<circle style="animation-delay:'+(i/n*1.9).toFixed(2)+'s" class="dt" cx="'+x.toFixed(0)+'" cy="'+(y0+r()*(y1-y0)).toFixed(0)+'" r="3.4" fill="#fff" stroke="#b9a77c"/>'; } return h; };
const bar = (x, y, w, c) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="9" rx="4.5" fill="#24325f" class="'+(c||'')+'"/>';
const DEMO = {
  move:() => star(222,46,'tw')+'<g class="mvA">'+rg(78,66,27)+hd('',88,74)+'</g>',
  turn:() => rg(118,56,34)+'<circle class="fA" cx="118" cy="56" r="13" fill="#e9b949"/><path class="fB" d="M124 43a14 14 0 1 0 6 21 16 16 0 0 1-6-21z" fill="#5a6cae"/>'+cd(188,36,48,40,'⟳','pr')+hd('tp',214,62),
  place:() => '<rect x="182" y="26" width="92" height="42" rx="7" fill="none" stroke="#24325f" stroke-width="2" stroke-dasharray="5 4"/><text x="228" y="20" class="s">置く場所</text><g class="mvB">'+cd(26,66,76,34,'札')+hd('',72,88)+'</g>',
  rub:() => dots(17,50,200,34,84,4)+'<path d="M226 58h50q-2 34-25 34t-25-34z" fill="#b5653a"/><ellipse class="gr" cx="251" cy="59" rx="22" ry="6" fill="#fff"/>'+hd('rb',52,52),
  tap:() => cd(104,34,92,40,'タップ','pr')+hd('tp',154,58),
  cand:() => cd(48,22,86,72,'','')+'<circle cx="91" cy="50" r="13" fill="#d9a27a"/><path d="M68 90q23-34 46 0" fill="#3d5190"/><g class="fB">'+rg(91,54,30)+'</g>'+cd(166,40,92,36,'のぞく','pr')+hd('tp',214,62),
  run:() => '<g class="mvC">'+cd(20,42,54,32,'話')+'</g>'+cd(170,10,104,28,'みんなに')+cd(170,46,104,28,'長に','pr')+cd(170,82,104,28,'モーセが')+hd('tp',236,64),
  cmp:() => cd(58,14,184,26,'同じことば')+cd(58,48,184,26,'','hiL')+'<text class="fA" x="150" y="66">一つめ</text><text class="fB" x="150" y="66">二つめ</text>'+cd(58,82,184,26,'同じことば')+hd('tp',206,64),
  year:() => rg(150,60,42)+'<text x="150" y="66">年</text><g transform="translate(150 60)"><g class="sp"><g transform="translate(0 -42)">'+HD+'</g></g></g>',
  grid:() => cd(74,20,70,40,'')+cd(152,20,70,40,'○')+cd(74,66,70,40,'○')+cd(152,66,70,40,'×')+'<text class="fA" x="109" y="46">○</text><text class="fB" x="109" y="46">×</text>'+hd('tp',116,46),
  align:() => '<g transform="translate(130 60)"><circle r="48" fill="#f3e2b8" stroke="#8a5a2b"/><g class="tn1"><path d="M-48 0A48 48 0 0 1 48 0" fill="#b9cbe6" stroke="#8a5a2b"/></g><g class="tn2"><circle r="30" fill="#f3e2b8" stroke="#8a5a2b"/><path d="M-30 0A30 30 0 0 1 30 0" fill="#b9cbe6"/></g><circle r="13" fill="#f3e2b8" stroke="#8a5a2b"/><path d="M-13 0A13 13 0 0 1 13 0" fill="#b9cbe6"/></g>'+hd('tp',160,84),
  pick:() => [0,1,2,3,4,5].map(i => cd(24+i*43,32,37,52,'',[0,2,3].includes(i)?'pk p'+[0,2,3].indexOf(i):'')+([0,2,3].includes(i)?'<text class="pn p'+[0,2,3].indexOf(i)+'" x="'+(42+i*43)+'" y="64">'+([0,2,3].indexOf(i)+1)+'</text>':'')).join(''),
  order:() => '<g class="swA">'+cd(62,30,50,60,'1')+'</g>'+cd(126,30,50,60,'2')+'<g class="swB">'+cd(190,30,50,60,'3')+'</g>',
  thread:() => cd(44,30,50,60,'')+cd(206,30,50,60,'')+'<path class="ln" pathLength="1" d="M94 62Q150 92 206 62" fill="none" stroke="#a8442f" stroke-width="3.5"/>'+hd('th',94,62),
  hold:() => '<circle cx="150" cy="58" r="34" fill="#24325f"/><circle class="fl" pathLength="1" transform="rotate(-90 150 58)" cx="150" cy="58" r="41" fill="none" stroke="#e0a02c" stroke-width="7"/><text x="150" y="52" fill="#fff" class="w">押す</text>'+hd('hl',156,64),
  two:() => '<rect x="42" y="40" width="96" height="48" rx="12" fill="#24325f"/><rect x="162" y="40" width="96" height="48" rx="12" fill="#24325f"/><text x="90" y="34" class="s">左</text><text x="210" y="34" class="s">右</text>'+hd('hl',84,62)+hd('hl',204,62),
  horn:() => '<text x="50" y="38">長く</text>'+bar(84,29,150,'g1')+'<text x="50" y="86">短く</text>'+bar(84,77,30,'g2')+bar(124,77,30,'g3'),
  glyph:() => [0,1,2].map(i => cd(48+i*74,26,58,58,'','pk p'+i)+'<g transform="translate('+(77+i*74)+' 55)" fill="none" stroke="#24325f" stroke-width="3">'+['<path d="M-16 4l8-8 8 8 8-8 8 8"/>','<path d="M-14 12L0-14 14 12z"/>','<path d="M0-14l14 14L0 14-14 0z"/>'][i]+'</g>').join('')+'<text x="150" y="106" class="s">三つそろうと、とまる</text>',
  camp:() => '<path d="M150 88l44-56 44 56z" fill="#6b4a5e"/><path d="M182 88l12-24 12 24z" fill="#ffc070"/><g class="mvD"><path d="M42 62h34q-2 30-17 30T42 62z" fill="#b5653a" stroke="#5a2f18"/>'+hd('',62,80)+'</g>',
  wrong:() => '<rect x="26" y="34" width="248" height="40" rx="6" fill="#fffaf0" stroke="#b98a34"/><text x="78" y="60">朝、露が</text><rect class="hiL" x="120" y="40" width="72" height="28" rx="5" fill="#f4c6b8"/><text x="156" y="60">ちがう所</text><text x="232" y="60">あった。</text>'+hd('tp',160,62)
};
K.demo = id => el('div', {class:'demo', 'aria-hidden':'true', html:'<svg viewBox="0 0 300 120">'+(DEMO[id]||DEMO.tap)()+'</svg>'});

/* ---------- その場の「？」 ---------- */
const tut = () => (K.S.tut = K.S.tut || {how:{}});
K.howNow = null; K.noTut = !!window.__noTut;   // 自動の試験の時だけ、案内を出さない
/* 場面が、いまの遊び方を知らせる。はじめての操作なら、一度だけ自分から出す */
K.how = function(id){
  if (K.inTut || !G.how[id]) return; K.howNow = id; const S = tut(), h = G.how[id]; S.how = S.how || {};
  if (!h.a || S.how[id] || K.T || K.noTut || (K.here && K.S.cards[K.here] && id!=='pick' && id!=='tell')) return;
  S.how[id] = 1; K.save(); const s = K.cur; setTimeout(() => { if (s===K.cur && s.isConnected && K.howNow===id && !K.app().querySelector('.modal')) card(id, true); }, K.fast ? 0 : 260);
};
function card(id, first){ const h = G.how[id]; K.modal((sh, close) => { sh.classList.add('howc');
  sh.append(el('h2', {html:(first ? '<small>はじめての遊び方</small>' : '<small>この場面の遊び方</small>')+h.t}), K.demo(h.d), el('ol', {class:'howl'}, h.l.map(t => el('li', {text:t}))), el('div', {class:'cooktip'}, el('img', {src:K.A('cook_calm'), alt:'クック'}), el('p', {text:'「'+h.c+'」'})));
  const b = el('div', {class:'btns'}); b.append(K.btn(first ? 'やってみる' : '場面にもどる', close, 'warm', 'howok')); if (!first) b.append(K.btn('遊び方と解説', () => { close(); K.guide(0); }, 'sub', 'howmore')); sh.append(b); }); }
K.howOpen = () => K.howNow ? card(K.howNow) : K.guide(0);

/* ---------- 手ならい ---------- */
K.tutAsk = function(go){ K.modal((sh, close) => { sh.classList.add('howc'); sh.append(el('div', {class:'dcv'}, el('img', {src:K.A('cook_hello'), alt:'クック'})), el('h2', {text:T.ask}), el('p', {text:T.askT}), el('div', {class:'btns col'}, K.btn(T.yes, () => { close(); K.tut(go); }, 'warm wide', 'tutyes'), K.btn(T.no, () => { tut().no = 1; K.save(); close(); go(); }, 'sub wide', 'tutno'))); }); };
K.start = () => (tut().done || tut().no || K.S.intro || K.noTut) ? K.prologue() : K.tutAsk(K.prologue);

K.tut = async function(go){
  K.runId++; K.leaveT(); K.here = null; K.inTut = true; const my = K.runId, live = () => my===K.runId, story = !!go; const out = () => { K.inTut = false; (story ? K.title : K.modes)(); };
  const N = T.steps.length+1, top = (i, t) => ({title:t||T.t, sub:i==null ? '創作の練習帳' : (T.t+'　'+(i+1)+' / '+N), back:out, how:false});
  const fin = r => { K.inTut = false; tut().done = 1; ['search','place'].forEach(x => { tut().how[x] = 1; }); K.save(); r(); };
  K.screen({bg:'bg_fire', fx:['stars','fire'], bgm:'bgm_fire', top:top()}); await K.say(T.intro); if (!live()) return;
  for (let i=0;i<T.steps.length;i++){ const st = T.steps[i];
    const s = K.screen({cls:'tutr', bg:['bg_title','bg_dawn','bg_tents','bg_manna','bg_camp'][i], fx:[ 'stars','dust','dust','dew','fire'][i], veil:'soft', bgm:'bgm_fire', top:top(i, st.t)}), pic = el('div', {class:'grow', style:'position:relative;min-height:'+(st.id==='place' ? '6vh' : '38vh')}), sh = el('div', {class:'sheet', style:'max-height:'+(st.id==='place' ? '88%' : '56%')}); s.layer.append(pic, sh); s.pic = pic; s.sh = sh;
    sh.append(prog(i, N), el('h2', {text:st.t}), el('p', {class:'lead', text:st.d})); const zone = el('div'); sh.append(zone); let skipR; const skipP = new Promise(r => { skipR = r; }), sk = K.btn(T.skip, () => skipR('skip'), 'sub wide', 'tutskip');
    s.sh = zone; const p = STEP[st.id](s, zone); sh.append(sk); const r = await Promise.race([p, skipP]); if (!live()) return; sk.remove(); s.pic.querySelectorAll('.ghosth').forEach(n => n.remove());
    if (r!=='skip'){ K.audio.sfx('ok'); K.burst && K.burst(s.layer, 50, 34, 14); zone.innerHTML = ''; zone.append(tip(st.ok, 'cook_joy')); await K.wait(zone, i<T.steps.length-1 ? 'つぎの練習へ' : 'さいごの練習へ', 'warm'); if (!live()) return; } }
  /* しるしの見分け */
  const M = T.mark, s = K.screen({cls:'tutr', bg:'bg_fire', fx:['stars','fire'], veil:'soft', bgm:'bgm_fire', top:top(N-1, M.t)}), sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:90%'}); s.layer.append(sh); sh.append(prog(N-1, N), el('h2', {text:M.t}), el('p', {class:'lead', text:M.d}));
  const P = K.placer({seed:3, chips:M.chips, targets:[{id:'q', label:K.bdh('honbun'), accept:['q']},{id:'y', label:K.bdh('yoshi'), accept:['y']},{id:'s', label:K.bdh('sou','創作'), accept:['s']}], hint:() => M.hint}); sh.append(P.node); await P.done; if (!live()) return;
  sh.append(tip(M.ok, 'cook_brush')); await K.wait(sh, '練習をおえる', 'warm'); if (!live()) return;
  K.screen({bg:'bg_fire', fx:['stars','fire'], bgm:'bgm_fire', top:top()}); await K.say(story ? T.end : [T.end[0], {w:'cook', f:'calm', t:T.endBack}]); if (!live()) return; fin(story ? go : K.modes);
};
const prog = (i, n) => el('div', {class:'tdots', role:'img', 'aria-label':(i+1)+' / '+n}, Array.from({length:n}, (_, j) => el('i', {class:j<i?'ok':j===i?'on':''})));
const tip = (t, im) => el('div', {class:'cooktip'}, el('img', {src:K.A(im||'cook_calm'), alt:'クック'}), el('p', {text:'「'+t+'」'}));
/* 手本の指: さわるまで、動いて見せる */
function ghost(host, x0, y0, x1, y1){ const g = el('div', {class:'ghosth', 'aria-hidden':'true', style:'--x0:'+x0+'%;--y0:'+y0+'%;--x1:'+x1+'%;--y1:'+y1+'%', html:'<svg viewBox="-10 -4 40 52">'+HD+'</svg>'}); host.append(g); host.addEventListener('pointerdown', () => g.remove(), {once:true, capture:true}); return g; }
const STEP = {
  ring:s => { const p = K.search(s, {clues:[{id:'s', t:0, x:76, y:34, ic:'star', n:T.ringClue.n, k:'sou', x1:T.ringClue.x}], x:27, y:62, next:'できた', first:'光っているところが、見えますか。'}); ghost(s.pic, 27, 62, 76, 34); return p; },
  turn:s => K.search(s, {times:[{label:'夜'},{label:'朝'}], bf:['brightness(.5) hue-rotate(200deg)','brightness(1.5)'], clues:[{id:'f', t:1, x:60, y:56, ic:'plant', n:T.turnClue.n, k:'sou', x1:T.turnClue.x}], x:36, y:40, next:'できた', first:'いまは夜。右の ⟳ を押してみましょう。'}),
  place:(s, z) => { const P = K.placer({seed:7, chips:T.chips, targets:T.slots, hint:() => T.placeHint}); z.append(P.node); return P.done; },
  rub:(s, z) => new Promise(res => { const f = el('div', {class:'mfield'}), r = K.rng(8), gs = []; let got = 0, down = false; for (let i=0;i<34;i++){ const n = el('i', {style:'left:'+(6+r()*88)+'%;top:'+(34+r()*60)+'%'}); f.append(n); gs.push(n); } s.pic.append(f); ghost(s.pic, 20, 60, 78, 72);
    const m = el('div', {class:'omer', role:'status'}, el('div', {class:'bar'}, el('i')), el('span', {text:'器は、からっぽ'})); z.append(m); const add = n => { if (n._g || got>=20) return; n._g = 1; n.classList.add('go'); got++; m.querySelector('i').style.width = (got/20*100)+'%'; m.querySelector('span').textContent = got>=20 ? 'いっぱいになった' : '集まってきた'; if (got===20) setTimeout(res, K.fast?5:500); };
    const rub = e => { let any = false; gs.forEach(n => { if (n._g) return; const b = n.getBoundingClientRect(); if (Math.hypot(b.left+b.width/2-e.clientX, b.top+b.height/2-e.clientY)<32){ add(n); any = true; } }); if (any && Math.random()<.5) K.audio.sfx('sand'); };
    f.addEventListener('pointerdown', e => { down = true; rub(e); }); f.addEventListener('pointermove', e => { if (down) rub(e); }); const up = () => { down = false; if (!f.isConnected) window.removeEventListener('pointerup', up); }; window.addEventListener('pointerup', up);
    const b = K.btn('＋ すくう', () => { gs.filter(n => !n._g).slice(0,7).forEach(add); K.audio.sfx('sand'); }, 'sub wide', 'tutscoop'); b.dataset.bot = 'scoop'; z.append(el('p', {class:'small center', text:'なでる代わりに、ボタンでも集められます。'}), b); }),
  hold:(s, z) => new Promise(res => { const fl = el('div', {class:'tflame'}, el('i'), el('span', {html:K.ic('fire','l')})); s.pic.append(fl); let v = 0, on = false, fin = false, last = performance.now(); const b = el('button', {class:'btn warm wide holdt', 'data-act':'tuthold', html:K.ic('fire','i')+T.holdB}); z.append(b);
    let t0 = 0; const dn = e => { on = true; t0 = performance.now(); b.classList.add('dn'); try { e.pointerId!=null && b.setPointerCapture(e.pointerId); } catch(_){} }, up = () => { on = false; b.classList.remove('dn'); }; b.addEventListener('pointerdown', dn); ['pointerup','pointercancel','lostpointercapture'].forEach(t => b.addEventListener(t, up)); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key===' '||e.key==='Enter'){ e.preventDefault(); dn(e); } }); b.addEventListener('keyup', up); b.addEventListener('blur', up); b.dataset.bot = 'tuthold'; b.addEventListener('click', () => { if (performance.now()-t0 < 300) v = Math.min(.99, v+.14); if (K.fast){ v = .99; on = true; } });
    (function f(now){ if (!fl.isConnected || fin) return; now = now||performance.now(); const dt = Math.min(.05, (now-last)/1000); last = now; v = K.clamp(v+(on ? .5 : -.16)*dt, 0, 1); fl.style.setProperty('--v', v.toFixed(3)); if (v>=1){ fin = true; setTimeout(res, K.fast?5:350); return; } requestAnimationFrame(f); })(); })
};

/* ---------- はじめて地図を見た時の案内 ---------- */
K.mapTour = function(s){ if (K.T || K.noTut || K.inTut || tut().map || Object.keys(K.S.cards).length) return; tut().map = 1; K.save(); let i = -1; const hole = el('div', {class:'thole'}), b = el('div', {class:'tbub'}), tap = el('button', {class:'tapall', 'data-act':'next', 'aria-label':'つぎへ'}), w = el('div', {class:'ttour', role:'dialog', 'aria-label':'地図の見方'}, hole, b, tap);
  const next = () => { K.audio.sfx('tap'); i++; if (i>=T.map.length){ w.remove(); return; } const q = s.querySelector(T.map[i][0]); if (!q){ next(); return; } const hb = s.querySelector('.hubbody'); if (hb.contains(q)) hb.scrollTop += q.getBoundingClientRect().top - hb.getBoundingClientRect().top - hb.clientHeight*.68; const a = s.getBoundingClientRect(), r = q.getBoundingClientRect(), p = 7; hole.style.cssText = 'left:'+(r.left-a.left-p)+'px;top:'+(r.top-a.top-p)+'px;width:'+(r.width+2*p)+'px;height:'+(r.height+2*p)+'px;border-radius:'+(r.width>200 ? 14 : 60)+'px';
      b.innerHTML = ''; b.append(el('img', {src:K.A('cook_think'), alt:''}), el('div', {}, el('p', {text:T.map[i][1]}), el('small', {text:(i+1)+' / '+T.map.length+'　▼ タップ'}))); const low = (r.top+r.bottom)/2-a.top > a.height*.5; b.style.top = low ? '' : (r.bottom-a.top+22)+'px'; b.style.bottom = low ? (a.bottom-r.top+22)+'px' : ''; };
  tap.onclick = next; setTimeout(() => { if (!s.isConnected) return; s.append(w); next(); }, K.fast ? 0 : 900); };

/* ---------- 遊び方と解説(手引き) ---------- */
const TABS = ['遊び方','地点ごと','四十年','人とことば','困った時'];
K.guide = function(tab, sub){ K.modal((sh, close) => { sh.classList.add('guide'); const tabs = el('div', {class:'tabs gtabs', role:'tablist'}), body = el('div', {role:'tabpanel'}); sh.append(el('h2', {text:'遊び方と解説'}), tabs, body);
  TABS.forEach((t, i) => tabs.append(el('button', {role:'tab', 'data-act':'gt'+i, text:t, onclick:() => { K.audio.sfx('tap'); show(i); }})));
  function show(i, o){ [...tabs.children].forEach((b, j) => { b.classList.toggle('on', i===j); b.setAttribute('aria-selected', String(i===j)); }); body.innerHTML = ''; PAGE[i](body, close, o); sh.scrollTop = 0; tabs.scrollLeft = tabs.children[i].offsetLeft - tabs.clientWidth/2 + tabs.children[i].offsetWidth/2; }
  show(tab||0, sub); }); };
const H = (b, t) => b.append(el('h3', {class:'gh', text:t}));
const fold = (t, kids, open) => { const d = el('details', {class:'look gfold'}, el('summary', {html:t})); kids.forEach(k => k && d.append(k)); if (open) d.open = true; return d; };
const plc = r => r ? el('div', {class:'small', text:'📖 '+D.refs[r].b}) : null;
const refd = r => r ? el('details', {class:'gref'}, el('summary', {text:'📖 '+D.refs[r].b}), el('p', {}, K.bd('yoshi'), D.refs[r].y)) : null;
const free = () => !K.T && !!K.cur && /title|modesr|hubs/.test(K.cur.className);   // 遊びの途中では、画面を切りかえるボタンを出さない
const PAGE = [
  (b, close) => { H(b, '旅のながれ'); b.append(el('ol', {class:'gflow'}, G.flow.map((f, i) => el('li', {}, el('img', {src:K.A(f[0]), alt:''}), el('div', {}, el('b', {text:(i+1)+'. '+f[1]}), el('p', {text:f[2]}))))));
    if (free()) b.append(K.btn('手ならいをする(約2分)', () => { close(); K.tut(K.S.intro ? null : K.prologue); }, 'warm wide', 'gtut'));
    H(b, '手の動かし方'); [['move','輪で、のぞく',T.steps[0].d],['turn','輪を、回す',T.steps[1].d],['place','札を、置く',T.steps[2].d],['rub','なでて、集める',T.steps[3].d],['hold','押しつづける',T.steps[4].d]].forEach((r, i) => b.append(fold(r[1], [K.demo(r[0]), el('p', {text:r[2]})], i===0)));
    b.append(el('p', {class:'small', text:'指で動かす遊びの多くは、ボタンやキーボードでも進められます。速さをくらべるものはありません。'}));
    H(b, '画面のしるし'); [['honbun','新改訳2017の本文をそのまま引いたところ'],['yoshi','聖書の箇所を、ゲームのことばでまとめたもの'],['kai','注解などにもとづく読み方。ほかの読み方もあります'],['teki','いまの奉仕に当てはめて考える問い'],['sou','クックや子どもたちなど、ゲームが作ったもの'],['sui','暮らしや地理についての推定']].forEach(r => b.append(el('p', {class:'gbd'}, K.bd(r[0]), r[1])));
    H(b, '時間と人数でえらぶ'); b.append(el('table', {class:'tbl gtbl'}, G.use.map(r => el('tr', {}, el('th', {text:r[0]}), el('td', {text:r[1]})))));
    H(b, '続けて遊ぶと、増えていくもの'); G.keep.forEach(k => b.append(el('div', {class:'gkeep'}, el('img', {src:K.A(k[0]), alt:''}), el('div', {}, el('b', {text:k[1]}), el('p', {text:k[2]}))))); b.append(el('p', {class:'small', text:'どれも遊びの思い出で、信仰を量るものではありません。何日休んでも、減りません。'})); },
  (b, close, o) => { b.append(el('p', {class:'lead', text:'地点ごとの遊び方と、聖書の解説です。遊ぶ前に読むと先が分かるので、気になる人は、たどってからどうぞ。'}));
    ORD.forEach(id => { const C = D.cards[id], P = G.play[id], F = G.fact[id], done = K.S.cards[id] || K.T; b.append(fold('<img src="'+K.A(C.img)+'" alt=""><span><b>'+C.place+'</b><small>'+C.ref+(done?'':'　(まだ)')+'</small></span>', [
      el('h4', {text:'遊び方'}), el('ol', {class:'howl'}, P.slice(0,-1).map(t => el('li', {text:t}))), fold('考え方のこつ', [el('p', {text:P[P.length-1]})]),
      el('h4', {text:'この場面の前とあと'}), el('p', {text:D.study[id].ctx}),
      el('h4', {text:'聖書に書かれていること'}), el('ul', {class:'gul'}, F[0].map(t => el('li', {text:t}))), el('h4', {text:'ゲームが作ったこと'}), el('ul', {class:'gul mk'}, F[1].map(t => el('li', {text:t}))),
      K.note('kai', D.tx[id].kai || D.tx.B.kai), K.note('kai', '福音とのつながり: '+D.study[id].gos), K.note('teki', D.tx[id].teki),
      free() ? K.btn('聖書と照らす(研究)', () => { close(); K.study(id); }, 'sub wide', 'gstudy') : null], o===id)); });
    H(b, '寄り道'); ['cloud','hill','horn'].forEach(id => { const X = D.tx.side[id]; b.append(fold('<img src="'+K.A({cloud:'tl_map',hill:'tl_cairn',horn:'tl_horn'}[id])+'" alt=""><span><b>'+X.t+'</b><small>'+X.ref+'</small></span>', [el('h4', {text:'遊び方'}), el('ol', {class:'howl'}, G.how[id].l.map(t => el('li', {text:t}))), K.note('kai', X.kai), K.note('teki', X.teki)])); });
    H(b, '焚き火の語り'); b.append(el('ol', {class:'howl'}, ['pick','order','tell','quest'].map(k => el('li', {}, el('b', {text:G.how[k].t+' '}), G.how[k].l.join(''))))); },
  b => { b.append(el('p', {class:'lead', text:G.about}), el('ol', {class:'gtime'}, G.time.map(t => el('li', {class:t[3]?'pl':''}, el('small', {text:t[0]}), el('b', {text:t[1]}), refd(t[2]), t[3] ? el('span', {class:'gtag', text:'地点「'+D.cards[t[3]].place+'」'}) : null))), el('p', {class:'small'}, K.bd('sui','年代'), G.timeN));
    H(b, 'よくある疑問'); G.faq.forEach(f => b.append(fold(f[0], [el('p', {}, K.bd(f[1]), f[2]), refd(f[3])]))); b.append(el('p', {class:'small', text:G.src})); },
  b => { H(b, '出てくる人'); G.who.forEach(w => b.append(el('div', {class:'gwho'}, el('i', {html:K.ic(w[1],'m')}), el('div', {}, el('b', {text:w[0]}), el('p', {}, w[3] ? null : K.bd('sou'), w[2]), refd(w[3]))))); H(b, 'ことば'); G.word.forEach(w => b.append(el('div', {class:'gword'}, el('b', {text:w[0]}), el('p', {text:w[1]}), refd(w[2])))); },
  (b, close) => { G.trouble.forEach((t, i) => b.append(fold(t[0], [el('p', {text:t[1]})], i===0))); b.append(el('div', {class:'btns'}, K.btn('設定をひらく', () => { close(); K.settings(); }, 'sub', 'gset'), K.btn('相談先', () => { close(); K.help(); }, 'sub', 'ghelp'))); }
];
})();

/* ==== 30_finale.js ==== */
/* 最終章: 六枚から三枚をえらび、順番を決め、子どもたちに語る(20組×6順=120通り)。
   台本は 11_finale_data.js、せりふは 14_text_finale.js。ここは進行と操作だけ。 */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data;
const X = () => D.tx.fin;
const ALL = 'ABCDEF'.split('');
const KIDN = {haru:'ハル', mio:'ミオ', yui:'ユイ'};
function scr(o){ return K.screen(Object.assign({bg:'bg_fire', fx:['stars','fire'], bgm:'bgm_fire'}, o)); }

/* 入口。o.back=もどる先 o.after=おわったあと */
K.finale = async function(o){
  o = o || {}; K.runId++; const my = K.runId, live = () => my===K.runId;
  const back = o.back || K.map, S = K.S;
  let f = S.fin;
  if (o.preset) f = S.fin = {step:'order', sel:o.preset.split(''), ord:o.preset, i:0, fr:{}, sup:null, pre:1};
  if (f && f.step && !f.pre){
    const go = await new Promise(r => { const s = scr({top:{title:'焚き火のそばで', back}}); const sh = el('div', {class:'sheet', style:'margin-top:auto'});
      sh.append(el('h2', {text:X().resume}), el('p', {class:'lead', text:'「'+(f.ord||f.sel.join('')).split('').map(c => D.cards[c].n).join(' → ')+'」'}), el('div', {class:'btns'}, K.btn('つづきから語る', () => r(true), 'warm', 'finresume'), K.btn('はじめからえらぶ', () => r(false), 'sub', 'finnew'))); s.layer.append(sh); });
    if (!live()) return; if (!go) f = null;
  } else if (!(f && f.pre)) f = null;
  if (f) delete f.pre;
  if (!f){
    f = S.fin = {step:'', sel:[], ord:'', i:0, fr:{}, sup:null};
    scr({top:{title:'焚き火のそばで', sub:'物語上の創作', back}});
    await K.say(K.T ? X().introT : S.tells.length ? X().introN : X().intro1); if (!live()) return;
    f.step = 'pick'; K.save();
  }
  while (f.step!=='end'){
    if (f.step==='pick') await pick(f, back, live);
    else if (f.step==='order') await order(f, back, live);
    else if (f.step==='tell') await tell(f, back, live);
    else if (f.step==='q') await question(f, back, live);
    else if (f.step==='last') await lastPage(f, back, live);
    if (!live()) return; K.save();
  }
  /* 記録 */
  const newStar = !S.told[f.ord], firstTell = !Object.keys(S.told).length;
  S.told[f.ord] = (S.told[f.ord]||0)+1; S.tells.push({o:f.ord, s:f.sup||null, l:S.lastPage}); if (S.tells.length>40) S.tells.shift();
  const done = {ord:f.ord, sup:f.sup, star:newStar, first:firstTell}; S.fin = null; K.save(); K.track('end');
  ending(done, o, back);
};

/* 1. 三枚をえらぶ */
function pick(f, back, live){ return new Promise(res => {
  const s = scr({top:{title:X().pickTitle, sub:'焚き火の語り', back}, veil:'soft'});
  const sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:88%'}); s.layer.append(sh);
  sh.append(el('p', {class:'lead', text:X().pickLead})); K.how('pick');
  const g = el('div', {class:'cards six'}), info = el('div', {class:'note', 'aria-live':'polite', style:'min-height:4.6rem'}); sh.append(g, info);
  const ok = K.btn('この三枚で語る', () => { f.ord = f.sel.join(''); f.step = 'order'; res(); }, 'wide warm', 'pickok'); sh.append(ok);
  const nodes = {};
  ALL.forEach(id => { const n = nodes[id] = K.cardNode(id, {tag:'button'}); n.setAttribute('aria-pressed', 'false'); n.onclick = () => {
      const i = f.sel.indexOf(id);
      if (i>=0) f.sel.splice(i,1); else if (f.sel.length>=3){ K.toast(X().pickFull); show(id); return; } else f.sel.push(id);
      K.audio.sfx(i>=0?'pick':'place'); K.save(); show(id); upd(); }; g.append(n); });
  function show(id){ const C = D.cards[id]; info.innerHTML = ''; info.append(el('b', {text:C.n+' ― '+C.key}), el('br'), el('span', {class:'small', text:'📖 '+C.ref})); }
  function upd(){ ALL.forEach(id => { const n = nodes[id], i = f.sel.indexOf(id); n.classList.toggle('sel', i>=0); n.setAttribute('aria-pressed', String(i>=0)); const b = n.querySelector('.no'); if (b) b.remove(); if (i>=0) n.append(el('span', {class:'no', text:String(i+1)})); }); ok.disabled = f.sel.length!==3; ok.innerHTML = f.sel.length===3 ? 'この三枚で語る' : 'あと '+(3-f.sel.length)+' 枚'; }
  info.append('絵札をタップすると、その記憶のことばが出ます。'); upd();
}); }

/* 2. 順番を決める(入れかえると、語り出しと結びがその場で変わる) */
function order(f, back){ return new Promise(res => {
  const s = scr({top:{title:X().orderTitle, sub:'焚き火の語り', back}, veil:'soft'});
  const sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:90%'}); s.layer.append(sh);
  sh.append(el('p', {class:'lead', text:X().orderLead})); K.how('order');
  const row = el('div', {class:'cards ordrow'}), out = el('div'); sh.append(row, el('div', {class:'small center', text:'札を二枚タップすると入れかわります(つまんで重ねても入れかわります)。'}), out);
  let sel = null;
  function swap(a, b){ if (a===b) return; const t = f.ord.split(''); const x = t[a]; t[a] = t[b]; t[b] = x; f.ord = t.join(''); f.sel = t; K.audio.sfx('place'); K.save(); sel = null; draw(); }
  function draw(){
    row.innerHTML = ''; f.ord.split('').forEach((id, i) => {
      const n = K.cardNode(id, {tag:'button', cls:sel===i?'sel':''}); n.append(el('span', {class:'no', text:String(i+1)})); n.dataset.i = i;
      n.onclick = () => { if (n._d){ n._d = false; return; } if (sel===null){ sel = i; K.audio.sfx('pick'); draw(); } else if (sel===i){ sel = null; draw(); } else swap(sel, i); };
      n.addEventListener('pointerdown', e => { const x0 = e.clientX, y0 = e.clientY; let mv = false;
        const m = ev => { if (!mv && Math.hypot(ev.clientX-x0, ev.clientY-y0)>10) mv = true; if (mv){ n.style.transform = 'translate('+(ev.clientX-x0)+'px,'+(ev.clientY-y0)+'px) scale(1.06)'; n.style.zIndex = 9; } };
        const u = ev => { window.removeEventListener('pointermove', m); window.removeEventListener('pointerup', u); window.removeEventListener('pointercancel', u); if (!mv) return; n._d = true; setTimeout(() => { n._d = false; }, 80);
          n.style.transform = ''; n.style.zIndex = ''; const t = [...row.children].findIndex((c, j) => { if (j===i) return false; const r = c.getBoundingClientRect(); return ev.clientX>r.left && ev.clientX<r.right && ev.clientY>r.top-20 && ev.clientY<r.bottom+20; }); if (t>=0) swap(i, t); };
        window.addEventListener('pointermove', m); window.addEventListener('pointerup', u); window.addEventListener('pointercancel', u); });
      row.append(n); });
    const T = D.telling(f.ord), z = f.ord[2]; out.innerHTML = '';
    out.append(el('div', {class:'jpage'}, el('h3', {text:'語り出し'}), el('p', {text:'「'+T.open+'」'}), el('p', {class:'small', text:KIDN.yui+'「'+D.firstNote[f.ord[0]]+'」'})));
    out.append(el('div', {class:'jpage clo', 'data-close':z}, el('img', {class:'sk', src:K.A(T.closeBg), alt:''}), el('h3', {text:'結びの絵 ― '+D.cards[z].place}), el('p', {text:'「'+T.close+'」'})));
  }
  draw();
  const b = el('div', {class:'btns'}); b.append(K.btn('この順で語る', () => { f.step = 'tell'; f.i = 0; f.fr = {}; res(); }, 'warm', 'orderok'), K.btn('札をえらび直す', () => { f.step = 'pick'; res(); }, 'sub', 'repick')); sh.append(b);
}); }

/* 3. 語る: 立体絵本をひらき、かけらを一つ見せ、次の記憶へ糸でつなぐ */
async function tell(f, back, live){
  const T = D.telling(f.ord), ids = f.ord.split('');
  if (f.i===0){ const s0 = scr({top:{title:'語り出し', sub:'焚き火の語り', back}}); await K.say([{w:'me', t:'「'+T.open+'」'}, {w:'yui', f:'smile', t:'「'+D.firstNote[ids[0]]+'」'}]); if (!live()) return; }
  while (f.i<3){
    const id = ids[f.i], C = D.cards[id], R = D.react[id];
    const s = scr({top:{title:'その'+'一二三'[f.i]+' ― '+C.n, sub:'焚き火の語り', back}, veil:'soft'});
    const sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:92%'}); s.layer.append(sh);
    K.how('tell'); sh.append(popup(C.bg, C.img), el('p', {class:'telltx', text:C.tell}));
    const kids = el('div', {class:'kidrow'}); ['haru','mio','yui'].forEach(k => kids.append(el('img', {src:K.A('kid_'+k+'_'+(R.w===k?R.f:'smile')), alt:KIDN[k], class:R.w===k?'on':''}))); 
    sh.append(kids, el('p', {class:'center kidsay', text:KIDN[R.w]+'「'+R.t+'」'}));
    const got = D.frags[id].filter(x => K.S.frag[x.id] || K.T);
    if (got.length){
      sh.append(el('h3', {text:X().tellPick}));
      const box = el('div'), said = el('div', {class:'note', style:'display:none'});
      await new Promise(r => { let chosen = false;  /* えらんだあとで中断しても、再開した時にえらび直せる */ got.forEach(fr => { const b = el('button', {class:'frag', 'data-act':'showfrag'}, el('i', {class:'med', html:K.ic(K.emoName(fr.ic),'m')}), el('div', {}, el('b', {text:fr.t}), el('span', {text:'📖 '+(fr.ref ? D.refs[fr.ref].b : '暮らしの推定')}))); b.onclick = () => { if (chosen) return; chosen = true; f.fr[id] = fr.id; K.audio.sfx('star'); [...box.children].forEach(c => { if (c!==b) c.remove(); }); b.classList.add('got'); said.style.display = ''; said.innerHTML = K.bdh(fr.k)+'「'+fr.tell+'」'; r(); }; box.append(b); }); sh.append(box, said); });
      if (!live()) return;
    }
    if (f.i<2){
      const L = T.parts[f.i*2+1].link, nx = ids[f.i+1];
      sh.append(el('h3', {text:'次の記憶へつなぐ'})); await thread(sh, id, nx); if (!live()) return;
      sh.append(el('div', {class:'note'}, L.k ? K.bd('kai') : K.bd('sou','つなぎのことば'), '「'+L.t+'」', el('div', {class:'small', text:'📖 '+D.refs[L.r].b})));
      await K.wait(sh, '「'+D.cards[nx].n+'」をひらく', 'warm');
    } else await K.wait(sh, '語りを結ぶ', 'warm');
    if (!live()) return; f.i++; K.save();
  }
  const z = ids[2], s = K.screen({bg:T.closeBg, fx:{A:'sea',B:'dew',C:'dust',D:'sun',E:'water',F:'sun'}[z], bgm:'bgm_fire', top:{title:X().closeLabel, sub:'焚き火の語り', back}});
  await K.say([{w:'me', t:'「'+T.close+'」'}]); if (!live()) return;
  f.step = 'q';
}
function popup(bg, img){ return el('div', {class:'popbook'}, el('div', {class:'pl back', style:'background-image:url('+K.A(bg)+')'}), el('img', {class:'pl it', src:K.A(img), alt:''}), el('div', {class:'floor'})); }
/* 糸でつなぐ: 左の札から右の札へ指をすべらせる(右の札のタップでもつながる) */
function thread(host, a, b){ return new Promise(res => {
  const box = el('div', {class:'thread', 'data-act':'thread'}), A = K.cardNode(a, {cls:'mini'}), B = K.cardNode(b, {cls:'mini', tag:'button'});
  const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); sv.append(p); box.append(sv, A, el('div', {class:'thint', text:'糸を引いて →'}), B); host.append(box);
  let fin = false, down = false;
  const c = n => { const r = n.getBoundingClientRect(), q = box.getBoundingClientRect(); return [r.left-q.left+r.width/2, r.top-q.top+r.height/2]; };
  const line = (x, y) => { const s = c(A); p.setAttribute('d', 'M'+s[0]+' '+s[1]+' Q'+((s[0]+x)/2)+' '+(Math.max(s[1],y)+34)+' '+x+' '+y); };
  const end = () => { if (fin) return; fin = true; const t = c(B); line(t[0], t[1]); box.classList.add('done'); K.audio.sfx('ok'); setTimeout(res, K.fast?5:420); };
  box.addEventListener('pointerdown', e => { if (e.target.closest('.card')===B) return; down = true; try { box.setPointerCapture(e.pointerId); } catch(_){} });
  box.addEventListener('pointermove', e => { if (!down || fin) return; const q = box.getBoundingClientRect(); line(e.clientX-q.left, e.clientY-q.top); const r = B.getBoundingClientRect(); if (e.clientX>r.left && e.clientX<r.right && e.clientY>r.top-15 && e.clientY<r.bottom+15) end(); });
  box.addEventListener('pointerup', () => { down = false; if (!fin) p.setAttribute('d',''); }); B.onclick = end;
  K.into(box);
}); }

/* 4. 子どもの問い */
async function question(f, back, live){
  const T = D.telling(f.ord), Q = T.q;
  scr({top:{title:X().qTitle, sub:'焚き火の語り', back}});
  await K.say([{w:Q.who, f:'ask', t:'「'+Q.q+'」'}]); if (!live()) return;
  const s = scr({top:{title:X().qTitle, sub:'焚き火の語り', back}, veil:'soft'}), sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:92%'}); s.layer.append(sh);
  sh.append(el('div', {class:'jpage'}, el('img', {class:'qkid', src:K.A('kid_'+Q.who+'_ask'), alt:KIDN[Q.who]}), el('p', {class:'bigq', 'data-q':T.set, text:'「'+Q.q+'」'})));
  sh.append(el('p', {class:'lead', text:X().qLead})); K.how('quest');
  const det = el('details', {class:'look'}, el('summary', {text:'手がかりの聖書箇所を見る'})); Q.look.forEach(r => det.append(K.ref(r, {plain:true}))); sh.append(det);
  sh.append(el('h3', {text:X().qOpen}));
  const row = el('div', {class:'cards'}); sh.append(row); let keepB;
  const c = await new Promise(r => { T.rest.forEach(id => { const n = K.cardNode(id, {tag:'button', cls:'dim'}); n.dataset.act = 'sup'; n.onclick = () => r(id); row.append(n); }); keepB = K.btn(X().qKeep, () => r(null), 'sub wide', 'keepq'); sh.append(keepB); });
  if (!live()) return; f.sup = c;
  if (c){
    K.audio.sfx('page'); K.S.sup = K.S.sup||{}; K.S.sup[T.set+c] = 1; const C = D.cards[c]; sh.innerHTML = '';
    sh.append(el('h2', {text:'語らなかった記憶「'+C.n+'」をひらく'}), popup(C.bg, C.img), el('p', {class:'small', text:'問い: 「'+Q.q+'」'}), el('div', {class:'note'}, K.bd('sou','あなたの答え'), '「'+Q.sup[c]+'」', el('div', {class:'small', text:'📖 '+C.ref})));
    sh.append(el('p', {class:'center kidsay', text:KIDN[Q.who]+X().qAfter[Q.who]}));
    sh.append(el('p', {class:'small', text:'この答えは一例です。あなたなら、子どもの目を見て、どんなことばで話しますか。'})); sh.scrollTop = 0;
    await K.wait(sh, 'つぎへ');
  } else { K.S.kept = K.S.kept||{}; K.S.kept[T.set] = 1; sh.remove(); await K.say([X().qKeepCook]); }
  if (!live()) return; f.step = 'last';
}

/* 5. 最後のページ */
async function lastPage(f, back, live){
  const L = X().last; let s = scr({top:{title:'最後のページ', sub:'物語上の創作', back}});
  await K.say([L.q, L.open]); if (!live()) return;
  s = scr({top:{title:'最後のページ', back}, veil:'soft'}); let sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:90%'}); s.layer.append(sh);
  sh.append(el('p', {text:'「'+L.me1+'」'}), K.ref('dt31_1_6'), el('p', {text:'「'+L.me2+'」'}), K.ref('dt31_7_8', {plain:true}));
  await K.wait(sh, '旅帳のうしろのページへ', 'warm', true); if (!live()) return;
  s = scr({top:{title:'最後のページ', sub:'物語上の創作', back}}); s.layer.append(el('div', {style:'margin:auto .8rem 0'}, el('div', {class:'jpage blank', style:'min-height:5rem;margin:0', text:'(まだ白い)'})));
  await K.say([L.haru, L.cook1, L.cook2]); if (!live()) return;
  s = scr({top:{title:'白いページ', sub:'物語上の創作', back}, veil:'soft'}); sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:92%'}); s.layer.append(sh);
  sh.append(el('p', {class:'lead', text:L.asHaru}), el('h3', {text:L.toWhom}));
  const seg = el('div', {class:'pool'}); sh.append(seg); let to = null, card = null; const ok = K.btn('鉛筆で描く', () => {}, 'wide warm', 'draw'); ok.disabled = true;
  D.toWhom.forEach(w => { const b = el('button', {class:'chip', 'data-act':'to_'+w.id, 'aria-pressed':'false', text:w.t}); b.onclick = () => { to = w; [...seg.children].forEach(x => { x.classList.toggle('sel', x===b); x.setAttribute('aria-pressed', String(x===b)); }); K.audio.sfx('pick'); ok.disabled = !(to&&card); }; seg.append(b); });
  sh.append(el('h3', {text:L.which})); const g = el('div', {class:'cards six'}); sh.append(g, ok);
  ALL.forEach(id => { const n = K.cardNode(id, {tag:'button'}); n.onclick = () => { card = id; [...g.children].forEach(x => x.classList.toggle('sel', x===n)); K.audio.sfx('pick'); ok.disabled = !(to&&card); }; g.append(n); });
  await new Promise(r => { ok.onclick = () => { K.audio.sfx('page'); r(); }; }); if (!live()) return;
  K.S.lastPage = {card, to:to.t}; K.save();
  sh.innerHTML = ''; const C = D.cards[card];
  sh.append(el('div', {class:'last drawn'}, el('img', {src:K.A(C.img), alt:C.n}), el('div', {class:'qq', text:'「'+C.next+'」'}), el('div', {class:'small', text:to.t+'、「'+C.n+'」の話を。'})), el('p', {text:L.drawn}), el('p', {class:'lead', text:f.ord.indexOf(card)>=0 ? L.same : L.diff}));
  await K.wait(sh, '旅帳をとじる', 'warm'); if (!live()) return;
  K.screen({bg:'bg_dawn', fx:'sun', bgm:'bgm_fire', top:{title:'夜明け', back}});
  await K.say([L.cook3, L.end]); if (!live()) return;
  f.step = 'end';
}

/* 6. おわり */
function ending(d, o, back){
  K.runId++; const S = K.S, n = Object.keys(S.told).length;
  const s = K.screen({bg:'bg_dawn', fx:'sun', bgm:'bgm_fire', veil:'soft', top:{title:X().endTitle, back}}), sh = el('div', {class:'sheet full'}); s.layer.append(sh);
  sh.append(el('h2', {text:d.ord.split('').map(c => D.cards[c].n).join(' → ')}));
  const c3 = el('div', {class:'pic3'}); d.ord.split('').forEach(c => c3.append(K.cardNode(c))); sh.append(c3);
  sh.append(el('p', {class:'small', text:'子どもの問い: 「'+D.qs[D.setOf(d.ord)].q+'」'}));
  if (S.lastPage){ const C = D.cards[S.lastPage.card]; sh.append(el('div', {class:'last'}, el('img', {src:K.A(C.img), alt:C.n}), el('div', {class:'qq', text:'「'+C.next+'」'}), el('div', {class:'small', text:S.lastPage.to+'、「'+C.n+'」の話を。'}))); }
  sh.append(el('div', {class:'note'}, K.bd('teki','次の一歩'), X().practice));
  if (!K.T) sh.append(el('button', {class:'sug widec', 'data-act':'tiecord', onclick:() => { K.audio.sfx('tap'); K.cord(); }}, el('img', {src:K.A('tl_cord'), alt:''}), el('span', {}, el('b', {text:'青いひもを結ぶ'}), el('small', {text:'「いつになったら、だれに、何を」を一つだけ決めておく(しなくても大丈夫)'}))));
  if (!K.T){ if (d.star){ K.audio.sfx('gold'); K.burst(s.layer, 50, 40, 22); } sh.append(el('h3', {text:X().endStar+' '+n+' / 120'}), d.star ? el('p', {class:'note', text:'新しい星がともり、旅の織物に金の糸が一本はいりました。'+(d.first ? '石塚に「はじめての語り」の石、宿営に子やぎがやって来ました。' : '')}) : null, K.starMap({mini:1}), el('p', {class:'small', text:X().endStarLead}), K.btn('語りの夜空を見る', () => K.sky(), 'sub wide', 'tosky')); }
  const b = el('div', {class:'btns'});
  if (o.after) b.append(K.btn('つぎへ', () => o.after(d), 'warm', 'finafter'));
  else {
    b.append(K.btn('別の三枚で語る', () => K.finale(), 'warm', 'again'), K.btn('旅の地図へ', () => K.map(), 'sub', 'tomap'), !K.T ? K.btn('今日は、ここまで', () => K.stop(() => K.map()), 'sub', 'stop') : '');
    if (!K.T) b.append(K.btn((S.round+1)+'巡目の旅へ', () => { K.newRound(); K.map(); }, 'sub', 'round2'));
  }
  sh.append(b);
  if (!o.after && !K.T) sh.append(el('p', {class:'small', text:(S.round+1)+'巡目では、場面の中身と子どもたちの問いが少し変わります。絵札・かけら・語りの星は残ります。'}));
}
K.newRound = function(){ const S = K.S; S.round++; ALL.forEach(id => { S.st[id] = {step:0}; }); S.freeAll = true; K.save(); };
})();

/* ==== 40_modes.js ==== */
/* 探索・研究・リーダー研修・語り継ぎ・図鑑。文は 16_text_modes.js */
(function(){
'use strict';
const K = window.K40, el = K.el, D = K.data, ORD = K.ORDER, M = D.tx.modes, ALL = 'ABCDEF'.split('');
const FX = {A:'sea', B:'dew', C:'dust', D:'sun', E:'water', F:'sun'}, SH = {A:18, B:22, C:20, D:14, E:22, F:6};
function pickPlace(title, lead, act, fn, note){ K.runId++; const s = K.screen({bg:'bg_dawn', veil:'soft', fx:'dust', bgm:'bgm_journey', top:{title, back:() => K.modes()}}), sh = el('div', {class:'sheet full'}); s.layer.append(sh); sh.append(el('p', {class:'lead', text:lead}));
  const g = el('div', {class:'grid2'}); ORD.forEach(id => { const C = D.cards[id]; g.append(el('button', {class:'tile pl', 'data-act':act+id, onclick:() => { K.audio.sfx('tap'); fn(id); }}, el('img', {src:K.A(C.bg), alt:''}), el('b', {text:C.place}), el('span', {text:note ? note(id) : C.ref}))); }); sh.append(g); return sh; }

/* ---------- 探索 ---------- */
const lookOf = () => (K.S.look = K.S.look || {});
K.explore = async function(id){
  if (!id){ pickPlace('荒野を調べる', 'どの場所も自由に歩けます。輪でのぞくと、暮らしや土地のこと(推定をふくむ)が分かります。砂の下には「記憶のかけら」が眠っています。', 'ex_', K.explore, i => '見つけたもの '+(D.look[i].filter(l => lookOf()[l.id]).length + D.frags[i].filter(f => f.src==='sand' && K.S.frag[f.id]).length)+' / '+(D.look[i].length+2)); return; }
  K.runId++; K.here = id; const my = K.runId, C = D.cards[id], back = () => K.S.intro && !K.exFromMode ? K.map() : K.explore(), L = D.look[id], got = lookOf();
  const s = K.screen({bg:C.bg, fx:FX[id], shift:SH[id], veil:'soft', bgm:'bgm_journey', top:{title:C.place+'のあたり', sub:'自由に調べる', back, book:!K.T}});
  s.pic = el('div', {class:'grow', style:'position:relative;min-height:42vh'}); s.sh = el('div', {class:'sheet', style:'max-height:56%'}); s.layer.append(s.pic, s.sh);
  const sands = D.frags[id].filter(f => f.src==='sand');
  sands.forEach((f, i) => { const b = el('button', {class:'hot sandp'+(K.S.frag[f.id]?' got':''), 'data-act':'sand'+i, 'aria-label':'砂に埋もれたもの'+(K.S.frag[f.id]?'('+f.t+')':''), style:'left:'+[12,88][i]+'%;top:'+[88,88][i]+'%', text:''}); b.innerHTML = K.S.frag[f.id] ? K.ic(K.emoName(f.ic),'m') : K.ic('rock','m'); b.onclick = () => { K.audio.sfx('sand'); dig(f, id); }; s.pic.append(b); });
  const pre = {}; L.forEach(l => { if (got[l.id]) pre[l.id] = 1; });
  const clues = L.map(l => Object.assign({t:0}, l));
  if (L.every(l => got[l.id])){ s.sh.append(el('h2', {text:'この場所で見つけたもの'})); L.forEach(l => s.sh.append(lookNote(l))); more(s.sh, id, back); return; }
  const p = K.search(s, {how:'explore', label:'時を映す輪', clues, got:{}, y:14, first:'輪でのぞいて、光るものを調べよう。左右のすみの、砂に埋もれたところもさわってみて。', next:'見つけたものを読み返す', onFind:c => { got[c.id] = 1; K.save(); }});
  await p; if (my!==K.runId) return; s.sh.innerHTML = ''; s.sh.append(el('h2', {text:'この場所で見つけたもの'})); L.forEach(l => s.sh.append(lookNote(l))); more(s.sh, id, back);
};
function lookNote(l){ const n = K.note(l.k, ''); n.insertAdjacentHTML('beforeend', '<b>'+K.ic(l.ic,'s')+l.n+'</b><br>'+l.x1+'<div class="small">'+l.src+'</div>'); return n; }
function more(sh, id, back){ const left = D.frags[id].filter(f => f.src==='sand' && !K.S.frag[f.id]).length; sh.append(el('p', {class:'small', text: left ? '砂の下に、まだ '+left+' つ、記憶のかけらがあるようです。' : '砂の下の記憶のかけらも、すべて見つけました。'})); sh.append(el('div', {class:'btns'}, K.btn('べつの場所へ', () => K.explore(), 'warm', 'exother'), K.btn('もどる', back, 'sub', 'exback'))); sh.scrollTop = 0; }
function dig(f, id){ K.modal(async (sh, close) => { sh.append(el('h2', {text:K.S.frag[f.id] ? '記憶のかけら「'+f.t+'」' : '砂に埋もれた、旅帳の切れはし'}));
  const show = () => sh.append(el('div', {class:'note'}, K.bd(f.k), f.x), f.ref ? el('p', {class:'small', text:'📖 '+D.refs[f.ref].b}) : el('p', {class:'small', text:'参考: ビムソン『わかりやすい旧約時代の生活ハンドブック』'}));
  if (K.S.frag[f.id]){ show(); return; }
  await K.scratch(sh, K.A(D.cards[id].bg), {pos:f.pos}); if (!sh.isConnected) return; K.S.frag[f.id] = true; K.save(); K.audio.sfx('star'); sh.querySelector('h2').textContent = '記憶のかけら「'+f.t+'」'; show();
  sh.append(el('p', {class:'small', text:'焚き火で語るとき、このかけらを子どもたちに見せられます。'})); const b = document.querySelector('.sandp[aria-label="砂に埋もれたもの"]'); const all = [...document.querySelectorAll('.sandp')], i = D.frags[id].filter(x => x.src==='sand').indexOf(f); if (all[i]){ all[i].classList.add('got'); all[i].innerHTML = K.ic(K.emoName(f.ic),'m'); } K.wait(sh, '旅帳にはさむ', 'warm').then(close); }); }

/* ---------- 研究 ---------- */
K.study = function(id){
  if (!id){ pickPlace('聖書と照らす', '紙の聖書(新改訳2017など)を手もとに置いて使います。文脈・観察・福音・適用・祈り・次の一歩の順に進みます。', 'st_', K.study); return; }
  K.runId++; const C = D.cards[id], X = D.study[id], S = K.S.study[id] = K.S.study[id] || {ob:{}, memo:''}, s = K.screen({bg:C.bg, veil:'soft', bgm:'bgm_journey', top:{title:C.place+' ― 研究', sub:C.ref, back:() => K.study()}}), sh = el('div', {class:'sheet full'}); s.layer.append(sh);
  const tabs = el('div', {class:'tabs six', role:'tablist'}), body = el('div', {role:'tabpanel'}); sh.append(tabs, body); let cur = 0;
  M.study.forEach((t, i) => tabs.append(el('button', {role:'tab', 'data-act':'tab'+i, text:t, onclick:() => { K.audio.sfx('tap'); show(i); }})));
  function show(i){ cur = i; [...tabs.children].forEach((b, j) => { b.classList.toggle('on', i===j); b.setAttribute('aria-selected', String(i===j)); }); body.innerHTML = '';
    if (i===0){ body.append(el('p', {text:X.ctx}), el('h3', {text:'この場面の箇所'})); C.refs.forEach((r, k) => body.append(K.ref(r, {plain:k<C.refs.length-1}))); }
    if (i===1){ body.append(el('p', {class:'lead', text:'聖書をひらいて、答えを本文の中に見つけたら、印をつけましょう。'})); X.obs.forEach((q, k) => { const c = el('input', {type:'checkbox', id:'ob'+k}); c.checked = !!S.ob[k]; c.onchange = () => { S.ob[k] = c.checked; K.save(); K.audio.sfx('pick'); }; body.append(el('label', {class:'chk', for:'ob'+k}, c, el('span', {text:q}))); });
      const ta = el('textarea', {rows:3, 'aria-label':M.studyMemo, placeholder:'気づいたこと'}); ta.value = S.memo||''; ta.oninput = () => { S.memo = ta.value.slice(0,600); K.save(); }; body.append(el('p', {class:'small', text:M.studyMemo}), ta); }
    if (i===2){ body.append(K.note('kai', X.gos)); X.gr.forEach(r => body.append(K.ref(r, {plain:true}))); }
    if (i===3) X.app.forEach(t => body.append(K.note('teki', t)));
    if (i===4) body.append(el('div', {class:'jpage'}, el('p', {class:'bigq', text:X.pray})), el('p', {class:'small'}, K.bd('sou','祈りの例'), 'このゲームが作ったことばです。自分のことばに変えて、祈ってください。'));
    if (i===5) body.append(K.note('teki', X.step), el('p', {class:'small', text:'一つだけで大丈夫です。できなかった週は、また次の週に。'}));
    body.append(i<5 ? K.btn('つぎは「'+M.study[i+1]+'」', () => show(i+1), 'wide', 'stnext') : K.btn('べつの場面を照らす', () => K.study(), 'wide', 'stother')); sh.scrollTop = 0; }
  show(0);
};

/* ---------- リーダー研修(30分) ---------- */
let clock = null;
K.training = function(id){
  K.enterT(); clearInterval(clock);
  if (!id){ const sh = pickPlace('リーダー研修', '一場面をえらぶ30分の研修です。二人から十人くらいまで。進行役は、はじめての人でもできます。ひとり用の記録は表示されず、ここでの操作も残りません。', 'tr_', K.training, i => D.train[i].aim); sh.append(K.note('teki', '進行役へ: 正解を教えることより、参加者が話し終えるまで待つことが、いちばんの仕事です。')); return; }
  const T = D.train[id], C = D.cards[id]; let k = 0, left = 0, run = false;
  function page(){ K.runId++; clearInterval(clock); run = false; const F = D.trainFlow[k], s = K.screen({bg:C.bg, veil:'soft', bgm:null, top:{title:'研修 ― '+C.place, sub:T.aim, back:() => { clearInterval(clock); K.training(); }}}), sh = el('div', {class:'sheet full'}); s.layer.append(sh);
    const bar = el('div', {class:'stepbar'}); D.trainFlow.forEach((_, i) => bar.append(el('i', {class:i<=k?'on':''}))); left = F.m*60;
    const tm = el('div', {class:'timer', role:'timer'}), tb = K.btn('時間をはかる', () => { run = !run; tb.innerHTML = run ? '止める' : '時間をはかる'; clearInterval(clock); if (run) clock = setInterval(() => { left--; draw(); if (left===0) K.audio.sfx('ok'); }, 1000); }, 'sub', 'timer');
    const draw = () => { const a = Math.abs(left); tm.textContent = (left<0?'+':'')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0'); }; draw();
    sh.append(bar, el('h2', {text:(k+1)+'. '+F.t+'('+F.m+'分)'}), tm, el('p', {text:F.how}));
    if (k===0) sh.append(el('p', {class:'small', text:'今日の目当て: '+T.aim}), el('div', {class:'jpage'}, el('p', {class:'bigq', text:T.q0})));
    if (k===1) sh.append(K.btn('この場面を試遊する', () => play(), 'wide warm', 'trplay'), el('p', {class:'small', text:'場面の中心のパズルだけを遊びます。8分で途中でも、次へ進んで大丈夫です。'}));
    if (k===2){ sh.append(el('div', {class:'jpage'}, el('h3', {text:'読む箇所'}), el('p', {text:T.read}))); const det = el('details', {class:'look'}, el('summary', {text:'参加者が紙の聖書を持っていないとき(要旨)'})); C.refs.forEach(r => det.append(K.ref(r, {plain:true}))); sh.append(det, el('p', {class:'small', text:'観察の問い:'})); D.study[id].obs.forEach(q => sh.append(el('p', {text:'・'+q}))); }
    if (k===3) sh.append(el('div', {class:'jpage'}, el('p', {text:T.again})));
    if (k===4){ T.talk.forEach((q, i) => sh.append(el('div', {class:'jpage'}, el('h3', {text:'問い '+(i+1)}), el('p', {text:q})))); sh.append(K.note('teki', '次の一歩の例: '+D.study[id].step), el('p', {class:'small', text:'個人の相談や、その場にいない人の名前は、記録に残さないでください。'})); }
    sh.append(el('div', {class:'fac'}, el('b', {text:'進行役が待つところ'}), el('br'), F.wait), el('div', {class:'btns'}, tb));
    const nav = el('div', {class:'btns'}); if (k>0) nav.append(K.btn('← 前へ', () => { k--; page(); }, 'sub', 'trprev')); nav.append(k<4 ? K.btn('つぎへ →', () => { k++; page(); }, '', 'trnext') : K.btn('研修をおわる', () => { clearInterval(clock); K.leaveT(); K.modes(); }, 'warm', 'trend')); sh.append(nav); }
  async function play(){ clearInterval(clock); K.runId++; const my = K.runId, stg = K.stages[id], ctx = {id, rec:{}, back:() => page()}; for (const i of stg.play){ await stg.steps[i](ctx); if (my!==K.runId) return; } k = 2; page(); K.toast('試遊はここまで。紙の聖書をひらきましょう。', {cook:'read'}); }
  page();
};

/* ---------- 語り継ぎ(ふたりで) ---------- */
K.handover = function(){
  K.enterT(); K.runId++; const my = () => K.runId, H = M.hand, P = [{n:'はじめの人', s:[]},{n:'つぎの人', s:[]}];
  const page = (title, f, bg) => { K.runId++; const s = K.screen({bg:bg||'bg_fire', fx:['stars','fire'], veil:'soft', bgm:'bgm_fire', top:{title, sub:'語り継ぎ(記録は残りません)', back:() => { K.leaveT(); K.modes(); }}}), sh = el('div', {class:'sheet', style:'margin-top:auto;max-height:92%'}); s.layer.append(sh); f(sh); };
  page('ふたりで語り継ぐ', sh => { sh.append(el('p', {text:H.lead})); const box = el('div', {class:'pool'}); [['親','子'],['先輩','後輩'],['はじめの人','つぎの人']].forEach((a, i) => { const b = el('button', {class:'chip'+(i===2?' sel':''), 'data-act':'pair'+i, text:a.join('と')}); b.onclick = () => { P[0].n = a[0]; P[1].n = a[1]; [...box.children].forEach(x => x.classList.toggle('sel', x===b)); K.audio.sfx('pick'); }; box.append(b); }); sh.append(box, K.btn('はじめる', () => choose(0), 'wide warm', 'hstart')); });
  function choose(i){ page(P[i].n+'の番', sh => { sh.append(el('p', {class:'lead', text:H.pick(P[i].n)}), el('p', {class:'small', text:'相手は、画面を見ないで待っていてください。'})); const g = el('div', {class:'cards six'}), ok = K.btn('あと 3 枚', () => i===0 ? pass() : reveal(), 'wide warm', 'hok'); ok.disabled = true; sh.append(g, ok); const sel = P[i].s = [];
    const nodes = ALL.map(id => { const n = K.cardNode(id, {tag:'button'}); n.onclick = () => { const k = sel.indexOf(id); if (k>=0) sel.splice(k,1); else if (sel.length<3) sel.push(id); K.audio.sfx('pick'); upd(); }; g.append(n); return n; });
    function upd(){ nodes.forEach((n, j) => { const k = sel.indexOf(ALL[j]); n.classList.toggle('sel', k>=0); const o = n.querySelector('.no'); if (o) o.remove(); if (k>=0) n.append(el('span', {class:'no', text:String(k+1)})); }); ok.disabled = sel.length!==3; ok.textContent = sel.length===3 ? '伏せて、きめる' : 'あと '+(3-sel.length)+' 枚'; } }); }
  function pass(){ page('伏せたまま', sh => { sh.append(el('div', {class:'cards'}, [0,1,2].map(() => el('div', {class:'card backc'}))), el('p', {class:'center', text:H.pass(P[1].n)}), K.btn(P[1].n+'が受け取った', () => choose(1), 'wide warm', 'hpass')); }); }
  const row = p => el('div', {class:'pic3'}, p.s.map((id, i) => { const n = K.cardNode(id); n.append(el('span', {class:'no', text:String(i+1)})); return n; }));
  function reveal(){ page('札をひらく', sh => { const same = D.setOf(P[0].s.join(''))===D.setOf(P[1].s.join('')); K.audio.sfx('big'); P.forEach(p => sh.append(el('h3', {text:p.n}), row(p))); sh.append(el('p', {'data-same':same?1:0, text:same ? H.same : H.diff}));
      if (same){ const re = K.btn(P[1].n+'の順番を入れかえる', () => { const a = D.orders(D.setOf(P[1].s.join(''))), k = a.indexOf(P[1].s.join('')); let n = a[(k+1)%6]; if (n===P[0].s.join('')) n = a[(k+2)%6]; P[1].s = n.split(''); reveal(); }, 'sub wide', 'hswap'); sh.append(re); }
      sh.append(K.btn(P[0].n+'から話す', () => tell(0), 'wide warm', 'htell')); }); }
  function tell(i){ const p = P[i], q = P[1-i], ord = p.s.join(''), T = D.telling(ord); page(p.n+'が話す', sh => { sh.append(el('p', {class:'lead', text:H.tell(p.n, q.n)}), row(p));
      sh.append(el('div', {class:'jpage'}, el('p', {class:'small', text:'話し出しの例'}), el('p', {text:'「'+T.open+'」'}))); p.s.forEach(id => { const d = el('details', {class:'look'}, el('summary', {text:D.cards[id].n+' ― '+D.cards[id].key})); d.append(el('p', {text:D.cards[id].tell}), el('p', {class:'small', text:'📖 '+D.cards[id].ref})); sh.append(d); });
      sh.append(el('div', {class:'jpage'}, el('p', {class:'small', text:'聞き終えた人から、ひとつ問いかける'}), el('p', {class:'bigq', 'data-q':T.set, text:'「'+T.q.q+'」'})), el('div', {class:'fac'}, el('b', {text:q.n+'へ'}), el('br'), '答えを急がず、相手が考えるあいだ、待ってください。'), el('p', {text:H.ask(q.n)}), K.btn(i===0 ? 'こんどは'+q.n+'が話す' : 'おわりのページへ', () => i===0 ? tell(1) : end(), 'wide warm', 'hnext')); }, D.cards[p.s[0]].bg); }
  function end(){ page('旅帳をとじる', sh => sh.append(el('p', {text:H.end}), K.ref('ps78_1_8'), K.note('teki', '次の一歩: '+H.practice), el('div', {class:'btns'}, K.btn('もう一度', () => K.handover(), 'sub', 'hagain'), K.btn('おわる', () => { K.leaveT(); K.modes(); }, 'warm', 'hend'))), 'bg_dawn'); }
};

/* ---------- 図鑑 ---------- */
K.zukan = function(tab){
  K.runId++; K.here = null; const S = K.S, s = K.screen({bg:'bg_dawn', veil:'soft', bgm:'bgm_fire', top:{title:'図鑑', back:() => K.modes(), book:true}}), sh = el('div', {class:'sheet full'}); s.layer.append(sh); const T = ['絵札','かけら','調べたもの','問い','語りの星'], tabs = el('div', {class:'tabs six'}), body = el('div'); sh.append(tabs, body);
  T.forEach((t, i) => tabs.append(el('button', {'data-act':'z'+i, text:t, onclick:() => { K.audio.sfx('tap'); show(i); }})));
  function show(i){ [...tabs.children].forEach((b, j) => b.classList.toggle('on', i===j)); body.innerHTML = '';
    if (i===0){ body.append(el('p', {class:'small'}, K.bd('sou','創作の絵札'), '物語を思い出すためのしるしで、聖書に出てくる品そのものではありません。')); const g = el('div', {class:'cards six'}); ALL.forEach(id => { const h = S.cards[id], n = h ? K.cardNode(id, {tag:'button'}) : el('div', {class:'card backc'}, el('small', {text:D.cards[id].place})); if (h) n.onclick = () => K.modal(m => m.append(el('h2', {text:D.cards[id].n+' ― '+D.cards[id].key}), el('img', {class:'sheetimg', src:K.A(D.cards[id].bg), alt:'', style:'max-height:12rem;object-fit:cover;object-position:50% 65%'}), el('p', {text:D.cards[id].tell}), el('p', {class:'small', text:'📖 '+D.cards[id].ref}))); g.append(n); }); body.append(g); }
    if (i===1) ORD.forEach(id => { body.append(el('h3', {text:D.cards[id].place})); D.frags[id].forEach(f => { const h = S.frag[f.id]; body.append(el('div', {class:'frag'+(h?'':' un')}, el('i', {class:'med'+(h?'':' off'), html:K.ic(h?K.emoName(f.ic):'rock','m')}), el('div', {}, el('b', {text:h?f.t:(f.src==='sand'?'砂の下にあるらしい':'まだ見つけていない')}), h ? el('span', {}, K.bd(f.k), f.x) : null))); }); });
    if (i===2) ORD.forEach(id => { const l = D.look[id].filter(x => lookOf()[x.id]); body.append(el('h3', {text:D.cards[id].place+'　'+l.length+' / '+D.look[id].length})); l.forEach(x => body.append(lookNote(x))); if (!l.length) body.append(K.btn('調べに行く', () => K.explore(id), 'sub', 'zex')); });
    if (i===3){ const seen = new Set(Object.keys(S.told).map(D.setOf)); body.append(el('p', {class:'lead', text:'子どもたちから受け取った問い '+seen.size+' / 20'})); D.sets().forEach(q => { const h = seen.has(q), sup = ALL.filter(c => S.sup && S.sup[q+c]).length; body.append(el('div', {class:'frag'+(h?'':' un')}, el('i', {html:K.ic('word','m')}), el('div', {}, el('b', {text:q.split('').map(c => D.cards[c].n).join('・')}), el('span', {text:h?'「'+D.qs[q].q+'」　開いた記憶 '+sup+' / 3':'この三枚では、まだ語っていない'})))); }); }
    if (i===4) body.append(el('p', {class:'lead', text:'語りの星 '+Object.keys(S.told).length+' / 120'}), K.starMap(), el('p', {class:'small', text:'一つの星座が同じ三枚、星ひとつが一つの順番です。すべてをうめる必要はありません。何度目かの夜に、ちがう順で語ってみてください。'})); sh.scrollTop = 0; }
  show(tab||0);
};
})();

/* ==== 99_main.js ==== */
/* はじまり */
(function(){
'use strict';
const K = window.K40;
K.load(); K.loadSet(); K.applySet(); K.title();
/* 使う絵を先に読んでおく(別ファイル版のとき) */
if (!window.K40A) setTimeout(() => { ['bg_manna','bg_dawn','bg_sea','bg_tents','item_vessel','cook_pause','cook_think','kid_haru_ask','kid_mio_ask'].forEach(n => { const i = new Image(); i.src = K.A(n); }); }, 1200);
})();
