'use strict';
// 英語のとき(/i18n.js)は、聖句とお話を en.js の英語(KI18N.hoshi)に入れかえる。SP は、かけらの間の空白。
const EN=window.KI18N&&KI18N.lang==='en'&&KI18N.hoshi||null,SP=EN?' ':'';
const dataJa=[
['喜びの港','テサロニケ人への手紙 第一 5:16','いつも/喜{よろこ}んで/いなさい。','嵐で星の灯台が消えた！　クックの耳に、沖から小さな汽笛が届く。「最後の船が、港に帰れないんだ」','一つ目の灯りがついた。汽笛が、今度は二回！「聞こえたよ」の合図だ。','今日、小さな喜びをだれと分け合いたい？'],
['風の桟橋','テサロニケ人への手紙 第一 5:17','絶{た}えず/祈{いの}り/なさい。','風が強くて声が届かない。クックが耳を伏せた。「あの船の人たちのために、ここで祈ろう」','桟橋の先に古い海図が引っかかっている。隅に、十二個の星が描かれていた。','今、心に浮かんだ人のために短く祈ってみよう。'],
['しずくの入江','ヨハネの福音書 11:35','イエスは/涙{なみだ}を/流{なが}された。','浜辺で小鳥が泣いている。「お母さんが、あの船にいるの」。クックは隣に座って、そっと羽を包んだ。','「わたしはルリ。一緒に探してもいい？」小さな翼が、びしょぬれの海図を広げた。','ラザロを失った人々のそばでのイエスさまの姿を思い浮かべよう。'],
['星読みの門','詩篇 119:105','あなたのみことばは　/私{わたし}の足{あし}のともしび　/私{わたし}の道{みち}の/光{ひかり}です。','海図はところどころ、にじんで読めない。門の先は真っ暗だ。「一歩ぶん、足もとが見えたら進めるよ」','四つの光がつながり、海図に一本の道が浮かんだ。沖の船から、小さな光がまたたく。','次の一歩を決めるとき、どんなみことばを思い出したい？'],
['ほたるの海','ヨハネの福音書 1:5','光{ひかり}は/闇{やみ}の中{なか}に/輝{かがや}いている。/闇{やみ}はこれに/打{う}ち勝{か}たなかった。','分厚い霧が道を覆う。ルリが叫んだ。「消えちゃった！」。でも、クックの手の中でランタンは光っていた。','海面に無数の小さな青い光。沖へ向かう潮の流れが見えてきた。','ヨハネが伝える光とはだれだろう。1章の初めも読んでみよう。'],
['ふたご岬','ヨハネの手紙 第一 4:19','私{わたし}たちは/愛{あい}しています。/神{かみ}がまず/私{わたし}たちを/愛{あい}してくださったからです。','二つの岬の間で迷うルリ。「わたし、何のお返しもできないよ」。クックは黙って温かいスープを差し出した。','ルリはスープを半分残した。「向こうで見張りをしている人にも届けよう」','「まず」ということばには、どんな励ましがあるかな。'],
['結びの橋','マタイの福音書 5:9','平和{へいわ}をつくる者{もの}は/幸{さいわ}いです。/その人{ひと}たちは/神{かみ}の子{こ}どもと/呼{よ}ばれるからです。','橋の両側で、見張りの兄弟が言い争っている。「先に渡るのはどっちだ！」。ルリは二人にスープを差し出した。','「ぼくが綱を引くよ」「じゃあ、ぼくは橋を支える」。橋はもう、少しも揺れなかった。','仲直りのために、今日できる小さなことは何だろう。'],
['ありがとうの鐘','テサロニケ人への手紙 第一 5:18','すべてのことにおいて/感謝{かんしゃ}しなさい。/これが、/キリスト・イエスにあって/神{かみ}があなたがたに/望{のぞ}んでおられることです。','二つ目の門には大きな鐘。刻まれた名前は、橋を支えた兄弟、桟橋の漁師、そして船を待つ町の人たち。','鐘が八回鳴り、霧の上に白い塔が現れた。灯台まで、あと四つの灯りだ！','苦しさを隠さずに、今、感謝できることを一つ探してみよう。'],
['やすらぎの浜','マタイの福音書 11:28','すべて疲{つか}れた人{ひと}、/重荷{おもに}を負{お}っている人{ひと}は/わたしのもとに/来{き}なさい。/わたしがあなたがたを/休{やす}ませてあげます。','砂浜でクックがへたりこんだ。背中のリュックには、みんなの荷物がぎっしり。「ちょっと、休んでもいい？」','波の音を聞きながら、二人はひと休み。目を開けると、夜空に星の階段がかかっていた。','イエスさまに聞いてほしい重荷はあるかな。'],
['翼の階段','ヨハネの手紙 第一 4:11','愛{あい}する者{もの}たち。/神{かみ}がこれほどまでに/私{わたし}たちを愛{あい}してくださったのなら、/私{わたし}たちもまた、/互{たが}いに愛{あい}し合{あ}うべきです。','階段は小さなルリには高すぎる。クックは背中を貸した。今度はクックには低すぎる穴だ。どうしよう？','ルリが穴をくぐって内側から扉を開けた。「今度はわたしが、きみの力になれた！」','助けることと、助けてもらうこと。今の自分にはどちらが難しい？'],
['道しるべの塔','ヨハネの福音書 14:6','イエスは彼{かれ}に言{い}われた。/「わたしが道{みち}であり、/真理{しんり}であり、/いのちなのです。/わたしを通{とお}してでなければ、/だれも父{ちち}のみもとに/行{い}くことはできません。','塔の上には、四方に向いた鏡がある。「どこを照らせばいい？」。ルリが、遠くに揺れる一つの明かりを見つけた。','鏡がぴたりと止まった。はるか沖に小さな船。甲板でだれかが白い布を振っている。','道が分からないと話すトマスに、イエスさまはどう答えられたかな。'],
['星の灯台','ヨハネの福音書 3:16','神{かみ}は、実{じつ}に、/そのひとり子{ご}を/お与{あた}えになったほどに/世{よ}を愛{あい}された。/それは御子{みこ}を信{しん}じる者{もの}が、/一人{ひとり}として滅{ほろ}びることなく、/永遠{えいえん}のいのちを/持{も}つためである。','「お母さんだ！」。ルリが翼を広げた。十二番目の灯りを、船の人たちが待っている。さあ、最後の一節だ。','光が海いっぱいに広がった。船が桟橋にすべりこみ、ルリはお母さんの胸へ。夜明けの港に、みんなの笑い声が響いた。','神さまの愛は、どんな形で私たちに届いたのだろう。']
];
const data=EN?EN.data:dataJa;
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
plain=s=>s.replace(/\{[^}]+\}/g,''), ruby=s=>esc(s).replace(/([一-龯々]+)\{(.+?)\}/g,'<ruby>$1<rt>$2</rt></ruby>'), kana=s=>s.replace(/([一-龯々]+)\{(.+?)\}/g,'$2');
const lex=EN?EN.lex:{"言葉": "ことば", "御言葉": "みことば", "燈火": "ともしび", "灯": "ともしび", "灯火": "ともしび", "ともし火": "ともしび", "友": "とも", "私たち": "わたしたち", "独りご": "ひとりご", "イエス様": "いえすさま", "下さい": "ください", "居なさい": "いなさい", "絶えず": "たえず", "祈りなさい": "いのりなさい", "行く": "いく", "ひとり子": "ひとりご", "一人子": "ひとりご", "貴方がた": "あなたがた", "此れ": "これ", "方": "かた", "互い": "たがい", "し合う": "しあう", "キリストイエス": "きりすといえす", "事": "こと", "貴方": "あなた", "貴女": "あなた", "子供": "こども", "達": "たち", "彼等": "かれら", "時": "とき", "何時も": "いつも", "居": "い", "全て": "すべて", "喜び": "よろこび", "耐えず": "たえず", "羊飼い": "ひつじかい", "下さいました": "くださいました", "打ち克": "うちか", "貴方方": "あなたがた", "あなた方": "あなたがた", "独り子": "ひとりご", "命": "いのち", "所": "ところ", "元": "もと", "誰": "だれ", "為": "ため", "出来": "でき", "作": "つく", "造": "つく", "神様": "かみさま", "１人": "ひとり", "1人": "ひとり", "1人子": "ひとりご", "一人っ子": "ひとりっこ", "1人ご": "ひとりご", "おも荷": "おもに", "子ども": "こども", "いる人": "いるひと", "祈り": "いのり", "中": "なか", "在って": "あって", "有り": "あり", "又": "また", "神が": "かみが", "輝く": "かがやく", "主": "しゅ", "私達": "わたしたち", "イエスキリスト": "いえすきりすと", "何時": "いつ", "燈": "ともしび", "灯し火": "ともしび", "灯りし火": "ともしび", "先ず": "まず", "下さ": "くださ", "紙": "かみ", "髪": "かみ", "物": "もの", "於いて": "おいて", "会って": "あって", "居られ": "おられ", "追って": "おって", "上げ": "あげ", "程": "ほど", "迄": "まで", "是": "これ", "此": "こ", "身元": "みもと", "御許": "みもと", "御元": "みもと", "御下": "みもと", "み元": "みもと", "み許": "みもと", "下": "もと", "許": "もと", "基": "もと", "心理": "しんり", "審理": "しんり", "未知": "みち", "亡": "ほろ", "夜": "よ", "代": "よ", "巫女": "みこ", "神子": "みこ", "皇子": "みこ", "着なさい": "きなさい"};
const V=data.map(([name,ref,t,story,end,ask],id)=>{for(let m of t.matchAll(/([一-龯々]+)\{(.+?)\}/g))if(m[1]!=='子'||m[2]==='こ')lex[m[1]]=m[2];return {id,name,ref,t:t.split('/'),story,end,ask}});
const token=new RegExp(Object.keys(lex).sort((a,b)=>b.length-a.length).join('|'),'g');
function norm(s){return s.normalize('NFKC').replace(/[\s\p{P}\p{S}]/gu,'').replace(token,x=>lex[x]).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/を/g,'お').replace(/は/g,'わ').replace(/づ/g,'ず').replace(/ぢ/g,'じ').toLowerCase()}
// Minimum edit alignment, keeping the exact boundaries of each phrase.
function grade(v,s){
 let a=v.t.map(t=>norm(kana(t))),x=a.join(''),y=norm(s).slice(0,500),n=x.length,m=y.length,D=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>i+j));
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(x[i-1]!==y[j-1]));
 let i=n,j=m,bad=new Set;
 while(i||j){if(i&&j&&D[i][j]===D[i-1][j-1]+(x[i-1]!==y[j-1])){if(x[--i]!==y[--j])bad.add(i)}else if(i&&D[i][j]===D[i-1][j]+1)bad.add(--i);else{bad.add(Math.max(0,i-1));j--}}
 let k=0;return {score:Math.round(100*(1-D[n][m]/Math.max(n,m))),miss:a.map(t=>{let off=k;k+=t.length;return [...bad].some(z=>z>=off&&z<k)})}
}

