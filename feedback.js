/* テストプレイのアンケートと報告書(Googleフォーム)への入口。ゲームとサイトのページで共通。
   - ゲーム:<script src="/feedback.js" data-game="<id>" defer></script> を1行入れるだけ。
     画面のはしに「アンケート」のつまみが出る。遊んでいる間は消え、終わると出る
     (kTrack の game/<id>/start と end・win・lose・clear を見て切りかえる)。
     data-when="end" を付けると、終わったときだけ出る。
     ボタンに重なる所はさけて置き、置く所がなければ出さない。
   - サイトのページ:<a href="…" data-feedback="<id>"> を押すと、同じ窓が開く(id が空なら、ゲームを選べる)。
   - このスクリプトは何も集めない・送らない。Googleフォームを新しいタブで開くだけ。
   仕様:docs/games/feedback.md */
(function(){
  'use strict';
  var F='https://docs.google.com/forms/d/e/';
  var FORMS={
    A:F+'1FAIpQLSc6YaFFRYaTUv_Qp9GB1eCB71IPKtZz9Tjc6NPLDZqMoHYL-g/viewform?usp=pp_url&entry.338812382=',
    B:F+'1FAIpQLSeAaFcQglVQHDcqzopKoiwDqh7jiDb65iwb5as6RR870HIIeA/viewform?usp=pp_url&entry.1218250291=',
    C:F+'1FAIpQLSeU_gQU3yBD9A-rwFmN6C43r_fbhq9mdel4F_oDzWgnADM6Rg/viewform?usp=pp_url&entry.499814817='
  };
  // フォームの「遊んだゲームの名前」に入る名前。ゲームを足したら、ここにも1つ足す
  var NAMES={
    hoshimeguri:'みことばの星めぐり',
    jonah:'ヨナと大きな魚',dawn153:'夜明けの153',ruth:'ルツと黄金の穂',moses:'モーセと海の道',
    ichido800:'GIBBORIM(ギボリム) 〜ダビデの勇士〜',typing:'みことばタイピングクエスト!',shepherd:'羊飼いの旅 〜ダビデとひつじの冒険〜',
    goliath:'ダビデとゴリヤテ 〜五つの石〜','bible-quiz':'聖書クイズ',sheep:'迷子の羊をさがせ','usagi-quiz':'モフ博士のうさぎクイズ',
    'star-journey':'星をたどって 〜博士たちの旅〜','noah-ark':'ノアの箱舟パズル','five-loaves':'五つのパンと二匹の魚',
    jericho:'エリコの城壁 〜七日目のラッパ〜',joseph:'ヨセフの七つの倉',zacchaeus:'木の上の特等席',
    'midnight-song':'真夜中のうた 〜扉がひらいた、そのあとで〜',hitoyasumi:'土星うさぎのクックと喫茶ひとやすみ',osusowake:'クックのおすそわけ弁当',arano:'荒野の四十年 〜土星うさぎのクックと六つの記憶〜',
    hanabi:'花火まで、あと20秒。',wasuremono:'午前零時の忘れ物係',akaito:'夜行列車と赤い糸',kaze:'風を縫う',hyakunen:'背中の上の百年市',
    sagashite:'ひつじをさがして！',yane:'屋根から、ともだち！',arashi:'あらしのあとに残る家',utsuwa:'つぎの器、お願い！',emmaus:'エマオまでのふたり旅',kishibe:'276人の岸辺',kumo:'雲の柱、火の柱 〜荒野の旅〜',yohaku:'帰り道の余白 〜信仰と、日常と、僕らの選択。〜',yohaku4:'帰り道の余白 Ⅳ 〜写真の外にいた君へ〜',isu:'最後の椅子 〜あなたが席を外したあとで〜',hitsujikai:'羊を飼う人 〜言葉にならない日曜日〜',shokutaku:'ひび割れた食卓 〜土星うさぎのクックと消えた四食〜',amaoto:'雨音の仕立て屋',shippo:'まるいしっぽの向こうに、朝が来る'
  };
  var me=document.currentScript,game=me&&me.getAttribute('data-game')||'',endOnly=me&&me.getAttribute('data-when')==='end';
  var idle=!endOnly,playing=false,host,root,tab,dlg,cur='',at=null;

  // 遊びはじめ・終わりを知る(訪問者分析の kTrack を通る合図を見るだけ。分析はそのまま動く)
  if(game){
    var inner=window.kTrack;
    var hook=function(name){
      var m=/^game\/[^\/]+\/(start|exam|end|win|lose|clear)$/.exec(String(name||''));
      if(m){playing=m[1]==='start'||m[1]==='exam';idle=!playing;place()}
      if(typeof inner==='function')return inner.apply(this,arguments);
    };
    try{Object.defineProperty(window,'kTrack',{configurable:true,get:function(){return hook},set:function(f){inner=f}})}catch(e){}
  }

  var R=function(s){return s.replace(/\{([^|]+)\|([^}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>')};
  var CSS=':host{all:initial}*{box-sizing:border-box}'+
    '.tab{position:fixed;z-index:2147483000;width:44px;height:124px;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'+
    '.tab[hidden]{display:none}.tab span{position:absolute;top:0;bottom:0;width:30px;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;background:#fff;color:#1F3550;font:700 14px/1 "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif;letter-spacing:.1em;box-shadow:0 2px 10px rgba(0,0,0,.35);opacity:.92}'+
    '.tab.r{right:0}.tab.r span{right:0;border-radius:12px 0 0 12px}.tab.l{left:0}.tab.l span{left:0;border-radius:0 12px 12px 0}'+
    'button:focus-visible,a:focus-visible,select:focus-visible{outline:3px solid #F59A3A;outline-offset:2px}'+
    'dialog{border:0;padding:20px;width:min(94vw,440px);max-height:92vh;max-height:92dvh;overflow:auto;border-radius:22px;background:#fff;color:#1F3550;font:400 16px/1.8 "Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.45);user-select:none;-webkit-user-select:none}'+
    'dialog::backdrop{background:rgba(12,22,38,.6)}h2{margin:0 0 6px;font:900 21px/1.6 "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif}'+
    'p{margin:0 0 12px}rt{font-size:.55em;line-height:1}.g{padding:8px 14px;border-radius:12px;background:#E6F2FD;font-weight:700}.g small{display:block;font-weight:400;font-size:13px}'+
    'select{display:block;width:100%;min-height:46px;margin:0;font:inherit;font-weight:700;color:inherit;background:#fff;border:2px solid #BFD6EB;border-radius:10px;padding:0 8px}'+
    'a.f{display:block;margin:0 0 10px;padding:10px 16px;border-radius:16px;border:2px solid #BFD6EB;color:inherit;text-decoration:none;font-weight:700}a.f:hover{border-color:#3D8FE0;background:#F7FBFF}a.f small{display:block;font-weight:400;font-size:14px;color:#4F6278}'+
    '.n{font-size:13px;color:#4F6278;line-height:1.9}.x{display:block;width:100%;min-height:48px;border:0;border-radius:999px;background:#1F3550;color:#fff;font:700 16px/1 inherit;font-family:inherit;cursor:pointer}';

  function init(){
    if(host)return;
    host=document.createElement('div');host.id='k-feedback';
    root=host.attachShadow({mode:'open'});
    root.innerHTML='<style>'+CSS+'</style><button type="button" class="tab r" hidden aria-haspopup="dialog"><span>アンケート</span></button>'+
      '<dialog lang="ja" aria-labelledby="t"><h2 id="t">アンケート</h2><p>'+R('{遊|あそ}んでくれて ありがとう。もっと よくするために、{感想|かんそう}を {教|おし}えてください。')+'</p>'+
      '<p class="g"><small>'+R('{遊|あそ}んだゲーム')+'</small><span id="nm"></span></p>'+
      '<a class="f" data-f="B" target="_blank" rel="noopener">'+R('{小学生|しょうがくせい}の みなさん')+'<small>'+R('やさしい{質問|しつもん}・2{分|ふん}くらい')+'</small></a>'+
      '<a class="f" data-f="A" target="_blank" rel="noopener">'+R('{中学生|ちゅうがくせい}から{大人|おとな}の{方|かた}')+'<small>'+R('{感想|かんそう}のアンケート・3〜4{分|ぷん}')+'</small></a>'+
      '<a class="f" data-f="C" target="_blank" rel="noopener">'+R('{見守|みまも}った{方|かた}・{不具合|ふぐあい}を{知|し}らせる{方|かた}')+'<small>'+R('テストプレイ{報告書|ほうこくしょ}・5〜10{分|ぷん}')+'</small></a>'+
      '<p class="n">'+R('Googleフォームが{新|あたら}しいタブで{開|ひら}きます。{名前|なまえ}は{書|か}かないでください。')+'</p><button type="button" class="x">'+R('とじる')+'</button></dialog>';
    // ゲームの側の「画面をたたいたら」「キーを押したら」が、この窓で動かないようにする
    ['pointerdown','pointerup','mousedown','mouseup','click','touchstart','touchmove','touchend','keydown','keyup','keypress','wheel'].forEach(function(t){host.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
    document.body.appendChild(host);
    tab=root.querySelector('.tab');dlg=root.querySelector('dialog');
    tab.addEventListener('click',function(){open(game)});
    root.querySelector('.x').addEventListener('click',function(){dlg.close()});
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
    dlg.addEventListener('close',place);
    [].forEach.call(root.querySelectorAll('a.f'),function(a){a.addEventListener('click',function(){window.kTrack&&window.kTrack('feedback/'+a.getAttribute('data-f')+'/'+(cur||'none'))})});
  }
  function links(){
    [].forEach.call(root.querySelectorAll('a.f'),function(a){a.href=FORMS[a.getAttribute('data-f')]+encodeURIComponent(NAMES[cur]||'')});
  }
  function open(id){
    init();cur=NAMES[id]?id:'';
    var nm=root.getElementById('nm');nm.textContent='';
    if(cur)nm.textContent=NAMES[cur];
    else{
      var s=document.createElement('select');s.setAttribute('aria-label','遊んだゲーム');
      s.appendChild(new Option('えらんでください',''));
      Object.keys(NAMES).forEach(function(k){s.appendChild(new Option(NAMES[k],k))});
      s.addEventListener('change',function(){cur=s.value;links()});nm.appendChild(s);
    }
    links();tab.hidden=true;
    if(dlg.showModal){if(!dlg.open)dlg.showModal()}else dlg.setAttribute('open','');
  }
  window.kFeedback=open;

  // ボタンなどに重ならない所をさがして、つまみを置く
  var SPOTS=[['r',.5],['l',.5],['r',.35],['l',.35],['r',.65],['l',.65],['r',.2],['l',.2],['r',.8],['l',.8]],HIT='button,a,input,select,textarea,summary,label,[role=button],[onclick],[tabindex]';
  // 文字の上にかかるか(ボタンをさけたうえで、できれば文字もさける)
  function onText(el,x0,x1,y0,y1){
    for(var n=el.firstChild;n;n=n.nextSibling){
      if(n.nodeType!==3||!n.data.trim())continue;
      var r=document.createRange();r.selectNodeContents(n);
      var q=r.getClientRects();
      for(var i=0;i<q.length;i++)if(q[i].right>x0&&q[i].left<x1&&q[i].bottom>y0&&q[i].top<y1)return true;
    }
    return false;
  }
  function free(side,y,text){
    var W=innerWidth,H=innerHeight,top=Math.max(4,Math.min(H-128,H*y-62)),i,j,k,xs=side==='r'?[W-4,W-22,W-42]:[4,22,42];
    for(i=0;i<3;i++)for(j=0;j<5;j++){
      var es=document.elementsFromPoint(xs[i],top+4+j*29);
      for(k=0;k<es.length;k++){
        if(es[k]===host)continue;
        var h=es[k].closest(HIT);
        if(text&&onText(es[k],side==='r'?W-32:0,side==='r'?W:32,top,top+124))return -1;
        if(h&&h!==document.body&&h.tagName!=='CANVAS'&&h.offsetWidth*h.offsetHeight<W*H*.6)return -1;
        if(getComputedStyle(es[k]).pointerEvents!=='none'&&es[k].tagName!=='SVG')break;
      }
    }
    return top;
  }
  function place(){
    if(!game||!host)return;
    if(!idle||dlg.open||document.querySelector('dialog[open]')){tab.hidden=true;return}
    // いまの場所が空いていれば動かさない。だめなら、文字もさけられる所 → ボタンだけさけられる所 の順にさがす
    var t;
    if(!tab.hidden&&at&&(t=free(at[0],at[1]))>=0){tab.style.top=t+'px';return}
    for(var p=0;p<2;p++)for(var i=0;i<SPOTS.length;i++){
      t=free(SPOTS[i][0],SPOTS[i][1],!p);
      if(t>=0){at=SPOTS[i];tab.className='tab '+at[0];tab.style.top=t+'px';tab.hidden=false;return}
    }
    tab.hidden=true;
  }
  // チュートリアル(tutorial.js)の「れんしゅう」のつまみが、同じ決まりで置き場所をさがすために使う
  window.KEdge={free:free,spots:SPOTS,idle:function(){return !playing&&!(dlg&&dlg.open)},rest:function(){playing=false;idle=!endOnly;place()},   // 途中でやめたとき(分析の合図は送らずに、つまみだけ もどす)
    at:function(){return tab&&!tab.hidden?at:null}};
  function boot(){
    if(game){init();place();setInterval(place,1200);addEventListener('resize',place)}
    document.addEventListener('click',function(e){
      var a=e.target&&e.target.closest&&e.target.closest('[data-feedback]');
      if(a){e.preventDefault();open(a.getAttribute('data-feedback'))}
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
