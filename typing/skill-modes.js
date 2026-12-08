/* 5.6 ホームポジション練習とスピード検定 */
'use strict';
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sealArt=name=>(window.__SEAL&&window.__SEAL[name])||('assets/'+name+'.webp');

/* ---------- 保存 ---------- */
function skillData(){
  const a=progress.adventure;
  if(!a.speed||typeof a.speed!=='object')a.speed={passed:{},best:{},tries:{}};
  for(const k of ['passed','best','tries'])if(!a.speed[k]||typeof a.speed[k]!=='object')a.speed[k]={};
  if(!a.home||typeof a.home!=='object')a.home={};
  return a;
}

/* ---------- スピード検定 ---------- */
const SPEED_LEVELS=[
  {id:'elem',  name:'小学生級',jp:80, keys:160,title:'若葉の書記見習い',seal:'seal-jerusalem',basis:'小学6年生の真ん中の速さ(1分間に約83文字)をもとに'},
  {id:'junior',name:'中学生級',jp:100,keys:200,title:'巻物の書記',      seal:'seal-damascus', basis:'小学生級と高校生級の間'},
  {id:'high',  name:'高校生級',jp:115,keys:230,title:'神殿の書記官',    seal:'seal-antioch',  basis:'タイピング練習サイトの全国平均(1分間に約217打)を超える速さ'},
  {id:'college',name:'大学生級',jp:130,keys:260,title:'学びの書記長',   seal:'seal-ephesus',  basis:'P検タイピングで満点になる速さ(ひらがな150文字=英字255打)'},
  {id:'adult', name:'社会人級',jp:150,keys:300,title:'王宮の書記官',    seal:'seal-rome',     basis:'仕事で「速い」と言える速さ。全国平均の約1.4倍'},
  {id:'master',name:'達人級',  jp:200,keys:400,title:'伝説の写本師',    seal:'seal-goliath',  basis:'とても速い人の例として挙げられる1分間に約400打'}
];
const SPEED_SECONDS=60, SPEED_ACCURACY=95;
window.SPEED_LEVELS=SPEED_LEVELS;
window.speedTitle=function(){
  const a=skillData();let top=null;
  for(const lv of SPEED_LEVELS)if(a.speed.passed[lv.id])top=lv;
  return top;
};
function speedPool(){
  const pool=versesData.filter(v=>v.romaji.length>=18&&v.romaji.length<=70);
  return Core.repeatQuestions(Core.shuffle(pool),80);
}
window.openSpeedSelect=function(){showScreen('screen-speed-select');renderSpeedSelect();};
function renderSpeedSelect(){
  const a=skillData();let unlocked=true;
  $('speed-grid').innerHTML=SPEED_LEVELS.map((lv,i)=>{
    const passed=!!a.speed.passed[lv.id],best=a.speed.best[lv.id]||0,open=unlocked;
    unlocked=passed;
    return `<article class="speed-card ${passed?'is-passed':''} ${open?'':'is-locked'}">
      <img class="speed-seal" src="${sealArt('ui-'+lv.seal)}" alt="" loading="lazy">
      <div class="speed-card-body">
        <p class="speed-level">${lv.name}</p>
        <p class="speed-target"><strong>${lv.keys}</strong> 文字/分 <span>日本語でおよそ${lv.jp}文字</span></p>
        <p class="speed-basis">${esc(lv.basis)}</p>
        <p class="speed-title-name">称号「${lv.title}」</p>
        <p class="speed-best">${passed?'✓ 合格 · ':''}${best?'これまでの記録 '+best+' 文字/分':'まだ挑戦していないよ'}</p>
      </div>
      <button class="btn-action ${open?'btn-start':''}" type="button" ${open?'':'disabled'} onclick="startSpeedTest('${lv.id}')">${open?(passed?'もう一度挑戦':'挑戦する'):'🔒 前の級に合格しよう'}</button>
    </article>`;}).join('');
  const t=window.speedTitle();
  $('speed-current').textContent=t?`いまの称号:${t.name}「${t.title}」`:'まだ称号はないよ。小学生級から挑戦しよう。';
}
let paceTimer=null,currentSpeed=null;
window.startSpeedTest=function(id){
  const lv=SPEED_LEVELS.find(l=>l.id===id);if(!lv)return;
  currentSpeed=lv;currentGameMode='speed';questState.replay={mode:'speed',level:id};
  currentVerseList=speedPool();playBGM('time');startGame(SPEED_SECONDS);
  $('round-label').textContent=`🏅 スピード検定 · ${lv.name}`;
  $('speed-hud').hidden=false;$('speed-target-label').textContent=`目標 ${lv.keys} 文字/分 · 正しく打てた文字 ${SPEED_ACCURACY}%以上`;
  $('speed-target-mark').style.left=Math.min(96,lv.keys/(lv.keys*1.5)*100)+'%';
  updatePace();clearInterval(paceTimer);paceTimer=setInterval(updatePace,250);
};
function updatePace(){
  if(!currentSpeed)return;
  const ms=elapsedRound(),cpm=ms>3000?Math.round(totalKeyCount/(ms/60000)):0;
  const max=currentSpeed.keys*1.5;
  $('speed-now').textContent=cpm;
  $('speed-bar').style.width=Math.min(100,cpm/max*100)+'%';
  $('speed-bar').dataset.ok=String(cpm>=currentSpeed.keys);
  $('speed-hint').textContent=ms<3000?'打ち始めると速さが出るよ':cpm>=currentSpeed.keys?'目標の速さを超えているよ。このまま正確に！':`あと ${currentSpeed.keys-cpm} 文字/分 で目標`;
}
const speedOriginalScreen=window.showScreen;
window.showScreen=function(id){
  speedOriginalScreen(id);
  const speed=questState.replay?.mode==='speed';
  if($('speed-hud'))$('speed-hud').hidden=!(id==='screen-game'&&speed);
  if($('result-speed'))$('result-speed').hidden=!(id==='screen-result'&&speed);
  if(id!=='screen-game'){clearInterval(paceTimer);paceTimer=null;}
  if(id!=='screen-home-position')stopHomeLesson(false);
  if(id==='screen-menu')refreshSkillProfile();
  if(id==='screen-collection')renderSpeedPassport();
};
const speedOriginalEnd=window.endGame;
window.endGame=function(isWinner=false){
  const speed=questState.playing&&questState.replay?.mode==='speed'&&currentSpeed;
  const complete=speed&&questState.startedAt!==null&&elapsedRound()>=SPEED_SECONDS*1000-150;
  clearInterval(paceTimer);paceTimer=null;
  speedOriginalEnd(isWinner);
  if(!speed)return;
  const lv=currentSpeed,m=questState.lastResult.metrics,a=skillData();
  const pass=complete&&m.cpm>=lv.keys&&m.accuracy>=SPEED_ACCURACY;
  const first=pass&&!a.speed.passed[lv.id];
  if(complete){a.speed.tries[lv.id]=(a.speed.tries[lv.id]||0)+1;a.speed.best[lv.id]=Math.max(a.speed.best[lv.id]||0,m.cpm);}
  if(pass&&!a.speed.passed[lv.id]){a.speed.passed[lv.id]=localDay();a.xp+=30;}
  saveData();refreshJournal();
  questState.lastResult.speed={level:lv.id,pass,complete};
  const next=SPEED_LEVELS[SPEED_LEVELS.indexOf(lv)+1];
  $('result-title').textContent=pass?`${lv.name} 合格！`:'スピード検定、お疲れさま！';
  const lines=[];
  if(!complete)lines.push('途中で終わったので、今回は記録に残らないよ。60秒続けてみよう。');
  else{
    lines.push(m.cpm>=lv.keys?`速さ ${m.cpm} 文字/分 ✓(目標 ${lv.keys})`:`速さ ${m.cpm} 文字/分(目標まであと ${lv.keys-m.cpm})`);
    lines.push(m.accuracy>=SPEED_ACCURACY?`正確さ ${m.accuracy}% ✓(目標 ${SPEED_ACCURACY}%)`:`正確さ ${m.accuracy}%(目標 ${SPEED_ACCURACY}%。急がず一文字ずつ)`);
  }
  $('result-speed').innerHTML=`<img class="result-speed-seal ${pass?'is-pass':''}" src="${sealArt('ui-'+lv.seal)}" alt="">
    <div><p class="result-speed-level">${lv.name}${pass?' 合格':''}</p>
    ${pass?`<p class="result-speed-title">称号「${lv.title}」${first?'をもらったよ！':''}</p>`:''}
    <ul>${lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>
    ${pass&&next?`<button class="btn-action btn-start" type="button" onclick="startSpeedTest('${next.id}')">次は${next.name}に挑戦 →</button>`:''}</div>`;
  $('result-speed').hidden=false;
  if(first){notifyQuest(`称号「${lv.title}」をもらったよ！ +30 ポイント`);showMascotMessage(`${lv.name}合格！ 本物の書記みたいだね✦`,3500,'victory','bounce');}
};
const speedOriginalRetry=window.retryQuest;
window.retryQuest=function(){const r=questState.replay;if(r?.mode==='speed')startSpeedTest(r.level);else speedOriginalRetry();};