const icons={book:'M12 6C9 4 5 4 2 5v14q5-2 10 1 5-3 10-1V5q-5-1-10 1v14',go:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8',music:'M9 18V5l11-2v13M9 18a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0M20 16a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.1',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',vs:'M3 3l4 1 12 12-3 3L4 7zM14 20l6-6m-3 3 5 5M14 7l3-3 4-1-1 4-3 3M10 17l-2 2-3-3 2-2m-3 0 6 6m-3-3-5 5',star:'M12 2l3 6.4 7 .9-5.1 5 1.3 7-6.2-3.4-6.2 3.4 1.3-7-5.1-5 7-.9z',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',stop:'M5 5h14v14H5z'};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[n]+'"/></svg>';
const lb=t=>t.includes('<span')?t:'<span class="lb">'+t+'</span>';
// onclick の中の id は、ゲームの番号ではなくボタン自身の id 属性(空文字)を指してしまう。表示するときに番号へ置きかえる。
const bind=fn=>fn.replace(/\bid\b/g,()=>id);
const btn=(fn,label,cls='',ic='')=>'<button type="button" class="'+cls+'" onclick="'+bind(fn)+'">'+(ic?icon(ic):'')+lb(label)+'</button>',gold=(fn,label,ic)=>btn(fn,label,'cta gold',ic),orb=(fn,ic,label)=>'<button class="orb" aria-label="'+label+'" title="'+label+'" onclick="'+bind(fn)+'">'+icon(ic)+'</button>';
let progress={},persist=true,mode='story',id=0,pick=0,hints=0,duel=null,solo=false,level=0,queue=[],rec=null,voice=null,screen='';
const B=$('#bg'),D=$('#dialog'),KEY='hoshimeguri-v1',day=()=>Math.floor((Date.now()+32400000)/86400000);
try{progress=JSON.parse(localStorage.getItem(KEY))||{}}catch{persist=false}
function save(){try{localStorage.setItem(KEY,JSON.stringify(progress))}catch{persist=false}}
const best=i=>progress[i]?.stars||0,count=()=>V.filter(v=>best(v.id)).length,stars=()=>V.reduce((s,v)=>s+best(v.id),0),due=()=>V.filter(v=>progress[v.id]?.due<=day()).map(v=>v.id);
// まちがえたときに見せる、かけらの頭(日本語は1文字、英語は1語)
const head=t=>{t=plain(t).trim();return EN?t.split(' ')[0].replace(/[.,”]+$/,''):t.slice(0,1)};
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// 効果音。その場で合成する(音のファイルは持たない)。聞き取り中は鳴らさない。
let ac=null;
function tone(f,at=0,len=.35,vol=.1,type='sine'){
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len+.03)
}
const scale=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51,1567.98];
function sfx(kind,n=0){
 if(!opts.fx||rec)return;
 try{
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  if(kind==='link'){let f=scale[Math.min(n,8)];tone(f,0,.5);tone(f*2,.02,.3,.03)}
  else if(kind==='miss'){tone(233,0,.22,.07,'triangle');tone(196,.13,.3,.07,'triangle')}
  else if(kind==='flip')tone(700,0,.09,.05,'triangle');
  else if(kind==='hide'){tone(1174.66,0,.25,.05);tone(783.99,.09,.4,.05)}
  else if(kind==='sail')[392,523.25,659.25].forEach((f,i)=>tone(f,i*.24,.7,.05));
  else if(kind==='done')[659.25,783.99,1046.5].forEach((f,i)=>tone(f,i*.1,.5,.08));
  else if(kind==='win'){[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,i*.12,.6,.09));[1318.51,1567.98].forEach((f,i)=>tone(f,.52+i*.09,.9,.05))}
 }catch{}
}
function confetti(kind='win'){sfx(kind);if(opts.still)return;let e=document.createElement('div');e.className='burst';e.innerHTML=Array.from({length:44},(_,i)=>'<i style="--dx:'+Math.sin(i)*Math.random()*60+'vw;--dy:'+Math.cos(i)*Math.random()*60+'vh;background:'+['#84f3ec','#ffcf61','#fff2be'][i%3]+'"></i>').join('');document.body.append(e);setTimeout(()=>e.remove(),1400)}
$('#spark').innerHTML=Array.from({length:window.innerWidth<700?24:55},()=>'<i style="width:3px;height:3px;left:'+Math.random()*99+'%;top:'+Math.random()*90+'%;animation-delay:-'+Math.random()*4+'s"></i>').join('');
function bg(){B.volume=opts.volume/100;if(progress.music&&!rec&&!voice&&!document.hidden)B.play().catch(()=>{});else B.pause()}
function music(){progress.music=!progress.music;save();bg();$('#music').innerHTML=musicIcon()}
function musicIcon(){return orb('music()',progress.music?'music':'mute',progress.music?'音楽を止める':'音楽を流す')}
function silence(){if(voice){voice=null;window.speechSynthesis?.cancel();cloud?.stop?.()}if(rec){let r=rec;rec=null;try{r.abort()}catch{}}bg()}
let ticker,atHome=true;function page(title,html,back='home()',cls='',kind=''){
 clearInterval(ticker);silence();screen=title;atHome=kind==='home';if(!atHome)armBack();document.body.className=kind;
 $('#main').innerHTML='<header>'+(kind==='home'?'<span class="mark">'+icon('book')+'<span>聖書暗唱アドベンチャー</span></span>':'<div class="tools">'+orb(back,'back','戻る')+'<span class="mark">'+title.split('　').map(x=>'<span class="nb">'+x+'</span>').join(' ')+'</span></div>')+'<div class="tools">'+(kind!=='home'&&back!=='home()'&&back!=='quit()'&&mode!=='duel'?orb(mode==='relay'&&relay&&relay.link<V[id].t.length?'stopRelay()':'home()','home','ホーム'):'')+btn('settings()','あ<span>'+(kind==='home'?'文字の大きさ・設定':'設定')+'</span>','orb set').replace('<button','<button aria-label="文字と音の設定"')+'<span id="music">'+musicIcon()+'</span>'+orb('help()','help','遊び方')+'</div></header>'+(kind==='home'?html:'<section class="pane '+cls+'">'+html+'</section>')+(!persist?'<small>この環境では記録は一時的です。</small>':'');window.scrollTo(0,0);focusPanel()
}
// 端末の「戻る」を押してもゲームが閉じず、一つ前の画面に戻る。
let backArmed=false;
function armBack(){if(backArmed)return;try{history.pushState({hoshi:1},'');backArmed=true}catch{}}
if(window.addEventListener){
 window.addEventListener('popstate',()=>{
  backArmed=false;
  if(D.open){D.close();if(!atHome)armBack();return}
  if(!atHome)document.querySelector('header .orb')?.click()
 });
 window.addEventListener('pointerdown',()=>{if(!atHome||D.open)armBack()},true)
}
function modal(html){D.innerHTML='<div class="stack help">'+html+btn('D.close()','閉じる','aqua')+'</div>';D.showModal()}
function adventure(){mode='story';count()?chart(Math.min(11,count())):study(0)}
const coords=[[22,88],[48,83],[75,86],[83,68],[57,64],[31,67],[16,49],[41,44],[68,48],[82,29],[57,26],[34,18]];
let sail=-1;
function chart(n=Math.min(count(),11)){mode='story';pick=n;let from=sail>=0&&n===sail+1?sail:n;sail=-1;let v=V[n];let pts=k=>coords.slice(0,k).map(a=>a.join(',')).join(' ');
page('星の海図','<div class="between"><h3>灯り '+count()+' / 12</h3><span class="badge">★ '+stars()+' / 36</span></div><div class="chart"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+pts(12)+'" stroke="#c2ecffab" stroke-width=".65" stroke-dasharray="1 1.4" fill="none"/><polyline points="'+pts(count()+1)+'" stroke="#ffda77" stroke-width=".75" fill="none"/></svg><div class="dawn" style="opacity:'+(count()/12*.5).toFixed(2)+'"></div>'+coords.map(([x,y],i)=>'<button class="node '+(i===n?'pick ':'')+(best(i)?'done':i===count()?'current':'')+((i+1)%4?'':' gate')+'" style="top:'+y+'%;left:'+x+'%" aria-label="'+(i+1)+' '+V[i].name+'" '+(i>count()?'disabled':'onclick="'+(i===n?'study':'chart')+'('+i+')"')+'>'+(i>count()?icon('lock'):i+1)+(best(i)?'<em>'+'★'.repeat(best(i))+'</em>':'')+'</button>').join('')+'<span class="ship" id="ship" aria-hidden="true" style="left:'+coords[from][0]+'%;top:'+coords[from][1]+'%">'+shipArt+'</span></div><div class="row"><div><h3>'+(n+1)+'　'+v.name+'</h3><small>'+v.ref+'</small></div>'+gold('study('+n+')',best(n)?'もう一度':'出発する')+'</div>'+(count()===12?btn('ending()','エンディング','minor','star'):''),'home()','mapPane');
 if(from!==n){sfx('sail');setTimeout(()=>{let b=$('#ship');if(b&&pick===n){b.style.left=coords[n][0]+'%';b.style.top=coords[n][1]+'%'}},450)}}
const shipArt='<svg viewBox="0 0 40 40"><path d="M20 4v24" stroke="#fff3cf" stroke-width="2"/><path d="M22 6q12 8 11 18H22z" fill="#fff6dc"/><path d="M18 10q-9 6-10 14h10z" fill="#ffd36f"/><path d="M5 28h31q-3 8-9 8H13q-6 0-8-8z" fill="#a9602f" stroke="#ffe2ad" stroke-width="1.4"/><circle cx="33" cy="25" r="2.6" fill="#ffe27a"/></svg>';
const ref=()=>V[id].ref;
function paper(content,extra=''){return '<div class="sheet"><div class="ref">'+ref()+'</div><div class="verse">'+content+'</div>'+extra+'<div class="note">聖書 新改訳2017©2017新日本聖書刊行会</div></div>'}
function full(){return paper(V[id].t.map((t,i)=>'<span>'+ruby(t)+'</span>').join(SP),btn('say()','お手本を聞く','minor','sound'))}
function label(){return mode==='story'?'第 '+(id+1)+' 話　'+V[id].name:mode==='duel'?'暗唱バトル':mode==='review'?'復習　残り '+queue.length+' 節':'聖句の練習'}
function leave(){if(mode==='story')chart(id);else if(mode==='duel')quit();else book()}
let tiles=[],order=[],step=0;
function puzzle(){if(mode==='story')track('start','story:'+(id+1));step=0;tiles=V[id].t;order=shuffle(tiles.map((_,i)=>i));if(order.every((x,i)=>x===i))order.reverse();puzzlePage()}
function visibleTiles(){
 let rest=order.filter(i=>i>=step);
 if(difficulty()!==0||rest.length<=3)return rest;
 return shuffle([step,...shuffle(rest.filter(i=>i!==step)).slice(0,2)])
}
function puzzlePage(){let done=step===tiles.length;page('星のかけら','<h2>'+(done?'一節がつながった！':'正しい順にタップ')+'</h2><div class="meter"><div style="width:'+step/tiles.length*100+'%"></div></div>'+paper(tiles.map((t,i)=>i<step?'<span>'+ruby(t)+'</span>':'<span class="blank">'+(i+1)+'</span>').join(SP))+(done?(difficulty()===0&&mode==='story'?gold('puzzleWin()','灯りをともす','star')+btn('recall()','声でもチャレンジ','','mic'):gold('recall()','隠して暗唱する','mic')):'<div class="tiles">'+visibleTiles().map(i=>btn('tile('+i+',this)',ruby(tiles[i]))).join('')+'</div><small id="pmsg" role="status">かけらを選ぶと、上につながるよ。</small>')+btn('study(id)','お手本に戻る','minor'),'study(id)');if(done)confetti('done')}
function tile(i,b){if(tiles[i]===tiles[step]){step++;if(step<tiles.length)sfx('link',step-1);puzzlePage()}else{sfx('miss');b.classList.add('wrong');$('#pmsg').textContent='次は「'+head(tiles[step])+'…」から始まるよ。';setTimeout(()=>b.classList.remove('wrong'),550)}}
// お手本と暗唱のあいだの練習。読むたびに、ことばが1つずつ隠れていく。最初のことばは最後まで残す。
let veil=[];
function fade(){veil=[];fadePage()}
function fadeNext(){let rest=V[id].t.map((_,i)=>i).filter(i=>i&&!veil.includes(i));veil.push(rest.length?shuffle(rest)[0]:0);sfx('hide');fadePage()}
function fadePage(){
 let t=V[id].t,all=veil.length===t.length;
 page('少しずつ隠す','<h2>'+(all?'ぜんぶ隠れた！ 言えるかな？':veil.length?'はじめから、もう一度読もう':'まず、声に出して読もう')+'</h2>'+spread(veil.length,t.length)+paper(t.map((x,i)=>veil.includes(i)?'<button type="button" class="veil" aria-label="隠れたことば。押すと見えるよ" style="min-width:'+Math.min(9,plain(x).trim().length*(EN?.45:.8)).toFixed(1)+'em" onclick="peek('+i+',this)">✦</button>':'<span>'+ruby(x)+'</span>').join(SP))+(veil.length?'<small>忘れたら、✦ を押すと見えるよ。</small>':'<small>読めたら、ことばを一つずつ隠していこう。</small>')+(all?gold('recall()','声で答える','mic')+btn('fade()','もう一度、少しずつ隠す'):gold('fadeNext()',veil.length?'読めた！ 次を隠す':'読めた！ 一つ隠す','star'))+btn('study(id)','お手本に戻る','minor'),'study(id)')
}
function peek(i,b){let open=b.classList.toggle('open');b.innerHTML=open?ruby(V[id].t[i]):'✦'}
// 出す聖句は、くじ引きにせず、12節を順番に回す。次の始まりを端末に残す(新改訳2017の利用のきまりに合わせるため)。
function inOrder(pool,n,key){
 let next=progress.next=progress.next||{},from=(next[key]||0)%pool.length;next[key]=(from+Math.min(n,pool.length))%pool.length;save();
 return Array.from({length:Math.min(n,pool.length)},(_,i)=>pool[(from+i)%pool.length])
}
// 訪問者分析(サイトの上だけ)。送るのは、遊びの名前だけ。
const track=(ev,memo)=>{try{window.kTrack&&window.kTrack('game/hoshimeguri/'+ev,memo)}catch{}};
function book(){mode='practice';page('聖句ノート','<div class="between"><h2>12の聖句</h2><span class="badge">★ '+stars()+' / 36</span></div>'+ (due().length?gold('review()','今日の復習　'+due().length+' 節'):btn('randomTest()','順番に暗唱　3節','aqua','mic'))+btn('cometStart(11)','流れ星チャレンジ','', 'star')+'<div class="dim">好きな聖句から練習できるよ。復習は1・3・7・14日後が目安。</div><div class="stack book">'+V.map((v,i)=>btn('practice('+i+')','<span>'+v.ref+'<br><small>'+ruby(v.t[0].trim())+'…'+(progress[i]?.due?'　'+(progress[i].due<=day()?'復習日':'復習まで'+(progress[i].due-day())+'日'):'')+'</small></span><span class="sun">'+(progress[i]?.high!=null?progress[i].high+'%':'練習')+' '+icon('go')+'</span>')).join('')+'</div><small class="note">聖書 新改訳2017©2017新日本聖書刊行会</small>')}
function practice(n){mode='practice';study(n)}
function review(){queue=due();startReview()}
function randomTest(){queue=inOrder(V.map(v=>v.id),3,'test');startReview()}
function startReview(){mode='review';if(!queue.length){page('復習','<h2>今日の練習、おつかれさま！</h2><p>次の復習日に、タイトルでお知らせするよ。</p>'+gold('book()','聖句ノートへ'));confetti();return}id=queue[0];recall()}

let used=false;
function recall(){if(mode==='story')track('start','story:'+(id+1));hints=0;used=false;let vs=mode==='duel';page(label(),(vs?scoreBoard():'')+'<div class="eyebrow">'+(vs?player()+' の番　・　':'')+(difficulty()===0?'見えているところも、はじめから読もう':'本文だけを暗唱しよう')+'</div><h2>'+ref()+'</h2><div class="dim">'+(vs?difficultyNames[difficulty()]+' ・ 1問100点':difficultyNames[difficulty()]+' ・ '+goal()+'％でクリア')+'</div><div id="hidden"></div><div class="stack"><button class="cta aqua" id="speak" onclick="listen()">'+icon('mic')+lb('マイクで答える')+'</button><div class="dim" id="notice" role="status">押してから話してね。区切って続きも話せるよ。</div><div id="appHelp"></div><div id="heard"></div><textarea id="answer" aria-label="暗唱の回答" placeholder="聞き取ったことばがここに出ます。手入力もOK" rows="2" maxlength="500" oninput="check()"></textarea><div class="between">'+btn('hint()','ヒント'+(vs?' −10点':''),'minor','star').replace('<button','<button id="hint"')+btn('erase()','消して言い直す','minor')+'</div>'+gold('submitAnswer()','答え合わせ','go').replace('<button','<button id="submit" disabled')+'</div><small class="note">音声はブラウザの認識サービスに送られる場合があります。<br>聞き違いは採点前に直してね。回答文は保存しません。</small>'+(vs?'':btn('study(id)','もう一度、見本を見る','minor')),'leave()');mask()}
function mask(){let t=V[id].t;$('#hidden').innerHTML=paper(t.map((x,i)=>i<hints+Number(difficulty()===0)?'<span>'+ruby(x)+'</span>':'<span class="blank">✦</span>').join(SP));$('#hint').disabled=hints+Number(difficulty()===0)>=t.length-1||difficulty()===2;$('#hint').hidden=difficulty()===2}
function hint(){if(difficulty()!==2&&hints+Number(difficulty()===0)<V[id].t.length-1){hints++;mask();check()}}
function glow(s){
 let len=norm(s).length,acc=0;
 document.querySelectorAll('#hidden .verse span').forEach((el,i)=>{acc+=norm(kana(V[id].t[i])).length;el.classList.toggle('lit',len>=acc)})
}
function check(){glow($('#answer').value);$('#submit').disabled=!!rec||!norm($('#answer').value)}
function erase(){if(rec)finishVoice();$('#answer').value='';$('#speak').innerHTML=icon('mic')+lb('マイクで答える');$('#notice').textContent='最初から、もう一度どうぞ。';check()}
// LINEなど、アプリの中の画面で開いた人への案内。ふつうのブラウザでは何も出ない。
const inLine=()=>/\bLine\//i.test(globalThis.navigator?.userAgent||''),inApp=()=>inLine()||/FBAN|FBAV|Instagram|; wv\)/.test(globalThis.navigator?.userAgent||'');
function outside(){let u=new URL(location.href);u.searchParams.set('openExternalBrowser','1');return u.href}
// リンクで切りかわらなかったとき(印が付いたまま、まだLINEの中)は、手で開く方法を出す。
function appNote(){
 if(!inApp()||!webPage())return '';
 if(inLine()&&!/openExternalBrowser=1/.test(location.search))return '<a class="appNote" href="'+esc(outside())+'">声で遊ぶときは、ここを押してブラウザで開いてね</a>';
 return '<div class="appNote">声で遊ぶときは、画面のすみのメニューから「ブラウザで開く」をえらんでね</div>'
}
// 音声認識。スマホでは少し黙ると聞き取りが終わるので、途中までのことばを残して自動で聞き直す。
const webPage=()=>typeof location!=='undefined'&&/^https?:$/.test(location.protocol),keepGoing=()=>opts.cont&&webPage();
function wanted(){return norm(kana(mode==='relay'&&relay?V[id].t[relay.link]:V[id].t.join('')))}
const allHeard=()=>norm($('#answer').value)===wanted();
// 同じことばが重なって届いたとき(Androidで起こる)は、足さずに置きかえる。
function joinHeard(a,b){let x=norm(a),y=norm(b);if(!y)return a;if(!x||y.startsWith(x))return b;if(y.length>3&&x.endsWith(y))return a;return a+SP+b}
// 候補のうち、聖句のどこかに一番近いものを選ぶ(「紙」と「神」など)。
function distance(text,target){
 let a=norm(text),row=Array(target.length+1).fill(0);
 for(let i=1;i<=a.length;i++){let next=[i];for(let j=1;j<=target.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]!==target[j-1]));row=next}
 return Math.min(...row)
}
function hearing(results){
 let target=wanted(),out='';
 for(let i=0;i<results.length;i++){
  let alts=Array.from(results[i]).map(x=>x.transcript||'').filter(x=>x.trim());if(!alts.length)continue;
  let pick=alts[0],low=distance(pick,target);for(let t of alts.slice(1)){let d=distance(t,target);if(d<low&&norm(t).length>=norm(pick).length-1){pick=t;low=d}}
  out=joinHeard(out,pick)
 }
 return out
}
function finishVoice(){
 if(!rec)return;let r=rec;rec=null;try{r.abort()}catch{}
 $('#answer').value=joinHeard(r.before,r.last).slice(0,500);
 $('#heard').textContent='';$('#answer').readOnly=false;$('#speak').className='cta aqua';$('#speak').innerHTML=icon('mic')+lb($('#answer').value?'続きを話す':'マイクで答える');
 let got=r.last||r.ear?.any;
 $('#notice').textContent=r.problem||(got?(allHeard()?'ぜんぶ聞こえたよ！「答え合わせ」を押してね。':'聞き取りを確認して、よければ答え合わせ。'):'声が聞こえませんでした。もう一度どうぞ。');
 check();if(got)setTimeout(()=>$('#submit')?.scrollIntoView?.({block:'nearest'}),80);bg()
}
function listen(){
 if(rec){let r=rec;r.manual=true;if(r.gap){finishVoice();return}$('#notice').textContent='聞き取りをまとめています…';try{r.stop()}catch{}setTimeout(()=>{if(r===rec)finishVoice()},3500);return}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){fallback('このブラウザは音声認識に対応していません。');return}
 startEar(SR,{begun:Date.now(),quiet:0,any:false})
}
function startEar(SR,ear){
 try{let r=rec=new SR();bg();r.ear=ear;r.before=$('#answer').value.trim();r.last='';r.lang=EN?'en-US':'ja-JP';r.interimResults=true;r.continuous=false;r.maxAlternatives=5;
 $('#speak').className='cta recording';$('#speak').innerHTML=icon('stop')+lb('話し終えたら停止');$('#answer').readOnly=true;
 if(!ear.any)$('#notice').textContent='マイクを準備中…';check();
 r.onstart=()=>{if(rec===r)$('#notice').textContent=ear.any?'続きをどうぞ。終わったら停止を押してね。':'聞いているよ。ゆっくり話してね。'};
 r.onresult=e=>{if(r!==rec)return;let a=hearing(e.results);if(a.trim()){r.last=a;let all=joinHeard(r.before,a);glow(all);$('#heard').textContent=all}};
 r.onerror=e=>{if(r!==rec)return;if(e.error==='no-speech'&&ear.any&&keepGoing()&&!r.manual)return;
  r.problem=({'network':'認識サービスに接続できません。通信を確認してね。','no-speech':'声が聞こえませんでした。もう一度どうぞ。','not-allowed':'マイクが許可されていません。','service-not-allowed':'この環境では音声認識が制限されています。','audio-capture':'使えるマイクが見つかりません。','language-not-supported':'日本語の音声認識が使えません。'})[e.error]||'聞き取れませんでした。';finishVoice();if(e.error!=='no-speech')fallback(r.problem,e.error)};
 r.onend=()=>{if(r!==rec)return;
  if(r.last){ear.any=true;ear.quiet=0;$('#answer').value=joinHeard(r.before,r.last).slice(0,500);r.before=$('#answer').value;r.last='';check()}else ear.quiet++;
  if(!keepGoing()||r.manual||!ear.any||ear.quiet>1||document.hidden||allHeard()||Date.now()-ear.begun>120000){finishVoice();return}
  r.gap=true;setTimeout(()=>{if(rec===r)startEar(SR,ear)},250)};
 r.start();setTimeout(()=>{if(rec===r&&!r.gap)finishVoice()},60000)
 }catch{if(rec)finishVoice();fallback('音声認識を開始できませんでした。')}
}
function fallback(msg,why){
 let how=webPage()&&inApp()?'アプリの中の画面では、マイクが使えないことがあります。':!webPage()?'ファイルから開いた画面では、マイクが使えないことがあります。':why==='not-allowed'?'アドレス欄の左のしるし →「権限」→「マイク」で許可できます。':'';
 $('#notice').textContent=msg+how+' 下の欄に、キーボードの音声入力や手入力で答えてもOK。';
 if($('#appHelp'))$('#appHelp').innerHTML=appNote();
 $('#answer').scrollIntoView?.({block:'center'})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(rec)finishVoice();silence()}else bg()});
