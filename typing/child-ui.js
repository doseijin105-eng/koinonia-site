/* The existing game rules and save keys remain the source of truth. */
'use strict';
const suppliedCookPoses={default:'assets/cook_default.webp',pray:'assets/cook_pray.webp',rest:'assets/cook_rest.webp',combo:'assets/cook_combo.webp',victory:'assets/cook_victory.webp'};
let childPoseTimer=null;
function baselineCookPose(){return el('screen-result').classList.contains('active')?(questState.lastResult?.won?'victory':'rest'):questState.paused?'rest':'default';}
window.changeMascotImage=function(state='default'){
 const pose=suppliedCookPoses[state]?state:'default',img=el('mascot-image');
 if(img.getAttribute('src')!==suppliedCookPoses[pose]){
   img.src=suppliedCookPoses[pose];img.dataset.pose=pose;
   if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.55},{opacity:1}],{duration:260,easing:'ease-out'});
 }
 img.style.display='block';el('mascot-emoji').style.display='none';
};
const childOriginalMessage=window.showMascotMessage;
window.showMascotMessage=function(message,duration=3000,state='default',animation=''){
 childOriginalMessage(message,duration,state,animation);changeMascotImage(state);
 clearTimeout(childPoseTimer);childPoseTimer=setTimeout(()=>changeMascotImage(baselineCookPose()),duration);
};
window.pokeMascot=function(){
 const messages=questState.playing?['次の文字を、ゆっくり押そう！','間違えても大丈夫。一緒に続けよう！']:['今日はどのお話で遊ぶ？','一緒に祈りの言葉を練習しよう。','一つずつ。「できた！」を増やそう。'];
 showMascotMessage(messages[Math.floor(Math.random()*messages.length)],3300,questState.paused?'rest':questState.playing?'combo':'pray','bounce');
};
const childOriginalScreen=window.showScreen;
window.showScreen=function(id){
 childOriginalScreen(id);clearTimeout(childPoseTimer);
 changeMascotImage(id==='screen-result'?baselineCookPose():id==='screen-how-to-play'?'pray':'default');
};
const childOriginalPause=window.togglePause;
window.togglePause=function(){childOriginalPause();changeMascotImage(questState.paused?'rest':'default');};
const childOriginalRomaji=window.updateRomajiDisplay;
window.updateRomajiDisplay=function(){
 childOriginalRomaji();
 const count=Math.floor(typedCount/currentRomaji.length*(window.currentJpTokens?.length||0));
 for(let i=0;i<(window.currentJpTokens?.length||0);i++){
   const token=el(`jp-token-${i}`);if(token){token.style.color=i<count?'#347552':'#3f4544';token.style.textShadow='none';}
 }
 const tip=el('key-tip');if(tip)tip.textContent=currentRomaji[typedCount]==='.'?'「.」のキーを押してね':currentRomaji[typedCount]===','?'「,」のキーを押してね':'光っている英字を押してね';
};
const childOriginalStart=window.startGame;
window.startGame=function(timeLimit=0){
 childOriginalStart(timeLimit);el('time-unit').hidden=timeLimit===0;
 if(timeLimit===0)el('time-display').textContent='時間なし';
};
const childOriginalBossBar=window.updateBossHpBar;
window.updateBossHpBar=function(){childOriginalBossBar();el('boss-hp-text').textContent=`残り ${bossHp} / ${currentBoss.maxHp} ポイント`;};

const childBossStories=[
 {name:'エジプトの追手',image:'assets/boss-egypt-v43.webp',ref:'出エジプト記 14章',story:'馬が引く戦車に乗って、エジプトの人たちが追ってきます。',url:'https://www.biblegateway.com/passage/?search=Exodus+14%3A6-9&version=NIV'},
 {name:'巨人ゴリヤテ',image:'assets/boss_goliath.webp',ref:'サムエル記第一 17章',story:'巨人ゴリヤテに、ダビデは神様を信じて立ち向かいました。',url:'https://www.biblegateway.com/passage/?search=1+Samuel+17%3A5-7&version=NIV'},
 {name:'ライオンの穴',image:'assets/boss_lion.webp',ref:'ダニエル書 6章',story:'ダニエルは神様に守られ、ライオンに傷つけられませんでした。',url:'https://www.biblegateway.com/passage/?search=Daniel+6%3A22&version=NKJV'},
 {name:'巨大な赤い竜',image:'assets/boss_dragon.webp',ref:'ヨハネの黙示録 12章',story:'7つの頭を持つ、巨大な赤い竜が出てくるお話です。',url:'https://www.biblegateway.com/passage/?search=Revelation+12%3A3&version=NIV'}
];
bossStages.forEach((boss,i)=>Object.assign(boss,childBossStories[i]));
window.initBossSelect=function(){
 el('boss-grid').innerHTML=bossStages.map((boss,i)=>{
   const state=i<progress.bossCleared?'cleared':i===progress.bossCleared?'unlocked':'locked';
   const label=state==='cleared'?'✓ クリアしたよ':state==='locked'?'🔒 前のボスをクリアしよう':'遊べるよ！';
   return `<div class="boss-card ${state}" onclick="${state==='locked'?'':`startBossBattle(${i})`}"><img class="boss-thumb" src="${boss.image}" alt="${boss.name}" loading="lazy"><strong>${boss.name}</strong><span class="boss-state">${label}<br>${boss.time}秒でチャレンジ</span><p class="boss-story">${boss.story}</p><span class="boss-reference">聖書のお話：${boss.ref}</span></div>`;
 }).join('');syncInteractiveCards();
};
const childThemes={encourage:{name:'🛡️ 勇気のお話',color:'#edf8e3'},love:{name:'💖 愛と祈り',color:'#fff0f2'},all:{name:'📖 聖書のすべてのお話',color:'#f1f4fd'},christmas:{name:'🎄 クリスマス',color:'#e8f7f0'},easter:{name:'🌿 復活のお話',color:'#fff7d8'}};
themesList.forEach(theme=>Object.assign(theme,childThemes[theme.id]||{}));
window.getTitleInfo=function(speed){
 if(speed>=250)return {rank:'SSS',title:'👼 みことばの達人'};
 if(speed>=210)return {rank:'S',title:'✨ 冒険の名人'};
 if(speed>=180)return {rank:'A',title:'📜 言葉の案内人'};
 if(speed>=120)return {rank:'C',title:'⚔ 勇ましい旅人'};
 if(speed>=60)return {rank:'E',title:'🐟 みことばの探検隊'};
 return {rank:'H',title:'🐑 旅の初めの一歩'};
};

