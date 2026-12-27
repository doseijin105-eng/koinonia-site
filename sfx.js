/* 効果音ファイルを鳴らす(全ゲーム共通)。読みこめていないときは false を返すので、呼んだ側はその場で作る音にもどせる */
window.KSfx=(function(){
  let ctx=null; const buf={}, pend={};
  function ac(){ try{ ctx=ctx||new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==="suspended") ctx.resume(); }catch(e){} return ctx; }
  function load(u){
    if(u in buf || pend[u]) return; const c=ac(); if(!c) return;
    pend[u]=fetch(u).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); })
      .then(a=>new Promise((res,rej)=>{ const p=c.decodeAudioData(a,res,rej); if(p&&p.catch) p.catch(rej); }))
      .then(b=>{ buf[u]=b; }).catch(()=>{ buf[u]=null; });
  }
  // opt は省ける:{pan:-1〜1(左右), rate:速さと高さ}
  function play(u,vol,opt){
    try{
      const c=ac(); if(!c) return false; const b=buf[u];
      if(!b){ if(b===undefined) load(u); return false; }
      const s=c.createBufferSource(), g=c.createGain(); s.buffer=b; g.gain.value=(vol==null?.5:vol);
      let out=g; s.connect(g);
      if(opt&&opt.rate) s.playbackRate.value=opt.rate;
      if(opt&&opt.pan!=null&&c.createStereoPanner){ out=c.createStereoPanner(); out.pan.value=Math.max(-1,Math.min(1,opt.pan)); g.connect(out); }
      out.connect(c.destination); s.start(); return true;
    }catch(e){ return false; }
  }
  // AudioContext は最初のタップのあとで作る(ブラウザのきまり)。それまでは読みこむ予定だけためておく
  let waiting=[], armed=false;
  function preload(list){
    if(!ctx && navigator.userActivation && navigator.userActivation.hasBeenActive) ac();
    if(ctx){ list.forEach(load); return; }
    waiting=waiting.concat(list);
    if(armed) return; armed=true;
    const go=()=>{ ["pointerdown","keydown","touchstart"].forEach(e=>removeEventListener(e,go,true)); const w=waiting; waiting=[]; w.forEach(load); };
    ["pointerdown","keydown","touchstart"].forEach(e=>addEventListener(e,go,true));
  }
  return { play, preload };
})();