function logPractice(s,win){
 let old=progress[id]||{},q=win&&!hints&&difficulty()>0&&s>=90,now=day(),rep=q?Math.min(4,(old.rep||0)+(!old.rep||old.due<=now?1:0)):0;
 progress[id]={...old,high:Math.max(old.high||0,s),rep,due:q&&old.rep&&old.due>now?old.due:now+(rep?[1,3,7,14][rep-1]:1)};
 if(mode==='story'&&win){progress[id].stars=Math.max(old.stars||0,earned(s));if(difficulty()===2)progress[id].expert=true;awardCard();sail=id}save()
}
function earned(s){return hints||s<90?1:s<100||difficulty()===0?2:3}
const cheer=[
 ['だいじょうぶ。少しずつ隠して、いっしょに覚えよう。','むずかしい一節だね。もう一度、ゆっくり読んでみよう。'],
 ['あと少し！ 下線のところを聞いてみよう。','いい調子！ もう一度で届きそうだよ。'],
 ['届いたよ！ 下線のところも覚えたら、もっと光るね。','やったね！ 船の人たちにも見えたよ。'],
 ['すごい！ ほとんど全部言えたね。','満点まで、あとほんの少し！'],
 ['ことばが全部そろったよ！','一つもこぼさず言えたね！']];
