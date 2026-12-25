/* ゲーム共通のチュートリアル「れんしゅう」。本物のゲームには手を加えず、同じ指の動きを小さな画面で練習する。
   - 入れ方:<script src="/tutorial.js" data-game="<id>" defer></script> を feedback.js のあとに1行。
     中身は tutorial/<id>.js(KTutorial({...}))。書き方は docs/games/tutorial.md
   - はじめて開いたとき、1回だけ「れんしゅうする?」とたずねる。前に遊んだ印(pass.js)があれば、たずねない。
   - 遊んでいないときは、画面のはしに「れんしゅう」のつまみが出る。?tutorial=1 で開くと、すぐに始まる。
     data-auto="no" なら、つまみも案内も出さず、[data-tutorial] を押したときだけ開く。
   - 端末に残すのは「見た」という印だけ(localStorage の koinonia.tutorial.v1)。何も送らない。 */
(function(){
  'use strict';
  var me=document.currentScript,game=me&&me.getAttribute('data-game')||'',auto=!(me&&me.getAttribute('data-auto')==='no');
  if(!game)return;
  var KEY='koinonia.tutorial.v1',D=null,host,root,dlg,tab,at=null,step=-1,clean=[],ask=false,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // 案内が出る前に、もうさわって遊びはじめたか
  var touched=false;['pointerdown','keydown'].forEach(function(t){addEventListener(t,function(){touched=true},{capture:true,once:true})});
  function mem(){try{var p=JSON.parse(localStorage.getItem(KEY)||'{}');return p&&typeof p==='object'?p:{}}catch(e){return {}}}
  function seen(){var p=mem();p[game]=1;try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}}
  function played(){try{var p=JSON.parse(localStorage.getItem('koinonia.pass.v1')||'null');return !!(p&&p.games&&p.games[game])}catch(e){return false}}
  var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')};
  var R=function(s){return esc(s).replace(/\{([^|{}]+)\|([^{}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>').replace(/\*([^*]+)\*/g,'<b>$1</b>').replace(/\n/g,'<br>')};
  var kid=function(a,b){return D.adult?b:a};
  // 絵:'ic:bread' は共通の絵、'/…webp' はそのまま、ほかは文字
  function pic(p){
    if(/^ic:/.test(p))return '<img alt="" draggable="false" src="/img/ic/'+p.slice(3)+'.webp">';
    if(/\.(webp|png|jpg)$/.test(p))return '<img alt="" draggable="false" src="'+p+'">';
    return '<span>'+esc(p)+'</span>';
  }
  var CSS=':host{all:initial}*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}'+
  '.tab{position:fixed;z-index:2147482990;width:44px;height:124px;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}.tab[hidden]{display:none}'+
  '.tab span{position:absolute;top:0;bottom:0;width:30px;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;background:#FFE9A8;color:#3B2A10;font:700 14px/1 "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif;letter-spacing:.08em;box-shadow:0 2px 10px rgba(0,0,0,.35)}'+
  '.tab.r{right:0}.tab.r span{right:0;border-radius:12px 0 0 12px}.tab.l{left:0}.tab.l span{left:0;border-radius:0 12px 12px 0}'+
  'dialog{border:0;padding:16px 16px 14px;width:min(94vw,430px);max-height:94vh;max-height:94dvh;overflow:auto;border-radius:22px;background:#FFFDF6;color:#2B2A33;font:400 16px/1.75 "Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.5);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;border-top:8px solid var(--c)}'+
  'dialog::backdrop{background:rgba(10,16,30,.68)}button:focus-visible,a:focus-visible{outline:3px solid #F59A3A;outline-offset:2px}h2{outline:0}'+
  'h2{margin:0 0 4px;font:900 20px/1.6 "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif;color:var(--c)}p{margin:0 0 8px}rt{font-size:.55em;line-height:1}b{color:var(--c)}'+
  '.big{font-size:18px}.hero{display:block;width:100%;aspect-ratio:8/5;object-fit:cover;border-radius:14px;margin:0 0 10px}'+
  '.dots{display:flex;gap:6px;justify-content:center;margin:0 0 6px}.dots i{width:22px;height:6px;border-radius:9px;background:#D8D3C4}.dots i.on{background:var(--c)}'+
  '.f{position:relative;height:236px;border-radius:16px;margin:4px 0 8px;overflow:hidden;touch-action:none;background:var(--b);border:2px solid rgba(0,0,0,.14);cursor:pointer}'+
  '.msg{min-height:28px;text-align:center;font-weight:700;color:var(--c)}.msg.ng{color:#A33A1E}'+
  '.row{display:flex;gap:8px;margin-top:8px}.row button{flex:1}button.k{min-height:50px;border:2px solid var(--c);border-radius:999px;background:#fff;color:var(--c);font:700 16px/1.3 "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif;cursor:pointer;padding:6px 12px}'+
  'button.k.go{background:var(--c);color:#fff}button.k[disabled]{opacity:.38;cursor:default}button.k.pop{animation:pop .9s ease-in-out infinite}'+
  '.t{position:absolute;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:3px solid #fff;background:rgba(255,255,255,.85);padding:0;font:700 24px/1 sans-serif;color:#2B2A33;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.3);touch-action:none;cursor:pointer}'+
  '.t img,.c img{width:74%;height:74%;object-fit:contain;pointer-events:none}.t.hit{opacity:.25;transform:scale(.7);transition:.25s}.t.card{border-radius:12px;width:86px;height:52px;margin:-26px 0 0 -43px;font-size:14px;line-height:1.3;padding:2px}.t.on{border-color:#F5B21E;box-shadow:0 0 0 5px #F5B21E88}'+
  '.t.glow{animation:gl 1.1s ease-in-out infinite}.slot{position:absolute;border:3px dashed #fff;border-radius:14px;background:rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:14px;line-height:1.4;color:#2B2A33;padding:2px}.slot.on{border-style:solid;border-color:#F5B21E;background:rgba(255,235,170,.75)}'+
  '.fing{position:absolute;width:34px;height:34px;margin:-6px 0 0 -10px;pointer-events:none;z-index:9;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}'+
  '.c{position:absolute;display:flex;align-items:center;justify-content:center;font:700 22px/1 sans-serif}.g{position:absolute;inset:0}svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}'+
  '.o{display:block;width:100%;text-align:left;margin:7px 0;border-radius:14px!important}.o.ok{background:#E4F5DD;border-color:#3E8A3A;color:#235C20}.o.no{opacity:.6}'+
  '.q{background:#fff;border:2px solid #E3DAC2;border-radius:14px;padding:10px 14px}.tips{margin:4px 0 8px;padding:0;list-style:none}.tips li{background:#fff;border:2px solid #E3DAC2;border-radius:14px;padding:7px 14px;margin:7px 0}'+
  '.kb{display:flex;gap:8px;justify-content:center;margin-top:6px}.kb button{width:52px;height:52px;border-radius:12px;border:2px solid var(--c);background:#fff;font:700 22px/1 monospace;color:#2B2A33;cursor:pointer}'+
  '@keyframes pop{50%{box-shadow:0 0 0 6px rgba(245,178,30,.75)}}@keyframes gl{50%{box-shadow:0 0 0 8px #F5B21E99}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}@media(max-height:620px){.f{height:190px}.hero{aspect-ratio:8/3}}';
  var FING='<svg viewBox="0 0 40 40" style="position:static"><path d="M14 4c2.500 0 4 1.500 4 4v9l9 2c4 1 6 3 5.500 7l-1 7c-.500 3-2 4-5 4H18c-2 0-3-.500-4.500-2.500L6 25c-2-3 1-5.500 4-3.500V8c0-2.500 1.500-4 4-4z" fill="#fff" stroke="#2B2A33" stroke-width="2"/></svg>';

  function $(q){return root.querySelector(q)}
  function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
  function off(){clean.forEach(function(f){try{f()}catch(e){}});clean=[]}
  function every(ms,f){var t=setInterval(f,ms);clean.push(function(){clearInterval(t)})}
  function later(ms,f){var t=setTimeout(f,ms);clean.push(function(){clearTimeout(t)})}
  function frame(f){var on=true,l=performance.now();(function g(n){if(!on)return;f(Math.min(.05,(n-l)/1000));l=n;requestAnimationFrame(g)})(l);clean.push(function(){on=false})}
  function say(t,ng){var m=$('.msg');if(m){m.innerHTML=R(t);m.className='msg'+(ng?' ng':'')}}
  function done(){var n=$('#n');if(!n||!n.disabled)return;n.disabled=false;n.classList.add('pop');say(D.steps[step].ok||kid('できた！','できました'));var f=$('.fing');if(f)f.remove()}
  // 指の見本。pts は [[x,y],…](わくの中の割合)
  function finger(f,pts,ms){
    var e=el('<div class="fing">'+FING+'</div>');f.appendChild(e);var t=0;
    function put(k){var n=pts.length-1,i=Math.min(n-1,Math.floor(k*n)),u=n?k*n-i:0,a=pts[Math.max(0,i)],b=pts[Math.min(n,Math.max(0,i)+1)]||a;e.style.left=(a[0]+(b[0]-a[0])*u)*100+'%';e.style.top=(a[1]+(b[1]-a[1])*u)*100+'%'}
    put(0);if(calm)return e;
    frame(function(d){t=(t+d*1000/(ms||1500))%1.25;put(Math.min(1,t));e.style.transform=pts.length<2?'scale('+(1-.16*Math.abs(Math.sin(t*5)))+')':''});return e;
  }
  function pos(f,e){var r=f.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
  function grab(f,down,move,up){
    var on=null;
    f.addEventListener('pointerdown',function(e){if(on!==null)return;if(down(pos(f,e),e)===false)return;on=e.pointerId;try{f.setPointerCapture(on)}catch(x){}});
    f.addEventListener('pointermove',function(e){if(e.pointerId===on&&move)move(pos(f,e),e)});
    var u=function(e){if(e.pointerId!==on)return;on=null;if(up)up(pos(f,e),e)};f.addEventListener('pointerup',u);f.addEventListener('pointercancel',u);
  }
  var near=function(a,b,d){return Math.hypot((a[0]-b[0])*1.6,a[1]-b[1])<d};

  var K={
    // 順番なし/あり(order)で的をタップ。no は、さわらないもの
    tap:function(f,s){
      var P=s.at||[[.22,.35],[.52,.66],[.8,.32]],left=0,next=0,b=[];
      s.items.forEach(function(t,i){
        var bad=(s.no||[]).indexOf(i)>=0,e=el('<button type="button" class="t" aria-label="'+(bad?'ちがうもの':'まと')+(i+1)+'">'+pic(t)+'</button>');e.style.left=P[i][0]*100+'%';e.style.top=P[i][1]*100+'%';if(!bad)left++;f.appendChild(e);b.push(e);
        if(s.drift&&!calm){var q=i*2;frame(function(d){q+=d;e.style.left=(P[i][0]+Math.sin(q*1.1)*.07)*100+'%'})}
        e.addEventListener('click',function(){
          if(e.classList.contains('hit'))return;
          if(bad)return say(s.ng||kid('それじゃ ないよ。もういちど！','それではありません。もう一度どうぞ'),1);
          if(s.order&&i!==next)return say(kid('じゅんばんに さわろう','順番にさわってください'),1);
          next++;e.classList.add('hit');if(!--left)done();else say(kid('そう！ あと ','あと ')+left);
        });
      });
      var g=0;while((s.no||[]).indexOf(g)>=0)g++;finger(f,[P[g]]);
    },
    // おしている間だけ動く。up=おすと上へ(kaze は down)。光る帯の中に入れて keep 秒たもつ
    hold:function(f,s){
      var y=s.y||.8,v=0,on=false,t=0,z=s.zone||[.18,.5],e,b=el('<div class="slot" style="left:4%;right:4%;top:'+z[0]*100+'%;height:'+(z[1]-z[0])*100+'%">'+R(s.label||kid('ここまで','この高さへ'))+'</div>');
      f.appendChild(b);e=el('<div class="c" style="width:64px;height:64px;margin:-32px 0 0 -32px;left:50%">'+pic(s.item)+'</div>');f.appendChild(e);finger(f,[[.72,.8]]);
      grab(f,function(){on=true},null,function(){on=false});
      var kd=function(e2){if(e2.key===' '&&e2.target.tagName!=='BUTTON'){on=e2.type==='keydown';e2.preventDefault()}};dlg.addEventListener('keydown',kd);dlg.addEventListener('keyup',kd);clean.push(function(){dlg.removeEventListener('keydown',kd);dlg.removeEventListener('keyup',kd)});
      frame(function(d){var dir=(on?-1:1)*(s.down?-1:1);v+=dir*1.5*d;v=Math.max(-.5,Math.min(.5,v));y+=v*d;if(y<.12){y=.12;v=0}if(y>.86){y=.86;v=0}e.style.top=y*100+'%';var i=y>z[0]&&y<z[1];b.classList.toggle('on',i);if(i&&(t+=d)>(s.keep||.8))done();if(!i)t=Math.max(0,t-d)});
    },
    // おしつづけて、ゲージをためる(はなしても減らない)
    fill:function(f,s){
      var on=false,p=0,m=el('<div class="slot" style="left:12%;right:12%;bottom:18px;height:26px;overflow:hidden"><i style="position:absolute;left:0;top:0;bottom:0;background:#F5B21E"></i></div>'),e=el('<div class="c" style="width:96px;height:96px;left:50%;top:42%;margin:-48px 0 0 -48px">'+pic(s.item)+'</div>');
      f.appendChild(e);f.appendChild(m);finger(f,[[.6,.5]]);grab(f,function(){on=true;say(kid('そのまま おしていてね','そのまま押し続けます'))},null,function(){on=false;if(p<1)say(kid('もうすこし！ また おしてね','もう少し。もう一度押してください'),1)});
      frame(function(d){if(on&&p<1){p=Math.min(1,p+d/(s.sec||1.6));m.firstElementChild.style.width=p*100+'%';if(s.move)e.style.top=(42+p*22)+'%';if(p>=1)done()}});
    },
    // ます目。stop:1 なら、岩かはしまで止まらない。A=自分 G=めあて #=岩 o=ひろうもの
    grid:function(f,s){
      var H=s.map.length,W=s.map[0].length,x=0,y=0,g=[],sx,sy,it,mv=false,c=Math.min(100/W*3.3,100/H*2.06);
      var box=el('<div style="position:absolute;left:50%;top:50%;width:'+W*c+'px;height:'+H*c+'px;transform:translate(-50%,-50%);background:rgba(255,255,255,.45);border-radius:8px"></div>');f.appendChild(box);
      function cell(i,j,h,z){var e=el('<div class="c" style="width:'+c+'px;height:'+c+'px;z-index:'+(z||1)+'">'+h+'</div>');e.style.left=i*c+'px';e.style.top=j*c+'px';box.appendChild(e);return e}
      s.map.forEach(function(r,j){for(var i=0;i<W;i++){cell(i,j,'<i style="position:absolute;inset:1px;border-radius:6px;background:rgba(255,255,255,.4)"></i>');var q=r[i];if(q==='#')cell(i,j,pic(s.rock||'ic:stone'));if(q==='G')cell(i,j,pic(s.goal||'ic:flag'));if(q==='o')g.push([i,j,cell(i,j,pic(s.pick||'ic:wheat'))]);if(q==='A'){sx=i;sy=j}}});
      var all=g.slice();x=sx;y=sy;it=cell(x,y,pic(s.item),3);it.style.transition='left .28s,top .28s';
      function reset(){x=sx;y=sy;g=all.slice();all.forEach(function(o){o[2].style.opacity=1});it.style.left=x*c+'px';it.style.top=y*c+'px'}
      function go(dx,dy){
        if(mv||!$('#n').disabled)return;var n=0;
        while(true){var a=x+dx,b=y+dy;if(a<0||b<0||a>=W||b>=H||s.map[b][a]==='#')break;x=a;y=b;n++;g=g.filter(function(o){if(o[0]===x&&o[1]===y){o[2].style.opacity=.12;return false}return true});if(!s.stop||s.map[y][x]==='G')break}
        if(!n)return say(kid('そっちは とおれないよ','そちらへは進めません'),1);
        it.style.left=x*c+'px';it.style.top=y*c+'px';mv=true;later(calm?0:290,function(){mv=false;
          if(s.map[y][x]==='G'){if(g.length){say(s.miss||kid('まだ のこっているよ','まだ残っています'),1);reset()}else done()}
          else if(s.stop&&(x===0||y===0||x===W-1||y===H-1))say(kid('とまったね。つぎは どっち？','止まりました。次はどちらへ？'))});
      }
      var p0;grab(f,function(p){p0=p},null,function(p){var dx=(p[0]-p0[0])*1.6,dy=p[1]-p0[1];if(Math.hypot(dx,dy)<.07){var r=box.getBoundingClientRect(),q=f.getBoundingClientRect();dx=p[0]*q.width+q.left-r.left-(x+.5)*c;dy=p[1]*q.height+q.top-r.top-(y+.5)*c}Math.abs(dx)>Math.abs(dy)?go(dx>0?1:-1,0):go(0,dy>0?1:-1)});
      var kd=function(e){var k={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(k){e.preventDefault();go(k[0],k[1])}};dlg.addEventListener('keydown',kd);clean.push(function(){dlg.removeEventListener('keydown',kd)});
      finger(f,s.show||[[.35,.75],[.35,.3]]);f._reset=reset;
      var rb=el('<button type="button" class="k" style="position:absolute;right:6px;bottom:6px;min-height:36px;font-size:13px;z-index:8">'+kid('さいしょから','最初から')+'</button>');rb.addEventListener('pointerdown',function(e){e.stopPropagation()});rb.onclick=reset;f.appendChild(rb);
    },
    // 物を引きずって、わくへ。物をタップ→わくをタップでもよい。to は1つの物に1つのわく
    drag:function(f,s){
      var n=s.items.length,sel=null,left=n,it=[],sl=[],w=.9/s.slots.length;
      s.slots.forEach(function(t,i){var e=el('<button type="button" class="slot" style="font-family:inherit;top:8%;height:36%;width:'+(w*100-3)+'%;left:'+(5+i*w*100+1.5)+'%;cursor:pointer">'+R(t)+'</button>');f.appendChild(e);sl.push(e);e.onclick=function(){if(sel!==null)drop(sel,i)}});
      s.items.forEach(function(t,i){
        var card=!/^(ic:|\/)/.test(t),h=[(i+.5)/n,.76],e=el('<button type="button" class="t'+(card?' card':'')+'">'+(card?R(t):pic(t))+'</button>');e.style.left=h[0]*100+'%';e.style.top=h[1]*100+'%';e._h=h;f.appendChild(e);it.push(e);
        e.onclick=function(){if(e._d)return;it.forEach(function(q){q.classList.remove('on')});sel=i;e.classList.add('on');say(kid('つぎは わくを タップ','次は枠を押します'))};
      });
      function drop(i,j){var e=it[i];if(e._d)return;if((s.to?s.to[i]:0)!==j){say(s.ng||kid('そこには あわないみたい','そこには合わないようです'),1);e.style.left=e._h[0]*100+'%';e.style.top=e._h[1]*100+'%';return}
        e._d=1;sel=null;e.classList.remove('on');var k=it.filter(function(q){return q._d&&q._s===j}).length;e._s=j;var r=sl[j],R0=f.getBoundingClientRect(),q=r.getBoundingClientRect();e.style.left=((q.left-R0.left+q.width/2)/R0.width*100+(k?k*9-4:0))+'%';e.style.top=((q.top-R0.top+q.height*.66)/R0.height*100)+'%';sl[j].classList.add('on');if(!--left)done();else say(kid('そう！ つぎは これ','次もどうぞ'))}
      var cur=null,p0;grab(f,function(p,e){cur=null;var b=e.target.closest&&e.target.closest('.t');if(!b||b._d)return false;cur=it.indexOf(b);p0=p},function(p){if(cur===null||!near(p,p0,.05)&&0)return;it[cur].style.left=p[0]*100+'%';it[cur].style.top=p[1]*100+'%'},function(p){
        if(cur===null)return;var c=cur,e=it[c];cur=null;if(near(p,p0,.06)){e.style.left=e._h[0]*100+'%';e.style.top=e._h[1]*100+'%';e.onclick();return}
        var R0=f.getBoundingClientRect(),j=-1;sl.forEach(function(q,k){var r=q.getBoundingClientRect(),X=p[0]*R0.width+R0.left,Y=p[1]*R0.height+R0.top;if(X>r.left-14&&X<r.right+14&&Y>r.top-14&&Y<r.bottom+20)j=k});
        if(j<0){e.style.left=e._h[0]*100+'%';e.style.top=e._h[1]*100+'%'}else drop(c,j)});
      finger(f,[[.5/n,.78],[(5+w*100*((s.to?s.to[0]:0)+.5))/100,.3]]);
    },
    // うしろへ引いて、はなす
    pull:function(f,s){
      var o=[.24,.72],e=el('<div class="c" style="width:44px;height:44px;margin:-22px 0 0 -22px;z-index:3">'+pic(s.item||'ic:stone')+'</div>'),g=el('<div class="t glow" style="left:80%;top:34%;width:68px;height:68px;margin:-34px 0 0 -34px">'+pic(s.goal||'ic:target')+'</div>'),sv=el('<svg viewBox="0 0 100 100" preserveAspectRatio="none"><line stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke" stroke-dasharray="5 5"/></svg>'),fly=null,ln=sv.firstElementChild;
      f.appendChild(sv);f.appendChild(g);f.appendChild(e);function put(p){e.style.left=p[0]*100+'%';e.style.top=p[1]*100+'%'}put(o);var p1=o;
      grab(f,function(){return !fly},function(p){p1=[Math.max(.04,Math.min(.5,p[0])),Math.max(.3,Math.min(.95,p[1]))];put(p1);var vx=(o[0]-p1[0])*5,vy=(o[1]-p1[1])*5;ln.setAttribute('x1',o[0]*100);ln.setAttribute('y1',o[1]*100);ln.setAttribute('x2',(o[0]+vx)*100);ln.setAttribute('y2',(o[1]+vy)*100)},function(){
        if(near(p1,o,.08)){put(o);return say(kid('もっと うしろへ ひっぱろう','もっと後ろへ引いてください'),1)}fly=[o[0],o[1],(o[0]-p1[0])*7.5,(o[1]-p1[1])*7.5]});
      frame(function(d){if(!fly)return;fly[0]+=fly[2]*d;fly[1]+=fly[3]*d;fly[3]+=.55*d;put(fly);if(near(fly,[.8,.34],.24)){fly=null;g.classList.add('hit');done()}else if(fly[0]>1.1||fly[0]<-.1||fly[1]>1.1||fly[1]<-.6){fly=null;p1=o;put(o);say(s.ng||kid('おしい！ まとと はんたいの ほうへ ひっぱってみよう','惜しい。的と反対の方へ引いてみてください'),1)}});
      finger(f,[o,[.09,.84]]);
    },
    // 光の輪が重なったときにタップ。rest は、たたかない番号
    beat:function(f,s){
      var N=s.n||4,rest=s.rest||[],T=s.sec||1.25,t=-.6,hit=0,c=-1,ok=[],a=el('<div class="slot" style="left:50%;top:50%;width:84px;height:84px;margin:-42px;border-radius:50%;border-style:solid"></div>'),r=el('<div style="position:absolute;left:50%;top:50%;border:5px solid #F5B21E;border-radius:50%;pointer-events:none"></div>');
      f.appendChild(a);f.appendChild(r);finger(f,[[.62,.62]]);
      function tap(){if(!$('#n').disabled)return;var u=t/T,k=Math.round(u),d=Math.abs(u-k)*T,m=((k%N)+N)%N;if(rest.indexOf(m)>=0&&Math.abs(u-k)<.45){hit=0;return say(kid('ここは たたかずに まとう','ここは、たたかずに待ちます'),1)}if(d<.24&&ok.indexOf(k)<0){ok.push(k);hit++;say(kid('ぴったり！ ','ぴったりです ')+hit);if(hit>=(s.need||3))done()}else if(d>=.24)say(kid('わが かさなる ときに たたこう','輪が重なったときに、たたきます'),1)}
      grab(f,tap);var kd=function(e){if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)tap()}};dlg.addEventListener('keydown',kd);clean.push(function(){dlg.removeEventListener('keydown',kd)});
      frame(function(d){t+=d;var u=t/T,k=Math.ceil(u-.0001),q=k-u,m=((k%N)+N)%N,z=84+q*120,R1=rest.indexOf(m)>=0;r.style.width=r.style.height=z+'px';r.style.margin=-z/2+'px';r.style.borderColor=R1?'#8893A8':'#F5B21E';if(k!==c){c=k;a.innerHTML=R(R1?(s.shh||'しー'):(s.word||'トン'))}});
    },
    // お手本の数だけ、同じ間でたたく
    echo:function(f,s){
      var L=s.notes||[0,.6,1.2],b=[],my=[],lst=true,again=el('<button type="button" class="k" style="position:absolute;left:8px;bottom:8px;min-height:38px;font-size:14px">'+kid('もういちど きく','もう一度見る')+'</button>');
      L.forEach(function(q,i){var e=el('<div class="t" style="left:'+((i+1)/(L.length+1)*100)+'%;top:42%"></div>');f.appendChild(e);b.push(e)});f.appendChild(again);
      function show(){lst=true;my=[];b.forEach(function(e){e.classList.remove('on')});say(kid('よく みて…','よく見てください…'));L.forEach(function(q,i){later(500+q*1000,function(){b[i].classList.add('on');later(300,function(){b[i].classList.remove('on')})})});later(900+L[L.length-1]*1000,function(){lst=false;say(kid('こんどは きみの ばん！ タップ','同じ間でタップしてください'))})}
      again.addEventListener('pointerdown',function(e){e.stopPropagation()});again.onclick=show;show();
      grab(f,function(){if(lst||!$('#n').disabled)return;my.push(performance.now()/1000);var i=my.length-1;b[i].classList.add('on');if(i<L.length-1)return;var bad=L.some(function(q,k){return Math.abs((my[k]-my[0])-(q-L[0]))>.42});if(bad){lst=true;say(kid('おしい！ もういちど','惜しい。もう一度'),1);later(900,show)}else done()});
    },
    // 道をなぞる
    trace:function(f,s){
      var P=s.path||[[.1,.75],[.35,.4],[.6,.65],[.9,.3]],pts=[],i,j,k=0;for(i=0;i<P.length-1;i++)for(j=0;j<14;j++)pts.push([P[i][0]+(P[i+1][0]-P[i][0])*j/14,P[i][1]+(P[i+1][1]-P[i][1])*j/14]);pts.push(P[P.length-1]);
      var str=function(a){return a.map(function(p){return p[0]*100+','+p[1]*100}).join(' ')},sv=el('<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="30" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" points="'+str(pts)+'"/><polyline fill="none" stroke="#F5B21E" stroke-width="10" vector-effect="non-scaling-stroke" stroke-linecap="round" points=""/></svg>');
      f.appendChild(sv);var e=el('<div class="c" style="width:54px;height:54px;margin:-27px 0 0 -27px">'+pic(s.item)+'</div>'),g=s.goal&&el('<div class="c" style="width:48px;height:48px;margin:-24px 0 0 -24px;left:'+P[P.length-1][0]*100+'%;top:'+P[P.length-1][1]*100+'%">'+pic(s.goal)+'</div>');if(g)f.appendChild(g);f.appendChild(e);
      function put(){e.style.left=pts[k][0]*100+'%';e.style.top=pts[k][1]*100+'%';sv.lastElementChild.setAttribute('points',str(pts.slice(0,k+1)))}put();
      function mv(p){var b=k;for(var i=k;i<Math.min(pts.length,k+6);i++)if(near(p,pts[i],.17))b=i;if(b!==k){k=b;put();if(k>=pts.length-2){k=pts.length-1;put();done()}}}
      grab(f,mv,mv,function(){if(k<pts.length-1)say(kid('そこから つづけて なぞろう','そこから続けてなぞれます'))});finger(f,P,2600);
    },
    // こすって見つける
    wipe:function(f,s){
      f.appendChild(el('<div class="c" style="inset:0;flex-direction:column;gap:6px;font-size:16px;line-height:1.5;text-align:center;color:'+(s.ink||'#2B2A33')+'"><div style="width:84px;height:84px">'+pic(s.item).replace('<img','<img style="width:100%;height:100%"')+'</div>'+R(s.text||'')+'</div>'));
      var C=8,W=5,left=C*W,N=left;for(var i=0;i<C*W;i++){var e=el('<i style="position:absolute;left:'+(i%C)*12.5+'%;top:'+Math.floor(i/C)*20+'%;width:12.7%;height:20.3%;background:'+(s.cover||'#8fa1b5')+';transition:opacity .2s"></i>');f.appendChild(e)}
      function mv(p){[].forEach.call(f.querySelectorAll('i'),function(e,i){if(e._o)return;if(near(p,[((i%C)+.5)/C,(Math.floor(i/C)+.5)/W],.2)){e._o=1;e.style.opacity=0;if(--left<N*.4)done()}})}
      grab(f,mv,mv);finger(f,[[.2,.4],[.8,.4],[.3,.65]],2000);
    },
    // 二つ(いくつか)を順に結ぶ。pair は正しい組
    link:function(f,s){
      var P=s.at||[[.2,.3],[.8,.3],[.2,.72],[.8,.72]],b=[],a=null,sv=el('<svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg>'),need=s.seq?s.seq.length-1:1,n=0;f.appendChild(sv);
      s.items.forEach(function(t,i){var card=!/^(ic:|\/)/.test(t),e=el('<button type="button" class="t'+(card?' card':'')+'">'+(card?R(t):pic(t))+'</button>');e.style.left=P[i][0]*100+'%';e.style.top=P[i][1]*100+'%';f.appendChild(e);b.push(e);
        e.onclick=function(){if(!$('#n').disabled)return;
          if(a===null){if(s.seq&&i!==s.seq[0])return say(kid('ひかっている ほしから はじめよう','光っている所から始めます'),1);a=i;e.classList.remove('glow');e.classList.add('on');return say(kid('つぎは どこへ？','次は、つなぐ相手を押します'))}
          if(i===a){if(!s.seq){a=null;e.classList.remove('on')}return}
          var good=s.seq?i===s.seq[n+1]:s.pair.indexOf(a)>=0&&s.pair.indexOf(i)>=0;
          if(!good){if(!s.seq){b[a].classList.remove('on');a=null}return say(s.ng||kid('そこには つながらないみたい','その二つは結びつかないようです'),1)}
          var l=document.createElementNS('http://www.w3.org/2000/svg','line');[['x1',P[a][0]*100],['y1',P[a][1]*100],['x2',P[i][0]*100],['y2',P[i][1]*100],['stroke',s.line||'#F5B21E'],['stroke-width',5],['vector-effect','non-scaling-stroke']].forEach(function(q){l.setAttribute(q[0],q[1])});sv.appendChild(l);
          e.classList.add('on');a=i;if(++n>=need)done()}});
      var q=s.seq||s.pair;b[q[0]].classList.add('glow');finger(f,[P[q[0]],P[q[1]]],1800);
    },
    // 読んで選ぶ
    pick:function(f,s){
      f.style.cssText='height:auto;background:none;border:0;overflow:visible;touch-action:auto;cursor:default';f.appendChild(el('<div class="q">'+(s.item?'<div style="width:64px;height:64px;margin:0 auto 4px" class="c1">'+pic(s.item).replace('<img','<img style="width:100%;height:100%;object-fit:contain"')+'</div>':'')+R(s.q)+'</div>'));
      s.opts.forEach(function(o){var b=el('<button type="button" class="k o">'+R(o[0])+'</button>');f.appendChild(b);b.onclick=function(){if(o[1]){b.classList.add('ok');done();if(o[2])say(o[2])}else{b.classList.add('no');say(o[2]||kid('もういちど かんがえてみよう','もう一度考えてみましょう'),1)}}});
    },
    // キーを打つ(スマホは画面のキー)
    key:function(f,s){
      var w=s.word,n=0,d=el('<div class="c" style="inset:0;flex-direction:column;gap:10px"><div style="font-size:22px">'+R(s.jp)+'</div><div style="font:700 40px/1 monospace;letter-spacing:.12em" id="w"></div><div class="kb"></div></div>');f.appendChild(d);
      function draw(){$('#w').innerHTML='<span style="opacity:.3">'+w.slice(0,n)+'</span>'+(n<w.length?'<span style="border-bottom:5px solid #F5B21E;background:#fff;border-radius:6px">'+w[n]+'</span>'+w.slice(n+1):'')}draw();
      function hit(c){if(n>=w.length)return;if(c.toLowerCase()===w[n]){n++;draw();if(n>=w.length)done();else say(kid('そう！','その調子です'))}else say(kid('つぎは ','次は ')+w[n].toUpperCase(),1)}
      w.split('').filter(function(c,i,a){return a.indexOf(c)===i}).sort().forEach(function(c){var b=el('<button type="button">'+c.toUpperCase()+'</button>');b.onclick=function(){hit(c)};$('.kb').appendChild(b)});
      var kd=function(e){if(/^[a-z]$/i.test(e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();hit(e.key)}};dlg.addEventListener('keydown',kd);clean.push(function(){dlg.removeEventListener('keydown',kd)});
    },
    // 景色を動かして、わくに入れ、シャッター
    shot:function(f,s){
      var x=.92,y=.7,p0,q0,e=el('<div class="c" style="width:58px;height:58px;margin:-29px 0 0 -29px">'+pic(s.item)+'</div>'),b=el('<div class="slot" style="left:36%;top:26%;width:28%;height:46%"></div>'),sh=el('<button type="button" class="t" aria-label="シャッター" style="left:88%;top:80%;border:6px solid #fff;background:#ccc"></button>');f.appendChild(e);f.appendChild(b);f.appendChild(sh);
      function put(){e.style.left=x*100+'%';e.style.top=y*100+'%';b.classList.toggle('on',inn())}function inn(){return x>.39&&x<.61&&y>.3&&y<.68}put();
      sh.addEventListener('pointerdown',function(e){e.stopPropagation()});sh.onclick=function(){if(inn()){f.animate&&!calm&&f.animate([{filter:'brightness(3)'},{filter:'none'}],350);done()}else say('まだ枠の外です。景色を動かしてください',1)};
      grab(f,function(p){p0=p;q0=[x,y]},function(p){x=Math.max(.05,Math.min(.95,q0[0]+p[0]-p0[0]));y=Math.max(.1,Math.min(.9,q0[1]+p[1]-p0[1]));put()});finger(f,[[.6,.6],[.2,.42]]);
    }
  };

  function render(){
    off();var N=D.steps.length;
    if(step<0){
      dlg.innerHTML='<img class="hero" alt="" src="/img/games/'+game+'.webp"><h2 tabindex="-1">'+R(D.name)+'</h2><p class="big">'+R(D.lead)+'</p>'+
        '<div class="row"><button type="button" class="k" id="x">'+(ask?kid('すぐに あそぶ','すぐに始める'):'とじる')+'</button><button type="button" class="k go pop" id="n">'+kid('れんしゅうする','練習する')+'</button></div><p style="font-size:13px;margin:8px 0 0;text-align:center">'+kid('1ぷんくらい。いつでも やめられるよ。','1分ほどです。途中でやめられます。')+'</p>';
      $('.hero').onerror=function(){this.remove()};
    }else if(step<N){
      var s=D.steps[step];
      dlg.innerHTML='<div class="dots" aria-hidden="true">'+D.steps.concat([0]).map(function(_,i){return '<i class="'+(i<=step?'on':'')+'"></i>'}).join('')+'</div><h2 tabindex="-1">'+R(s.t)+'</h2><p>'+R(s.d)+'</p><div class="f" role="group" aria-label="れんしゅうの がめん"></div><div class="msg" role="status"></div>'+
        '<div class="row"><button type="button" class="k" id="x">'+kid('とばす','とばす')+'</button><button type="button" class="k go" id="n" disabled>'+kid('つぎへ','次へ')+'</button></div>';
      K[s.k]($('.f'),s);
    }else{
      dlg.innerHTML='<h2 tabindex="-1">'+kid('じゅんび かんりょう！','準備ができました')+'</h2><ul class="tips">'+D.tips.map(function(t){return '<li>'+R(t)+'</li>'}).join('')+'</ul><div class="row"><button type="button" class="k" id="b">'+kid('もういちど','もう一度')+'</button><button type="button" class="k go pop" id="n">'+kid('あそぶ','始める')+'</button></div>'+
        '<p style="text-align:center;margin:10px 0 0;font-size:14px"><a href="'+(game==='sheep'?'/sheep/':'./')+'guide.html" style="color:var(--c)">'+kid('くわしい あそびかた','くわしい解説を読む')+'</a></p>';
      $('#b').onclick=function(){step=0;render()};
    }
    $('#n').onclick=function(){if(step>=N)return close();step++;render()};
    var x=$('#x');if(x)x.onclick=function(){step<0?close():(step++,render())};
    dlg.scrollTop=0;var h=$('h2');if(h)h.focus({preventScroll:true});
  }
  function open(a){if(!D)return;ask=!!a;step=-1;dlg.style.setProperty('--c',D.c||'#1F6E8C');dlg.style.setProperty('--b',D.b||'linear-gradient(#BFE3F2,#8CC3A0)');render();if(!dlg.open)dlg.showModal();place()}
  function close(){off();if(dlg.open)dlg.close()}
  function place(){
    if(!tab)return;var E=window.KEdge,t;if(!D||!E||!E.idle()||dlg.open||document.querySelector('dialog[open]')){tab.hidden=true;return}
    var o=E.at(),H=innerHeight;function clash(s,t){if(!o||o[0]!==s)return false;var q=Math.max(4,Math.min(H-128,H*o[1]-62));return Math.abs(q-t)<132}
    function put(s,t){tab.className='tab '+s;tab.style.top=t+'px';tab.hidden=false}
    if(!tab.hidden&&at&&(t=E.free(at[0],at[1]))>=0&&!clash(at[0],t))return put(at[0],t);
    for(var p=0;p<2;p++)for(var i=0;i<E.spots.length;i++){var s=E.spots[i];t=E.free(s[0],s[1],!p);if(t>=0&&!clash(s[0],t)){at=s;return put(s[0],t)}}
    tab.hidden=true;
  }
  window.KTutorial=function(d){
    D=d;host=document.createElement('div');host.id='k-tutorial';root=host.attachShadow({mode:'open'});
    root.innerHTML='<style>'+CSS+'</style>'+(auto?'<button type="button" class="tab r" hidden aria-haspopup="dialog"><span>'+kid('れんしゅう','遊び方')+'</span></button>':'')+'<dialog></dialog>';document.body.appendChild(host);dlg=$('dialog');tab=$('.tab');
    dlg.addEventListener('close',function(){off();seen();if(tab)setTimeout(place,300)});
    // 練習の操作が、うしろのゲームに伝わらないようにする
    ['pointerdown','pointermove','pointerup','pointercancel','mousedown','mousemove','mouseup','click','touchstart','touchmove','touchend','keydown','keyup','wheel','contextmenu'].forEach(function(t){host.addEventListener(t,function(e){e.stopPropagation()})});
    if(tab){tab.onclick=function(){open(false)};setInterval(place,1200);addEventListener('resize',place)}
    document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('[data-tutorial]');if(a){e.preventDefault();open(false)}});
    var want=/[?&]tutorial=1/.test(location.search);
    if(want||auto&&!mem()[game]&&!played())setTimeout(function(){/* もう遊びはじめていたら、じゃまをしない */if(!want&&touched)return place();open(true)},want?100:300);else place();
  };
  function boot(){var s=document.createElement('script');s.src='/tutorial/'+game+'.js';s.charset='utf-8';document.head.appendChild(s)}
  if(document.readyState==='complete')boot();else addEventListener('load',boot);
})();
