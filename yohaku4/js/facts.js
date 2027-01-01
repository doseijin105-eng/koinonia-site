/* 帰り道の余白 Ⅳ — 事実の札と、人物ごとの知識
   t: 文 / kind: fact(見えた事実)・guess(自分の推測)・ask(本人に聞きたいこと) / at: 時刻(分。17:00=1020)
   who: 物語の前から知っている人 / words: その事実を知らない人の言葉に、まざってはいけない語(試験で調べる) */
(function(){
'use strict';
const F = K.FACTS;
const add = (id, o) => { F[id] = o; };
add('f_photo', { t: '遥は19時ごろ、茜屋にいた。', kind: 'fact', at: 1140, who: ['haruka', 'minato', 'hinata', 'sawa'] });
add('f_apron', { t: '遥は、店の青いエプロンをつけていた。', kind: 'fact', at: 1140, who: ['haruka', 'minato', 'hinata', 'sawa'] });
add('f_carry', { t: '18時42分、遥は皿を運んでいた。', kind: 'fact', at: 1122, who: ['haruka', 'sawa'] });
add('f_re', { t: 'オムライスに「おつか」、小皿に「れ」。', kind: 'fact', at: 1130, who: ['haruka'] });
add('f_all', { t: '「全員集合」と書いたのは、日向。', kind: 'fact', at: 1143, who: ['hinata'] });
add('g_play', { t: '遥は、誘いを断って遊びに行った。', kind: 'guess', who: [] });
add('g_chose', { t: '遥は、私より、みんなといるほうを選んだ。', kind: 'guess', who: [] });
add('g_allme', { t: '「全員」に、私は入っていない。', kind: 'guess', who: [] });
add('q_why', { t: 'どうして、私だけ誘われなかったの？', kind: 'ask', who: [] });
add('f_sudden', { t: '集まりは、片付けのあとに急に決まった。', kind: 'fact', at: 1080, who: ['haruka', 'minato', 'hinata', 'sawa'], words: ['片付けのあと', '急に決まっ'] });
add('f_served', { t: '料理を運んだのは、ずっと遥だった。', kind: 'fact', at: 1110, who: ['haruka', 'sawa'] });
add('f_five', { t: '席は、はじめから五つだった。', kind: 'fact', at: 1105, who: ['haruka', 'sawa'] });
add('q_when', { t: '遥は、いつから知っていたの？', kind: 'ask', who: [] });
add('f_today', { t: '先週の千尋は「今日は」しんどい、「また誘って」と書いていた。', kind: 'fact', at: -1, who: ['chihiro'] });
add('f_said', { t: '湊が「千尋さんには声をかけなくていい」と言った。', kind: 'fact', at: 1080, who: ['minato', 'hinata', 'gaku'], words: ['声をかけなくて', '湊が決め', '湊くんが決め', '呼ばなかったのは'] });
add('f_reason', { t: '湊は、先週の言葉を「いつも」のことだと受け取っていた。', kind: 'fact', who: ['minato'], words: ['人の多い場所がしんどいと言っていたから', '気をつかって'] });
add('f_promise', { t: '遥は17時から、店を手伝う約束だった。', kind: 'fact', at: 1020, who: ['haruka', 'sawa'], words: ['手伝う約束', '人手が足りな'] });
add('f_knew', { t: '遥は18時半に、千尋が呼ばれていないと知った。', kind: 'fact', at: 1110, who: ['haruka'], words: ['18時半に知っ', '聞けないまま'] });
add('f_kept', { t: '遥は、小皿の「れ」を千尋のぶんに取っておいた。', kind: 'fact', at: 1135, who: ['haruka'], words: ['千尋のぶん', '取っておい'] });
add('f_means', { t: '日向の「全員」は、その場にいた人、の意味だった。', kind: 'fact', who: ['hinata'], words: ['その場にいた全員', 'いまここにいる全員'] });
add('f_yui', { t: 'あの朝はじめて来た人が、ひとりで帰っていた。', kind: 'fact', at: 1095, who: ['yui'], words: ['はじめて来た人', '紺のコート'] });

/* 手帳の札の受け取り: その駅で、その人が知ったこと */
K.gain = function(who, ids){ K.learn(who, ids); const c = K.store().cards = K.store().cards || {}; [].concat(ids).forEach(id => { if (who === 'chihiro' && !c[id]) c[id] = { box: null, slot: null, isNew: 1 }; }); };
})();