function cook(score,win){let a=cheer[score===100?4:win&&score>=90?3:win?2:score>=45?1:0];return '<div class="cook"><span class="face" role="img" aria-label="クック"></span><p>'+shuffle(a)[0]+'</p></div>'}
function submitAnswer(){if(used||rec||!norm($('#answer').value))return;used=true;
 let ans=$('#answer').value.trim(),v=V[id],{score,miss}=grade(v,ans),win=score>=goal(),vs=mode==='duel',st=mode==='story',award=win?earned(score):0,points=Math.max(0,score-hints*10);
 let recap=paper(v.t.map((t,i)=>'<span class="'+(miss[i]?'miss':'correct')+'">'+ruby(t)+'</span>').join(SP),btn('say()','お手本を聞く','minor','sound')+(miss.includes(true)?'<div class="tiles">'+miss.map((bad,i)=>bad?btn('say('+i+')','部分 '+(i+1),'minor','sound'):'').join('')+'</div>':''))+'<div class="dim" style="overflow-wrap:anywhere">回答　'+esc(ans)+'</div>';
  if(!win)sfx('miss');
 if(st&&win)track('end','story:'+(id+1));
 if(vs){duel.scores[duel.turn]+=points;duel.history[duel.round][duel.turn]=points;page('暗唱バトル','<h3>'+player()+' の結果</h3><div class="big">'+points+' 点</div><small>一致率 '+score+'％　ヒント −'+hints*10+'点</small>'+recap+gold('nextPlayer()',solo?'クックの結果を見る':duel.turn===duel.first?'次の人に交代':'この回の結果へ'),'quit()');if(points>=90)confetti();return}
 logPractice(score,win);
 page(label(),'<div class="eyebrow">'+(win?(st?'灯りがともった！':'クリア！'):'もう少し練習しよう')+'</div><div class="big">'+score+'<span class="score"> %</span></div>'+(st&&win?keepsake()+'<div class="stars">'+'★'.repeat(award)+'<i>'+'☆'.repeat(3-award)+'</i></div>':'')+cook(score,win)+(win?'':'<small>'+goal()+'％でクリア</small>')+recap+(win?'<div class="story">'+(st?v.end+'<br>':'')+'<strong>✦ '+v.ask+'</strong></div>':'')+(win?gold(st?id===11?'ending()':'chart(id+1)':mode==='review'?'advanceReview()':'book()',st?id===11?'夜明けを見にいく':'次の島へ':mode==='review'?'復習を進める':'聖句ノートへ','go'):btn('fade()','少しずつ隠して練習','cta aqua','star')+btn('recall()','もう一度暗唱する','','mic'))+(st&&win&&(id+1)%4===0?btn('cometStart(id)','ボーナス　流れ星チャレンジ','aqua','star'):'')+'<div class="row">'+btn('puzzle()','並べて練習')+btn(win?'recall()':'study(id)',win?'もう一度':'見本を読む')+'</div>','leave()');if(win)confetti()
}
function advanceReview(){queue.shift();startReview()}
function ending(){page('星の灯台','<div class="eyebrow">旅の終わり　✦　12 / 12</div><h2>おかえり、星の船。</h2><p>ルリが一枚の海図をくれた。裏には、あの夜を照らした十二のことば。「次は、きみが迷ったときに開いてね」</p><h3 class="sun">★ '+stars()+' / 36　'+(stars()===36?'星の航海士':'灯台の守り人')+'</h3>'+gold('album()','旅のアルバムを見る','book')+btn('book()','聖句ノートを開く')+btn('home()','タイトルへ','minor'),'chart(11)','','final');confetti()}
const ranges=['短め','中くらい','長め','全12節'];
function begin(){duel={round:0,turn:0,first:0,scores:[0,0],history:[[],[],[]],ids:inOrder(V.filter(v=>level===3||Math.floor(v.id/4)===level).map(v=>v.id),3,'duel'+level)};track('start','battle');handoff()}
function who(i){return solo?['あなた','クック'][i]:['あおチーム','きいろチーム'][i]}
function player(){return who(duel.turn)}
function scoreBoard(active=true){return '<div class="eyebrow">第 '+(duel.round+1)+' 回戦 / 3</div><div class="row">'+duel.scores.map((s,i)=>'<div class="player '+(active&&duel.turn===i?'active':'')+'"><span class="'+(i?'sun':'ice')+'">'+who(i)+'</span><b>'+s+' 点</b></div>').join('')+'</div>'}
function handoff(){id=duel.ids[duel.round];page('暗唱バトル',scoreBoard()+'<h2>'+player()+' の番</h2><b class="ice">'+difficultyNames[difficulty()]+'</b><p>'+(solo?'落ち着いて、きみのペースで。':'端末を渡したら、お手本を開いてね。')+'</p>'+gold('previewDuel()','お手本を開く','book'),'quit()')}
function previewDuel(){page('暗唱バトル',scoreBoard()+full()+'<small>覚えたら、見本を隠して挑戦！</small>'+gold('recall()','隠して暗唱する','mic'),'quit()')}
function nextPlayer(){if(solo){let cpu=[38,65,90][teams[1]]+Math.floor(Math.random()*[33,26,11][teams[1]]);duel.scores[1]+=cpu;duel.history[duel.round][1]=cpu}
 else if(duel.turn===duel.first){duel.turn=1-duel.turn;handoff();return}
 let [a,b]=duel.history[duel.round],last=duel.round===2;page('暗唱バトル',scoreBoard(false)+'<h2>'+(a===b?'この回は引き分け！':who(a>b?0:1)+' がこの回を制した！')+'</h2><p>'+who(0)+'　+'+a+'点<br>'+who(1)+'　+'+b+'点</p>'+gold('nextRound()',last?'最終結果へ':'次の勝負へ','go'),'quit()')}
function nextRound(){if(++duel.round<3){duel.turn=duel.first=solo?0:duel.round%2;handoff();return}
 let [a,b]=duel.scores;stamp(2);track('end','battle');page('最終結果',illustration(2)+'<b class="sun">絵はがき「あったかスープ」を手に入れたよ。</b><h2>'+(a===b?'ぴったり引き分け！':who(a>b?0:1)+' の勝ち！')+'</h2><div class="row">'+[a,b].map((p,i)=>'<div class="player">'+who(i)+'<b>'+p+'点</b></div>').join('')+'</div>'+duel.history.map(([x,y],i)=>'<div class="between"><b>'+x+'</b><small>'+V[duel.ids[i]].ref+'</small><b>'+y+'</b></div>').join('')+gold('setup()','もう一度対戦','vs')+btn('home()','タイトルへ','minor'));confetti()}
