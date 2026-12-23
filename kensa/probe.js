/* 点検用(このブランチだけ。本番には入れない) */
(function(){
 if(window.top===window.self) return;
 var P=window.__probe={err:[],api:[],nav:[],screens:{},order:[],clicks:0,t0:Date.now()};
 function E(k,m){m=k+': '+String(m).slice(0,220);var f=P.err.find(function(x){return x.m===m});if(f)f.n++;else if(P.err.length<60)P.err.push({m:m,n:1,at:Math.round((Date.now()-P.t0)/100)/10,scr:P.cur||''});}
 addEventListener('error',function(e){var t=e.target;if(t&&t!==window&&t.tagName)E('resource',t.tagName+' '+(t.currentSrc||t.src||t.href));else E('js',(e.message||'')+' @'+(e.filename||'').split('/').slice(-2).join('/')+':'+e.lineno+':'+e.colno);},true);
 addEventListener('unhandledrejection',function(e){var r=e.reason;if(r&&/NotAllowed|AbortError/.test(r.name))return;E('promise',r&&(r.stack||r.message)||r);});
 var ce=console.error;console.error=function(){E('console',[].map.call(arguments,String).join(' '));ce.apply(console,arguments)};
 var f0=window.fetch;window.fetch=function(u,o){var url=String(u&&u.url||u),m=(o&&o.method||u&&u.method||'GET').toUpperCase();
  if(/\/api\//.test(url)){P.api.push(m+' '+url.slice(0,80));if(m!=='GET')return Promise.resolve(new Response('{"ok":false,"error":"kensa"}',{status:503,headers:{'content-type':'application/json'}}));}
  return f0.apply(this,arguments).then(function(r){if(!r.ok)E('http',r.status+' '+url);return r});};
 var xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){this.__m=m;this.__u=String(u);return xo.apply(this,arguments)};
 var xs=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.send=function(){if(/\/api\//.test(this.__u)&&this.__m.toUpperCase()!=='GET'){P.api.push('xhr '+this.__m+this.__u);return}return xs.apply(this,arguments)};
 navigator.sendBeacon=function(u){P.api.push('beacon '+u);return true};
 window.open=function(u){P.nav.push('open '+u);return null};window.alert=function(m){P.nav.push('alert '+m)};window.confirm=function(m){P.nav.push('confirm '+m);return true};window.prompt=function(m){P.nav.push('prompt '+m);return null};
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');if(h&&h[0]!=='#'){e.preventDefault();var s=a.href;if(P.nav.indexOf(s)<0)P.nav.push(s)}},true);
 try{if(navigator.serviceWorker)navigator.serviceWorker.register=function(){return Promise.reject(new DOMException('kensa','AbortError'))}}catch(e){}
 function txt(e){var c=e.cloneNode(true);c.querySelectorAll&&c.querySelectorAll('rt,rp,script,style').forEach(function(x){x.remove()});return (e.getAttribute('aria-label')||c.textContent||e.value||e.title||e.id||e.className||e.tagName).toString().replace(/\s+/g,' ').trim().slice(0,24)}
 function vis(e){var r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return false;var c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none'||c.pointerEvents==='none')return false;for(var p=e;p&&p.nodeType===1;p=p.parentElement){if(+getComputedStyle(p).opacity<.05)return false}return true}
 var SEL='button,a[href],input,select,summary,[role=button],[onclick],label';
 function top_(e){var r=e.getBoundingClientRect();var x=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2));var t=document.elementFromPoint(x,y);return !t||t===e||e.contains(t)||t.contains(e)?null:t}
 P.els=function(){return [].filter.call(document.querySelectorAll(SEL),vis)};
 P.audit=function(){
  var o=[],w=innerWidth,de=document.scrollingElement||document.documentElement;
  var ov=Math.max(de.scrollWidth,document.body?document.body.scrollWidth:0)-w;if(ov>1)o.push('横はみ出し+'+ov);
  P.els().forEach(function(e){var r=e.getBoundingClientRect(),n=txt(e);
   if(e.tagName!=='LABEL'&&(r.width<40||r.height<40)&&!(e.tagName==='INPUT'))o.push('小['+n+']'+Math.round(r.width)+'x'+Math.round(r.height));
   if(r.left<-2||r.right>w+2)o.push('画面外['+n+']'+Math.round(r.left)+'〜'+Math.round(r.right));
   if(!e.disabled){var t=top_(e);if(t&&!modal(t,e))o.push('かくれ['+n+']<'+(t.id||t.className||t.tagName).toString().slice(0,24)+'>')}
   if((e.tagName==='BUTTON')&&(e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+6)&&getComputedStyle(e).overflow==='hidden')o.push('文字切れ['+n+']');
  });
  var sm={},tw=document.createTreeWalker(document.body,4),n;while(n=tw.nextNode()){if(!n.data.trim())continue;var p=n.parentElement;if(!p||/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)||!vis2(p))continue;var fs=parseFloat(getComputedStyle(p).fontSize),rt=p.closest('rt');if(fs<(rt?5.5:10.5)){var k=(rt?'rt ':'')+fs.toFixed(1);sm[k]=sm[k]||n.data.trim().slice(0,16)}
   var r=document.createRange();r.selectNodeContents(n);var b=r.getBoundingClientRect();if(b.width&&(b.right>w+3||b.left<-3)&&!clip(p))o.push('文字はみ出し['+n.data.trim().slice(0,16)+']'+Math.round(b.left)+'〜'+Math.round(b.right))}
  for(var k in sm)o.push('小文字'+k+'px['+sm[k]+']');
  [].forEach.call(document.images,function(i){if(i.complete&&!i.naturalWidth&&i.getAttribute('src'))o.push('画像切れ '+i.src.slice(-50))});
  return o.filter(function(x,i){return o.indexOf(x)===i}).slice(0,25)};
 function modal(t,e){for(var p=t;p&&p!==document.body&&!p.contains(e);p=p.parentElement){var r=p.getBoundingClientRect(),c=getComputedStyle(p).position;if(/fixed|absolute/.test(c)&&r.width*r.height>innerWidth*innerHeight*.45||p.tagName==='DIALOG')return true}return false}
 function vis2(e){var r=e.getBoundingClientRect();if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)return false;for(var p=e;p;p=p.parentElement){var c=getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return false}return true}
 function clip(e){for(var p=e;p&&p!==document.body;p=p.parentElement){if(/hidden|auto|scroll|clip/.test(getComputedStyle(p).overflowX))return true}return false}
 function fire(el,type,x,y,C){var o={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,view:window,pointerId:1,pointerType:'touch',isPrimary:true,button:0,buttons:/up|click/.test(type)?0:1};el.dispatchEvent(new (C||PointerEvent)(type,o))}
 function touch(el,type,x,y){try{var t=new Touch({identifier:1,target:el,clientX:x,clientY:y});var L=type==='touchend'?[]:[t];el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:L,targetTouches:L,changedTouches:[t]}))}catch(e){}}
 P.tap=function(x,y,el){el=el||document.elementFromPoint(x,y)||document.body;fire(el,'pointerdown',x,y);touch(el,'touchstart',x,y);fire(el,'mousedown',x,y,MouseEvent);fire(el,'pointerup',x,y);touch(el,'touchend',x,y);fire(el,'mouseup',x,y,MouseEvent);fire(el,'click',x,y,MouseEvent)};
 P.swipe=function(x,y,x2,y2,hold){var el=document.elementFromPoint(x,y)||document.body;fire(el,'pointerdown',x,y);touch(el,'touchstart',x,y);fire(el,'mousedown',x,y,MouseEvent);var i=0;(function s(){i++;var a=x+(x2-x)*i/6,b=y+(y2-y)*i/6;fire(el,'pointermove',a,b);touch(el,'touchmove',a,b);fire(el,'mousemove',a,b,MouseEvent);if(i<6)setTimeout(s,16);else setTimeout(function(){fire(el,'pointerup',a,b);touch(el,'touchend',a,b);fire(el,'mouseup',a,b,MouseEvent)},hold||0)})()};
 P.click=function(t){var L=P.els().filter(function(e){return !e.disabled&&txt(e).indexOf(t)>=0&&!top_(e)});if(!L.length)return 'なし:'+t;var e=L[0],r=e.getBoundingClientRect();P.tap(r.left+r.width/2,r.top+r.height/2);return 'おした:'+txt(e)};
 P.list=function(){return P.els().map(function(e){return (e.disabled?'×':'')+txt(e)}).join(' / ')};
 P.sig=function(){return P.els().map(txt).filter(function(s){return !/^[\d:\/%.\s]*$/.test(s)}).sort().join('|').slice(0,300)};
 P.look=function(){var s=P.sig();var h=s.replace(/\d+/g,'#').slice(0,160);P.cur=h.slice(0,40);if(!(h in P.screens)){P.screens[h]=P.audit();P.order.push(h)}};
 var seen={},timer;
 P.monkey=function(ms,rate){var end=Date.now()+ms;clearInterval(timer);timer=setInterval(function(){
   if(Date.now()>end){clearInterval(timer);P.done=true;return}
   try{P.look();var L=P.els().filter(function(e){return !e.disabled&&e.tagName!=='LABEL'&&!/(消す|けす|リセット|最初から消)/.test(txt(e))&&!top_(e)&&!(e.tagName==='A'&&e.getAttribute('href')[0]!=='#')&&!/file|text/.test(e.type||'')});
    var cv=[].filter.call(document.querySelectorAll('canvas,svg,[data-play]'),vis).sort(function(a,b){return b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight})[0];
    if(cv&&(Math.random()<(L.length?.4:.95))){var r=cv.getBoundingClientRect(),x=r.left+Math.random()*r.width,y=r.top+Math.random()*r.height;x=Math.min(innerWidth-2,Math.max(1,x));y=Math.min(innerHeight-2,Math.max(1,y));if(Math.random()<.6)P.tap(x,y);else P.swipe(x,y,Math.random()*innerWidth,Math.random()*innerHeight,Math.random()*200);P.clicks++}
    else if(L.length){L.sort(function(a,b){return (seen[txt(a)]||0)-(seen[txt(b)]||0)+(Math.random()-.5)});var e=L[0],n=txt(e);seen[n]=(seen[n]||0)+1;var q=e.getBoundingClientRect();P.tap(q.left+q.width/2,Math.min(innerHeight-2,Math.max(1,q.top+q.height/2)));P.clicks++}
    if(Math.random()<.25)P.tap(innerWidth*Math.random(),innerHeight*Math.random());
    if(L.length<2||Math.random()<.05){var B=[].filter.call(document.querySelectorAll('button,[role=button]'),function(b){return b.offsetParent&&!b.disabled});if(B.length)B[Math.floor(Math.random()*B.length)].scrollIntoView({block:'center'})}
    if(Math.random()<.04)scrollBy(0,(Math.random()-.4)*600);
   }catch(x){P.mk=(P.mk||'')+x.message.slice(0,80)+';'}},rate||160)};
 P.rep=function(){return {err:P.err,api:P.api.filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,8),nav:P.nav.filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,12),clicks:P.clicks,n:P.order.length,mk:P.mk&&P.mk.slice(0,200)}};
})();
