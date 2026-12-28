/* ゲーム共通の演出(おいわい・光のつぶ・紙ふぶき・★のスタンプ・数え上げ・場面の切りかえ)。
   使い方と きまり:docs/games/enshutsu.md
   - 絵や音のファイルは読みこまない。画面の上に canvas を1枚重ねるだけで、タップのじゃまはしない
   - 「動きを減らす」設定の端末では、つぶを出さない。切りかえは、うすく重ねるだけにする
   - 画面全体を点滅させない(1秒に3回をこえる点滅は、体に合わない人がいるため) */
window.KFx=(function(){
  'use strict';
  var mq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
  var forced=null;                                   // ゲームの「ゆれを へらす」などから KFx.calm(true) で変えられる
  function calm(v){if(v!==undefined)forced=v;return forced===null?!!(mq&&mq.matches):!!forced}
  var cv=null,c=null,W=0,H=0,D=1,P=[],R=[],F=[],T=[],wipeS=null,raf=0,last=0;
  var PI2=Math.PI*2;
  function rnd(a,b){return a+Math.random()*(b-a)}
  function pick(a){return a[Math.random()*a.length|0]}

  /* ---------- 重ねる canvas ---------- */
  function size(){D=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*D);cv.height=Math.round(H*D)}
  function up(){
    if(!cv){
      cv=document.createElement('canvas');cv.id='kfx';cv.setAttribute('aria-hidden','true');
      cv.style.cssText='position:fixed;inset:0;left:0;top:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:2147483000;overflow:hidden';
      if(cv.showPopover)cv.setAttribute('popover','manual');
      c=cv.getContext('2d');addEventListener('resize',function(){if(cv.isConnected)size()});
    }
    if(!cv.isConnected)document.body.appendChild(cv);
    // <dialog> の上にも出るように、開いている間は いちばん上の層に入れなおす
    if(cv.showPopover){try{if(cv.matches(':popover-open'))cv.hidePopover();cv.showPopover()}catch(e){}}
    cv.style.display='block';size();
    if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}
  }
  function down(){raf=0;c.clearRect(0,0,cv.width,cv.height);if(cv.hidePopover){try{cv.hidePopover()}catch(e){}}cv.style.display='none'}

  /* ---------- 形 ---------- */
  function starPath(r){c.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,q=i%2?r*.46:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath()}
  function shape(p,k){
    var s=p.s;c.fillStyle=p.col;
    if(p.img){var w=s*2,h=w*p.img.naturalHeight/p.img.naturalWidth;c.drawImage(p.img,-w/2,-h/2,w,h);return}
    switch(p.shape){
      case 'star':starPath(s);c.fill();break;
      case 'paper':c.scale(1,Math.cos(p.f));c.fillRect(-s*.55,-s*.8,s*1.1,s*1.6);break;
      case 'petal':c.scale(1,.55+.45*Math.cos(p.f));c.beginPath();c.moveTo(0,-s);c.bezierCurveTo(s*.95,-s*.5,s*.6,s*.8,0,s);c.bezierCurveTo(-s*.6,s*.8,-s*.95,-s*.5,0,-s);c.fill();break;
      case 'leaf':c.scale(1,.6+.4*Math.cos(p.f));c.beginPath();c.moveTo(0,-s);c.quadraticCurveTo(s*.9,0,0,s);c.quadraticCurveTo(-s*.9,0,0,-s);c.fill();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1;c.beginPath();c.moveTo(0,-s*.8);c.lineTo(0,s*.8);c.stroke();break;
      case 'grain':c.beginPath();c.ellipse(0,0,s*.42,s*.9,0,0,PI2);c.fill();c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.ellipse(-s*.12,-s*.2,s*.1,s*.4,0,0,PI2);c.fill();break;
      case 'drop':c.beginPath();c.moveTo(0,-s*1.2);c.quadraticCurveTo(s*.9,s*.1,0,s*.8);c.quadraticCurveTo(-s*.9,s*.1,0,-s*1.2);c.fill();break;
      case 'bubble':c.strokeStyle=p.col;c.lineWidth=Math.max(1,s*.16);c.beginPath();c.arc(0,0,s,0,PI2);c.stroke();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(-s*.35,-s*.35,s*.2,0,PI2);c.fill();break;
      case 'dust':c.globalAlpha*=.55;c.beginPath();c.arc(0,0,s*(1+k*1.4),0,PI2);c.fill();break;
      default:c.beginPath();c.arc(0,0,s*(1-k*.6),0,PI2);c.fill();
    }
  }

  /* ---------- 1コマ ---------- */
  function loop(now){
    var dt=Math.min(.05,(now-last)/1000);last=now;
    c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
    var i,p,k;
    for(i=0;i<R.length;i++){p=R[i];p.t+=dt;k=p.t/p.life;if(k>=1||k<0)continue;
      var e=1-Math.pow(1-k,3);c.globalAlpha=(1-k)*p.a;c.strokeStyle=p.col;c.lineWidth=p.w*(1-k*.7);c.beginPath();c.arc(p.x,p.y,p.r0+(p.r-p.r0)*e,0,PI2);c.stroke()}
    R=R.filter(function(p){return p.t<p.life});
    for(i=0;i<P.length;i++){p=P[i];p.t+=dt;if(p.t<0)continue;k=p.t/p.life;if(k>=1)continue;
      p.vx*=Math.pow(p.drag,dt*60);p.vy=p.vy*Math.pow(p.drag,dt*60)+p.g*dt;
      p.x+=(p.vx+Math.sin(p.t*p.sw+p.ph)*p.sway)*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.f+=p.vf*dt;
      c.save();c.globalAlpha=k>.7?(1-k)/.3:1;c.translate(p.x,p.y);c.rotate(p.rot);shape(p,k);c.restore()}
    P=P.filter(function(p){return p.t<p.life&&p.y<H+60});
    for(i=0;i<F.length;i++){p=F[i];p.t+=dt;if(p.t<0)continue;k=Math.min(1,p.t/p.life);
      var q=k*k*(3-2*k),x=p.x+(p.x2-p.x)*q,y=p.y+(p.y2-p.y)*q-Math.sin(k*Math.PI)*p.arc;
      if(!calm()&&Math.random()<.6)P.push(mk(x,y,{shape:'spark',colors:p.trail,size:[1.5,3.5],speed:24,grav:30,life:.45}));
      c.save();c.globalAlpha=1;c.translate(x,y);c.rotate((p.spin||0)*k);p.s=p.size*(1+.35*Math.sin(k*Math.PI));shape(p,0);c.restore();
      if(k>=1&&!p.done){p.done=true;p.cb&&p.cb()}}
    F=F.filter(function(p){return !p.done});
    for(i=0;i<T.length;i++){p=T[i];p.t+=dt;if(p.t<0)continue;k=p.t/p.life;if(k>=1)continue;
      var z=k<.14?.6+k/.14*.62:k<.24?1.22-(k-.14)/.1*.22:1;c.save();c.globalAlpha=k>.7?(1-k)/.3:1;c.translate(p.x,p.y-p.rise*(1-Math.pow(1-k,2)));c.scale(z,z);
      c.font=p.font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=p.size*.24;c.strokeStyle=p.edge;c.strokeText(p.text,0,0);c.fillStyle=p.col;c.fillText(p.text,0,0);c.restore()}
    T=T.filter(function(p){return p.t<p.life});
    c.globalAlpha=1;
    if(wipeS)drawWipe(dt);
    if(P.length||R.length||F.length||T.length||wipeS)raf=requestAnimationFrame(loop);else down();
  }

  /* ---------- 光のつぶ ---------- */
  var COL={
    party:['#ffd84a','#ff8f5c','#6fd0a8','#6bb8ff','#ff9ec4','#fff3c4'],
    gold:['#ffe27a','#ffc93c','#fff6cf','#ffb02e'],
    sea:['#aef3ff','#5fd4e8','#ffffff','#ffe9a3'],
    wheat:['#ffd35a','#f3ad2e','#fff0ae','#e2912a'],
    sakura:['#ffc9d9','#ffe3ea','#ff9fbd','#fff'],
    leaf:['#8fcf6a','#c9e58a','#5fae57','#ffe08a'],
    dust:['#e6c896','#cfa870','#f3dfb6']
  };
  function cols(v){return typeof v==='string'&&COL[v]?COL[v]:Array.isArray(v)?v:v?[v]:COL.gold}
  function mk(x,y,o){
    var a=(o.angle===undefined?-Math.PI/2:o.angle)+rnd(-.5,.5)*(o.spread===undefined?PI2:o.spread),v=rnd(.35,1)*(o.speed===undefined?230:o.speed),s=o.size||[3,7];
    return {x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.grav===undefined?380:o.grav,drag:o.drag||.985,t:-(o.delay||0)-(o.jitter?Math.random()*o.jitter:0),life:rnd(.65,1)*(o.life||.9),
      s:rnd(s[0],s[1]),rot:rnd(0,PI2),vr:rnd(-5,5),f:rnd(0,PI2),vf:rnd(4,10),sw:rnd(1.5,3.5),ph:rnd(0,PI2),sway:o.sway||0,shape:Array.isArray(o.shape)?pick(o.shape):o.shape||'spark',img:o.img||null,col:pick(cols(o.colors))};
  }
  function burst(x,y,o){o=o||{};if(calm())return;var n=o.n||18;for(var i=0;i<n&&P.length<520;i++)P.push(mk(x,y,o));up()}
  // 上から ふってくる
  function rain(o){o=o||{};if(calm())return;var n=o.n||70,sec=o.sec||1.8;
    for(var i=0;i<n&&P.length<520;i++){var p=mk(rnd(-20,innerWidth+20),rnd(-70,-14),{shape:o.shape||'paper',colors:o.colors||'party',size:o.size||[4,8],speed:0,grav:0,life:o.life||4.4,sway:o.sway||46,drag:1,img:o.img});p.vy=rnd(110,230);p.t=-Math.random()*sec;P.push(p)}up()}
  // 画面の下の左右から、上へ 打ち上げる
  function cannon(o){o=o||{};if(calm())return;var n=o.n||34,h=innerHeight,w=innerWidth;
    [[0,-Math.PI*.36],[w,-Math.PI*.64]].forEach(function(q){for(var i=0;i<n;i++)P.push(mk(q[0],h*.86,{shape:o.shape||['paper','paper','star'],colors:o.colors||'party',size:o.size||[4,8],speed:Math.min(1150,h*1.28),spread:.62,angle:q[1],grav:620,drag:.975,life:2.6,sway:26,jitter:.18}))});up()}
  function ring(x,y,o){o=o||{};if(calm())return;R.push({x:x,y:y,r0:o.from||6,r:o.r||70,w:o.w||5,col:o.color||'#ffe27a',t:-(o.delay||0),life:o.life||.55,a:o.alpha===undefined?.9:o.alpha});up()}
  // 絵(または形)を、ある場所から ある場所へ 飛ばす。着いたら cb
  function fly(from,to,o){o=o||{};if(calm()){o.done&&o.done();return}
    F.push({x:from.x,y:from.y,x2:to.x,y2:to.y,arc:o.arc===undefined?70:o.arc,size:o.size||13,img:o.img||null,shape:o.shape||'star',col:pick(cols(o.colors)),trail:o.trail||'gold',spin:o.spin===undefined?PI2:o.spin,t:-(o.delay||0),life:o.life||.62,cb:o.done,rot:0,f:0});up()}
  // 飛び出す文字(数字やひとこと。ふりがなは付かないので、かなと数字だけに使う)
  function text(s,x,y,o){o=o||{};var z=o.size||26;T.push({text:String(s),x:x,y:y,t:-(o.delay||0),life:o.life||.95,rise:calm()?0:(o.rise===undefined?42:o.rise),size:z,col:o.color||'#fff',edge:o.edge||'rgba(40,24,10,.85)',font:'900 '+z+'px "Hiragino Maru Gothic ProN","M PLUS Rounded 1c","BIZ UDPGothic",system-ui,sans-serif'});up()}

  /* ---------- 要素を うごかす ---------- */
  function at(el){var r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}}
  function anim(el,f,o){return el&&el.animate?el.animate(f,o):null}
  function pop(el,o){o=o||{};if(calm())return anim(el,[{opacity:0},{opacity:1}],{duration:220,delay:o.delay||0,fill:'backwards'});
    var a=o.from===undefined?.72:o.from;return anim(el,[{transform:'scale('+a+')',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.55},{transform:'scale(.985)',offset:.78},{transform:'scale(1)',opacity:1}],{duration:o.ms||460,delay:o.delay||0,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})}
  function rise(el,o){o=o||{};return anim(el,calm()?[{opacity:0},{opacity:1}]:[{transform:'translateY('+(o.y||18)+'px)',opacity:0},{transform:'none',opacity:1}],{duration:o.ms||380,delay:o.delay||0,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})}
  function bump(el,o){if(calm())return null;o=o||{};var k=o.k||1.18;return anim(el,[{transform:'scale(1)'},{transform:'scale('+k+')',offset:.35},{transform:'scale(1)'}],{duration:o.ms||260,easing:'ease-out'})}
  function shake(el,o){if(calm())return null;o=o||{};var p=o.power||8,f=[],n=8;for(var i=0;i<=n;i++){var d=1-i/n;f.push({transform:i===n?'none':'translate('+(rnd(-1,1)*p*d).toFixed(1)+'px,'+(rnd(-1,1)*p*d).toFixed(1)+'px)'})}return anim(el,f,{duration:o.ms||320})}
  // 数が、はじめは速く、だんだんゆっくり あがる
  function count(el,to,o){o=o||{};var from=o.from||0,ms=o.ms||Math.min(1400,500+Math.abs(to-from)*6),f=o.fmt||function(n){return n};
    if(calm()||to===from){el.textContent=f(to);o.done&&o.done();return}
    var t0=performance.now()+(o.delay||0),prev=null;el.textContent=f(from);
    (function step(t){if(!el.isConnected)return;var k=Math.max(0,Math.min(1,(t-t0)/ms)),n=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(n!==prev){el.textContent=f(n);if(prev!==null&&o.tick)o.tick(k);prev=n}if(k<1)requestAnimationFrame(step);else{bump(el);o.done&&o.done()}})(performance.now())}

  /* ---------- 後ろで ゆっくり回る光 ---------- */
  var css=false;
  function style(){if(css)return;css=true;var s=document.createElement('style');s.textContent=
    '@keyframes kfxSpin{to{transform:translate(-50%,-50%) rotate(360deg)}}@keyframes kfxIn{from{opacity:0}}@keyframes kfxBreath{50%{transform:scale(1.035);filter:brightness(1.07)}}'+
    '.kfx-rays{position:absolute;left:50%;top:50%;width:170vmax;height:170vmax;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;z-index:0;background:repeating-conic-gradient(var(--kfx,rgba(255,226,140,.34)) 0 9deg,transparent 9deg 20deg);-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.65) 22%,transparent 52%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.65) 22%,transparent 52%);animation:kfxSpin 70s linear infinite,kfxIn .8s ease-out}'+
    '.kfx-stars{display:flex;justify-content:center;gap:.12em;line-height:1;font-size:54px;margin:4px 0;position:relative}.kfx-stars i{display:block;width:1em;height:1em;position:relative;font-style:normal}.kfx-stars i:nth-child(2):nth-last-child(2){margin-top:-.14em;transform:scale(1.16)}.kfx-stars svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.kfx-stars .on{opacity:0}.kfx-stars.dark .off path{fill:rgba(255,255,255,.15);stroke:rgba(255,255,255,.62)}'+
    '.kfx-breath{animation:kfxBreath 1.7s ease-in-out infinite}'+
    '.kfx-banner{position:fixed;left:0;right:0;top:34%;z-index:2147482000;pointer-events:none;text-align:center;font-weight:900;color:#fff;padding:.42em 0;background:linear-gradient(90deg,transparent,var(--kfxb,rgba(180,70,20,.92)) 18% 82%,transparent);text-shadow:0 2px 0 rgba(0,0,0,.35),0 0 14px rgba(0,0,0,.35)}.kfx-banner small{display:block;font-size:.5em;font-weight:700;opacity:.95}'+
    '@media (prefers-reduced-motion:reduce){.kfx-rays{animation:none}.kfx-breath{animation:none}}';document.head.appendChild(s)}
  function rays(box,o){o=o||{};style();var d=document.createElement('div');d.className='kfx-rays';d.setAttribute('aria-hidden','true');if(o.color)d.style.setProperty('--kfx',o.color);if(calm())d.style.animation='none';box.insertBefore(d,box.firstChild);return d}

  /* ---------- ★のスタンプ ---------- */
  var SP='M50 5 L62.6 36.1 L96 38.6 L70.4 60.2 L78.5 92.7 L50 75 L21.5 92.7 L29.6 60.2 L4 38.6 L37.4 36.1 Z',gid=0;
  function star(on){var g='kfxg'+(++gid);return '<svg viewBox="0 0 100 100" aria-hidden="true">'+(on?'<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".5" stop-color="#ffc93c"/><stop offset="1" stop-color="#f29a1f"/></linearGradient></defs><path d="'+SP+'" fill="url(#'+g+')" stroke="#a85a10" stroke-width="5" stroke-linejoin="round"/><path d="M50 15 L59 38 L50 44 L41 38 Z" fill="#fff" opacity=".55"/>':'<path d="'+SP+'" fill="rgba(120,90,50,.16)" stroke="rgba(120,90,50,.42)" stroke-width="4" stroke-linejoin="round" stroke-dasharray="7 6"/>')+'</svg>'}
  function stars(box,o){o=o||{};style();var max=o.max||3,got=o.got||0,h='';box.classList.add('kfx-stars');if(o.dark)box.classList.add('dark');box.setAttribute('role','img');box.setAttribute('aria-label','★'+got+' / '+max);if(o.size)box.style.fontSize=o.size+'px';
    for(var i=0;i<max;i++)h+='<i>'+star(false).replace('<svg','<svg class="off"')+(i<got?star(true).replace('<svg','<svg class="on"'):'')+'</i>';box.innerHTML=h;
    var on=box.querySelectorAll('.on'),d=o.delay===undefined?350:o.delay,step=o.step||380,quiet=calm();
    [].forEach.call(on,function(el,i){setTimeout(function(){if(!el.isConnected)return;el.style.opacity=1;if(!quiet){anim(el,[{transform:'scale(2.7) rotate(-26deg)',opacity:0},{transform:'scale(.86) rotate(4deg)',opacity:1,offset:.62},{transform:'scale(1.1)',offset:.8},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.3,.7,.4,1)'});
        setTimeout(function(){if(!el.isConnected)return;var q=at(el);ring(q.x,q.y,{r:q.w*1.15,w:5});burst(q.x,q.y,{n:12,shape:['star','spark'],colors:'gold',speed:210,grav:260,life:.7,size:[2.5,6]})},210)}
      o.onStar&&setTimeout(function(){o.onStar(i)},quiet?0:200)},d+i*step)});
    setTimeout(function(){o.done&&box.isConnected&&o.done()},d+got*step+260);return box}

  /* ---------- おいわい(強さは 1〜3) ---------- */
  function cheer(level,o){o=o||{};var col=o.colors||'party',sh=o.shape;
    if(level>=3){cannon({colors:col,shape:sh,n:o.n||32});setTimeout(function(){rain({colors:col,shape:sh||'paper',n:54})},420)}
    else if(level===2)cannon({colors:col,shape:sh,n:18});
    else burst(innerWidth/2,innerHeight*.3,{n:16,shape:['star','spark'],colors:'gold',speed:240})}

  /* ---------- 帯のことば ---------- */
  function banner(html,o){o=o||{};style();var d=document.createElement('div');d.className='kfx-banner';d.innerHTML=html;d.style.fontSize=(o.size||34)+'px';if(o.top)d.style.top=o.top;if(o.color)d.style.setProperty('--kfxb',o.color);(o.box||document.body).appendChild(d);var ms=o.ms||1200;
    var a=anim(d,calm()?[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.85},{opacity:0}]:[{transform:'translateX(-60px) scaleY(.2)',opacity:0},{transform:'none',opacity:1,offset:.16},{transform:'none',opacity:1,offset:.82},{transform:'translateX(60px) scaleY(.4)',opacity:0}],{duration:ms,easing:'ease-out',fill:'both'});
    setTimeout(function(){d.remove()},ms+30);return a}

  /* ---------- 場面の切りかえ(丸く とじて、ひらく) ---------- */
  function wipe(fn,o){o=o||{};var w=innerWidth,h=innerHeight;
    if(wipeS&&wipeS.fn){var g=wipeS.fn;wipeS.fn=null;g()}              // つづけて呼ばれたら、前の切りかえを先に すませる
    wipeS={t:0,ms:(o.ms||620)/1000,x:o.x===undefined?w/2:o.x,y:o.y===undefined?h/2:o.y,col:o.color||'#1b2a3a',fn:fn,fade:calm(),hold:0};up();
    // 画面が裏にかくれて描画が止まっても、中身の切りかえは必ず行う
    var me=wipeS;setTimeout(function(){if(me.fn){var f=me.fn;me.fn=null;f()}},(me.ms*500)+260)}
  function drawWipe(dt){var s=wipeS;s.t+=dt;var k=s.t/s.ms,half=.44,open=.56;
    if(k>=half&&s.fn){var f=s.fn;s.fn=null;f();up()}
    var v=k<half?1-k/half:k<open?0:(k-open)/(1-open);v=Math.max(0,Math.min(1,v));
    c.setTransform(D,0,0,D,0,0);
    if(s.fade){c.globalAlpha=1-v;c.fillStyle=s.col;c.fillRect(0,0,W,H);c.globalAlpha=1}
    else{var far=Math.hypot(Math.max(s.x,W-s.x),Math.max(s.y,H-s.y))+4,r=far*v*v*(3-2*v);c.fillStyle=s.col;c.beginPath();c.rect(0,0,W,H);c.arc(s.x,s.y,Math.max(.01,r),0,PI2,true);c.fill()}
    if(k>=1)wipeS=null}

  /* ---------- つづいた数に合わせて 高くなる音(音は、呼ぶゲームの AudioContext で鳴らす) ---------- */
  var SCALE=[0,2,4,7,9,12,14,16,19,21,24];
  function bell(ac,step,vol){if(!ac)return;try{var n=SCALE[Math.min(step,SCALE.length-1)],t=ac.currentTime;[[1,1],[2.01,.35],[3.9,.12]].forEach(function(h){var o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=523.25*Math.pow(2,n/12)*h[0];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime((vol||.09)*h[1],t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.5/h[0]+.12);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.8)})}catch(e){}}
  function buzz(ms){try{navigator.vibrate&&!calm()&&navigator.vibrate(ms)}catch(e){}}
  function stop(){P=[];R=[];F=[];T=[];[].forEach.call(document.querySelectorAll('.kfx-banner'),function(e){e.remove()})}

  return {calm:calm,burst:burst,rain:rain,cannon:cannon,ring:ring,fly:fly,text:text,pop:pop,rise:rise,bump:bump,shake:shake,count:count,rays:rays,stars:stars,cheer:cheer,banner:banner,wipe:wipe,bell:bell,buzz:buzz,at:at,stop:stop,style:style,COLORS:COL};
})();