function quit(){if(rec)finishVoice();modal('<h3>この対戦を終了する？</h3>'+btn('D.close();setup()','対戦設定に戻る'))}
let comet;
// 5問とも、なるべく違う節から出す。前回の続きから順番に進む。
function cometDeck(all){track('start','comet');let ids=[...new Set(all.map(x=>x[0]))],by=ids.map(n=>all.filter(x=>x[0]===n)),lap=[];for(let k=0;lap.length<all.length;k++)by.forEach(a=>{if(a[k])lap.push(a[k])});return inOrder(lap,5,'comet'+ids.length)}
function cometStart(end){
 let range=mode==='story'?V.slice(end-3,end+1):V;
 comet={end,range,from:mode==='story',key:'comet'+(mode==='story'?end:'all')};
 page('流れ星チャレンジ','<div class="stars">✦ ☄ ✦</div><h2>次のことばをつかまえよう</h2><p>星が流れきるまでに、続きのことばを選ぼう。<br>全5問。連続正解でボーナス！</p><p class="dim">'+(comet.from?'今の4つの島から出題':'全12節から出題')+'　最高 '+(progress[comet.key]||0)+' 点</p>'+gold('cometBegin(false)','時間を気にせず遊ぶ','star')+'<div class="row">'+[15,8,5].map(n=>btn('timedComet('+n+')','各 '+n+' 秒')).join('')+'</div>','cometExit()')
}
function timedComet(t){opts.seconds=t;cometBegin(true)}
function cometExit(){if(comet.from)comet.end===11?ending():chart(comet.end+1);else if(mode==='chest')chest();else book()}
function cometBegin(timed){let all=comet.range.flatMap(v=>v.t.slice(1).map((_,i)=>[v.id,i+1]));Object.assign(comet,{deck:cometDeck(all),timed,score:0,combo:0,q:0});cometRound()}
function cometRound(){
 let c=comet;
 if(c.q===5){track('end','comet');if(c.score>0)stamp(3);progress[c.key]=Math.max(c.score,progress[c.key]||0);save();page('流れ星チャレンジ',(c.score>0?illustration(3)+'<b class="sun">絵はがき「夜明けの港」を手に入れたよ。</b>':'')+'<h2>流れ星の結果</h2><div class="big">'+c.score+' 点</div><p>最高 '+progress[c.key]+' 点　／　満点 750 点</p>'+gold('cometExit()',c.from?'物語に戻る':'聖句ノートへ')+btn('cometStart(comet.end)','再挑戦'),'cometExit()');confetti();return}
 let [n,k]=c.deck[c.q];id=n;let a=V[n].t;let pool=shuffle([...new Set(c.range.flatMap(v=>v.t))].filter(t=>t!==a[k]&&t!==a[k-1]));c.choices=shuffle([a[k],...pool.slice(0,2)]);c.right=c.choices.indexOf(a[k]);c.waiting=true;
 page('流れ星チャレンジ','<div class="between"><b>第 '+(c.q+1)+' 問 / 5</b><span id="currentPoints" class="sun">'+c.combo+' 連続　'+c.score+' 点</span></div>'+(c.timed?'<div class="comet"><b id="tail"></b></div>':'')+paper(ruby(a.slice(0,k).join(SP))+' <span class="blank">？</span>')+'<div id="choice" class="stack">'+c.choices.map((s,i)=>btn('cometCheck('+i+')',ruby(s),'pickword')).join('')+'</div><div id="explain" role="status">続くことばはどれ？</div>','cometExit()');
 if(c.timed){let remain=opts.seconds*1000,last=performance.now();ticker=setInterval(()=>{let now=performance.now();if(!document.hidden&&!D.open)remain-=now-last;last=now;$('#tail').style.width=Math.max(0,remain/(opts.seconds*10))+'%';if(remain<=0)cometCheck(-1)},50)}
}
function cometCheck(i){
 let c=comet;if(!c.waiting)return;c.waiting=false;clearInterval(ticker);
 let ok=i===c.right,p=ok?100+c.combo*25:0;c.combo=ok?c.combo+1:0;c.score+=p;c.q++;sfx(ok?'link':'miss',c.combo+1);$("#currentPoints").textContent=c.combo+" 連続　"+c.score+" 点";
 document.querySelectorAll('#choice button').forEach((b,j)=>{b.onclick=null;if(j===c.right)b.insertAdjacentText?.('afterbegin','正解　');b.classList.add(j===c.right?'aqua':j===i?'miss':'inactive');b.style.opacity=j===c.right||j===i?'1':'.48'});
 $('#explain').innerHTML='<div class="stack"><b>'+(ok?'ぴったり！　＋'+p+'点':i<0?'時間切れ。水色が正解だよ。':'おしい！ 水色が正解だよ。')+'</b>'+gold('cometRound()',c.q===5?'結果へ':'次の問題へ')+'</div>';$('#explain').scrollIntoView({block:'nearest'})
}

// Preferences apply instantly. No age, account, or microphone required.
const opts=progress.options=Object.assign({size:0,rate:.88,still:false,contrast:false,volume:23,diff:1,seconds:8,furi:true,cont:true,fx:true},progress.options||{});
const difficultyNames=['やさしい','ふつう','達人'],teams=[1,1];
const difficulty=()=>mode==='duel'&&duel?teams[duel.turn]:opts.diff,goal=()=>[70,80,100][difficulty()];
const explainLevel=['はじめのことばつき。70％でクリア。冒険は、ならべるだけでも進めるよ。','ヒントを使ってもOK。80％でクリア。','ヒントなしで、ぴったり100％を目指そう。'];
const press=(fn,label,on)=>btn(fn,label,on?'sel':'').replace('<button','<button aria-pressed="'+!!on+'"');
function tabs(items,values,active,fn){return '<div class="tabs">'+items.map((s,i)=>press(fn(values[i]),s,active===values[i])).join('')+'</div>'}
function applyPrefs(){document.body.dataset.furi=opts.furi;document.body.dataset.size=opts.size;document.body.dataset.contrast=opts.contrast;document.body.dataset.still=opts.still;bg()}
function focusPanel(){const main=$('#main');if(main.focus){main.tabIndex=-1;main.focus({preventScroll:true});main.setAttribute('aria-label',screen||'みことばの星めぐり')}}
function setting(k,v){opts[k]=v;save();applyPrefs();settings();let b=D.querySelector('[data-opt="'+k+'"] [aria-pressed="true"]');if(b)b.focus({preventScroll:true})}
function clearView(){Object.assign(opts,{size:1,rate:.68,still:true,contrast:true});save();applyPrefs();settings()}
function settings(){
 if(rec)finishVoice();let y=D.open?D.scrollTop:0;
 function line(k,title,labels,values){return '<section data-opt="'+k+'"><h3>'+title+'</h3>'+tabs(labels,values,opts[k],v=>"setting('"+k+"',"+v+")")+'</section>'}
 D.innerHTML='<div class="stack prefs"><div class="between"><h2>文字と音の設定</h2>'+btn('D.close()','閉じる')+'</div>'+btn('clearView()','大きく・ゆっくりにする','aqua')+line('size','文字の大きさ',['標準','大きく','特大'],[0,1,2])+'<div class="sample verse">'+ruby('星{ほし}の海{うみ}')+'へ</div>'+(EN?'':line('furi','ふりがな',['ぜんぶに','聖句だけ'],[true,false]))+line('rate','読み上げの速さ',['ゆっくり','ふつう','速く'],[.68,.88,1.08])+line('contrast','文字の見やすさ',['いつもの色','くっきり'],[false,true])+line('still','星や画面の動き',['動く','止める'],[false,true])+line('cont','マイクの聞き方',['続けて聞く','ひと息ずつ'],[true,false])+line('fx','効果音',['鳴らす','止める'],[true,false])+line('volume','音楽の大きさ',['小','中','大'],[10,23,45])+'<small>「続けて聞く」は、ことばの間があいても待つよ。</small><small>音楽のオン・オフは、画面上の音符で切り替えます。難しさは冒険や対戦の中で選べます。</small>'+gold('D.close()','ゲームに戻る')+'</div>';
 if(!D.open)D.showModal();D.scrollTop=y||0
}
// 読み上げ。まず端末の日本語の声を使い、鳴らないときは、表示しているページの読み上げ機能(あれば)に切りかえる。
let cloud=null;
try{window.claude?.use?.('tts').then(t=>{cloud=t}).catch(()=>{})}catch{}
function talk(text){
 if(rec)finishVoice();
 if(voice){silence();return}
 let list=window.speechSynthesis?.getVoices?.()||[],ja=list.find(v=>(EN?/^(en|eng)/i:/^(ja|jpn)/i).test(v.lang));
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance||(list.length&&!ja&&cloud)){cloudTalk(text);return}
 let u=voice=new SpeechSynthesisUtterance(text),started=false;u.lang=EN?'en-US':'ja-JP';u.rate=opts.rate;if(ja)u.voice=ja;bg();
 const other=()=>{if(u!==voice)return;voice=null;try{speechSynthesis.cancel()}catch{}cloudTalk(text)};
 u.onstart=()=>{started=true};
 u.onend=()=>{if(u!==voice)return;voice=null;bg()};
 u.onerror=other;
 setTimeout(()=>{if(!started&&!speechSynthesis.speaking)other()},4000);
 try{speechSynthesis.speak(u)}catch{other()}
}
function cloudTalk(text){
 const sorry=()=>{voice=null;bg();if(!D.open)modal('<p>この画面では、声を出せないみたい。</p><p>Chromeで開いているか、音量が0になっていないかを見てね。画面の文字を読んでも遊べるよ。</p>')};
 if(!cloud){sorry();return}
 let t=voice={};bg();
 cloud.speak(text,{rate:Math.min(1.5,Math.max(.7,opts.rate))}).then(()=>{if(voice===t){voice=null;bg()}},()=>{if(voice===t)sorry()})
}
function say(idx=-1){let t=V[id].t;talk((idx<0?t:[t[idx]]).map(c=>plain(c).replace(/　/g,'、').replace('御子','みこ').replace('ひとり子','ひとりご')).join(SP))}
function help(){if(rec)finishVoice();modal('<h2>あそびかた</h2><p><b>はじめてなら</b>　「冒険をはじめる」で「やさしい」を選ぼう。星のかけらを順に並べると、声を使わずに次の島へ行けます。暗唱のときは、聖句を初めから最後まで話してね。</p><p><b>覚えるコツ</b>　お手本の「少しずつ隠して覚える」を押すと、読むたびにことばが一つずつ隠れていくよ。</p><p><b>読みやすくする</b>　上の「あ 設定」から、文字、色、動き、声の速さを変えられます。読み上げボタンはもう一度押すと止まります。</p><p><b>星を集めよう</b>　クリアで★。追加ヒントなしの90％以上で★★。「ふつう」か「達人」でヒントなしの100％なら★★★。光る星は話した長さの目安です。</p><p><b>みんなで遊ぶ</b>　「みんなでリレー」で1人ずつことばをつなごう。「暗唱バトル」は3回戦。チームごとに難しさを選べます。</p><p><b>たからばこ</b>　絵はがきを4枚集めよう。「旅のアルバム」では、灯りをともした島の絵とお話を見返せます。ペア探しと流れ星もここから遊べます。</p><p><b>マイクについて</b>　ブラウザの音声認識サービスに音声が送られることがあります。聖句だけを話してね。ゲームは声や回答文を保存しません。採点はことばの一致度の目安です。進行はこのブラウザに保存します。</p><small>物語は創作です。<br>聖書 新改訳2017©2017新日本聖書刊行会</small>')}
icons.team='M6 11a3 3 0 1 0 0-6 3 3 0 1 0 0 6m12 0a3 3 0 1 0 0-6 3 3 0 1 0 0 6M1 20v-2a5 5 0 0 1 10 0v2m2 0v-2a5 5 0 0 1 10 0v2';
icons.box='M3 10h18v11H3zM2 6h20v4H2zM12 6v15M12 6C4 8 4-2 10 3L12 6C20 8 20-2 14 3Z';
function home(){mode='story';duel=null;queue=[];page('','<section class="title"><h1>みことばの<br><b>星めぐり</b></h1><p class="subtitle">きみの声で、星の海に灯りを。</p><div class="menu">'+gold('adventure()',count()===12?'星の海をめぐる':count()?'冒険をつづける':ruby('冒険{ぼうけん}をはじめる'),'map').replace('</button>',icon('go')+'</button>')+'<div class="row">'+btn('relaySetup()','みんなでリレー','relayButton','team')+btn('setup()',ruby('暗唱{あんしょう}バトル'),'','vs')+'</div><div class="row">'+btn('book()',ruby('聖句{せいく}ノート'),'','book')+btn('chest()','たからばこ','','box')+'</div>'+(due().length?btn('review()','今日の復習　'+due().length+' 節','minor','star'):count()?'<div class="sun tally">★ '+stars()+' / 36　・　灯り '+count()+' / 12</div>':'')+appNote()+'</div></section>','','','home')}
const artNames=['月夜の出会い','ほたるの航海','あったかスープ','夜明けの港'],artAlt=['クックが青い小鳥の頭をなでる','きらきら光る海で船を進める二人','暖炉のそばでスープを差し出すクック','灯台の下でルリが母鳥と抱き合う'];
function illustration(i,full=false){return '<div role="img" aria-label="'+artAlt[i]+'" class="painting scene'+i+(full?' whole':'')+'"></div>'}
// 全12話の絵。3・5・6・12話は絵はがきの絵(cards.webp)、ほかは話ごとの絵(story01.webp など)。
const postcardArt={2:0,4:1,5:2,11:3};
const sceneAlt=['嵐の港で、沖の音に耳をすますクック','風の桟橋で、目を閉じて祈るクック','月夜の浜で、小鳥のルリに寄りそうクック','星の門の前で、足もとを照らすクックとルリ','光る海を船で進むクックとルリ','ルリに温かいスープを差し出すクック','橋を支えるカワウソの兄弟と、見守るクックとルリ','大きな鐘を鳴らすクック','砂浜で休むクックとルリ。空には星の階段','内側から扉を開けたルリと、喜ぶクック','塔の鏡で、沖の船を照らすクック','夜明けの港で、お母さんと抱き合うルリ'];
function art(n,cls=''){return '<div role="img" aria-label="'+sceneAlt[n]+'" class="painting '+(n in postcardArt?'scene'+postcardArt[n]:'story'+(n+1))+(cls?' '+cls:'')+'"></div>'}
const weather=['rain','wind','mist','star','glow','mist','star','mist','star','star','star','dawnlight'];
function scene(n){let k=weather[n],m={rain:16,wind:7,mist:3,star:14,glow:16,dawnlight:1}[k];
 return art(n).replace('"></div>',' fx-'+k+'">'+Array.from({length:m},(_,i)=>'<i style="left:'+(i*61%97+Math.random()*3)+'%;top:'+(i*37%88+Math.random()*6)+'%;animation-delay:-'+(Math.random()*5).toFixed(1)+'s"></i>').join('')+'</div>')}
