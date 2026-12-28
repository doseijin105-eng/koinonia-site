/* ゲームを英語でも遊べるようにする共通スクリプト。
   - 使い方:<head> の中(ゲームのスクリプトより前)に1行。defer は付けない。
       <script src="/i18n.js" data-dict="en.js" data-in="footer"></script>
     data-dict=英語の辞書(そのゲームのフォルダの en.js)、data-in=切りかえボタンを入れる場所(CSSセレクタ)
     data-svgfit=SVG の絵の中の字の幅の上限(省略可)、data-style=ボタンの見た目(省略可)、data-watch=中身が作りなおされる窓(省略可)、data-fit=canvasの文字の幅の上限(省略可)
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

  function norm(s){return s.replace(/\{([^|{}]+)\|[^{}]*\}/g,'$1').replace(/[\s\u3000]+/g,' ').replace(/\u3002{2,}/g,'\u3002').trim()}
  function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
  /* 鍵の書き方: # は数字(「#」そのものは \\#)、{} は何でも(中身も訳す)。{} のある鍵の訳は {1} {2}… で順に受ける */
  function add(o){
    Object.keys(o).forEach(function(k){
      var n=norm(k);
      // # と数字がまざった鍵(「# / 12 面」)は、数字をまとめて # にする早道では引けないので、型として調べる
      var h=n.replace(/\\#/g,''); // \# は「#」そのもの(#9110 など)
      if(n.indexOf('{}')<0&&!(h.indexOf('#')>=0&&/\d/.test(h))){dict[h.indexOf('#')<0?n.replace(/\\#/g,'#'):n]=o[k];return}
      pats.push([new RegExp('^'+n.split(/(\\#|#|\{\})/).map(function(p){return p==='#'?'('+NUM+')':p==='{}'?'(.+?)':esc(p==='\\#'?'#':p)}).join('')+'$'),o[k],n]);
    });
    cache=Object.create(null);
  }
  add({'\u3002':'.','\u3001':','}); // タグのあとに残った句読点
  function out(v,a){
    if(typeof v==='function')return v.apply(null,a);
    var i=0;
    return v.replace(/\\#|\{(\d)\}|#(\d)?/g,function(m,w,n){return m==='\\#'?'#':w?a[w-1]:n?a[n-1]:a[i++]});
  }
  // 訳。なければ null。型({})の中に訳せない所があるときは、次の型や下の手だても試し、だめなら part に残す
  var part=null;
  function exact(s){
    if(s in dict)return out(dict[s],[]);
    var a=[],k=s.replace(new RegExp(NUM,'g'),function(m){a.push(m);return '#'});
    return k in dict?out(dict[k],a):null;
  }
  function core(s){
    var k=exact(s);if(k!=null)return k;
    if(/[^\u3002]\u3002$/.test(s)&&(k=exact(s.slice(0,-1)))!=null)return k+'.'; // 鍵に「。」がないとき
    k=sentences(s);if(k!=null)return k;
    k=pieces(s);if(k!=null)return k;
    for(var i=0;i<pats.length;i++){
      var m=pats[i][0].exec(s);if(!m)continue;
      var ok=true,c=m.slice(1).map(function(x){if(!JA.test(x))return x;var r=find(norm(x));if(r==null){ok=false;return x}return r});
      if(ok)return out(pats[i][1],c);
      if(!part)part=[pats[i][1],m.slice(1)];
    }
    return /[^\u3002]\u3002$/.test(s)&&(k=core(s.slice(0,-1)))!=null?k+'.':null;
  }
  function find(n){var r=core(n);if(r==null)r=around(n);if(r==null&&K.kana)r=romaji(n);return r}
  // 前後に ★ 🔒 ✓ ▶ などの印や「」が付いただけの文は、中だけを引く(印つきの鍵を書かなくてすむように)
  function around(n){
    var m,r,i,d;
    if(/^「.+」$/.test(n)){ // いちばん外の「」が1組のとき
      for(i=0,d=0;i<n.length;i++){if(n[i]==='「')d++;else if(n[i]==='」'&&--d===0)break}
      if(i===n.length-1&&(r=n.slice(1,-1).trim(),r=JA.test(r)?find(r):r))return '\u201c'+r+'\u201d';
    }
    if(n.indexOf('」 「')>0){
      r=n.replace(/」 「/g,'」\u0001「').split('\u0001').map(find);
      if(r.indexOf(null)<0)return r.join(' ');
    }
    if((d=n.replace(/^「(.+)」$/,'$1')).indexOf('」「')>0){ // 「A」「B」か、その内がわの A」「B
      r=d.split('」「').map(function(x){return JA.test(x)?find(x):x});
      if(r.indexOf(null)<0){r=r.join('\u201d \u201c');return d===n?r:'\u201c'+r+'\u201d'}
    }
    // 「A → B → C」「A / B」のように並べただけの文字列は、1つずつ引く
    if(/^\(.+\)$/.test(n)&&(r=find(n.slice(1,-1).trim())))return '('+r+')';
    for(i=0;i<4;i++)if(n.indexOf(d=[' \u2192 ',' / ',' \uff0f ','\uff0f'][i])>0){
      r=n.split(d).map(function(x){return JA.test(x)?find(x):x});
      if(r.indexOf(null)<0)return r.join(i?' / ':d);
    }
    // 「A、B、C」と並べただけの文字列も、1つずつ引く(「、」の入った鍵は長いほうから)
    if(n.indexOf('\u3001')>0){
      var q=n.split('\u3001'),o=[];
      for(i=0;i<q.length;i=d){
        for(d=q.length;d>i;d--){m=q.slice(i,d).join('\u3001');if(m!==n&&(r=JA.test(m)?core(m.trim()):m))break}
        if(d===i)break;
        o.push(r);
      }
      if(i>=q.length)return o.join(', ');
    }
    // 終わりに「。」、始めに「※」だけが付いているとき
    if(/[^\u3002]\u3002$/.test(n)&&(r=find(n.slice(0,-1))))return r+'.';
    if(n[0]==='\u203b'&&(r=find(n.slice(1).trim())))return '* '+r;
    m=/^((?:[^\p{L}\p{N}\p{P}]|[\u30fb])+)(.+)$/u.exec(n);if(m&&(r=find(m[2])))return m[1].replace(/\u30fb/g,'\u00b7')+r;
    m=/^(.+?)([^\p{L}\p{N}\p{P}]+)$/u.exec(n);if(m&&(r=find(m[1])))return r+m[2];
    return null;
  }
  // {} の所が空の文(「{}季節の花は、…」の前が何もないときなど)。ほかの手だてがぜんぶだめだったときだけ、字がいちばん多く合う型で引く
  function empty(n){
    var best=0,r=null;
    pats.forEach(function(p){
      var len=p[2].replace(/\{\}|[^\u3040-\u30ff\u3400-\u9fff]/g,'').length;if(len<4||len<=best||p[2].indexOf('{}')<0)return;
      var m=(p[3]||(p[3]=new RegExp(p[0].source.replace(/\(\.\+\?\)/g,'(.*?)')))).exec(n);if(!m||m.slice(1).indexOf('')<0)return;
      var c=m.slice(1).map(function(x){return JA.test(x)?find(norm(x)):x});if(c.indexOf(null)>=0)return;
      best=len;r=out(p[1],c);
    });
    return r&&r.replace(/ {2,}/g,' ').replace(/ ([.,!?])/g,'$1').trim();
  }
  function wide(s){
    var a=s.trim().split(/\s*\u3000\s*/).map(function(x){x=norm(x);return JA.test(x)?find(x):x});
    return a.length>1&&a.indexOf(null)<0?a.join(' \u2003'):null;
  }
  // いくつかの文をつないだ文字列は、1文ずつ引く
  function sentences(n){
    var a=n.match(/[^\u3002\uff01\uff1f!?]+[\u3002\uff01\uff1f!?]+[\u300d\uff09)]*|.+$/g);
    if(!a||a.length<2)return null;
    for(var i=0,j,r,s,o=[];i<a.length;i=j){
      // 2文以上で1つの鍵になっているところは、まとめて引く
      for(r=null,j=a.length;j>i+1&&r==null;j--){s=a.slice(i,j).join('').trim();if(s!==n)r=exact(s)}
      if(r!=null)j++;else{j=i+1;s=a[i].trim();r=JA.test(s)?core(s):s}
      if(r==null)return null;o.push(r);
    }
    return o.join(' ');
  }
  // 「〜けど、」のように「、」で終わる鍵をつないだ文字列は、長いほうから順に引く(ぜんぶ鍵にあるときだけ)
  function pieces(n){
    var a=n.match(/[^\u3001\u3002\uff01\uff1f!?]+[\u3001\u3002\uff01\uff1f!?]+[\u300d\uff09)]*|.+$/g);
    if(!a||a.length<2)return null;
    for(var i=0,j,r,s,o=[];i<a.length;i=j){
      for(r=null,j=a.length;j>i;j--){s=a.slice(i,j).join('').trim();if(s!==n&&(r=exact(s))!=null)break}
      if(r==null)return null;o.push(r);
    }
    return o.join(' ');
  }
  // 改行でつないだ文字列は、1行ずつ引く(ぜんぶ引けたときだけ。改行は残す)
  function lines(s){
    var a=s.split('\n');if(a.length<2)return null;
    for(var i=0,o=[];i<a.length;i++){var x=norm(a[i]),r=JA.test(x)?find(x):x;if(r==null)return null;o.push(r)}
    part=null;return o.join('\n');
  }
  // K.kana=1 の作品だけ:カタカナの名前をローマ字にする
  var RO={'ア':'a','イ':'i','ウ':'u','エ':'e','オ':'o','カ':'ka','キ':'ki','ク':'ku','ケ':'ke','コ':'ko','サ':'sa','シ':'shi','ス':'su','セ':'se','ソ':'so','タ':'ta','チ':'chi','ツ':'tsu','テ':'te','ト':'to','ナ':'na','ニ':'ni','ヌ':'nu','ネ':'ne','ノ':'no','ハ':'ha','ヒ':'hi','フ':'fu','ヘ':'he','ホ':'ho','マ':'ma','ミ':'mi','ム':'mu','メ':'me','モ':'mo','ヤ':'ya','ユ':'yu','ヨ':'yo','ラ':'ra','リ':'ri','ル':'ru','レ':'re','ロ':'ro','ワ':'wa','ヲ':'o','ン':'n','ガ':'ga','ギ':'gi','グ':'gu','ゲ':'ge','ゴ':'go','ザ':'za','ジ':'ji','ズ':'zu','ゼ':'ze','ゾ':'zo','ダ':'da','ヂ':'ji','ヅ':'zu','デ':'de','ド':'do','バ':'ba','ビ':'bi','ブ':'bu','ベ':'be','ボ':'bo','パ':'pa','ピ':'pi','プ':'pu','ペ':'pe','ポ':'po'};
  function romaji(n){
    if(!/^[\u30a1-\u30f4\u30fc]+( [\u30a1-\u30f4\u30fc]+)*$/.test(n))return null;
    return n.split(' ').map(function(w){
      var s=w.replace(/([キシチニヒミリギジビピ])([ャュョ])/g,function(m,a,b){return RO[a].slice(0,-1)+(/[シチジ]/.test(a)?'':'y')+{'ャ':'a','ュ':'u','ョ':'o'}[b]}).replace(/[\u30a1-\u30f4]/g,function(c){return RO[c]||c}).replace(/ッ(.)/g,'$1$1').replace(/\u30fc/g,'').replace(/ou/g,'o').replace(/uu/g,'u');
      return s.charAt(0).toUpperCase()+s.slice(1)}).join(' ');
  }
  function tr(s){
    if(!JA.test(s))return s;
    if(s in cache)return cache[s];
    var n=norm(s);part=null;
    var r=n in dict?null:lines(s);if(r!=null)return cache[s]=r;
    r=find(n);var p=part;
    if(r==null&&s.indexOf('\u3000')>0)r=wide(s); // 全角の空白で区切った「見出し　説明」は、分けて引く
    if(r==null)r=empty(n);
    if(r==null){
      if(!p){missing[n]=1;return s}
      r=out(p[0],p[1].map(function(x){return JA.test(x)?tr(x):x}));missing[n]=1;
    }
    if(/^(the|an?) /.test(r)&&/[\u3002\uff01\uff1f!?]$/.test(n))r=r.charAt(0).toUpperCase()+r.slice(1);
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
  function skip(e){return !e||e.id==='ki18n'||/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(e.nodeName)||e.closest&&e.closest('#ki18n,[data-no-i18n]')}
  var svg=+(me&&me.getAttribute('data-svgfit'))||0;
  function hands(e){return !e||e.id==='ki18n'||e.closest&&e.closest('#ki18n,[data-no-i18n]')} // 属性は textarea のものも訳す
  // ページを読みこんでいる途中(電波が弱いときなど)で、まだ続きが届くかもしれない所。
  // ここでふりがなを外すと、あとから届く字が消えてしまうので、読み終わるまで待つ(DOMContentLoaded でまとめて訳す)
  function unread(n){
    if(document.readyState!=='loading')return false;
    for(;n&&n!==document;n=n.parentNode)if(n.nextSibling)return false;
    return n===document;
  }
  function flat(r){ // ふりがなを外して、文をひとつながりにする
    var p=r.parentNode;if(!p||unread(r))return;
    r.querySelectorAll('rt,rp').forEach(function(x){x.remove()});
    while(r.firstChild)p.insertBefore(r.firstChild,r);
    p.removeChild(r);p.normalize();
  }
  function text(n){
    if(!JA.test(n.data)||skip(n.parentNode)||unread(n.parentNode))return;
    var r=tr(n.data);
    if(r===n.data)return;
    var a=n.previousSibling,b=n.nextSibling;
    // 英語は語の間に空白がいる(<b> などのとなり)
    if(a&&a.nodeType===1&&/^(B|STRONG|EM|SPAN|I)$/.test(a.nodeName)&&/^[A-Za-z(]/.test(r))r=' '+r;
    if(b&&b.nodeType===1&&/^(B|STRONG|EM|SPAN|I)$/.test(b.nodeName)&&/[A-Za-z,.:;]$/.test(r))r+=' ';
    // data-svgfit:SVG の絵の中の字。もとの幅の何倍かをこえたら、字を小さくして収める
    var sv=svg&&n.parentNode;if(!sv||!sv.getComputedTextLength){n.data=r;return}
    var w0=0,w1=0;try{w0=sv.getComputedTextLength()}catch(e){}
    n.data=r;try{w1=sv.getComputedTextLength()}catch(e){}
    if(w0&&w1>w0*svg)sv.style.fontSize=(parseFloat(getComputedStyle(sv).fontSize)*Math.max(.45,w0*svg/w1)).toFixed(2)+'px';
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
    attrs(root);root.querySelectorAll('[aria-label],[placeholder],[title],[alt],a').forEach(function(e){if(!hands(e))attrs(e)});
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
      else if(!hands(m.target))attrs(m.target);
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
  // 読み上げ(speechSynthesis)も英語の文を英語の声で
  var SP=window.SpeechSynthesis&&SpeechSynthesis.prototype;
  if(SP&&SP.speak){var spk=SP.speak;SP.speak=function(u){try{u.text=tr(u.text);if(!/[\u3040-\u30ff\u4e00-\u9fff]/.test(u.text)){u.lang='en-US';u.voice=null}}catch(e){}return spk.call(this,u)}}
  ['alert','confirm','prompt'].forEach(function(k){var o=window[k];window[k]=function(s,d){return o.call(window,s==null?s:tr(String(s)),d)}});
  // 辞書は、ゲームのスクリプトより先に読み終える
  // 共通の「れんしゅう」の訳を先に、作品の訳をあとに(同じ鍵なら作品の訳を使う)
  document.write('<script src="/tutorial/en.js"><\/script>');
  document.write('<script src="'+(me.getAttribute('data-dict')||'en.js')+'"><\/script>');
})();