const passportSeals=[
 {id:'stage1',title:'エルサレム',asset:'seal-jerusalem',motif:'オリーブの印',description:'旅の始まりの町。木の枝を印にしたよ。',kind:'map',index:0},
 {id:'stage2',title:'ダマスコ',asset:'seal-damascus',motif:'明かりの印',description:'暗い所を照らす、昔の明かりの形だよ。',kind:'map',index:1},
 {id:'stage3',title:'アンティオキア',asset:'seal-antioch',motif:'船の印',description:'次の旅へ。海を渡る船の形だよ。',kind:'map',index:2},
 {id:'stage4',title:'エペソ',asset:'seal-ephesus',motif:'巻物の印',description:'昔の人が言葉を書いた、巻物の形だよ。',kind:'map',index:3},
 {id:'stage5',title:'ローマ',asset:'seal-rome',motif:'門の印',description:'旅のゴール。町へ続く大きな門の形だよ。',kind:'map',index:4},
 {id:'boss1',title:'エジプト',asset:'seal-egypt',motif:'戦車の印',description:'エジプトの追手をクリアすると集まるよ。',kind:'boss',index:0},
 {id:'boss3',title:'ゴリヤテ',asset:'seal-goliath',motif:'勇気の印',description:'ゴリヤテをクリアすると集まるよ。',kind:'boss',index:1},
 {id:'boss5',title:'ライオン',asset:'seal-lion',motif:'ライオンの印',description:'ライオンの穴をクリアすると集まるよ。',kind:'boss',index:2},
 {id:'boss7',title:'赤い竜',asset:'seal-dragon',motif:'竜の印',description:'赤い竜をクリアすると集まるよ。',kind:'boss',index:3}
];
window.initCollection=function(){
 const earned=passportSeals.filter(seal=>progress.stamps[seal.id]).length;
 el('passport-count').textContent=`集めたスタンプ ${earned} / ${passportSeals.length}個`;
 el('stamp-grid').innerHTML=passportSeals.map(seal=>{
   const collected=!!progress.stamps[seal.id];
   return `<button type="button" class="stamp-slot ${collected?'collected':''}" onclick="showSealStory('${seal.id}')" aria-label="${seal.title}のスタンプ・${collected?'集めたよ':'まだこれから'}"><img src="assets/${seal.asset}.webp" alt="${seal.motif}" loading="lazy"><span class="seal-name">${seal.title}</span><span class="seal-state">${collected?'✓ 集めたよ！':'まだこれから'}</span></button>`;
 }).join('');
 el('seal-detail').innerHTML='<p>スタンプをタップすると、お話が見られるよ。</p>';showRanking(30);
};
window.showSealStory=function(id){
 const seal=passportSeals.find(item=>item.id===id);if(!seal)return;
 const open=seal.index<=(seal.kind==='map'?progress.mapCleared:progress.bossCleared);
 el('seal-detail').innerHTML=`<img src="assets/${seal.asset}.webp" alt="${seal.motif}"><div><h4>${seal.title}：${seal.motif}</h4><p>${seal.description}</p><p>${progress.stamps[id]?'このスタンプは集めたよ！':'まだこれから。自分のペースで進もう！'}</p><button class="btn-action" ${open?`onclick="${seal.kind==='map'?'startMapStage':'startBossBattle'}(${seal.index})"`:'disabled'}>${open?'ここで遊ぶ →':'前のステージから進もう'}</button></div>`;
 el('seal-detail').scrollIntoView?.({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
};
const childOriginalRanking=window.showRanking;
window.showRanking=function(seconds){
 childOriginalRanking(seconds);el('ranking-title').textContent=`${seconds}秒の記録`+((typeof rankScope!=='undefined'&&typeof netOn!=='undefined'&&netOn)?(rankScope==='all'?'(みんな)':'(自分)'):'');
 if(!progress.rankings[seconds]?.length)el('ranking-body').innerHTML='<tr><td colspan="4">まだ記録がないよ。時間チャレンジをやってみよう！</td></tr>';
};
window.continueAdventure=function(){startMapStage(progress.mapCleared>=mapStages.length?0:progress.mapCleared);};
changeMascotImage('default');refreshJournal();