const cards=progress.cards=progress.cards||[false,false,false,false];cards.forEach((x,i)=>{if(best(3*i+2))cards[i]=true});
function stamp(k){cards[k]=true;save()}
function awardCard(){if(id%3===2)stamp(Math.floor(id/3))}
function keepsake(){return id%3===2?illustration(Math.floor(id/3))+'<div class="sun">絵はがき「'+artNames[Math.floor(id/3)]+'」を手に入れた！</div>':''}
function chooseDifficulty(d){
 opts.diff=d;opts.chosen=true;save();study(id);
 let active=document.querySelector('.lesson .sel');
 if(active?.scrollIntoView){active.scrollIntoView({block:'center'});active.focus({preventScroll:true})}
}
function study(n){id=n;let v=V[id],story=mode==='story';
 page(label(),(story?'<div class="sceneWrap">'+scene(id)+btn("talk(V[id].story)","お話を聞く","listenStory","sound")+'</div><p class="story">'+v.story+'</p>':'<div class="eyebrow">好きなだけ声に出してみよう</div>')+paper(V[id].t.map(t=>'<span>'+ruby(t)+'</span>').join(SP),'<div class="lines helpers">'+btn('say()','お手本を聞く','minor','sound')+btn('fade()','少しずつ隠して覚える','minor','star')+'</div>')+'<div class="stack"><div class="between"><b>むずかしさ</b><small>いつでも変えられるよ</small></div>'+tabs(difficultyNames,[0,1,2],opts.diff,x=>'chooseDifficulty('+x+')')+'<small>'+explainLevel[opts.diff]+'</small></div><div class="row">'+btn('puzzle()',opts.diff===0?'ならべて遊ぶ':'並べて覚える',opts.diff===0?'aqua':'','star')+gold('recall()',ruby('暗唱{あんしょう}する'),'mic')+'</div>','leave()','lesson')}
function puzzleWin(){
 if(step!==tiles.length||mode!=='story'||difficulty()!==0)return;
 let old=progress[id]||{};progress[id]={...old,stars:Math.max(1,best(id)),due:old.due??day()+1};awardCard();sail=id;save();track('end','story:'+(id+1));
 page(label(),'<h2>灯りがともった！</h2>'+keepsake()+'<div class="stars" aria-label="星1つ">★<i>☆☆</i></div><div class="cook"><span class="face" role="img" aria-label="クック"></span><p>ならべてクリア！ 今度は声にも挑戦してみよう。</p></div>'+full()+'<div class="story">'+V[id].end+'<br><strong>✦ '+V[id].ask+'</strong></div>'+gold(id===11?'ending()':'chart(id+1)',id===11?'夜明けを見にいく':'次の島へ','go')+btn('recall()','声でチャレンジ','','mic'),'leave()');confetti()
}
function setup(){mode='duel';duel=null;
 const controls=[0,1].map(i=>'<div class="stack"><b class="'+(i?'sun':'ice')+'">'+who(i)+(solo&&i?' の強さ':' のお助け')+'</b>'+tabs(difficultyNames,[0,1,2],teams[i],x=>'teams['+i+']='+x+';setup()')+'</div>').join('');
 page('暗唱バトル','<div class="eyebrow">3回戦　✦　300点満点</div><h2>星あつめ対決</h2>'+tabs(['ふたりで交代','クックと対戦'],[false,true],solo,x=>'solo='+x+';setup()')+'<b>聖句の長さ</b>'+tabs(ranges,[0,1,2,3],level,x=>'level='+x+';setup()')+controls+'<p class="dim">やさしい → はじめのことばつき<br>ふつう → ヒントあり　／　達人 → ヒントなし</p><div class="story">'+(solo?'クックの得点は強さに応じて抽選。':'1台を交代で使おう。先攻は毎回入れ替わるよ。')+' 同じ聖句で、一致率が得点。追加ヒントは1回 −10点。時間制限はないよ。</div>'+gold('begin()','対戦スタート','vs'))}

// One shared device. Players can answer each link by pointing, reading, or speaking.
let people=3,relayLevel=0,relay;
const spread=(n,total)=>'<div class="meter" aria-label="'+n+' / '+total+'"><div style="width:'+(100*n/total)+'%"></div></div>';
function relaySetup(){
 mode='relay';relay=null;
 page('みんなでリレー',illustration(1)+'<h2>ことばをつないで、港へ！</h2><p>ひとりずつ、次のことばを選ぼう。<br>同じ人が何度でもやり直せるよ。</p><b>何人であそぶ？</b>'+tabs([2,3,4,5,6].map(n=>n+'人'),[2,3,4,5,6],people,n=>'people='+n+';relaySetup()')+'<small>7人以上なら、組に分かれて遊べます。</small><b>むずかしさ</b>'+tabs(['やさしい','ふつう','達人'],[0,1,2],relayLevel,n=>'relayLevel='+n+';relaySetup()')+'<small>'+['短い聖句から、2つのうち1つを選ぶよ。','全12節から、3つのうち1つを選ぶよ。','長い聖句から、4つのうち1つを選ぶよ。'][relayLevel]+'<br>3つの聖句を完成させよう。時間はたっぷりあるよ。</small>'+gold('relayStart()','リレーをはじめる','team'))
}
function relayStart(){let pool=V.filter(v=>relayLevel===1||(relayLevel===0?v.id<4:v.id>=7));
 track('start','relay');relay={ids:inOrder(pool.map(v=>v.id),3,'relay'+relayLevel),round:0,link:0,turn:0,clean:0,tried:false};relayIntro()}
