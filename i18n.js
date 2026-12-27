/* ゲームを英語でも遊べるようにする共通スクリプト。
   - 使い方:<head> の中(ゲームのスクリプトより前)に1行。defer は付けない。
       <script src="/i18n.js" data-dict="en.js" data-in="footer"></script>
     data-dict=英語の辞書(そのゲームのフォルダの en.js)、data-in=切りかえボタンを入れる場所(CSSセレクタ)
     data-style=ボタンの見た目(省略可)、data-watch=中身が作りなおされる窓(省略可)、data-fit=canvasの文字の幅の上限(省略可)
   - ゲーム本体の日本語は書きかえない。画面に出る直前に、辞書にある文だけを英語に差しかえる
     (HTMLの文字、aria-label などの属性、canvas の fillText)。辞書にない文は日本語のまま出る。
   - 英語になるのは、?lang=en で開いたときと、ボタンで選んだとき。選んだ言葉は端末の koinonia.lang に残る。
     日本語のときは、ボタンを出すほかは何もしない(辞書も読みこまない)。
   - 訳もれは KI18N.missing に集まる(確認用)。
   仕様:docs/games/i18n.md */
(function(){
  'use strict';
  var me=document.currentScript,KEY='koinonia.lang',lang='ja';
  var q=/[?&]lang=(en|ja)\b/.exec(location.search);
  try{lang=localStorage.getItem(KEY)||'ja'}catch(e){}
  if(q){lang=q[1];try{localStorage.setItem(KEY,lang)}catch(e){}}
  var en=lang==='en';
  var JA=/[\u3001\u3002\u300c\u300d\u2460-\u2473\u3040-\u30ff\u3400-\u9fff]/,NUM='\\d+(?:[.:]\\d+)*';
  var dict=Object.create(null),pats=[],cache=Object.create(null),missing=Object.create(null);
  var K=window.KI18N={lang:lang,missing:missing,tr:function(s){return en?tr(String(s)):s},add:add,
    // 自分で行を折り返すゲーム用。英語は訳してから語ごとに、日本語はそのまま(1字ずつ)返す
    words:function(s){return en?tr(String(s)).match(/\S+\s*/g)||[]:s}};

  function norm(s){return s.replace(/\{([^|{}]+)\|[^{}]*\}/g,'$1').replace(/[\s\u3000]+/g,' ').trim()}
  function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
  /* 鍵の書き方: # は数字、{} は何でも(中身も訳す)。{} のある鍵の訳は {1} {2}… で順に受ける */
  function add(o){
    Object.keys(o).forEach(function(k){
      var n=norm(k);
      // # と数字がまざった鍵(「# / 12 面」)は、数字をまとめて # にする早道では引けないので、型として調べる
      if(n.indexOf('{}')<0&&!(n.indexOf('#')>=0&&/\d/.test(n))){dict[n]=o[k];return}
      pats.push([new RegExp('^'+n.split(/(#|\{\})/).map(function(p){return p==='#'?'('+NUM+')':p==='{}'?'(.+?)':esc(p)}).join('')+'$'),o[k]]);
    });
    cache=Object.create(null);
  }
  add({'\u3002':'.','\u3001':','}); // タグのあとに残った句読点
  function out(v,a){
    if(typeof v==='function')return v.apply(null,a);
    var i=0;
    return v.replace(/\{(\d)\}|#(\d)?/g,function(m,w,n){return w?a[w-1]:n?a[n-1]:a[i++]});
  }
  function core(s){
    if(s in dict)return out(dict[s],[]);
    var a=[],k=s.replace(new RegExp(NUM,'g'),function(m){a.push(m);return '#'});
    if(k in dict)return out(dict[k],a);
    for(var i=0;i<pats.length;i++){
      var m=pats[i][0].exec(s);
      if(m)return out(pats[i][1],m.slice(1).map(function(x){return JA.test(x)?tr(x):x}));
    }
    return null;
  }
  // 前後に ★ 🔒 ✓ ▶ などの印や「」が付いただけの文は、中だけを引く(印つきの鍵を書かなくてすむように)
  function around(n){
    var m=/^「([^「」]+)」$/.exec(n),r=m&&core(m[1]);if(r!=null&&m)return '\u201c'+r+'\u201d';
    m=/^((?:[^\p{L}\p{N}\p{P}]|[\u30fb])+)(.+)$/u.exec(n);if(m&&(r=core(m[2])||around(m[2])))return m[1].replace(/\u30fb/g,'\u00b7')+r;
    m=/^(.+?)([^\p{L}\p{N}\p{P}]+)$/u.exec(n);if(m&&(r=core(m[1])||around(m[1])))return r+m[2];
    return null;
  }
  function tr(s){
    if(!JA.test(s))return s;
    if(s in cache)return cache[s];
    var n=norm(s),r=core(n);
    if(r==null)r=around(n);
    if(r==null){missing[n]=1;return s}
    // 前後の空白は残す(となりの文字とくっつかないように)
    r=(/^[\s\u3000]/.test(s)?' ':'')+r+(/[\s\u3000]$/.test(s)?' ':'');
    if(Object.keys(cache).length>2000)cache=Object.create(null);
    return cache[s]=r;
  }

  function button(){
    var sel=me.getAttribute('data-in')||'body',box=document.querySelector(sel);
    if(!box||box.querySelector('#ki18n'))return;
    var old=document.getElementById('ki18n');if(old)old.remove();
    var b=document.createElement('button');
    b.id='ki18n';b.type='button';b.setAttribute('data-noruby','');b.lang=en?'ja':'en';b.textContent=en?'日本語':'English';
    b.setAttribute('aria-label',en?'日本語にする':'Play in English');
    var css=me.getAttribute('data-style');if(css)b.style.cssText=css;
    b.addEventListener('click',function(e){
      e.stopPropagation();
      try{localStorage.setItem(KEY,en?'ja':'en')}catch(x){}
      var u=new URL(location.href);u.searchParams.set('lang',en?'ja':'en');location.replace(u.href);
    });
    ['pointerdown','touchstart','mousedown'].forEach(function(n){b.addEventListener(n,function(e){e.stopPropagation()})});
    box.appendChild(b);
  }
  document.addEventListener('DOMContentLoaded',function(){
    button();
    // data-watch:作りなおされる窓(ダイアログ)の中にボタンを置くとき、窓が開くたびに入れなおす
    var w=me.getAttribute('data-watch'),e=w&&document.querySelector(w);
    if(e)new MutationObserver(button).observe(e,{childList:true});
  });
  if(!en)return;

  document.documentElement.lang='en';
  // アンケートはフォームが日本語だけなので、英語のときはつまみを出さない
  var st=document.createElement('style');st.textContent='#k-feedback{display:none!important}';document.head.appendChild(st);

  var ATTR=['aria-label','placeholder','title','alt'];
  function skip(e){return !e||e.id==='ki18n'||/^(SCRIPT|STYLE|TEXTAREA)$/.test(e.nodeName)||e.closest&&e.closest('#ki18n,[data-no-i18n]')}
  function flat(r){ // ふりがなを外して、文をひとつながりにする
    var p=r.parentNode;if(!p)return;
    r.querySelectorAll('rt,rp').forEach(function(x){x.remove()});
    while(r.firstChild)p.insertBefore(r.firstChild,r);
    p.removeChild(r);p.normalize();
  }
  function text(n){
    if(!JA.test(n.data)||skip(n.parentNode))return;
    var r=tr(n.data);
    if(r===n.data)return;
    var a=n.previousSibling,b=n.nextSibling;
    // 英語は語の間に空白がいる(<b> などのとなり)
    if(a&&a.nodeType===1&&/^(B|STRONG|EM|SPAN|I)$/.test(a.nodeName)&&/^[A-Za-z(]/.test(r))r=' '+r;
    if(b&&b.nodeType===1&&/^(B|STRONG|EM|SPAN|I)$/.test(b.nodeName)&&/[A-Za-z,.:;]$/.test(r))r+=' ';
    n.data=r;
  }
  function attrs(e){
    for(var i=0;i<ATTR.length;i++){var v=e.getAttribute(ATTR[i]);if(v&&JA.test(v)){var r=tr(v.replace(/<rt>.*?<\/rt>|<[^>]+>/g,''));if(r!==v)e.setAttribute(ATTR[i],r)}}
    if(e.nodeName==='A'&&/\/games\/(#.*)?$/.test(e.getAttribute('href')||''))e.setAttribute('href','/en/play.html');
    // あそびかたガイドは日本語だけなので、英語のときは入口を出さない
    if(e.nodeName==='A'&&/(^|\/)guide\.html$/.test(e.getAttribute('href')||''))e.style.display='none';
  }
  function walk(root){
    if(root.nodeType===3){
      var ru=root.parentNode&&root.parentNode.closest&&root.parentNode.closest('ruby');
      if(ru){var p=ru.parentNode;flat(ru);if(p)walk(p);return}
      text(root);return;
    }
    if(root.nodeType!==1||skip(root))return;
    if(root.nodeName==='RUBY'){var q=root.parentNode;if(q){flat(root);walk(q)}return}
    root.querySelectorAll('ruby').forEach(flat);
    attrs(root);root.querySelectorAll('[aria-label],[placeholder],[title],[alt],a').forEach(function(e){if(!skip(e))attrs(e)});
    var w=document.createTreeWalker(root,4),l=[],n;while(n=w.nextNode())l.push(n);
    l.forEach(text);
  }
  var OPT={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR};
  var ob=new MutationObserver(function(ms){
    // ふりがなの付いた文は、先に全部つないでから訳す(「ヨハネの」だけで引かないように)
    ms.forEach(function(m){if(m.type==='childList'&&m.target.isConnected)m.target.querySelectorAll('ruby').forEach(flat)});
    ms.forEach(function(m){
      if(m.type==='childList')m.addedNodes.forEach(function(n){if(n.isConnected)walk(n)});
      else if(m.type==='characterData'){if(m.target.isConnected)walk(m.target)}
      else if(!skip(m.target))attrs(m.target);
    });
  });
  ob.observe(document.documentElement,OPT);
  // 「れんしゅう」など、別の囲い(Shadow DOM)の中の文字も訳す。アンケートは出さないので見ない
  var as=Element.prototype.attachShadow;
  if(as)Element.prototype.attachShadow=function(){var r=as.apply(this,arguments);if(this.id!=='k-feedback')ob.observe(r,OPT);return r};

  // このスクリプトより前に読まれていた所(<title> など)
  document.addEventListener('DOMContentLoaded',function(){walk(document.documentElement)});

  // canvas の文字。もとの日本語の幅の data-fit 倍(なければ制限なし)をこえるときは、横に縮めて収める
  var P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype,fit=+(me&&me.getAttribute('data-fit'))||0;
  if(P){
    var mt=P.measureText;
    ['fillText','strokeText'].forEach(function(k){
      var o=P[k];
      P[k]=function(s,x,y,w){
        s=String(s);var r=tr(s);
        if(r!==s&&fit){var lim=mt.call(this,s).width*fit;w=w==null?lim:Math.min(w,lim)}
        return w==null?o.call(this,r,x,y):o.call(this,r,x,y,w);
      };
    });
    P.measureText=function(s){return mt.call(this,tr(String(s)))};
  }
  ['alert','confirm','prompt'].forEach(function(k){var o=window[k];window[k]=function(s,d){return o.call(window,s==null?s:tr(String(s)),d)}});
  // 辞書は、ゲームのスクリプトより先に読み終える
  // 共通の「れんしゅう」の訳を先に、作品の訳をあとに(同じ鍵なら作品の訳を使う)
  document.write('<script src="/tutorial/en.js"><\/script>');
  document.write('<script src="'+(me.getAttribute('data-dict')||'en.js')+'"><\/script>');
})();