function refreshSkillProfile(){
  const box=$('profile-speed');if(!box||typeof progress==='undefined'||!progress?.adventure)return;
  const t=window.speedTitle();
  box.innerHTML=t?`<img src="${sealArt('ui-'+t.seal)}" alt=""><span><small>スピード検定の称号</small>${t.name}「${t.title}」</span>`:`<img src="${sealArt('ui-seal-jerusalem')}" alt="" class="is-empty"><span><small>スピード検定の称号</small>小学生級に挑戦しよう</span>`;
  const home=Object.values(skillData().home).filter(h=>h&&h.stars).length;
  const hp=$('profile-home');if(hp)hp.textContent=`ホームポジション ${home} / ${HOME_LESSONS.length}`;
}
window.refreshSkillProfile=refreshSkillProfile;
function renderSpeedPassport(){
  const box=$('speed-passport');if(!box)return;const a=skillData();
  box.innerHTML=SPEED_LEVELS.map(lv=>{const p=a.speed.passed[lv.id];return `<div class="speed-stamp ${p?'is-passed':''}"><img src="${sealArt('ui-'+lv.seal)}" alt=""><strong>${lv.name}</strong><small>${p?'「'+lv.title+'」':'まだこれから'}</small></div>`;}).join('');
}

/* ---------- ホームポジション練習 ---------- */
const FINGER={};
[['a','q','z','1'],['s','w','x','2'],['d','e','c','3'],['f','g','r','t','v','b','4','5'],['h','j','y','u','n','m','6','7'],['k','i',',','8'],['l','o','.','9'],[';','p','/','0','-',':']].forEach((keys,i)=>keys.forEach(k=>FINGER[k]=i));
FINGER[' ']=8;
const FINGER_NAMES=['左手の小指','左手の薬指','左手の中指','左手の人差し指','右手の人差し指','右手の中指','右手の薬指','右手の小指','親指'];
const HOME_LESSONS=[
  {id:'fj',title:'F と J',note:'人差し指の場所。でっぱりのあるキーだよ',keys:'fj',pool:'fj'},
  {id:'dk',title:'D と K',note:'中指は、人差し指のとなり',keys:'dk',pool:'fjdk'},
  {id:'sl',title:'S と L',note:'薬指でとなりのキーへ',keys:'sl',pool:'fjdksl'},
  {id:'a;',title:'A と ;',note:'小指は少し外がわ',keys:'a;',pool:'fjdksla;'},
  {id:'row',title:'ホームの段',note:'8本の指を全部使おう',keys:'asdfjkl;',pool:'asdfjkl;'},
  {id:'gh',title:'G と H',note:'人差し指を内がわへのばす',keys:'gh',pool:'asdfghjkl'},
  {id:'words',title:'ホームの段で言葉',note:'ホームの段だけで打てる言葉',words:[['kasa','傘','かさ'],['haha','母','はは'],['saka','坂','さか'],['hada','肌','はだ'],['gaka','画家','がか'],['sasa','笹','ささ']]},
  {id:'upper',title:'上の段にのばす',note:'E・I・R・U などへ指をのばして、すぐ戻る',words:[['sakura','桜','さくら'],['hikari','光','ひかり'],['kaeru','帰る','かえる'],['eki','駅','えき'],['ashi','足','あし'],['kiku','聞く','きく'],['ie','家','いえ'],['furu','降る','ふる']]},
  {id:'lower',title:'下の段にのばす',note:'M・N・C などへ指を下ろして、すぐ戻る',words:[['kami','神','かみ'],['nami','波','なみ'],['hana','花','はな'],['kuni','国','くに'],['michi','道','みち'],['machi','町','まち'],['mame','豆','まめ'],['minna','みんな','']]}
];
window.HOME_LESSONS=HOME_LESSONS;
const ROWS=[['q','w','e','r','t','y','u','i','o','p'],['a','s','d','f','g','h','j','k','l',';'],['z','x','c','v','b','n','m',',','.','/']];
let hp=null;
function seeded(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647;}
function buildLesson(lesson,attempt){
  const rnd=seeded(lesson.id.charCodeAt(0)*97+attempt*131+lesson.id.length*7);
  if(lesson.words){
    const list=[];while(list.length<12){const w=lesson.words.slice().sort(()=>rnd()-.5);list.push(...w);}
    return list.slice(0,12).map(([romaji,word,kana])=>({text:romaji,word,kana}));
  }
  const groups=[];
  for(let g=0;g<12;g++){
    const len=g<4?3:g<8?4:5;let t='';
    const pool=g<4?lesson.keys:lesson.pool;
    for(let i=0;i<len;i++)t+=pool[Math.floor(rnd()*pool.length)];
    if(![...lesson.keys].some(k=>t.includes(k)))t=t.slice(0,-1)+lesson.keys[g%lesson.keys.length];
    groups.push({text:t});
  }
  return groups;
}
window.openHomePosition=function(){showScreen('screen-home-position');renderHomeLessons();showHomePanel(false);};
function renderHomeLessons(){
  const a=skillData();
  $('home-lessons').innerHTML=HOME_LESSONS.map((l,i)=>{const r=a.home[l.id];const stars=r?.stars||0;
    return `<button class="home-lesson ${stars?'is-done':''}" type="button" onclick="startHomeLesson('${l.id}')">
      <span class="home-lesson-no">${i+1}</span>
      <span class="home-lesson-text"><strong>${esc(l.title)}</strong><small>${esc(l.note)}</small></span>
      <span class="home-lesson-stars" aria-label="星${stars}つ">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span>
    </button>`;}).join('');
}
function showHomePanel(on){$('home-practice').hidden=!on;$('home-list').hidden=on;$('screen-home-position').classList.toggle('is-running',on);}
function renderBoard(){
  $('home-board').innerHTML=ROWS.map((row,r)=>`<div class="hb-row hb-row-${r}">${row.map(k=>`<span class="hb-key f${FINGER[k]} ${k==='f'||k==='j'?'is-bump':''}" data-key="${esc(k)}">${k===';'?';':k.toUpperCase()}</span>`).join('')}</div>`).join('')+`<div class="hb-row hb-row-3"><span class="hb-key f8 hb-space" data-key=" ">スペース</span></div>`;
}
window.startHomeLesson=function(id){
  const lesson=HOME_LESSONS.find(l=>l.id===id);if(!lesson)return;
  const a=skillData();const attempt=((a.home[id]?.plays)||0)+1;
  hp={lesson,items:buildLesson(lesson,attempt),item:0,pos:0,miss:0,keys:0,start:null,running:true,flash:null};
  showHomePanel(true);renderBoard();
  $('home-lesson-title').textContent=`${HOME_LESSONS.indexOf(lesson)+1}. ${lesson.title}`;
  $('home-lesson-note').textContent=lesson.note;$('home-result').hidden=true;$('home-run').hidden=false;
  renderHome();
};
function homeTarget(){return hp.items.map(it=>it.text).join(' ');}
function renderHome(){
  if(!hp)return;
  const it=hp.items[hp.item];
  $('home-text').innerHTML=hp.items.map((x,i)=>{
    if(i<hp.item)return `<span class="ht-done">${esc(x.text)}</span>`;
    if(i>hp.item)return `<span class="ht-todo">${esc(x.text)}</span>`;
    return `<span class="ht-now">${[...x.text].map((c,j)=>`<i class="${j<hp.pos?'is-typed':j===hp.pos?'is-next':''}">${esc(c)}</i>`).join('')}</span>`;
  }).join('<span class="ht-gap">␣</span>');
  const next=hp.pos>=it.text.length?' ':it.text[hp.pos];
  $('home-word').innerHTML=it.word?(it.kana?`<ruby>${esc(it.word)}<rt>${esc(it.kana)}</rt></ruby>`:esc(it.word)):'';
  $('home-finger').innerHTML=`次は <b>${next===' '?'スペース':next===';'?';':next.toUpperCase()}</b> · ${FINGER_NAMES[FINGER[next]]}`;
  document.querySelectorAll('#home-board .hb-key').forEach(k=>k.classList.toggle('is-next',k.dataset.key===next));
  $('home-finger').dataset.f=FINGER[next];
  $('home-count').textContent=`${hp.item+1} / ${hp.items.length}`;
  const acc=hp.keys+hp.miss?Math.round(hp.keys/(hp.keys+hp.miss)*1000)/10:100;
  $('home-acc').textContent=`正確さ ${acc}%`;
}
function homeKey(key){
  if(!hp||!hp.running)return;
  const it=hp.items[hp.item];const expected=hp.pos>=it.text.length?' ':it.text[hp.pos];
  if(hp.start===null)hp.start=performance.now();
  const keyEl=document.querySelector(`#home-board .hb-key[data-key="${CSS.escape(key)}"]`);
  if(key===expected){
    hp.keys++;
    if(expected===' '||(hp.pos+1>=it.text.length&&hp.item===hp.items.length-1)){
      if(expected!==' ')hp.pos++;
      hp.item++;hp.pos=0;
      if(hp.item>=hp.items.length){finishHome();return;}
    } else hp.pos++;
    if(keyEl){keyEl.classList.add('is-hit');setTimeout(()=>keyEl.classList.remove('is-hit'),140);}
    playSE?.('type');
  } else {
    hp.miss++;
    if(keyEl){keyEl.classList.add('is-miss');setTimeout(()=>keyEl.classList.remove('is-miss'),260);}
    playSE?.('miss');
  }
  renderHome();
}
function finishHome(){
  const ms=Math.max(1,performance.now()-hp.start);
  const m=Core.metrics(hp.keys,hp.miss,ms),stars=Core.starsFor(m.accuracy);
  const a=skillData(),prev=a.home[hp.lesson.id]||{stars:0,best:0,plays:0};
  a.home[hp.lesson.id]={stars:Math.max(prev.stars||0,stars),best:Math.max(prev.best||0,m.cpm),plays:(prev.plays||0)+1};
  a.xp+=stars>=2?10:5;saveData();refreshJournal();
  hp.running=false;
  const idx=HOME_LESSONS.indexOf(hp.lesson),next=HOME_LESSONS[idx+1];
  $('home-run').hidden=true;$('home-result').hidden=false;
  $('home-result').innerHTML=`<p class="home-result-stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</p>
    <p class="home-result-main">正確さ ${m.accuracy}% · ${m.cpm} 文字/分 · ${Math.round(m.seconds)}秒</p>
    <p>${stars===3?'指がホームポジションを覚えてきたね！':stars===2?'いい調子。手元を見ずに打てるともっと良くなるよ。':'ゆっくりでいいよ。指を戻す場所を確かめながら打とう。'}</p>
    <div class="home-result-actions"><button class="btn-action" type="button" onclick="startHomeLesson('${hp.lesson.id}')">もう一度</button>${next?`<button class="btn-action btn-start" type="button" onclick="startHomeLesson('${next.id}')">次へ:${esc(next.title)} →</button>`:`<button class="btn-action btn-start" type="button" onclick="openSpeedSelect()">スピード検定に挑戦 →</button>`}</div>`;
  showMascotMessage(stars===3?'ばっちり！ 指が覚えてきたね✦':'その調子！ もう一回やってみよう',2800,stars===3?'victory':'default',stars===3?'bounce':'');
}
function stopHomeLesson(toList){if(hp){hp.running=false;}if(toList)showHomePanel(false);}
window.backToHomeLessons=function(){stopHomeLesson(true);renderHomeLessons();};
document.addEventListener('keydown',e=>{
  if(!hp||!hp.running||!$('screen-home-position')?.classList.contains('active'))return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();backToHomeLessons();return;}
  const k=e.key.length===1?e.key.toLowerCase():null;if(!k)return;
  if(e.target?.closest?.('input,textarea'))return;
  e.preventDefault();homeKey(k);
});
/* スマホやタブレット用:入力欄に打った文字を1文字ずつ渡す */
document.addEventListener('input',e=>{
  if(e.target?.id!=='home-input'||!hp?.running)return;
  const v=e.target.value;e.target.value='';for(const ch of v.toLowerCase())homeKey(ch);
});
document.addEventListener('DOMContentLoaded',()=>setTimeout(refreshSkillProfile,0));
if(document.readyState!=='loading')setTimeout(refreshSkillProfile,0);
})();