function relayIntro(){
 let r=relay;id=r.ids[r.round];r.link=0;
 page('みんなでリレー','<div class="eyebrow">第 '+(r.round+1)+' 区間 / 3</div><h2>みんなで読もう</h2>'+full()+'<p>次は '+(r.turn%people+1)+' 番さんから。<br>ことばをひとつずつ、つないでね。</p>'+gold('relayLink()','お手本を隠す','go'),'stopRelay()')
}
function stopRelay(){if(rec)finishVoice();modal('<h3>ここでリレーを終わる？</h3>'+btn('D.close();relaySetup()','リレーの設定へ')+btn('D.close();home()','タイトルへ'))}
function relayLink(){
 let r=relay,a=V[id].t;r.tried=false;r.busy=false;
 let pool=shuffle([...new Set(V.flatMap(v=>v.t))].filter(t=>t!==a[r.link]&&t!==a[r.link-1]));
 r.options=shuffle([a[r.link],...pool.slice(0,relayLevel+1)]);r.right=r.options.indexOf(a[r.link]);
 page('みんなでリレー','<div class="between"><span class="badge">第 '+(1+r.round)+' 区間 / 3</span><b class="ice">'+r.link+' / '+a.length+' つないだ！</b></div>'+spread(r.link,a.length)+'<h2 class="sun">'+(r.turn%people+1)+' 番さんの番</h2>'+paper((r.link?ruby(a.slice(0,r.link).join(SP))+SP:'')+'<span class="blank">？</span>')+'<p id="relayTip" role="status">'+(r.link?'続きのことばは？':'最初のことばは？')+'</p><div id="relayTiles" class="stack">'+r.options.map((t,i)=>btn('relayPick('+i+')',ruby(t),'pickword')).join('')+'</div><div class="row">'+btn('say(relay.link)','答えを聞く','minor','sound')+btn('relayVoice()','声で答える','minor','mic')+'</div>','stopRelay()')
}
function relayVoice(){
 const r=relay;page('みんなでリレー','<h2>'+(r.turn%people+1)+' 番さんの番</h2>'+paper(ruby(V[id].t.slice(0,r.link).join(SP))+SP+'<span class="blank">？</span>')+'<p>次のかけらを、ひとつだけ話してね。</p><button id="speak" class="cta aqua" onclick="listen()">'+icon('mic')+lb('マイクで答える')+'</button><p role="status" class="dim" id="notice">話したあと、答えを確認してね。</p><div id="heard"></div><textarea id="answer" rows="2" aria-label="次のことば" maxlength="100" oninput="check()"></textarea>'+btn('erase()','もう一度言う','minor')+'<button id="submit" class="cta gold" disabled onclick="relaySpoken()"><span class="lb">答え合わせ</span></button><small>音声がブラウザの認識サービスに送られる場合があります。</small>'+btn('relayLink()','選んで答える'),'relayLink()')
}
function relaySpoken(){if(rec||!norm($('#answer').value))return;let r=relay;let result=grade({t:[V[id].t[r.link]]},$('#answer').value);
 if(result.score>=80){relayPick(r.right);return}
 r.tried=true;$('#notice').textContent='もう一度言ってみよう。下の「選んで答える」でも進めるよ。'
}
function relayPick(i){
 let r=relay;if(r.busy)return;
 if(i!==r.right){r.tried=true;sfx('miss');$('#relayTip').textContent='もう一度どうぞ。「'+head(V[id].t[r.link])+'…」だよ。';return}
 r.busy=true;r.turn++;r.link++;if(!r.tried)r.clean++;
 if(r.link===V[id].t.length){
  const final=r.round===2;if(final){track('end','relay');stamp(0);progress.relays=(progress.relays||0)+1;save()}
  page('みんなでリレー','<div class="eyebrow">みんなで '+r.turn+' 個つないだ！</div><h2>'+(final?'港に着いたよ！':'一節がつながったよ！')+'</h2>'+(final?illustration(0)+'<p>絵はがき「月夜の出会い」を手に入れたよ。</p>':'')+full()+'<div class="story">'+V[id].ask+'<br><small>話したい人だけ、分かち合ってね。</small></div>'+gold(final?'chest()':'relay.round++;relayIntro()',final?'たからばこを開く':'次の聖句へ','go')+(final?btn('relaySetup()','もう一度遊ぶ'):''),'relaySetup()');confetti()
 }else{sfx('link',r.link-1);relayLink()}
}
// Pair hunt. The first and last phrases are linked by verse, with untimed, explicit turn changes.
let pairSize=3,pairs;
function pairSetup(){mode='pairs';page('ことばのペア探し',illustration(2)+'<h2>はじめと終わりを探そう</h2><p>「はじめ」と「おわり」のカードを<br>1枚ずつめくって、同じ聖句を見つけよう。</p>'+tabs(['3組','4組','6組'],[3,4,6],pairSize,n=>'pairSize='+n+';pairSetup()')+'<small>時間制限はないよ。2人で相談してもOK！</small>'+gold('pairStart()','カードをめくる','star'),'chest()')}
function pairStart(){track('start','pairs');let deck=inOrder(V.map(v=>v.id),pairSize,'pairs');let second=shuffle(deck);if(second.every((x,i)=>x===deck[i]))second.reverse();pairs={sides:[deck,second],flips:[-1,-1],won:[],moves:0};pairBoard()}
function pairBoard(){
 let p=pairs,ready=p.flips.every(x=>x>=0),first=p.sides[0][p.flips[0]],last=p.sides[1][p.flips[1]],hit=ready&&first===last;
 let board='<div class="pairGrid">'+[0,1].map(side=>'<div class="stack"><b class="'+(side?'sun':'ice')+'">'+(side?'おわり':'はじめ')+'</b>'+p.sides[side].map((n,j)=>{
 let taken=p.won.includes(n),up=p.flips[side]===j,phrase=side?V[n].t.at(-1):V[n].t[0];
 return '<button '+(!up&&!taken?'aria-label="'+(side?'おわり':'はじめ')+'の'+(j+1)+'番" ':'')+'class="pairCard '+(taken?'taken':up?'turned':'')+'" '+(taken||ready||p.flips[side]!==-1?'disabled':'')+' onclick="flipPair('+side+','+j+')">'+(taken?'✓ '+(p.won.indexOf(n)+1)+'組':up?ruby(phrase):icon(side?'star':'book')+' '+(j+1))+'</button>'}).join('')+'</div>').join('')+'</div>';
 let message=ready?(hit?'ペアができた！':'ちがう組だよ。場所を覚えてね。'):p.flips[0]!==-1?'次は「おわり」をめくろう':p.flips[1]!==-1?'次は「はじめ」をめくろう':'好きなカードをめくろう';
 let seen=[first,last].filter(x=>x!=null);if(hit)id=first;
 page('ことばのペア探し','<div class="between"><b>見つけた組　'+(p.won.length+Number(hit))+' / '+pairSize+'</b><span>めくった回数　'+p.moves+'</span></div><b role="status" class="sun">'+message+'</b>'+board+'<small class="note">聖書 新改訳2017©2017新日本聖書刊行会</small>'+(ready?'<div class="stack" id="pairResult">'+(hit?full():'<p>もう一度、同じ聖句の組を探そう。</p>')+gold('pairNext()',hit&&p.won.length===pairSize-1?'結果へ':hit?'次の組へ':'もう一度めくる')+'</div>':seen.length?btn('pairClue()','この聖句を聞く','minor','sound'):'')+btn('pairSetup()','組数を変える','minor'),'chest()','pairPane');
 if(ready)$('#pairResult').scrollIntoView({block:'nearest'})
}
function flipPair(side,j){let p=pairs;if(p.flips[side]!==-1||p.won.includes(p.sides[side][j]))return;p.flips[side]=j;let both=p.flips.every(x=>x!==-1);if(both)p.moves++;sfx(both?(p.sides[0][p.flips[0]]===p.sides[1][p.flips[1]]?'done':'miss'):'flip');pairBoard()}
function pairClue(){let s=pairs.flips[0]===-1?1:0;id=pairs.sides[s][pairs.flips[s]];say()}
function pairNext(){let p=pairs;if(p.flips.includes(-1))return;let n=p.sides[0][p.flips[0]];if(n===p.sides[1][p.flips[1]])p.won.push(n);p.flips=[-1,-1];
 if(p.won.length<pairSize){pairBoard();return}
 progress['pairs'+pairSize]=Math.min(p.moves,progress['pairs'+pairSize]||Infinity);stamp(1);track('end','pairs');
 page('ことばのペア探し',illustration(1)+'<h2>'+pairSize+'組、全部見つけたよ！</h2><p>今回は '+p.moves+' 回　／　最少 '+progress['pairs'+pairSize]+' 回</p><p>絵はがき「ほたるの航海」を手に入れたよ。</p>'+gold('chest()','たからばこへ')+btn('pairSetup()','もう一度遊ぶ'),'chest()');confetti()
}
// Conversation prompts belong to the fictional characters, separate from Scripture.
const letters=[
 ['ルリが何も言わずに海を眺めているよ。きみならどうする？','横にすわる','星を指さす','二人で波の音を聞いていたら、ルリが少しずつ話しはじめたよ。','「あれ、お母さんの好きな星だ」。ルリは、思い出の歌を教えてくれたよ。','さみしいとき、そばにいてくれた人はいる？'],
 ['霧の中で、遠くの船が光った。どうやって返事をしよう？','ランタンを振る','笛を鳴らす','ひとつ、ふたつ。船からも同じリズムの光が返ってきたよ。','霧の向こうでポーッ！　ルリまでまねをして、思わず二人で笑ったよ。','どんなことばをかけてもらうと、ほっとする？'],
 ['スープがあと一杯。おなかのすいた旅人がやって来た。','ふたつに分ける','野菜を足して煮る','小さな器をふたつ並べたら、旅人がパンを半分くれたよ。','いい香り！　にんじんを切ってくれた旅人が、家の味を教えてくれたよ。','だれかと食べたごはんで、一番思い出に残っているのは？'],
 ['港にみんなが集まった。旅の思い出をどうやって残そう？','絵を描く','手紙を書く','絵のすみっこに、ルリが小さな青い羽を一枚そっと貼ったよ。','みんなで一行ずつ書いたら、長い長い巻き物になったよ。','この旅で心に残ったみことばを、だれと分かち合いたい？']
];
const keys=['第3話 または リレー完走','第6話 または ペア探し完成','第9話 または 対戦を完走','第12話 または 流れ星で得点して完走'];
function chest(){mode='chest';let n=cards.filter(Boolean).length;
 page('たからばこ','<h2>星のあそび広場</h2><div class="row">'+btn('pairSetup()','ペア探し','aqua','book')+btn('cometStart(11)','流れ星','','star')+'</div><div class="between"><h3>旅の絵はがき</h3><span class="badge">'+n+' / 4 枚</span></div>'+spread(n,4)+'<small>集めた絵をタップすると、もう一つのお話が始まるよ。</small><div class="gallery">'+cards.map((got,i)=>'<button onclick="postcard('+i+')">'+(got?illustration(i,true):'<span class="covered">'+icon('lock')+'</span>')+'<b>'+artNames[i]+'</b><small>'+(got?'読む　›':keys[i])+'</small></button>').join('')+'</div>'+(n===4?'<div class="sun">✦ 4枚そろった！　星の旅の語り手 ✦</div>':'')+btn('album()','旅のアルバム　'+count()+' / 12 枚','aqua','book')+btn('relaySetup()','みんなでリレーへ','','team'))
}
// 灯りをともした島の絵とお話を、あとから見返せるアルバム。
function album(){mode='chest';page('旅のアルバム','<div class="between"><h2>旅のアルバム</h2><span class="badge">'+count()+' / 12 枚</span></div>'+spread(count(),12)+'<small>灯りをともした島の絵が、ここに集まるよ。</small><div class="gallery album">'+V.map((v,i)=>'<button '+(best(i)?'onclick="albumPage('+i+')"':'disabled')+'>'+(best(i)?art(i,'whole'):'<span class="covered">'+icon('lock')+'</span>')+'<b>'+(i+1)+'　'+v.name+'</b></button>').join('')+'</div>'+btn('chest()','たからばこへ'),'chest()')}
function albumPage(n){if(!best(n))return album();mode='chest';id=n;let near=[-1,1].map(d=>{let k=n+d;while(k>=0&&k<12&&!best(k))k+=d;return k>=0&&k<12?k:-1});
 page('旅のアルバム',art(n,'whole')+'<h2>'+(n+1)+'　'+V[n].name+'</h2><p class="story">'+V[n].story+'<br>'+V[n].end+'</p>'+btn('talk(V[id].story+SP+V[id].end)','お話を聞く','minor','sound')+full()+(near.some(k=>k>=0)?'<div class="row">'+near.map((k,j)=>k<0?'':btn('albumPage('+k+')',j?'次の絵':'前の絵')).join('')+'</div>':'')+btn('album()','アルバムに戻る','aqua','book'),'album()')}
