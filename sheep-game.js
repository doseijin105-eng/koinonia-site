/* 迷子の羊をさがせ / Find the lost sheep — shared game script (v2)
   Strings come from window.SHEEP_I18N (falls back to Japanese).
   New strings for v2 live in X below (9 languages). Images: img/sheep/*.webp */
(function(){
  var SCRIPT=document.currentScript;
  var BASE=(SCRIPT&&SCRIPT.src)?SCRIPT.src.replace(/[^\/]*$/,''):'';
  var T=Object.assign({
    round:'ラウンド {n} / {t}', sec:'{s} {秒|びょう}', best:'ベスト {b}', none:'--',
    found:'{見|み}つけた！ {s} {秒|びょう}', nextMsg:'', nextBtn:'{次|つぎ}のラウンドへ',
    allFound:'5{匹|ひき}ぜんぶ{見|み}つけました！ {合計|ごうけい} {s} {秒|びょう}', newBest:'(ベスト{更新|こうしん})',
    finalMsg:'「いなくなった{一匹|いっぴき}を{見|み}つけるまで{捜|さが}し{歩|ある}く」{羊飼|ひつじか}いのように、{一人|ひとり}ひとりを{大切|たいせつ}に。もう{一度|いちど}{挑戦|ちょうせん}しますか？',
    again:'もう{一度|いちど}あそぶ', bleat:'メェ〜', hint:'ヒント'
  }, window.SHEEP_I18N||{});
  function f(s,o){return s.replace(/\{(\w+)\}/g,function(_,k){return o[k];});}

  /* ---------- v2 の文字(9言語)。日本語は {漢字|よみ} でふりがな ---------- */
  var X={
    ja:{title:'{迷子|まいご}の{羊|ひつじ}が1{匹|ぴき}、いなくなった！',
        intro:'さがす{羊|ひつじ}は、{首|くび}のスカーフの{色|いろ}が{目印|めじるし}。ちがう{羊|ひつじ}や、なにもない{所|ところ}をタップすると1{秒|びょう}プラス。{金|きん}の{鈴|すず}を{見|み}つけると2{秒|びょう}マイナス！「メェ〜」の{声|こえ}も{手|て}がかりです。',
        look:'この{羊|ひつじ}をさがそう',
        tips:['{昼|ひる}の{野原|のはら}。スカーフの{色|いろ}をよく{見|み}てね。','{羊|ひつじ}がふえたよ。','{森|もり}の{中|なか}。{木|き}の{下|した}にかくれているかも。','{夕方|ゆうがた}。にた{色|いろ}のスカーフにちゅうい！','{夜|よる}の{野原|のはら}。ランタンを{動|うご}かして{照|て}らそう(なぞる/マウスを{動|うご}かす)。'],
        notMe:'ちがうよ〜', bells:'{金|きん}の{鈴|すず} {n} / {t}', stars:'{星|ほし} {n} / {t}', sound:'{音|おと}', start:'はじめる'},
    en:{title:'One sheep has wandered away!',
        intro:'Look at the color of the scarf around its neck. Tapping the wrong sheep or an empty spot adds 1 sec. Find a golden bell to take off 2 sec! Listen for the “Baa!” too.',
        look:'Find this sheep',
        tips:['A sunny field. Check the scarf color carefully.','More sheep now.','In the forest. It may be hiding under a tree.','Evening. Watch out for similar colors!','Night in the field. Move the lantern to search (drag, or move the mouse).'],
        notMe:'Not me!', bells:'Golden bells {n} / {t}', stars:'Stars {n} / {t}', sound:'Sound', start:'Start'},
    es:{title:'¡Una oveja se ha perdido!',
        intro:'Fíjate en el color del pañuelo de su cuello. Tocar otra oveja o un lugar vacío suma 1 s. ¡Encuentra una campanita dorada y resta 2 s! Escucha también su “¡Bee!”.',
        look:'Busca esta oveja',
        tips:['Un campo soleado. Mira bien el color del pañuelo.','Ahora hay más ovejas.','En el bosque. Puede esconderse bajo un árbol.','Atardecer. ¡Cuidado con los colores parecidos!','Noche en el campo. Mueve la linterna para buscar (arrastra o mueve el ratón).'],
        notMe:'¡No soy yo!', bells:'Campanitas {n} / {t}', stars:'Estrellas {n} / {t}', sound:'Sonido', start:'Empezar'},
    id:{title:'Seekor domba hilang!',
        intro:'Perhatikan warna syal di lehernya. Salah ketuk domba lain atau tempat kosong: tambah 1 dtk. Temukan lonceng emas: kurang 2 dtk! Dengarkan juga suara “Mbeee!”.',
        look:'Cari domba ini',
        tips:['Padang yang cerah. Lihat warna syalnya baik-baik.','Dombanya makin banyak.','Di hutan. Mungkin bersembunyi di bawah pohon.','Sore hari. Hati-hati dengan warna yang mirip!','Malam di padang. Gerakkan lentera untuk mencari (geser, atau gerakkan mouse).'],
        notMe:'Bukan aku!', bells:'Lonceng emas {n} / {t}', stars:'Bintang {n} / {t}', sound:'Suara', start:'Mulai'},
    ko:{title:'양 한 마리가 길을 잃었어요!',
        intro:'목에 두른 스카프 색깔이 단서예요. 다른 양이나 빈 곳을 누르면 1초 추가. 금방울을 찾으면 2초 빼 줘요! “메에~” 소리도 힌트예요.',
        look:'이 양을 찾아요',
        tips:['햇살 가득한 들판. 스카프 색을 잘 보세요.','양이 더 많아졌어요.','숲속이에요. 나무 아래 숨어 있을지도.','저녁이에요. 비슷한 색에 주의!','밤의 들판. 랜턴을 움직여 비춰 보세요(드래그 또는 마우스 이동).'],
        notMe:'나 아니야~', bells:'금방울 {n} / {t}', stars:'별 {n} / {t}', sound:'소리', start:'시작'},
    pt:{title:'Uma ovelha se perdeu!',
        intro:'Repare na cor do lenço no pescoço. Tocar outra ovelha ou um lugar vazio soma 1 s. Ache um sininho dourado e tire 2 s! Ouça também o “Béé!”.',
        look:'Ache esta ovelha',
        tips:['Um campo ensolarado. Olhe bem a cor do lenço.','Agora há mais ovelhas.','Na floresta. Ela pode estar debaixo de uma árvore.','Fim de tarde. Cuidado com cores parecidas!','Noite no campo. Mova a lanterna para procurar (arraste ou mova o mouse).'],
        notMe:'Não sou eu!', bells:'Sininhos {n} / {t}', stars:'Estrelas {n} / {t}', sound:'Som', start:'Começar'},
    tl:{title:'May isang tupang nawawala!',
        intro:'Tingnan ang kulay ng bandana sa leeg nito. Kapag ibang tupa o bakanteng lugar ang na-tap mo, dagdag 1 seg. Kapag nakakita ng gintong kampanilya, bawas 2 seg! Pakinggan din ang “Meee!”.',
        look:'Hanapin ang tupang ito',
        tips:['Maaraw na parang. Tingnang mabuti ang kulay ng bandana.','Dumami ang mga tupa.','Sa gubat. Baka nagtatago sa ilalim ng puno.','Dapithapon. Mag-ingat sa magkakahawig na kulay!','Gabi sa parang. Igalaw ang parol para maghanap (i-drag o igalaw ang mouse).'],
        notMe:'Hindi ako!', bells:'Gintong kampanilya {n} / {t}', stars:'Bituin {n} / {t}', sound:'Tunog', start:'Simulan'},
    'zh-hans':{title:'有一只羊走丢了！',
        intro:'看它脖子上围巾的颜色。点错羊或点到空地，加 1 秒。找到金铃铛，减 2 秒！也听听“咩～”的叫声。',
        look:'找到这只羊',
        tips:['晴朗的草地。仔细看围巾的颜色。','羊变多了。','在森林里。它可能躲在树下。','傍晚了。小心相似的颜色！','夜晚的草地。移动灯笼照亮来找（拖动，或移动鼠标）。'],
        notMe:'不是我～', bells:'金铃铛 {n} / {t}', stars:'星星 {n} / {t}', sound:'声音', start:'开始'},
    'zh-hant':{title:'有一隻羊走丟了！',
        intro:'看牠脖子上圍巾的顏色。點錯羊或點到空地，加 1 秒。找到金鈴鐺，減 2 秒！也聽聽「咩～」的叫聲。',
        look:'找到這隻羊',
        tips:['晴朗的草地。仔細看圍巾的顏色。','羊變多了。','在森林裡。牠可能躲在樹下。','傍晚了。小心相似的顏色！','夜晚的草地。移動燈籠照亮來找（拖動，或移動滑鼠）。'],
        notMe:'不是我～', bells:'金鈴鐺 {n} / {t}', stars:'星星 {n} / {t}', sound:'聲音', start:'開始'}
  };
  function rbHtml(s){return esc(s).replace(/\{([^|{}]+)\|([^{}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>');}
  function rbKanji(s){return s.replace(/\{([^|{}]+)\|([^{}]+)\}/g,'$1');}
  function rbPlain(s){return s.replace(/\{([^|{}]+)\|([^{}]+)\}/g,'$2');}

  /* ---------- みんなのランキング(/api/sheep-scores) ---------- */
  var RK={
    ja:{rank:'みんなのランキング(合計タイム)',ph:'ニックネーム(12文字まで)',send:'ランキングに登録',note:'ニックネームと合計タイムだけが表示されます。本名は入れないでください。',done:'登録しました!いまは {r} 位',kept:'自己ベストはそのまま({r} 位)',load:'読み込み中…',off:'いまはランキングにつながりません',empty:'まだ記録がありません。最初の1人になろう!',need:'ニックネームを入れてください',fail:'登録できませんでした。少し待ってもう一度お試しください'},
    en:{rank:'Leaderboard (total time)',ph:'Nickname (up to 12 characters)',send:'Add to leaderboard',note:'Only your nickname and total time are shown. Please do not use your real name.',done:'Added! You are #{r}',kept:'Your best time stays (#{r})',load:'Loading…',off:'The leaderboard is not available right now',empty:'No records yet. Be the first!',need:'Please enter a nickname',fail:'Could not add your score. Please wait a moment and try again'},
    es:{rank:'Clasificación (tiempo total)',ph:'Apodo (hasta 12 caracteres)',send:'Agregar a la clasificación',note:'Solo se muestran tu apodo y tu tiempo total. No uses tu nombre real.',done:'¡Agregado! Estás en el puesto {r}',kept:'Se mantiene tu mejor tiempo (puesto {r})',load:'Cargando…',off:'La clasificación no está disponible ahora',empty:'Todavía no hay récords. ¡Sé el primero!',need:'Escribe un apodo',fail:'No se pudo agregar. Espera un momento e inténtalo de nuevo'},
    id:{rank:'Papan peringkat (total waktu)',ph:'Nama panggilan (maks. 12 karakter)',send:'Masukkan ke peringkat',note:'Hanya nama panggilan dan total waktu yang ditampilkan. Jangan pakai nama asli.',done:'Berhasil! Peringkat kamu #{r}',kept:'Waktu terbaikmu tetap (#{r})',load:'Memuat…',off:'Papan peringkat belum bisa dibuka sekarang',empty:'Belum ada catatan. Jadilah yang pertama!',need:'Isi nama panggilan dulu',fail:'Gagal mengirim. Tunggu sebentar lalu coba lagi'},
    ko:{rank:'모두의 랭킹 (합계 시간)',ph:'닉네임 (12자까지)',send:'랭킹에 등록',note:'닉네임과 합계 시간만 표시됩니다. 실명은 쓰지 마세요.',done:'등록했어요! 지금 {r}위',kept:'최고 기록은 그대로예요 ({r}위)',load:'불러오는 중…',off:'지금은 랭킹에 연결할 수 없어요',empty:'아직 기록이 없어요. 첫 번째가 되어 보세요!',need:'닉네임을 입력해 주세요',fail:'등록하지 못했어요. 잠시 후 다시 시도해 주세요'},
    pt:{rank:'Ranking (tempo total)',ph:'Apelido (até 12 caracteres)',send:'Registrar no ranking',note:'Só o apelido e o tempo total aparecem. Não use seu nome verdadeiro.',done:'Registrado! Você está em {r}º',kept:'Seu melhor tempo continua ({r}º)',load:'Carregando…',off:'O ranking não está disponível agora',empty:'Ainda não há recordes. Seja o primeiro!',need:'Digite um apelido',fail:'Não foi possível registrar. Espere um pouco e tente de novo'},
    tl:{rank:'Leaderboard (kabuuang oras)',ph:'Palayaw (hanggang 12 titik)',send:'Ilagay sa leaderboard',note:'Palayaw at kabuuang oras lang ang ipapakita. Huwag gamitin ang tunay mong pangalan.',done:'Naidagdag! Ikaw ay #{r}',kept:'Nanatili ang pinakamabilis mong oras (#{r})',load:'Naglo-load…',off:'Hindi mabuksan ang leaderboard ngayon',empty:'Wala pang record. Ikaw na ang mauna!',need:'Maglagay ng palayaw',fail:'Hindi naidagdag. Maghintay sandali at subukan muli'},
    'zh-hans':{rank:'大家的排行榜(总时间)',ph:'昵称(最多12个字)',send:'登记到排行榜',note:'只显示昵称和总时间。请不要填写真实姓名。',done:'登记成功!现在第 {r} 名',kept:'最佳成绩保持不变(第 {r} 名)',load:'读取中…',off:'现在无法连接排行榜',empty:'还没有记录。来当第一个吧!',need:'请输入昵称',fail:'登记失败,请稍后再试'},
    'zh-hant':{rank:'大家的排行榜(總時間)',ph:'暱稱(最多12個字)',send:'登記到排行榜',note:'只顯示暱稱和總時間。請不要填寫真實姓名。',done:'登記成功!現在第 {r} 名',kept:'最佳成績保持不變(第 {r} 名)',load:'讀取中…',off:'現在無法連接排行榜',empty:'還沒有紀錄。來當第一個吧!',need:'請輸入暱稱',fail:'登記失敗,請稍後再試'}
  };
  function rkLang(){var l=(document.documentElement.lang||'ja').toLowerCase();if(l.indexOf('zh')===0)return /hant|tw|hk/.test(l)?'zh-hant':'zh-hans';l=l.split('-')[0];return RK[l]?l:'ja';}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function makeBoard(stage,secFmt){
    var L=rkLang(),R=RK[L],API='/api/sheep-scores',nickKey='koinonia-sheep-nick';
    if(!/^https?:$/.test(location.protocol)) return null;
    var box=document.createElement('div');box.className='g-rank';
    box.style.cssText='margin:14px auto 0;max-width:640px;background:#fffdf6;border:1px solid #e6dcc4;border-radius:14px;padding:12px 14px;color:#1F3550;text-align:left';
    box.innerHTML='<b style="display:block;margin-bottom:6px">🐑 '+esc(R.rank)+'</b><div class="g-rk-form" hidden></div><ol class="g-rk-list" style="margin:6px 0 0;padding-left:1.8em;font-size:.95rem;line-height:1.7"></ol><p class="g-rk-msg" style="margin:4px 0 0;font-size:.85rem;color:#2C4560"></p>';
    stage.parentNode.insertBefore(box,stage.nextSibling);
    var list=box.querySelector('.g-rk-list'),form=box.querySelector('.g-rk-form'),msg=box.querySelector('.g-rk-msg'),me='';
    try{me=localStorage.getItem(nickKey)||'';}catch(e){}
    function load(){
      list.innerHTML='<li style="list-style:none;margin-left:-1.8em">'+esc(R.load)+'</li>';
      return fetch(API,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(rows){
        if(!rows.length){list.innerHTML='<li style="list-style:none;margin-left:-1.8em">'+esc(R.empty)+'</li>';return;}
        list.innerHTML=rows.slice(0,10).map(function(x){var b=x.name===me;return '<li'+(b?' style="font-weight:bold;background:#FFF3C9;border-radius:6px"':'')+'>'+esc(x.name)+' — '+esc(secFmt(x.time))+'</li>';}).join('');
      }).catch(function(){list.innerHTML='<li style="list-style:none;margin-left:-1.8em">'+esc(R.off)+'</li>';});
    }
    function offer(total){
      form.hidden=false;msg.textContent='';
      form.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap"><input type="text" maxlength="12" autocomplete="nickname" style="flex:1;min-width:10em;min-height:44px;box-sizing:border-box;font:inherit;padding:8px 10px;border:1px solid #cdbf9e;border-radius:10px" placeholder="'+esc(R.ph)+'" value="'+esc(me)+'" aria-label="'+esc(R.ph)+'"><button type="button" class="btn sun">'+esc(R.send)+'</button></div><p style="margin:6px 0 0;font-size:.8rem;color:#5a6b80">'+esc(R.note)+'</p>';
      var inp=form.querySelector('input'),go=form.querySelector('button');
      go.onclick=function(){
        var nk=(inp.value||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12);
        if(!nk){msg.textContent=R.need;inp.focus();return;}
        me=nk;try{localStorage.setItem(nickKey,nk);}catch(e){}
        go.disabled=true;
        fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nk,time:Math.round(total*10)/10,lang:L})})
          .then(function(r){if(!r.ok)throw 0;return r.json();})
          .then(function(res){form.hidden=true;msg.textContent=f(res.improved?R.done:R.kept,{r:res.rank});load();})
          .catch(function(){go.disabled=false;msg.textContent=R.fail;});
      };
    }
    function hideForm(){form.hidden=true;}
    load();
    return {offer:offer,hide:hideForm};
  }

  /* ---------- 効果音(Web Audio で合成。音ファイルなし) ---------- */
  var AC=null, soundOn=true;
  try{soundOn=localStorage.getItem('koinonia-sheep-sound')!=='off';}catch(e){}
  function ac(){
    if(!soundOn) return null;
    if(!AC){var C=window.AudioContext||window.webkitAudioContext; if(!C) return null; try{AC=new C();}catch(e){return null;}}
    if(AC.state==='suspended') AC.resume();
    return AC;
  }
  function out(a,pan){
    if(pan!=null && a.createStereoPanner){var p=a.createStereoPanner(); p.pan.value=Math.max(-1,Math.min(1,pan)); p.connect(a.destination); return p;}
    return a.destination;
  }
  function tone(freq,dur,type,vol,delay,endFreq){
    var a=ac(); if(!a) return; var t=a.currentTime+(delay||0);
    var o=a.createOscillator(), g=a.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,t); if(endFreq) o.frequency.exponentialRampToValueAtTime(endFreq,t+dur);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||0.12,t+0.015); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+dur+0.02);
  }
  function sndBleat(pan,pitch){
    var a=ac(); if(!a) return; var t=a.currentTime, p=pitch||1;
    var o=a.createOscillator(), lfo=a.createOscillator(), lg=a.createGain(), fl=a.createBiquadFilter(), g=a.createGain();
    o.type='sawtooth'; o.frequency.setValueAtTime(420*p,t); o.frequency.linearRampToValueAtTime(360*p,t+0.5);
    lfo.frequency.value=26; lg.gain.value=30*p; lfo.connect(lg); lg.connect(o.frequency);
    fl.type='lowpass'; fl.frequency.value=1500; fl.Q.value=4;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.07,t+0.06); g.gain.setValueAtTime(0.07,t+0.35); g.gain.exponentialRampToValueAtTime(0.0001,t+0.6);
    o.connect(fl); fl.connect(g); g.connect(out(a,pan)); o.start(t); lfo.start(t); o.stop(t+0.62); lfo.stop(t+0.62);
  }
  function sndBell(){tone(1320,0.7,'sine',0.12); tone(1980,0.5,'sine',0.06,0.01); tone(1568,0.6,'sine',0.08,0.12);}
  function sndMiss(){tone(220,0.16,'triangle',0.1,0,130);}
  function sndFound(){[523,659,784,1047].forEach(function(fq,i){tone(fq,0.35,'triangle',0.1,i*0.09);});}

  function init(){
    var cv=document.getElementById('g-canvas'); if(!cv||cv.dataset.ready) return; cv.dataset.ready='1';
    var ctx=cv.getContext('2d'), W=cv.width, H=cv.height;
    var over=document.getElementById('g-over'), btn=document.getElementById('g-start');
    var tEl=document.getElementById('g-time'), rEl=document.getElementById('g-round'), bEl=document.getElementById('g-best');
    var title=document.getElementById('g-title'), msg=document.getElementById('g-msg');
    var L=rkLang(), XX=X[L]||X.ja;
    var ROUNDS=5, round=0, total=0, start=0, playing=false, scene=null, marks=[], pops=[], lastBleat=0, bleatUntil=0, hintUntil=0;
    var bellsGot=0, starsGot=0, roundStars=[], nextColor=null, foundAt=0, lamp={x:W/2,y:H*0.75};
    cv.style.touchAction='manipulation';
    var best=null; try{var v=localStorage.getItem('koinonia-sheep-best'); if(v) best=parseFloat(v);}catch(e){}
    var board=makeBoard(document.getElementById('g-stage')||cv.parentNode,function(t){return rbKanji(f(T.sec,{s:Number(t).toFixed(1)}));});
    function showBest(){bEl.innerHTML=rbHtml(f(T.best,{b:best?f(T.sec,{s:best.toFixed(1)}):T.none}));}
    showBest();
    function R(a,b){return a+Math.random()*(b-a);}
    function pick(arr){return arr[Math.floor(Math.random()*arr.length)];}

    /* ---- 素材 ---- */
    var COLORS=['red','yellow','green','blue','purple','pink'];
    var HEX={red:'#F05A3C',yellow:'#F5C02E',green:'#3CC85A',blue:'#3C82F0',purple:'#8C6CD8',pink:'#F29AC8'};
    var SIMILAR={red:'pink',pink:'red',blue:'purple',purple:'blue',yellow:'red',green:'blue'};
    var CLASH={red:'green',green:'red'}; // 色の見分けが苦手な人のため、赤と緑は同じラウンドに入れない
    var IMG={};
    COLORS.concat(['lantern','bell']).forEach(function(k){
      var im=new Image(); im.decoding='async'; im.src=BASE+'img/sheep/'+(k==='lantern'||k==='bell'?k:'sheep_'+k)+'.webp'; IMG[k]=im;
    });
    function ok(im){return im&&im.complete&&im.naturalWidth>0;}

    /* ---- ステージ ---- */
    var STAGES=[
      {decoys:2, trees:4,  bushes:6,  size:1.25, speed:1.0, kind:'day'},
      {decoys:4, trees:6,  bushes:8,  size:1.12, speed:1.2, kind:'day'},
      {decoys:5, trees:12, bushes:9,  size:1.05, speed:1.25,kind:'forest'},
      {decoys:6, trees:8,  bushes:9,  size:1.0,  speed:1.35,kind:'dusk', similar:true},
      {decoys:5, trees:7,  bushes:8,  size:1.05, speed:1.1, kind:'night'}
    ];

    /* ---- 画面の文字 ---- */
    var card=document.createElement('div'); card.className='g-target';
    card.style.cssText='display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #e6dcc4;border-radius:14px;padding:6px 14px 6px 8px;font-weight:700;color:#1F3550';
    var cardImg=document.createElement('img'); cardImg.alt=''; cardImg.width=72; cardImg.height=70; cardImg.style.cssText='width:72px;height:auto;display:block';
    var cardTx=document.createElement('span'); cardTx.style.cssText='text-align:left;line-height:1.5';
    card.appendChild(cardImg); card.appendChild(cardTx);
    var resultEl=document.createElement('div'); resultEl.style.cssText='font-size:1.3rem;letter-spacing:.12em;color:#E8A317;min-height:0';
    over.insertBefore(resultEl,msg); over.insertBefore(card,btn);
    function setTarget(i){
      var st=STAGES[i]; nextColor=pick(COLORS);
      cardImg.src=IMG[nextColor].src;
      cardTx.innerHTML='<span style="display:block;font-size:.8rem;color:#5a6b80">'+rbHtml(f(T.round,{n:i+1,t:ROUNDS}))+'</span>'+rbHtml(XX.look)+'<span style="display:block;font-size:.85rem;font-weight:400;color:#2C4560">'+rbHtml(XX.tips[i])+'</span>';
      card.style.borderColor=HEX[nextColor];
      return st;
    }
    title.innerHTML=rbHtml(XX.title); msg.innerHTML=rbHtml(XX.intro);
    over.style.overflowY='auto'; over.style.justifyContent='safe center';
    setTarget(0);

    /* ---- 音ボタン ---- */
    var bar=tEl.parentNode, sb=document.createElement('button');
    sb.type='button'; sb.className='g-hint g-sound';
    function sbShow(){sb.textContent=soundOn?'🔊':'🔇'; sb.setAttribute('aria-label',rbPlain(XX.sound)+(soundOn?' ON':' OFF')); sb.setAttribute('aria-pressed',soundOn?'true':'false');}
    sb.addEventListener('click',function(){soundOn=!soundOn; try{localStorage.setItem('koinonia-sheep-sound',soundOn?'on':'off');}catch(e){} sbShow(); if(soundOn) sndBell();});
    sbShow(); bar.appendChild(sb);

    /* ---- 場面づくり ---- */
    function makeSheep(color,st,isTarget,avoid){
      var x,y,tries=0;
      do{x=R(70,W-70); y=R(110,H-30); tries++;}while(avoid&&tries<40&&avoid.some(function(a){return Math.hypot(a.x-x,a.y-y)<120;}));
      return {x:x,y:y,tx:x,ty:y,color:color,target:isTarget,size:st.size*(isTarget?1:R(0.92,1.06)),
        speed:st.speed*(isTarget?1:R(0.6,0.95)),wait:Math.floor(R(10,90)),dir:Math.random()<0.5?-1:1,phase:R(0,6),moving:false,say:0,jump:0};
    }
    function makeScene(n){
      var st=STAGES[n], s={st:st,trees:[],bushes:[],rocks:[],flowers:[],sheep:[],bell:null,fireflies:[]};
      var tr=st.kind==='forest'?[44,66]:[38,58];
      for(var i=0;i<st.trees;i++) s.trees.push({x:R(50,W-50),y:R(50,H-40),r:R(tr[0],tr[1])});
      for(i=0;i<st.bushes;i++) s.bushes.push({x:R(30,W-30),y:R(30,H-30),r:R(18,28)});
      for(i=0;i<4;i++) s.rocks.push({x:R(40,W-40),y:R(40,H-40),rx:R(14,22),ry:R(10,15)});
      for(i=0;i<(st.kind==='forest'?30:60);i++) s.flowers.push({x:R(0,W),y:R(0,H),c:['#FFD166','#FF9FB2','#FFFFFF','#B8A6FF'][i%4]});
      for(i=0;i<14;i++) s.fireflies.push({x:R(0,W),y:R(0,H),p:R(0,6)});
      var tc=nextColor||pick(COLORS);
      var pool=COLORS.filter(function(c){return c!==tc&&c!==CLASH[tc]&&(st.similar||(SIMILAR[tc]!==c&&SIMILAR[c]!==tc));});
      var tgt=makeSheep(tc,st,true,null); s.sheep.push(tgt);
      for(i=0;i<st.decoys;i++){
        var c=(st.similar&&i<2&&SIMILAR[tc]&&SIMILAR[tc]!==CLASH[tc])?SIMILAR[tc]:pick(pool);
        s.sheep.push(makeSheep(c,st,false,[tgt]));
      }
      var bu=pick(s.bushes); s.bell={x:Math.min(W-30,Math.max(30,bu.x+bu.r*R(-0.6,0.6))),y:Math.min(H-24,Math.max(24,bu.y+bu.r*0.55)),got:false,p:R(0,6)};
      s.target=tgt;
      return s;
    }
    function pickTarget(sh){
      if(sh.target&&Math.random()<0.45){var t=pick(scene.trees); sh.tx=t.x+R(-t.r*0.8,t.r*0.8); sh.ty=Math.min(H-20,t.y+t.r*0.6);}
      else{sh.tx=R(70,W-70); sh.ty=R(110,H-25);}
    }

    /* ---- 描画 ---- */
    function drawGround(kind){
      var g=ctx.createLinearGradient(0,0,0,H);
      if(kind==='forest'){g.addColorStop(0,'#8FC77A'); g.addColorStop(1,'#6FAE63');}
      else{g.addColorStop(0,'#BFE6A8'); g.addColorStop(1,'#9FD58B');}
      ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      ctx.strokeStyle=kind==='forest'?'#C9B48A':'#EAD9B5'; ctx.lineWidth=34; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(-20,H*0.7); ctx.bezierCurveTo(W*0.3,H*0.45,W*0.6,H*0.95,W+20,H*0.55); ctx.stroke();
      if(kind!=='forest'){
        ctx.fillStyle='#8CCBEB'; ctx.beginPath(); ctx.ellipse(W*0.78,H*0.22,90,48,0,0,Math.PI*2); ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(W*0.76,H*0.2,40,10,0,0,Math.PI*2); ctx.fill();
      }
      scene.flowers.forEach(function(p){ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,2.6,0,Math.PI*2); ctx.fill();});
    }
    function drawRock(r){
      ctx.fillStyle='#F4F2EC'; ctx.beginPath(); ctx.ellipse(r.x,r.y,r.rx,r.ry,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='rgba(0,0,0,.08)'; ctx.beginPath(); ctx.ellipse(r.x+3,r.y+4,r.rx,r.ry*0.6,0,0,Math.PI*2); ctx.fill();
    }
    var VS=1;
    function sheepBox(sh){var w=88*sh.size*VS, im=IMG[sh.color], h=ok(im)?w*im.naturalHeight/im.naturalWidth:w*0.97; return {w:w,h:h};}
    function drawSheep(sh,t){
      var b=sheepBox(sh), w=b.w, h=b.h;
      var bob=sh.moving?-Math.abs(Math.sin(t/110+sh.phase))*4:Math.sin(t/600+sh.phase)*0.8;
      var jy=0; if(sh.jump){var k=(t-sh.jump)/700; if(k<1) jy=-Math.sin(k*Math.PI*2)*Math.max(0,1-k)*26;}
      ctx.save(); ctx.translate(sh.x,sh.y);
      ctx.fillStyle='rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(0,-2,w*0.36,w*0.07,0,0,Math.PI*2); ctx.fill();
      ctx.translate(0,bob+jy); ctx.scale(sh.dir,1); if(sh.moving) ctx.rotate(Math.sin(t/110+sh.phase)*0.035);
      var im=IMG[sh.color];
      if(ok(im)) ctx.drawImage(im,-w/2,-h,w,h);
      else{ // 画像が読めないときの予備
        ctx.fillStyle='#fff'; ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.lineWidth=2;
        ctx.beginPath(); ctx.ellipse(-4,-h*0.5,w*0.4,h*0.3,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.fillStyle='#4a3428'; ctx.beginPath(); ctx.ellipse(w*0.32,-h*0.62,w*0.11,h*0.13,0.3,0,Math.PI*2); ctx.fill();
        ctx.fillStyle=HEX[sh.color]; ctx.fillRect(w*0.12,-h*0.5,w*0.14,h*0.1);
        ctx.fillStyle='#4a3428'; [-0.25,-0.1,0.1,0.22].forEach(function(lx){ctx.fillRect(w*lx,-h*0.24,4,h*0.22);});
      }
      ctx.restore();
    }
    function drawBubble(x,y,text,alpha,color){
      ctx.save(); ctx.globalAlpha=alpha; ctx.font='bold 22px sans-serif'; ctx.textAlign='center';
      var w=ctx.measureText(text).width+20; x=Math.min(Math.max(x,w/2+4),W-w/2-4); y=Math.max(y,26);
      ctx.fillStyle='#fff'; ctx.strokeStyle=color||'#1F3550'; ctx.lineWidth=2;
      ctx.beginPath(); if(ctx.roundRect){ctx.roundRect(x-w/2,y-22,w,30,14);}else{ctx.rect(x-w/2,y-22,w,30);} ctx.fill(); ctx.stroke();
      ctx.fillStyle='#1F3550'; ctx.fillText(text,x,y); ctx.restore();
    }
    function drawTree(tr,kind){
      ctx.fillStyle='rgba(0,0,0,.10)'; ctx.beginPath(); ctx.ellipse(tr.x+8,tr.y+10,tr.r,tr.r*0.8,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=kind==='forest'?'rgba(40,112,66,.9)':'rgba(58,140,82,.86)'; ctx.beginPath(); ctx.arc(tr.x,tr.y,tr.r,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=kind==='forest'?'rgba(78,150,90,.85)':'rgba(98,180,110,.85)'; ctx.beginPath(); ctx.arc(tr.x-tr.r*0.3,tr.y-tr.r*0.3,tr.r*0.55,0,Math.PI*2); ctx.fill();
    }
    function drawBush(b){ctx.fillStyle='rgba(70,150,80,.95)'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.arc(b.x+b.r*0.7,b.y+4,b.r*0.7,0,Math.PI*2); ctx.fill();}
    function drawBell(bl,t){
      if(bl.got) return; var s=34, im=IMG.bell, a=Math.sin(t/260+bl.p)*0.18;
      ctx.save(); ctx.translate(bl.x,bl.y); ctx.rotate(a);
      if(ok(im)) ctx.drawImage(im,-s/2,-s/2,s,s*im.naturalHeight/im.naturalWidth);
      else{ctx.fillStyle='#F2C230'; ctx.beginPath(); ctx.arc(0,0,13,0,Math.PI*2); ctx.fill();}
      ctx.restore();
      if(Math.sin(t/500+bl.p)>0.93){ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(bl.x+10,bl.y-12,3,0,Math.PI*2); ctx.fill();}
    }
    var dark=document.createElement('canvas'); dark.width=W; dark.height=H; var dctx=dark.getContext('2d');
    function drawNight(t){
      dctx.globalCompositeOperation='source-over'; dctx.clearRect(0,0,W,H);
      dctx.fillStyle='rgba(8,14,40,.93)'; dctx.fillRect(0,0,W,H);
      dctx.globalCompositeOperation='destination-out';
      var r=(150+Math.sin(t/180)*3)*Math.min(VS,1.35), g=dctx.createRadialGradient(lamp.x,lamp.y,r*0.35,lamp.x,lamp.y,r);
      g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)');
      dctx.fillStyle=g; dctx.beginPath(); dctx.arc(lamp.x,lamp.y,r,0,Math.PI*2); dctx.fill();
      ctx.drawImage(dark,0,0);
      ctx.save(); ctx.globalCompositeOperation='lighter'; var gl=ctx.createRadialGradient(lamp.x,lamp.y,0,lamp.x,lamp.y,r);
      gl.addColorStop(0,'rgba(255,200,110,.18)'); gl.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=gl; ctx.fillRect(lamp.x-r,lamp.y-r,r*2,r*2); ctx.restore();
      scene.fireflies.forEach(function(ff){var a=(Math.sin(t/400+ff.p)+1)/2; ctx.fillStyle='rgba(220,255,140,'+(a*0.8)+')'; ctx.beginPath(); ctx.arc(ff.x+Math.sin(t/900+ff.p)*12,ff.y+Math.cos(t/1100+ff.p)*10,2.2,0,Math.PI*2); ctx.fill();});
      var im=IMG.lantern; if(ok(im)){var lw=44,lh=lw*im.naturalHeight/im.naturalWidth; ctx.drawImage(im,lamp.x+34,lamp.y-lh-6,lw,lh);}
    }

    /* ---- 毎フレーム ---- */
    var lastT=0;
    function frame(t){
      if(!scene) return;
      var dt=lastT?Math.min(50,t-lastT)/16.7:1; lastT=t;
      var st=scene.st, kind=st.kind;
      var cw=cv.clientWidth||W; VS=cw<520?1.45:cw<760?1.2:1;
      if(playing||foundAt){
        scene.sheep.forEach(function(sh){
          if(sh.jump) {sh.moving=false; return;}
          if(sh.wait>0){sh.wait-=dt; sh.moving=false;} else {
            var dx=sh.tx-sh.x, dy=sh.ty-sh.y, d=Math.hypot(dx,dy);
            if(d<3){sh.wait=Math.floor(sh.target?R(20,80):R(40,160)); pickTarget(sh); sh.moving=false;}
            else {var sp=sh.speed*dt; sh.x+=dx/d*Math.min(sp,d); sh.y+=dy/d*Math.min(sp,d); sh.moving=true; if(Math.abs(dx)>1) sh.dir=dx>0?1:-1;}
          }
        });
      }
      if(playing){
        tEl.innerHTML=rbHtml(f(T.sec,{s:Math.max(0,(performance.now()-start)/1000).toFixed(1)}));
        if(t-lastBleat>4200){lastBleat=t; bleatUntil=t+900; var tg=scene.target; sndBleat(tg.x/W*2-1,1);}
      }
      drawGround(kind);
      scene.rocks.forEach(drawRock);
      drawBell(scene.bell,t);
      scene.bushes.forEach(drawBush);
      scene.sheep.slice().sort(function(a,b){return a.y-b.y;}).forEach(function(sh){drawSheep(sh,t);});
      scene.trees.forEach(function(tr){drawTree(tr,kind);});
      if(kind==='dusk'){var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(255,150,70,.30)'); g.addColorStop(1,'rgba(150,70,120,.22)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);}
      if(kind==='night') drawNight(t);
      var tg=scene.target, tb=sheepBox(tg);
      if(playing && t<bleatUntil) drawBubble(tg.x,tg.y-tb.h-12,rbPlain(T.bleat),1);
      scene.sheep.forEach(function(sh){ if(sh.say>t){var b=sheepBox(sh); drawBubble(sh.x,sh.y-b.h-12,XX.notMe,Math.min(1,(sh.say-t)/300),HEX[sh.color]);} });
      if(playing && t<hintUntil){ctx.save();ctx.strokeStyle='rgba(245,154,58,'+((hintUntil-t)/1500)+')';ctx.lineWidth=5;ctx.beginPath();ctx.arc(tg.x,tg.y-tb.h/2,90,0,Math.PI*2);ctx.stroke();ctx.restore();}
      if(foundAt){ // 見つけたときのハート
        var k=(t-foundAt)/900;
        for(var i=0;i<6;i++){var ang=i/6*Math.PI*2, rr=20+k*70; heart(tg.x+Math.cos(ang)*rr,tg.y-tb.h/2+Math.sin(ang)*rr*0.7-k*20,10,Math.max(0,1-k));}
      }
      marks=marks.filter(function(m){return t-m.t<500;});
      marks.forEach(function(m){ctx.strokeStyle='rgba(200,60,40,'+(1-(t-m.t)/500)+')';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(m.x-9,m.y-9);ctx.lineTo(m.x+9,m.y+9);ctx.moveTo(m.x+9,m.y-9);ctx.lineTo(m.x-9,m.y+9);ctx.stroke();});
      pops=pops.filter(function(p){return t-p.t<900;});
      pops.forEach(function(p){var k=(t-p.t)/900; ctx.save(); ctx.globalAlpha=1-k; ctx.font='bold 28px sans-serif'; ctx.textAlign='center'; ctx.lineWidth=5; ctx.strokeStyle='#fff'; ctx.fillStyle=p.c; ctx.strokeText(p.s,p.x,p.y-k*40); ctx.fillText(p.s,p.x,p.y-k*40); ctx.restore();});
      requestAnimationFrame(frame);
    }
    function heart(x,y,s,a){
      if(a<=0) return; ctx.save(); ctx.globalAlpha=a; ctx.fillStyle='#FF6F91'; ctx.beginPath();
      ctx.moveTo(x,y+s*0.35); ctx.bezierCurveTo(x-s*1.2,y-s*0.5,x-s*0.4,y-s*1.2,x,y-s*0.45); ctx.bezierCurveTo(x+s*0.4,y-s*1.2,x+s*1.2,y-s*0.5,x,y+s*0.35); ctx.fill(); ctx.restore();
    }

    /* ---- 進行 ---- */
    function starsFor(sec){return sec<5?3:sec<10?2:1;}
    function starStr(n){return '★★★'.slice(0,n)+'☆☆☆'.slice(0,3-n);}
    function startRound(){
      if(board&&round===0) board.hide();
      scene=makeScene(round); marks=[]; pops=[]; foundAt=0; playing=true; start=performance.now(); over.hidden=true; lastBleat=performance.now()-3000;
      lamp={x:W/2,y:H*0.72};
      cv.style.touchAction=scene.st.kind==='night'?'none':'manipulation';
      rEl.innerHTML=rbHtml(f(T.round,{n:round+1,t:ROUNDS}));
      ac();
    }
    function endRound(){
      var sec=Math.max(0.3,(performance.now()-start)/1000); total+=sec; playing=false; round++;
      var sN=starsFor(sec); starsGot+=sN; roundStars.push(sN);
      cv.style.touchAction='manipulation';
      scene.target.jump=performance.now(); foundAt=performance.now(); sndFound();
      tEl.innerHTML=rbHtml(f(T.sec,{s:total.toFixed(1)}));
      setTimeout(function(){
        foundAt=0;
        if(round<ROUNDS){
          title.innerHTML=rbHtml(f(T.found,{s:sec.toFixed(1)})); resultEl.textContent=starStr(sN);
          msg.innerHTML=''; msg.hidden=true; setTarget(round); card.style.display='flex'; btn.innerHTML=rbHtml(T.nextBtn);
        } else {
          var isBest=!best||total<best; if(isBest){best=total; try{localStorage.setItem('koinonia-sheep-best',String(best));}catch(err){} showBest();}
          title.innerHTML=rbHtml(f(T.allFound,{s:total.toFixed(1)})+(isBest?T.newBest:''));
          resultEl.innerHTML='<span style="font-size:.95rem;letter-spacing:.02em">'+esc(roundStars.map(starStr).join(' '))+'</span>';
          msg.hidden=false;
          msg.innerHTML=rbHtml(f(XX.stars,{n:starsGot,t:ROUNDS*3}))+' ・ 🔔 '+rbHtml(f(XX.bells,{n:bellsGot,t:ROUNDS}))+'<br>'+rbHtml(T.finalMsg);
          card.style.display='none'; btn.innerHTML=rbHtml(T.again);
          if(board) board.offer(total);
          rEl.innerHTML=rbHtml(f(T.round,{n:ROUNDS,t:ROUNDS}));
        }
        over.hidden=false; over.style.display='';
      },900);
    }
    btn.addEventListener('click',function(){
      if(round>=ROUNDS){round=0;total=0;bellsGot=0;starsGot=0;roundStars=[];setTarget(0);card.style.display='flex';}
      msg.hidden=false; resultEl.textContent=''; startRound();
    });
    var hb=document.getElementById('g-hint');
    if(hb) hb.addEventListener('click',function(){ if(!playing) return; start-=2000; hintUntil=performance.now()+1500; });

    /* ---- 操作 ---- */
    function pos(e){var r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)*W/r.width, y:(e.clientY-r.top)*H/r.height, k:W/r.width};}
    var down=null;
    cv.addEventListener('pointermove',function(e){
      if(!playing||!scene||scene.st.kind!=='night') return;
      if(e.pointerType==='mouse'||down){var p=pos(e); lamp.x=p.x; lamp.y=p.y; if(down&&Math.hypot(p.x-down.x,p.y-down.y)>14*p.k) down.drag=true;}
    });
    cv.addEventListener('pointerdown',function(e){
      if(!playing) return;
      var p=pos(e); down={x:p.x,y:p.y,drag:false};
      if(scene.st.kind==='night'){ e.preventDefault(); if(e.pointerType!=='mouse'){lamp.x=p.x; lamp.y=p.y; return;} }
      tap(p,e);
    });
    cv.addEventListener('pointerup',function(e){
      var d=down; down=null;
      if(!playing||!d||scene.st.kind!=='night'||e.pointerType==='mouse'||d.drag) return;
      tap(pos(e),e);
    });
    cv.addEventListener('pointercancel',function(){down=null;});
    function tap(p,e){
      if(e.cancelable) e.preventDefault();
      var x=p.x, y=p.y, now=performance.now(), touch=e.pointerType==='touch';
      // 金の鈴
      var bl=scene.bell; if(!bl.got&&Math.hypot(x-bl.x,y-bl.y)<(touch?34:24)){bl.got=true; bellsGot++; start+=2000; sndBell(); pops.push({x:bl.x,y:bl.y-14,s:'🔔 −2',c:'#C88A00',t:now}); return;}
      // いちばん近い羊
      var hit=null, hd=1e9, tol=(touch?18:6)*p.k;
      scene.sheep.forEach(function(sh){
        var b=sheepBox(sh), cx=sh.x, cy=sh.y-b.h*0.5, rx=b.w*0.48+tol, ry=b.h*0.5+tol;
        var nd=Math.pow((x-cx)/rx,2)+Math.pow((y-cy)/ry,2);
        if(nd<1&&nd<hd){hd=nd; hit=sh;}
      });
      if(hit&&hit.target){endRound(); return;}
      start-=1000; sndMiss();
      if(hit){hit.say=now+1100; hit.wait=Math.max(hit.wait,40); hit.moving=false; sndBleat(hit.x/W*2-1,1.35); pops.push({x:x,y:y-10,s:'+1',c:'#C83C28',t:now});}
      else {marks.push({x:x,y:y,t:now}); pops.push({x:x,y:y-16,s:'+1',c:'#C83C28',t:now});}
    }

    scene=makeScene(0); scene.sheep.forEach(function(s){s.wait=1e9;}); requestAnimationFrame(frame);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