function postcard(i,a=-1){let x=letters[i];if(!cards[i])return modal('<h3>'+artNames[i]+'</h3><p>'+keys[i]+'で手に入るよ。</p>');
 page('旅の絵はがき',illustration(i,true)+'<h2>'+artNames[i]+'</h2><p>'+x[0]+'</p>'+(a<0?'<div class="row">'+[0,1].map(j=>btn('postcard('+i+','+j+')',x[1+j],'aqua')).join('')+'</div>':'<div class="story">'+x[a+3]+'<br><strong>✦ '+x[5]+'</strong></div>'+btn('postcard('+i+')','別のほうも選んでみる'))+btn('talk(letters['+i+']['+(a<0?0:a+3)+']'+(a<0?'':'+letters['+i+'][5]')+')','お話を聞く','minor','sound')+btn('chest()','たからばこへ'),'chest()')}

// 画面の文にふりがなを付ける。聖句は data の読みを使い、ここでは触らない。よみは手作業で確認した一覧。
const reading={};for(const w of ("新日本聖書刊行会 新改訳 順番{じゅんばん} 前{まえ} 効果音{こうかおん} 調子{ちょうし} 忘{わす}れ 全部{ぜんぶ} 人{ひと}たち 第一{だいいち} 聞{き}き方{かた} 1人 2人 人{びと}への手紙{てがみ} 福音書{ふくいんしょ} 詩篇{しへん} 聖書{せいしょ} 聖句{せいく} 暗唱{あんしょう} 物語{ものがたり} 創作{そうさく} 並{なら}べ 並{なら}ぶ 並{なら}ん やり直{なお}せ 言{い}い直{なお}す 仲直{なかなお}り 直{なお}し 一歩{いっぽ} 一杯{いっぱい} 一番{いちばん} 一節{いっせつ} 一緒{いっしょ} 一致率{いっちりつ} 一致度{いっちど} 一行{いちぎょう} 一枚{いちまい} 一度{いちど} 一時的{いちじてき} 一{ひと}つ 一枚{いちまい}ずつ 息{いき} 二回{にかい} 二人{ふたり} 二{ふた}つ 四{よっ}つ 四方{しほう} 八回{はっかい} 十二個{じゅうにこ} 十二番目{じゅうにばんめ} 十二{じゅうに} 何人{なんにん} 何度{なんど} 何{なに}も 何{なん} 画面上{がめんじょう} 画面{がめん} 上{うえ} 下線{かせん} 下{した} 両側{りょうがわ} 内側{うちがわ} 向{む}こう 向{む}かう 向{む}いた 中{ちゅう}くらい の中{なか} 半分{はんぶん} 部分{ぶぶん} 自分{じぶん} 分{わ}かち合{あ} 分{わ}け合{あ} 分{わ}かれ 分{わ}から 分{わ}け 分厚{ぶあつ}い 交代{こうたい} 旅人{たびびと} 守{も}り人{びと} 人々{ひとびと} 3人{にん} 4人{にん} 5人{にん} 6人{にん} 7人{にん} 人{ひと} 旅{たび} 今回{こんかい} 今度{こんど} 今日{きょう} 今{いま} 毎回{まいかい} 以上{いじょう} 最初{さいしょ} 最後{さいご} 最高{さいこう} 最終{さいしゅう} 最少{さいしょう} 最大{さいだい} 初{はじ}め 始{はじ}ま 伏{ふ}せ 休{やす} 伝{つた}え 低{ひく} 使{つか} 保存{ほぞん} 停止{ていし} 兄弟{きょうだい} 先攻{せんこう} 先{さき} 光{ひか}っ 光{ひか}る 光{ひかり} 入力{にゅうりょく} 手入力{てにゅうりょく} 入{い}れ替{か}わ 手{て}に入{い}れ 手{て}に入{はい}る 入{い}れ 入{はい}る 入江{いりえ} 全部{ぜんぶ} 全{ぜん} 再生{さいせい} 冒険{ぼうけん} 出発{しゅっぱつ} 出題{しゅつだい} 出会{であ}い 差{さ}し出{だ} 思{おも}い出{だ}し 思{おも}い出{で} 思{おも}い浮{う}かべ 思{おも} 出{で}ま 出{で}る 出{だ} 切{き}り替{か}え 時間切{じかんぎ}れ 区切{くぎ}っ 切{き}っ 刻{きざ}ま 別{べつ} 利用{りよう} 制{せい}し 制限{せいげん} 名前{なまえ} 力{ちから} 助{たす} 励{はげ}まし 動{うご} 勝負{しょうぶ} 勝{か}ち 包{つつ} 区間{くかん} 古{ふる} 叫{さけ} 台{だい} 各{かく} 合図{あいず} 同{おな}じ 味{あじ} 問題{もんだい} 問{と}い 問{もん} 喜{よろこ}び 器{うつわ} 回数{かいすう} 回答{かいとう} 回戦{かいせん} 回{かい} 場所{ばしょ} 場合{ばあい} 塔{とう} 音声{おんせい} 音楽{おんがく} 音符{おんぷ} 音量{おんりょう} 音{おと} 笑{わら}い声{ごえ} 笑{わら} 声{こえ} 変{か}え 夜空{よぞら} 夜明{よあ}け 夜{よる} 月夜{つきよ} 大{おお}き 特大{とくだい} 大丈夫{だいじょうぶ} 大{だい} 小{ちい}さ 小鳥{ことり} 小{しょう} 失{うしな} 好{す}き 姿{すがた} 完成{かんせい} 完走{かんそう} 家{いえ} 対応{たいおう} 対戦{たいせん} 対決{たいけつ} 少{すこ}し 届{とど} 岬{みさき} 島{しま} 嵐{あらし} 巻{ま}き物{もの} 荷物{にもつ} 布{ぬの} 帰{かえ} 広場{ひろば} 広{ひろ} 座{すわ} 隣{となり} 引{ひ}き分{わ}け 引{ひ}っかか 引{ひ}く 強{つよ} 形{かたち} 待{ま} 得点{とくてん} 復習日{ふくしゅうび} 復習{ふくしゅう} 心{こころ} 応{おう}じ 感謝{かんしゃ} 戻{もど} 扉{とびら} お手本{てほん} 手紙{てがみ} 手{て} 抱{だ}き合{あ} 押{お} 抽選{ちゅうせん} 指{ゆび}さ 指{ゆび} 挑戦{ちょうせん} 振{ふ} 採点{さいてん} 探{さが} 接続{せつぞく} 描{えが}かれ 描{えが}く 絵{え}を描{か}く 揺{ゆ}れ 支{ささ}え 教{おし}え 文字{もじ} 文{ぶん} 灯台{とうだい} 灯{あか}り 明{あ}かり 流{なが}れ星{ぼし} 星読{ほしよ}み 星{ほし} 時間{じかん} 暖炉{だんろ} 書{か} 本文{ほんぶん} 見本{みほん} 一本{いっぽん} 来{き}た 枚{まい} 桟橋{さんばし} 標準{ひょうじゅん} 横{よこ} 橋{はし} 欄{らん} 次{つぎ} 歌{うた} 止{と} 正{ただ}しい 正解{せいかい} 残{のこ} 母{かあ}さん 気{き} 決{き}め 汽笛{きてき} 沖{おき} 波{なみ} 泣{な} 流{なが} 浜辺{はまべ} 砂浜{すなはま} 浜{はま} 浮{う} 海図{かいず} 海面{かいめん} 航海士{こうかいし} 航海{こうかい} 海{うみ} 消{き}え 消{け} 渡{わた} 温{あたた} 港{みなと} 満点{まんてん} 準備{じゅんび} 漁師{りょうし} 潮{しお} 点{てん} 無数{むすう} 照{て} 煮{に} 現{あらわ}れ 環境{かんきょう} 甲板{かんぱん} 町{まち} 番{ばん} 白{しろ} 目安{めやす} 目指{めざ} 目{め} 相談{そうだん} 真{ま}っ暗{くら} 眺{なが}め 着{つ}い 知{し}ら 短{みじか} 確認{かくにん} 祈{いの} 神{かみ}さま 私{わたし} 秒{びょう} 穴{あな} 章{しょう} 端末{たんまつ} 笛{ふえ} 第{だい} 答{こた}え合{あ}わせ 答{こた}え 合{あ}わせ 節{せつ} 終{お}わ 終{お}え 終了{しゅうりょう} 組数{くみすう} 組{くみ} 結果{けっか} 結{むす}び 絵{え} 続{つづ} 綱{つな} 練習{れんしゅう} 羽{はね} 翼{つばさ} 耳{みみ} 聞{き} 背中{せなか} 胸{むね} 船{ふね} 色{いろ} 水色{みずいろ} 苦{くる}し 落{お}ち着{つ} 行{い} 裏{うら} 覆{おお}う 見張{みは}り 見{み} 覚{おぼ}え 言{い}い争{あらそ} 言{い} 記録{きろく} 設定{せってい} 許可{きょか} 認識{にんしき} お話{はなし} 話{はな}し 話{はな}す 話{はな}せ 話{わ} 語{かた}り手{て} 読{よ}み上{あ}げ 読{よ} 貸{か} 貼{は} 足{あし}もと 足{た}し 返事{へんじ} 返{かえ} 迷{まよ} 追加{ついか} 送{おく} 通信{つうしん} 速{はや} 連続{れんぞく} 進行{しんこう} 進{すす} 遊{あそ}び方{かた} 遊{あそ} 道{みち} 達人{たつじん} 遠{とお}く 選{えら} 重荷{おもに} 野菜{やさい} 鏡{かがみ} 鐘{かね} 長{なが} 門{もん} 閉{と}じ 開始{かいし} 開{あ}け 開{ひら} 岬{みさき}の間{あいだ} 間{ま}があ 隅{すみ} 階段{かいだん} 隠{かく} 集{あつ} 難{むずか}し 霧{きり} 青{あお} 響{ひび} 順{じゅん} 頭{あたま} 風{かぜ} 食{た}べ 香{かお}り 高{たか} 鳴{な} 黙{だま} 個{こ} 愛{あい} 難易度{なんいど}").split(' '))reading[plain(w)]=ruby(w);
const readingOf=new RegExp(Object.keys(reading).sort((a,b)=>b.length-a.length).join('|'),'g');
function furigana(root){
 if(EN||!opts.furi||!root)return;
 let list=[];if(root.nodeType===3)list=[root];else if(root.nodeType===1){let w=document.createTreeWalker(root,4);while(w.nextNode())list.push(w.currentNode)}
 for(const n of list){
  if(!n.parentElement||!/[一-龯]/.test(n.data)||n.parentElement.closest('ruby,.verse,.note,textarea,body:not(.home) .orb'))continue;
  let html=n.data.trim()==='中'?ruby('中{ちゅう}'):esc(n.data).replace(readingOf,x=>reading[x]);
  if(html.includes('<ruby')){let t=document.createElement('template');t.innerHTML=html;n.replaceWith(t.content)}
 }
}
if(typeof MutationObserver!=='undefined'){
 const watch=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.isConnected)furigana(n)});
 for(const el of [$('#main'),D])watch.observe(el,{childList:true,subtree:true})
}
// はじめて遊ぶ人は「やさしい」から。記録がある人の設定は変えない。
if(!Object.keys(progress).some(k=>/^\d+$/.test(k))&&!progress.options.chosen&&!progress.relays)opts.diff=0;
applyPrefs();home();window.__started=true;
