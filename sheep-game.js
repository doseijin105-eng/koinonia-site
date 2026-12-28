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
        tips:['{昼|ひる}の{野原|のはら}。スカーフの{色|いろ}をよく{見|み}てね。','{風車|ふうしゃ}の{丘|おか}。{風|かぜ}がふくと{草|くさ}がゆれて、{羊|ひつじ}が{見|み}えにくくなるよ。','{森|もり}の{中|なか}。きりが{流|なが}れてきて、{草|くさ}むらのかげにかくれるかも。','{夕方|ゆうがた}。にた{色|いろ}に{注意|ちゅうい}!クマが{来|く}ると{羊|ひつじ}がにげるよ。','{夜|よる}の{野原|のはら}。ランタンを{動|うご}かして{照|て}らそう(なぞる/マウスを{動|うご}かす)。'],
        notMe:'ちがうよ〜', bells:'{金|きん}の{鈴|すず} {n} / {t}', stars:'{星|ほし} {n} / {t}', sound:'{音|おと}', start:'はじめる',
        modeN:'ふつう(5ラウンド)', mode100:'100{匹|ぴき}モード(3ラウンド)', intro100:'100{匹|ぴき}モードでは、{大|おお}きな{群|む}れの{中|なか}から1{匹|ぴき}をさがします。', tips100:['100{匹|ぴき}の{羊|ひつじ}の{中|なか}に、1{匹|ぴき}だけちがう{色|いろ}のスカーフ。','{夕方|ゆうがた}の{丘|おか}。クマが{来|く}ると{羊|ひつじ}がにげるよ。','{月夜|つきよ}。ライオンにも{気|き}をつけて!'], b100:'100{匹|ぴき}モード',
        modeS:'{群|む}れモード(10→20→30{匹|ぴき})', introS:'{群|む}れモードでは、10{匹|ぴき}・20{匹|ぴき}・30{匹|ぴき}の{群|む}れから1{匹|ぴき}をさがします。', tipsS:['10{匹|ぴき}の{群|む}れ。1{匹|ぴき}だけちがう{色|いろ}のスカーフ。','20{匹|ぴき}の{群|む}れ。クマが{来|く}ると{羊|ひつじ}がにげるよ。','30{匹|ぴき}の{群|む}れ、{月夜|つきよ}。ライオンにも{気|き}をつけて!'], bS:'{群|む}れモード', modeR:'⏱ 60{秒|びょう}チャレンジ', introR:'60{秒|びょう}チャレンジでは、{時間|じかん}いっぱい、つぎつぎに さがします。まちがえると2{秒|びょう}へります。', nextR:'つぎは この{羊|ひつじ}!', upR:'タイムアップ!', gotR:'60{秒|びょう}で {見|み}つけた {羊|ひつじ}', maxR:'まちがえずに つづいた {数|かず} {n}', comboR:'れんぞく {n}!', bR:'60{秒|びょう}チャレンジ'},
    en:{title:'One sheep has wandered away!',
        intro:'Look at the color of the scarf around its neck. Tapping the wrong sheep or an empty spot adds 1 sec. Find a golden bell to take off 2 sec! Listen for the “Baa!” too.',
        look:'Find this sheep',
        tips:['A sunny field. Check the scarf color carefully.','The windmill hill. When the wind blows, the grass sways and hides the sheep.','In the forest. Fog drifts by, and it may hide behind the tall grass.','Evening. Watch out for similar colors! When a bear comes, the sheep run away.','Night in the field. Move the lantern to search (drag, or move the mouse).'],
        notMe:'Not me!', bells:'Golden bells {n} / {t}', stars:'Stars {n} / {t}', sound:'Sound', start:'Start',
        modeN:'Normal (5 rounds)', mode100:'100 sheep mode (3 rounds)', intro100:'In 100 sheep mode, find the one sheep in a big flock.', tips100:['100 sheep, and only one has a different scarf color.','Evening on the hill. When a bear comes, the sheep run away.','A moonlit night. Watch out for the lion too!'], b100:'100 sheep mode',
        modeS:'Flock mode (10→20→30 sheep)', introS:'In flock mode, find the one sheep in flocks of 10, 20, and 30.', tipsS:['A flock of 10. Only one has a different scarf color.','A flock of 20. When a bear comes, the sheep run away.','A flock of 30 on a moonlit night. Watch out for the lion too!'], bS:'Flock mode', modeR:'⏱ 60-second challenge', introR:'In the 60-second challenge, find one sheep after another until time runs out. A wrong tap costs 2 seconds.', nextR:'Next: this sheep!', upR:"Time's up!", gotR:'Sheep found in 60 seconds', maxR:'Longest streak without a miss: {n}', comboR:'{n} in a row!', bR:'60-second challenge'},
    es:{title:'¡Una oveja se ha perdido!',
        intro:'Fíjate en el color del pañuelo de su cuello. Tocar otra oveja o un lugar vacío suma 1 s. ¡Encuentra una campanita dorada y resta 2 s! Escucha también su “¡Bee!”.',
        look:'Busca esta oveja',
        tips:['Un campo soleado. Mira bien el color del pañuelo.','La colina del molino. Cuando sopla el viento, la hierba se mueve y oculta a las ovejas.','En el bosque. Pasa la niebla y puede esconderse tras la hierba alta.','Atardecer. ¡Cuidado con los colores parecidos! Si viene un oso, las ovejas huyen.','Noche en el campo. Mueve la linterna para buscar (arrastra o mueve el ratón).'],
        notMe:'¡No soy yo!', bells:'Campanitas {n} / {t}', stars:'Estrellas {n} / {t}', sound:'Sonido', start:'Empezar',
        modeN:'Normal (5 rondas)', mode100:'Modo 100 ovejas (3 rondas)', intro100:'En el modo 100 ovejas, busca a la oveja en un gran rebaño.', tips100:['100 ovejas, y solo una tiene el pañuelo de otro color.','Atardecer en la colina. Si viene un oso, las ovejas huyen.','Noche de luna. ¡Cuidado también con el león!'], b100:'Modo 100 ovejas',
        modeS:'Modo rebaño (10→20→30 ovejas)', introS:'En el modo rebaño, busca a la oveja en rebaños de 10, 20 y 30.', tipsS:['Un rebaño de 10. Solo una tiene el pañuelo de otro color.','Un rebaño de 20. Si viene un oso, las ovejas huyen.','Un rebaño de 30 en noche de luna. ¡Cuidado también con el león!'], bS:'Modo rebaño', modeR:'⏱ Reto de 60 segundos', introR:'En el reto de 60 segundos, busca una oveja tras otra hasta que se acabe el tiempo. Cada error resta 2 segundos.', nextR:'¡Ahora, esta oveja!', upR:'¡Se acabó el tiempo!', gotR:'Ovejas encontradas en 60 segundos', maxR:'Racha más larga sin errores: {n}', comboR:'¡{n} seguidas!', bR:'Reto de 60 segundos'},
    id:{title:'Seekor domba hilang!',
        intro:'Perhatikan warna syal di lehernya. Salah ketuk domba lain atau tempat kosong: tambah 1 dtk. Temukan lonceng emas: kurang 2 dtk! Dengarkan juga suara “Mbeee!”.',
        look:'Cari domba ini',
        tips:['Padang yang cerah. Lihat warna syalnya baik-baik.','Bukit kincir angin. Saat angin bertiup, rumput bergoyang dan menutupi domba.','Di hutan. Kabut lewat, dan domba bisa bersembunyi di balik rumput tinggi.','Sore hari. Hati-hati dengan warna yang mirip! Kalau beruang datang, domba lari.','Malam di padang. Gerakkan lentera untuk mencari (geser, atau gerakkan mouse).'],
        notMe:'Bukan aku!', bells:'Lonceng emas {n} / {t}', stars:'Bintang {n} / {t}', sound:'Suara', start:'Mulai',
        modeN:'Biasa (5 ronde)', mode100:'Mode 100 domba (3 ronde)', intro100:'Di mode 100 domba, cari satu domba di tengah kawanan besar.', tips100:['100 domba, dan hanya satu yang syalnya berbeda warna.','Sore di bukit. Kalau beruang datang, domba lari.','Malam berbulan. Hati-hati juga dengan singa!'], b100:'Mode 100 domba',
        modeS:'Mode kawanan (10→20→30 domba)', introS:'Di mode kawanan, cari satu domba di kawanan 10, 20, dan 30.', tipsS:['Kawanan 10 domba. Hanya satu yang syalnya berbeda warna.','Kawanan 20 domba. Kalau beruang datang, domba lari.','Kawanan 30 domba di malam berbulan. Hati-hati juga dengan singa!'], bS:'Mode kawanan', modeR:'⏱ Tantangan 60 detik', introR:'Di tantangan 60 detik, cari domba satu demi satu sampai waktunya habis. Salah ketuk mengurangi 2 detik.', nextR:'Berikutnya: domba ini!', upR:'Waktu habis!', gotR:'Domba yang ditemukan dalam 60 detik', maxR:'Beruntun tanpa salah terpanjang: {n}', comboR:'{n} beruntun!', bR:'Tantangan 60 detik'},
    ko:{title:'양 한 마리가 길을 잃었어요!',
        intro:'목에 두른 스카프 색깔이 단서예요. 다른 양이나 빈 곳을 누르면 1초 추가. 금방울을 찾으면 2초 빼 줘요! “메에~” 소리도 힌트예요.',
        look:'이 양을 찾아요',
        tips:['햇살 가득한 들판. 스카프 색을 잘 보세요.','풍차 언덕. 바람이 불면 풀이 흔들려 양이 잘 안 보여요.','숲속이에요. 안개가 흘러와요. 풀숲 뒤에 숨어 있을지도.','저녁이에요. 비슷한 색에 주의! 곰이 오면 양들이 도망가요.','밤의 들판. 랜턴을 움직여 비춰 보세요(드래그 또는 마우스 이동).'],
        notMe:'나 아니야~', bells:'금방울 {n} / {t}', stars:'별 {n} / {t}', sound:'소리', start:'시작',
        modeN:'보통 (5라운드)', mode100:'양 100마리 모드 (3라운드)', intro100:'양 100마리 모드에서는 큰 양 떼 속에서 한 마리를 찾아요.', tips100:['양 100마리 중 한 마리만 스카프 색이 달라요.','저녁 언덕. 곰이 오면 양들이 도망가요.','달밤이에요. 사자도 조심!'], b100:'양 100마리 모드',
        modeS:'양 떼 모드 (10→20→30마리)', introS:'양 떼 모드에서는 10마리, 20마리, 30마리 양 떼 속에서 한 마리를 찾아요.', tipsS:['양 10마리. 한 마리만 스카프 색이 달라요.','양 20마리. 곰이 오면 양들이 도망가요.','양 30마리, 달밤이에요. 사자도 조심!'], bS:'양 떼 모드', modeR:'⏱ 60초 챌린지', introR:'60초 챌린지에서는 시간이 다 될 때까지 양을 차례차례 찾아요. 틀리면 2초가 줄어요.', nextR:'다음은 이 양!', upR:'시간 끝!', gotR:'60초 동안 찾은 양', maxR:'틀리지 않고 이어서 찾은 수: {n}', comboR:'{n}연속!', bR:'60초 챌린지'},
    pt:{title:'Uma ovelha se perdeu!',
        intro:'Repare na cor do lenço no pescoço. Tocar outra ovelha ou um lugar vazio soma 1 s. Ache um sininho dourado e tire 2 s! Ouça também o “Béé!”.',
        look:'Ache esta ovelha',
        tips:['Um campo ensolarado. Olhe bem a cor do lenço.','A colina do moinho. Quando venta, o capim balança e esconde as ovelhas.','Na floresta. A neblina passa, e ela pode estar atrás do capim alto.','Fim de tarde. Cuidado com cores parecidas! Quando vem um urso, as ovelhas fogem.','Noite no campo. Mova a lanterna para procurar (arraste ou mova o mouse).'],
        notMe:'Não sou eu!', bells:'Sininhos {n} / {t}', stars:'Estrelas {n} / {t}', sound:'Som', start:'Começar',
        modeN:'Normal (5 rodadas)', mode100:'Modo 100 ovelhas (3 rodadas)', intro100:'No modo 100 ovelhas, ache a ovelha num grande rebanho.', tips100:['100 ovelhas, e só uma tem o lenço de outra cor.','Fim de tarde na colina. Quando vem um urso, as ovelhas fogem.','Noite de lua. Cuidado também com o leão!'], b100:'Modo 100 ovelhas',
        modeS:'Modo rebanho (10→20→30 ovelhas)', introS:'No modo rebanho, ache a ovelha em rebanhos de 10, 20 e 30.', tipsS:['Um rebanho de 10. Só uma tem o lenço de outra cor.','Um rebanho de 20. Quando vem um urso, as ovelhas fogem.','Um rebanho de 30 em noite de lua. Cuidado também com o leão!'], bS:'Modo rebanho', modeR:'⏱ Desafio de 60 segundos', introR:'No desafio de 60 segundos, encontre uma ovelha após a outra até o tempo acabar. Cada erro tira 2 segundos.', nextR:'Agora, esta ovelha!', upR:'Acabou o tempo!', gotR:'Ovelhas encontradas em 60 segundos', maxR:'Maior sequência sem errar: {n}', comboR:'{n} seguidas!', bR:'Desafio de 60 segundos'},
    tl:{title:'May isang tupang nawawala!',
        intro:'Tingnan ang kulay ng bandana sa leeg nito. Kapag ibang tupa o bakanteng lugar ang na-tap mo, dagdag 1 seg. Kapag nakakita ng gintong kampanilya, bawas 2 seg! Pakinggan din ang “Meee!”.',
        look:'Hanapin ang tupang ito',
        tips:['Maaraw na parang. Tingnang mabuti ang kulay ng bandana.','Ang burol ng windmill. Kapag umihip ang hangin, gumagalaw ang damo at natatago ang mga tupa.','Sa gubat. Dumaraan ang hamog, at baka nagtatago ito sa likod ng matataas na damo.','Dapithapon. Mag-ingat sa magkakahawig na kulay! Kapag may oso, tumatakbo ang mga tupa.','Gabi sa parang. Igalaw ang parol para maghanap (i-drag o igalaw ang mouse).'],
        notMe:'Hindi ako!', bells:'Gintong kampanilya {n} / {t}', stars:'Bituin {n} / {t}', sound:'Tunog', start:'Simulan',
        modeN:'Karaniwan (5 round)', mode100:'100 tupa mode (3 round)', intro100:'Sa 100 tupa mode, hanapin ang isang tupa sa malaking kawan.', tips100:['100 tupa, at isa lang ang may ibang kulay ng bandana.','Dapithapon sa burol. Kapag may oso, tumatakbo ang mga tupa.','Gabing may buwan. Mag-ingat din sa leon!'], b100:'100 tupa mode',
        modeS:'Kawan mode (10→20→30 tupa)', introS:'Sa kawan mode, hanapin ang isang tupa sa kawan na 10, 20, at 30.', tipsS:['Kawan na 10. Isa lang ang may ibang kulay ng bandana.','Kawan na 20. Kapag may oso, tumatakbo ang mga tupa.','Kawan na 30 sa gabing may buwan. Mag-ingat din sa leon!'], bS:'Kawan mode', modeR:'⏱ 60-segundong hamon', introR:'Sa 60-segundong hamon, hanapin ang mga tupa nang sunud-sunod hanggang maubos ang oras. Bawas na 2 segundo ang bawat maling tap.', nextR:'Susunod: ang tupang ito!', upR:'Ubos na ang oras!', gotR:'Mga tupang nahanap sa 60 segundo', maxR:'Pinakamahabang sunod-sunod na walang mali: {n}', comboR:'{n} sunod-sunod!', bR:'60-segundong hamon'},
    'zh-hans':{title:'有一只羊走丢了！',
        intro:'看它脖子上围巾的颜色。点错羊或点到空地，加 1 秒。找到金铃铛，减 2 秒！也听听“咩～”的叫声。',
        look:'找到这只羊',
        tips:['晴朗的草地。仔细看围巾的颜色。','风车山丘。起风时草会摇动，把羊挡住。','在森林里。雾飘过来，它可能躲在草丛后面。','傍晚了。小心相似的颜色！熊来了，羊会逃跑。','夜晚的草地。移动灯笼照亮来找（拖动，或移动鼠标）。'],
        notMe:'不是我～', bells:'金铃铛 {n} / {t}', stars:'星星 {n} / {t}', sound:'声音', start:'开始',
        modeN:'普通（5回合）', mode100:'100只羊模式（3回合）', intro100:'在100只羊模式里，要从一大群羊中找出那一只。', tips100:['100只羊里，只有一只的围巾颜色不一样。','傍晚的山丘。熊来了，羊会逃跑。','月夜。也要小心狮子！'], b100:'100只羊模式',
        modeS:'羊群模式（10→20→30只）', introS:'在羊群模式里，要从10只、20只、30只的羊群中找出那一只。', tipsS:['10只羊。只有一只的围巾颜色不一样。','20只羊。熊来了，羊会逃跑。','30只羊，月夜。也要小心狮子！'], bS:'羊群模式', modeR:'⏱ 60秒挑战', introR:'在60秒挑战中,要在时间内一只接一只地找。点错会减少2秒。', nextR:'下一只:这只羊!', upR:'时间到!', gotR:'60秒内找到的羊', maxR:'连续没点错的次数:{n}', comboR:'连续{n}只!', bR:'60秒挑战'},
    'zh-hant':{title:'有一隻羊走丟了！',
        intro:'看牠脖子上圍巾的顏色。點錯羊或點到空地，加 1 秒。找到金鈴鐺，減 2 秒！也聽聽「咩～」的叫聲。',
        look:'找到這隻羊',
        tips:['晴朗的草地。仔細看圍巾的顏色。','風車山丘。起風時草會搖動，把羊擋住。','在森林裡。霧飄過來，牠可能躲在草叢後面。','傍晚了。小心相似的顏色！熊來了，羊會逃跑。','夜晚的草地。移動燈籠照亮來找（拖動，或移動滑鼠）。'],
        notMe:'不是我～', bells:'金鈴鐺 {n} / {t}', stars:'星星 {n} / {t}', sound:'聲音', start:'開始',
        modeN:'普通（5回合）', mode100:'100隻羊模式（3回合）', intro100:'在100隻羊模式裡，要從一大群羊中找出那一隻。', tips100:['100隻羊裡，只有一隻的圍巾顏色不一樣。','傍晚的山丘。熊來了，羊會逃跑。','月夜。也要小心獅子！'], b100:'100隻羊模式',
        modeS:'羊群模式（10→20→30隻）', introS:'在羊群模式裡，要從10隻、20隻、30隻的羊群中找出那一隻。', tipsS:['10隻羊。只有一隻的圍巾顏色不一樣。','20隻羊。熊來了，羊會逃跑。','30隻羊，月夜。也要小心獅子！'], bS:'羊群模式', modeR:'⏱ 60秒挑戰', introR:'在60秒挑戰中,要在時間內一隻接一隻地找。點錯會減少2秒。', nextR:'下一隻:這隻羊!', upR:'時間到!', gotR:'60秒內找到的羊', maxR:'連續沒點錯的次數:{n}', comboR:'連續{n}隻!', bR:'60秒挑戰'}
  };
  function rbHtml(s){return esc(s).replace(/\{([^|{}]+)\|([^{}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>');}
  function rbKanji(s){return s.replace(/\{([^|{}]+)\|([^{}]+)\}/g,'$1');}
  function rbPlain(s){return s.replace(/\{([^|{}]+)\|([^{}]+)\}/g,'$2');}

  /* ---------- みんなのランキング(/api/sheep-scores) ---------- */
  /* 端末の目印(ゲームひろばの感想と共通)。同じニックネームでも端末ごとに別の行になる */
  function kDev(){var p="";try{p=localStorage.getItem("koinonia-review-pid")||""}catch(e){}if(p.length<8){p=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12));try{localStorage.setItem("koinonia-review-pid",p)}catch(e){}}return p}
  var RK={
    ja:{rank:'みんなのランキング(合計タイム)',ph:'ニックネーム(12文字まで)',send:'ランキングに登録',note:'ニックネームと合計タイムだけが表示されます。本名は入れないでください。',done:'登録しました!いまは {r} 位',kept:'自己ベストはそのまま({r} 位)',load:'読み込み中…',off:'いまはランキングにつながりません',empty:'まだ記録がありません。最初の1人になろう!',need:'ニックネームを入れてください',fail:'登録できませんでした。少し待ってもう一度お試しください',rankR:'みんなのランキング(見つけた数)',noteR:'ニックネームと見つけた数だけが表示されます。本名は入れないでください。',keptR:'自己ベストはそのまま({r} 位)'},
    en:{rank:'Leaderboard (total time)',ph:'Nickname (up to 12 characters)',send:'Add to leaderboard',note:'Only your nickname and total time are shown. Please do not use your real name.',done:'Added! You are #{r}',kept:'Your best time stays (#{r})',load:'Loading…',off:'The leaderboard is not available right now',empty:'No records yet. Be the first!',need:'Please enter a nickname',fail:'Could not add your score. Please wait a moment and try again',rankR:'Leaderboard (sheep found)',noteR:'Only your nickname and the number of sheep found are shown. Please do not use your real name.',keptR:'Your best score stays (#{r})'},
    es:{rank:'Clasificación (tiempo total)',ph:'Apodo (hasta 12 caracteres)',send:'Agregar a la clasificación',note:'Solo se muestran tu apodo y tu tiempo total. No uses tu nombre real.',done:'¡Agregado! Estás en el puesto {r}',kept:'Se mantiene tu mejor tiempo (puesto {r})',load:'Cargando…',off:'La clasificación no está disponible ahora',empty:'Todavía no hay récords. ¡Sé el primero!',need:'Escribe un apodo',fail:'No se pudo agregar. Espera un momento e inténtalo de nuevo',rankR:'Clasificación (ovejas encontradas)',noteR:'Solo se muestran tu apodo y las ovejas encontradas. No uses tu nombre real.',keptR:'Se mantiene tu mejor marca (puesto {r})'},
    id:{rank:'Papan peringkat (total waktu)',ph:'Nama panggilan (maks. 12 karakter)',send:'Masukkan ke peringkat',note:'Hanya nama panggilan dan total waktu yang ditampilkan. Jangan pakai nama asli.',done:'Berhasil! Peringkat kamu #{r}',kept:'Waktu terbaikmu tetap (#{r})',load:'Memuat…',off:'Papan peringkat belum bisa dibuka sekarang',empty:'Belum ada catatan. Jadilah yang pertama!',need:'Isi nama panggilan dulu',fail:'Gagal mengirim. Tunggu sebentar lalu coba lagi',rankR:'Papan peringkat (jumlah domba)',noteR:'Hanya nama panggilan dan jumlah domba yang ditampilkan. Jangan pakai nama asli.',keptR:'Catatan terbaikmu tetap (#{r})'},
    ko:{rank:'모두의 랭킹 (합계 시간)',ph:'닉네임 (12자까지)',send:'랭킹에 등록',note:'닉네임과 합계 시간만 표시됩니다. 실명은 쓰지 마세요.',done:'등록했어요! 지금 {r}위',kept:'최고 기록은 그대로예요 ({r}위)',load:'불러오는 중…',off:'지금은 랭킹에 연결할 수 없어요',empty:'아직 기록이 없어요. 첫 번째가 되어 보세요!',need:'닉네임을 입력해 주세요',fail:'등록하지 못했어요. 잠시 후 다시 시도해 주세요',rankR:'모두의 랭킹 (찾은 양의 수)',noteR:'닉네임과 찾은 양의 수만 표시됩니다. 실명은 쓰지 마세요.',keptR:'최고 기록은 그대로예요 ({r}위)'},
    pt:{rank:'Ranking (tempo total)',ph:'Apelido (até 12 caracteres)',send:'Registrar no ranking',note:'Só o apelido e o tempo total aparecem. Não use seu nome verdadeiro.',done:'Registrado! Você está em {r}º',kept:'Seu melhor tempo continua ({r}º)',load:'Carregando…',off:'O ranking não está disponível agora',empty:'Ainda não há recordes. Seja o primeiro!',need:'Digite um apelido',fail:'Não foi possível registrar. Espere um pouco e tente de novo',rankR:'Ranking (ovelhas encontradas)',noteR:'Só o apelido e o número de ovelhas aparecem. Não use seu nome verdadeiro.',keptR:'Sua melhor marca continua ({r}º)'},
    tl:{rank:'Leaderboard (kabuuang oras)',ph:'Palayaw (hanggang 12 titik)',send:'Ilagay sa leaderboard',note:'Palayaw at kabuuang oras lang ang ipapakita. Huwag gamitin ang tunay mong pangalan.',done:'Naidagdag! Ikaw ay #{r}',kept:'Nanatili ang pinakamabilis mong oras (#{r})',load:'Naglo-load…',off:'Hindi mabuksan ang leaderboard ngayon',empty:'Wala pang record. Ikaw na ang mauna!',need:'Maglagay ng palayaw',fail:'Hindi naidagdag. Maghintay sandali at subukan muli',rankR:'Leaderboard (bilang ng tupa)',noteR:'Palayaw at bilang ng tupang nahanap lang ang ipapakita. Huwag gamitin ang tunay mong pangalan.',keptR:'Nanatili ang pinakamataas mong record (#{r})'},
    'zh-hans':{rank:'大家的排行榜(总时间)',ph:'昵称(最多12个字)',send:'登记到排行榜',note:'只显示昵称和总时间。请不要填写真实姓名。',done:'登记成功!现在第 {r} 名',kept:'最佳成绩保持不变(第 {r} 名)',load:'读取中…',off:'现在无法连接排行榜',empty:'还没有记录。来当第一个吧!',need:'请输入昵称',fail:'登记失败,请稍后再试',rankR:'大家的排行榜(找到的数量)',noteR:'只显示昵称和找到的数量。请不要填写真实姓名。',keptR:'最佳成绩保持不变(第 {r} 名)'},
    'zh-hant':{rank:'大家的排行榜(總時間)',ph:'暱稱(最多12個字)',send:'登記到排行榜',note:'只顯示暱稱和總時間。請不要填寫真實姓名。',done:'登記成功!現在第 {r} 名',kept:'最佳成績保持不變(第 {r} 名)',load:'讀取中…',off:'現在無法連接排行榜',empty:'還沒有紀錄。來當第一個吧!',need:'請輸入暱稱',fail:'登記失敗,請稍後再試',rankR:'大家的排行榜(找到的數量)',noteR:'只顯示暱稱和找到的數量。請不要填寫真實姓名。',keptR:'最佳成績保持不變(第 {r} 名)'}
  };
  function rkLang(){var l=(document.documentElement.lang||'ja').toLowerCase();if(l.indexOf('zh')===0)return /hant|tw|hk/.test(l)?'zh-hant':'zh-hans';l=l.split('-')[0];return RK[l]?l:'ja';}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function makeBoard(stage,secFmt){
    var L=rkLang(),R=RK[L],API='/api/sheep-scores',mode='',nickKey='koinonia-sheep-nick';
    if(!/^https?:$/.test(location.protocol)) return null;
    var box=document.createElement('div');box.className='g-rank';
    box.style.cssText='margin:14px auto 0;max-width:640px;background:#fffdf6;border:1px solid #e6dcc4;border-radius:14px;padding:12px 14px;color:#1F3550;text-align:left';
    box.innerHTML='<b class="g-rk-title" style="display:block;margin-bottom:6px">🐑 '+esc(R.rank)+'</b><div class="g-rk-form" hidden></div><ol class="g-rk-list" style="margin:6px 0 0;padding-left:1.8em;font-size:.95rem;line-height:1.7"></ol><p class="g-rk-msg" style="margin:4px 0 0;font-size:.85rem;color:#2C4560"></p>';
    stage.parentNode.insertBefore(box,stage.nextSibling);
    var list=box.querySelector('.g-rk-list'),form=box.querySelector('.g-rk-form'),msg=box.querySelector('.g-rk-msg'),me='';
    try{me=localStorage.getItem(nickKey)||'';}catch(e){}
    function load(){
      list.innerHTML='<li style="list-style:none;margin-left:-1.8em">'+esc(R.load)+'</li>';
      return fetch(API+(mode?'?mode='+mode:''),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(rows){
        if(!rows.length){list.innerHTML='<li style="list-style:none;margin-left:-1.8em">'+esc(R.empty)+'</li>';return;}
        list.innerHTML=rows.slice(0,10).map(function(x){var b=x.name===me;return '<li'+(b?' style="font-weight:bold;background:#FFF3C9;border-radius:6px"':'')+'>'+esc(x.name)+' — '+esc(mode==='rush'?'🐑 × '+x.score:secFmt(x.time))+'</li>';}).join('');
      }).catch(function(){list.innerHTML='<li style="list-style:none;margin-left:-1.8em">'+esc(R.off)+'</li>';});
    }
    function offer(total){
      form.hidden=false;msg.textContent='';
      form.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap"><input type="text" maxlength="12" autocomplete="nickname" style="flex:1;min-width:10em;min-height:44px;box-sizing:border-box;font:inherit;padding:8px 10px;border:1px solid #cdbf9e;border-radius:10px" placeholder="'+esc(R.ph)+'" value="'+esc(me)+'" aria-label="'+esc(R.ph)+'"><button type="button" class="btn sun">'+esc(R.send)+'</button></div><p style="margin:6px 0 0;font-size:.8rem;color:#5a6b80">'+esc(mode==='rush'?R.noteR:R.note)+'</p>';
      var inp=form.querySelector('input'),go=form.querySelector('button');
      go.onclick=function(){
        var nk=(inp.value||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12);
        if(!nk){msg.textContent=R.need;inp.focus();return;}
        me=nk;try{localStorage.setItem(nickKey,nk);}catch(e){}
        go.disabled=true;
        fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(mode==='rush'?{name:nk,score:total,lang:L,mode:mode,id:kDev()}:{name:nk,time:Math.round(total*10)/10,lang:L,mode:mode,id:kDev()})})
          .then(function(r){if(!r.ok)throw 0;return r.json();})
          .then(function(res){form.hidden=true;msg.textContent=f(res.improved?R.done:(mode==='rush'?R.keptR:R.kept),{r:res.rank});load();})
          .catch(function(){go.disabled=false;msg.textContent=R.fail;});
      };
    }
    function hideForm(){form.hidden=true;}
    load();
    function setMode(m,label){ // 100匹モードは別のランキング
      if(m===mode) return; mode=m; hideForm(); msg.textContent='';
      box.querySelector('.g-rk-title').innerHTML='🐑 '+esc(m==='rush'?R.rankR:R.rank)+(label?' — '+label:'');
      load();
    }
    return {offer:offer,hide:hideForm,setMode:setMode};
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
  var lastB=0;
  function sndBleat(pan,pitch){
    /* 迷子の羊は子羊の声(2)、ほかの羊は1と3をかわるがわる。高さも毎回すこし変える */
    lastB=lastB===1?3:1; if(seFile(pitch>1.2?'bleat'+lastB:'bleat2',0.32,{pan:pan==null?0:pan*0.8,rate:0.96+Math.random()*0.08})) return;
    var a=ac(); if(!a) return; var t=a.currentTime, p=pitch||1;
    var o=a.createOscillator(), lfo=a.createOscillator(), lg=a.createGain(), fl=a.createBiquadFilter(), g=a.createGain();
    o.type='sawtooth'; o.frequency.setValueAtTime(420*p,t); o.frequency.linearRampToValueAtTime(360*p,t+0.5);
    lfo.frequency.value=26; lg.gain.value=30*p; lfo.connect(lg); lg.connect(o.frequency);
    fl.type='lowpass'; fl.frequency.value=1500; fl.Q.value=4;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.07,t+0.06); g.gain.setValueAtTime(0.07,t+0.35); g.gain.exponentialRampToValueAtTime(0.0001,t+0.6);
    o.connect(fl); fl.connect(g); g.connect(out(a,pan)); o.start(t); lfo.start(t); o.stop(t+0.62); lfo.stop(t+0.62);
  }
  /* 効果音ファイル(ChatGPT で作成、img/sheep/sfx/)。サイト共通の sfx.js をあとから読みこむ。鳴らせないときは合成音 */
  (function(){ if(window.KSfx||document.querySelector('script[data-ksfx]')) return; var sc=document.createElement('script'); sc.src=BASE+'sfx.js'; sc.defer=true; sc.setAttribute('data-ksfx','1');
    sc.onload=function(){ if(window.KSfx) KSfx.preload(['bleat1','bleat2','bleat3','found2','bell','miss','wind','growl','start'].map(function(k){return BASE+'img/sheep/sfx/se_'+k+'.mp3';})); }; document.head.appendChild(sc); })();
  function seFile(k,v,o){ return !!(soundOn && window.KSfx && KSfx.play(BASE+'img/sheep/sfx/se_'+k+'.mp3', v, o)); }
  function sndStart(){ seFile('start',0.4); }
  function sndBell(){ if(seFile('bell',0.5)) return; tone(1320,0.7,'sine',0.12); tone(1980,0.5,'sine',0.06,0.01); tone(1568,0.6,'sine',0.08,0.12);}
  function sndMiss(){ if(seFile('miss',0.35)) return; tone(220,0.16,'triangle',0.1,0,130);}
  function sndFound(){ if(seFile('found2',0.5)) return; [523,659,784,1047].forEach(function(fq,i){tone(fq,0.35,'triangle',0.1,i*0.09);});}

  /* やさしい笛のBGM(音ONのときだけ。オリジナルの短いメロディ) */
  var MEL=[0,4,7,9,7,4,2,4, 0,2,4,7,4,2,0,-1], bgmStep=0, bgmNext=0;
  /* Gemini で作ったBGM(img/sheep/bgm_field.mp3)。遊んでいる間だけ流す。読めないときは下の笛のメロディ */
  var BGM=null, bgmFail=false;
  function bgmFile(on){
    if(on&&soundOn&&!bgmFail&&document.visibilityState!=='hidden'){
      if(!BGM){
        try{BGM=new Audio(BASE+'img/sheep/bgm_field.mp3'); BGM.loop=true; BGM.volume=0.32; BGM.onerror=function(){bgmFail=true; BGM=null;};}
        catch(e){bgmFail=true; BGM=null; return;}
      }
      if(BGM.paused){var pr=BGM.play(); if(pr&&pr.catch) pr.catch(function(){});}
    } else if(BGM&&!BGM.paused) BGM.pause();
  }
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden') bgmFile(false);});
  function bgmTick(now,night){
    if(!bgmFail) return;
    if(!soundOn||!AC||now<bgmNext) return;
    var n=MEL[bgmStep%MEL.length], beat=night?0.62:0.46;
    if(n>=0) tone(523.25*Math.pow(2,n/12)*(night?0.75:1),beat*0.9,'triangle',0.022);
    if(bgmStep%4===0) tone(261.63*(night?0.75:1),beat*3,'sine',0.016);
    bgmStep++; bgmNext=now+beat*1000;
  }

  function sndWind(){
    if(seFile('wind',0.4)) return;
    var a=ac(); if(!a) return; var t=a.currentTime, n=a.sampleRate*1.6, buf=a.createBuffer(1,n,a.sampleRate), d=buf.getChannelData(0);
    for(var i=0;i<n;i++) d[i]=Math.random()*2-1;
    var src=a.createBufferSource(), fl=a.createBiquadFilter(), g=a.createGain();
    src.buffer=buf; fl.type='bandpass'; fl.frequency.setValueAtTime(400,t); fl.frequency.linearRampToValueAtTime(900,t+0.8); fl.frequency.linearRampToValueAtTime(350,t+1.6); fl.Q.value=0.8;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.05,t+0.5); g.gain.exponentialRampToValueAtTime(0.0001,t+1.6);
    src.connect(fl); fl.connect(g); g.connect(a.destination); src.start(t); src.stop(t+1.6);
  }
  function sndGrowl(pan){
    if(seFile('growl',0.42,{pan:pan==null?0:pan*0.8})) return;
    var a=ac(); if(!a) return; var t=a.currentTime, o=a.createOscillator(), fl=a.createBiquadFilter(), g=a.createGain();
    o.type='sawtooth'; o.frequency.setValueAtTime(85,t); o.frequency.linearRampToValueAtTime(70,t+0.7);
    fl.type='lowpass'; fl.frequency.value=380; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.06,t+0.12); g.gain.exponentialRampToValueAtTime(0.0001,t+0.8);
    o.connect(fl); fl.connect(g); g.connect(out(a,pan)); o.start(t); o.stop(t+0.82);
  }

  function init(){
    var cv=document.getElementById('g-canvas'); if(!cv||cv.dataset.ready) return; cv.dataset.ready='1';
    var ctx=cv.getContext('2d'), W=cv.width, H=cv.height;
    var over=document.getElementById('g-over'), btn=document.getElementById('g-start');
    var tEl=document.getElementById('g-time'), rEl=document.getElementById('g-round'), bEl=document.getElementById('g-best');
    var title=document.getElementById('g-title'), msg=document.getElementById('g-msg');
    var L=rkLang(), XX=X[L]||X.ja;
    var mode='normal', ROUNDS=5, round=0, total=0, start=0, playing=false, scene=null, marks=[], pops=[], lastBleat=0, bleatUntil=0, hintUntil=0;
    var bellsGot=0, starsGot=0, roundStars=[], nextColor=null, foundAt=0, lamp={x:W/2,y:H*0.75};
    // 60秒チャレンジ(rush):時間いっぱい、つぎつぎに さがす。見つけた数をきそう
    var RUSH_MS=60000, deadline=0, rushCount=0, combo=0, maxCombo=0, rushHold=0, chipAt=0, lastSec=-1;
    // 終わりのない遊びにしないための上限:鈴は1回の挑戦で5つまで(+15秒まで)、120匹で終わり(ランキングの上限と同じ数)
    var RUSH_BELLS=5, RUSH_CAP=120, rushBells=0;
    cv.style.touchAction='manipulation';
    function bestKey(){return mode==='rush'?'koinonia-sheep-bestrush':mode==='100'?'koinonia-sheep-best100':mode==='flock'?'koinonia-sheep-bestflock':'koinonia-sheep-best';}
    function getBest(){try{var v=localStorage.getItem(bestKey()); return v?parseFloat(v):null;}catch(e){return null;}}
    var best=getBest();
    var stageEl=document.getElementById('g-stage')||cv.parentNode;
    var board=makeBoard(stageEl,function(t){return rbKanji(f(T.sec,{s:Number(t).toFixed(1)}));});
    function showBest(){best=getBest(); bEl.innerHTML=rbHtml(f(T.best,{b:best?(mode==='rush'?'🐑 × '+Math.round(best):f(T.sec,{s:best.toFixed(1)})):T.none}));}
    showBest();
    function R(a,b){return a+Math.random()*(b-a);}
    function pick(arr){return arr[Math.floor(Math.random()*arr.length)];}

    /* ---- 素材(Gemini の絵。ゲームの場所に近づいたら読み込む) ---- */
    var COLORS=['red','yellow','purple','pink','teal'];
    var POSES=['idle','graze','run1','run2','happy'];
    var HEX={red:'#D9533A',yellow:'#E9B526',purple:'#8A64C8',pink:'#EE8DB8',teal:'#2E9C94'};
    var SIMILAR={red:'pink',pink:'red',purple:'pink',yellow:'red',teal:'purple'};
    var IMG={}, loaded=false;
    function img(k,file){var im=new Image(); im.decoding='async'; im.src=BASE+'img/sheep/'+file+'.webp'; IMG[k]=im; return im;}
    function loadAll(){
      if(loaded) return; loaded=true;
      ['bg_meadow','bg_windmill','bg_forest','bg_moon','fg_grass','grass_clump1','grass_clump2','trough','gate','lantern','bell','ic_heart','sh_care','sh_call','bear_walk','bear_run','lion_walk','lion_run'].forEach(function(k){img(k,k);});
      COLORS.forEach(function(c){POSES.forEach(function(p){img(c+'_'+p,'sheep_'+c+'_'+p);});});
    }
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting;})){loadAll(); io.disconnect();}},{rootMargin:'600px'}); io.observe(cv);} else loadAll();
    function ok(im){return im&&im.complete&&im.naturalWidth>0;}

    /* ---- ステージ ---- */
    var STAGES_N=[
      {decoys:2, clumps:3, props:['trough'], speed:1.0, bg:'bg_meadow', butterflies:true},
      {decoys:4, clumps:5, props:['trough'], speed:1.2, bg:'bg_windmill', wind:true},
      {decoys:5, clumps:7, props:['gate'], speed:1.2, bg:'bg_forest', fog:true},
      {decoys:6, clumps:5, props:['trough'], speed:1.35,bg:'bg_meadow', dusk:true, similar:true, predator:'bear'},
      {decoys:5, clumps:5, props:['trough'], speed:1.1, bg:'bg_moon', night:true}
    ];
    var STAGES_100=[
      {decoys:99, clumps:2, props:[], speed:0.7, bg:'bg_meadow', hundred:true, butterflies:true},
      {decoys:99, clumps:2, props:[], speed:0.8, bg:'bg_windmill', hundred:true, dusk:true, predator:'bear'},
      {decoys:99, clumps:2, props:[], speed:0.7, bg:'bg_moon', hundred:true, night:true, predator:'lion'}
    ];
    // スマホの幅では100匹は小さすぎるので、10→20→30匹の「群れモード」にする(ランキングも別)
    var STAGES_FLOCK=[
      {decoys:9,  clumps:2, props:[], speed:0.75, bg:'bg_meadow', hundred:true, size:0.9,  butterflies:true},
      {decoys:19, clumps:2, props:[], speed:0.85, bg:'bg_windmill', hundred:true, size:0.78, dusk:true, predator:'bear'},
      {decoys:29, clumps:2, props:[], speed:0.75, bg:'bg_moon', hundred:true, size:0.68, night:true, predator:'lion'}
    ];
    function small(){return (cv.clientWidth||W)<520;}
    function rushStage(n){ // n=これまでに見つけた数。3匹ごとに場所が変わり、少しずつ羊がふえる
      var d=Math.min(small()?9:14, 2+Math.floor(n*0.8));
      var st={decoys:d, clumps:3+Math.min(4,Math.floor(n/3)), props:[n%2?'gate':'trough'], speed:Math.min(1.5,1+n*0.03), rush:true, bell:n%3===2&&rushBells<RUSH_BELLS};
      var k=Math.floor(n/3)%4;
      if(k===0){st.bg='bg_meadow'; st.butterflies=true;}
      else if(k===1){st.bg='bg_windmill'; st.wind=true;}
      else if(k===2){st.bg='bg_forest'; st.fog=true;}
      else {st.bg='bg_meadow'; st.dusk=true; st.similar=n>=6; st.predator='bear';}
      return st;
    }
    function stages(){return mode==='100'?STAGES_100:mode==='flock'?STAGES_FLOCK:STAGES_N;}
    function tips(){return mode==='100'?XX.tips100:mode==='flock'?XX.tipsS:XX.tips;}
    var Y0=340, Y1=585; // 羊の足もとの範囲(奥〜手前)。100匹モードは広げる
    function depth(y){return 0.5+0.62*(y-Y0)/(Y1-Y0);}

    /* ---- 画面の文字 ---- */
    var card=document.createElement('div'); card.className='g-target';
    card.style.cssText='display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #e6dcc4;border-radius:14px;padding:6px 14px 6px 8px;font-weight:700;color:#1F3550';
    var cardImg=document.createElement('img'); cardImg.alt=''; cardImg.width=76; cardImg.height=75; cardImg.style.cssText='width:76px;height:auto;display:block';
    var cardTx=document.createElement('span'); cardTx.style.cssText='text-align:left;line-height:1.5';
    card.appendChild(cardImg); card.appendChild(cardTx);
    var resultEl=document.createElement('div'); resultEl.style.cssText='font-size:1.3rem;letter-spacing:.12em;color:#E8A317';
    var shepImg=document.createElement('img'); shepImg.alt=''; shepImg.style.cssText='height:96px;width:auto;display:none';
    var b100=document.createElement('button'); b100.type='button'; b100.className='btn'; b100.id='g-start100';
    b100.style.cssText='background:#fff;color:#1F3550;border:2px solid #2E9C94';
    var bR=document.createElement('button'); bR.type='button'; bR.className='btn'; bR.id='g-startrush';
    bR.style.cssText='background:#fff;color:#1F3550;border:2px solid #E8A317';
    var btnRow=document.createElement('div'); btnRow.style.cssText='display:flex;gap:10px;flex-wrap:wrap;justify-content:center';
    over.insertBefore(shepImg,title); over.insertBefore(resultEl,msg); over.insertBefore(card,btn);
    over.insertBefore(btnRow,btn); btnRow.appendChild(btn); btnRow.appendChild(b100); btnRow.appendChild(bR);
    function setTarget(i,keep){
      if(!keep||!nextColor) nextColor=pick(COLORS);
      cardImg.src=BASE+'img/sheep/sheep_'+nextColor+'_idle.webp';
      var tip=i==null?'':'<span style="display:block;font-size:.85rem;font-weight:400;color:#2C4560">'+rbHtml(tips()[i])+'</span>';
      var rd=i==null?'':'<span style="display:block;font-size:.8rem;color:#5a6b80">'+rbHtml(f(T.round,{n:i+1,t:ROUNDS}))+'</span>';
      cardTx.innerHTML=rd+rbHtml(XX.look)+tip;
      card.style.borderColor=HEX[nextColor];
    }
    function showIntro(){ // 最初の画面:さがす羊と、モードをえらぶボタン
      round=0;total=0;bellsGot=0;starsGot=0;roundStars=[];
      setTarget(null); card.style.display='flex'; shepImg.style.display='none'; resultEl.textContent='';
      title.innerHTML=rbHtml(XX.title); msg.hidden=false; introLabels(); b100.style.display=''; bR.style.display=''; bR.innerHTML=rbHtml(XX.modeR); tEl.style.color='';
      btn.innerHTML=rbHtml(XX.modeN);
      if(board) board.hide();
      over.hidden=false; over.style.display='';
    }
    function introLabels(){ // 画面の幅で「100匹」か「群れ」かを切りかえる
      var sm=small(); msg.innerHTML=rbHtml(XX.intro)+'<br>'+rbHtml(sm?XX.introS:XX.intro100)+'<br>'+rbHtml(XX.introR); b100.innerHTML=rbHtml(sm?XX.modeS:XX.mode100);
    }
    window.addEventListener('resize',function(){ if(round===0&&!playing&&b100.style.display!=='none') introLabels(); });
    over.style.overflowY='auto'; over.style.justifyContent='safe center';
    showIntro();

    /* ---- 音・ふりがなボタン ---- */
    var bar=tEl.parentNode, sb=document.createElement('button');
    sb.type='button'; sb.className='g-hint g-sound';
    function sbShow(){sb.textContent=soundOn?'🔊':'🔇'; sb.setAttribute('aria-label',rbPlain(XX.sound)+(soundOn?' ON':' OFF')); sb.setAttribute('aria-pressed',soundOn?'true':'false');}
    sb.addEventListener('click',function(){soundOn=!soundOn; try{localStorage.setItem('koinonia-sheep-sound',soundOn?'on':'off');}catch(e){} sbShow(); if(soundOn) sndBell(); else bgmFile(false);});
    sbShow(); bar.appendChild(sb);
    if(L==='ja'){
      var gameBox=bar.parentNode, st0=document.createElement('style');
      st0.textContent='.g-noruby rt{display:none}'; document.head.appendChild(st0);
      var rb=document.createElement('button'); rb.type='button'; rb.className='g-hint g-ruby';
      var rubyOn=true; try{rubyOn=localStorage.getItem('koinonia-sheep-ruby')!=='off';}catch(e){}
      function rbShow(){gameBox.classList.toggle('g-noruby',!rubyOn); rb.textContent=rubyOn?'ふりがな ON':'ふりがな OFF'; rb.setAttribute('aria-pressed',rubyOn?'true':'false');}
      rb.addEventListener('click',function(){rubyOn=!rubyOn; try{localStorage.setItem('koinonia-sheep-ruby',rubyOn?'on':'off');}catch(e){} rbShow();});
      rbShow(); bar.appendChild(rb);
    }

    /* ---- 場面づくり ---- */
    function makeSheep(color,st,isTarget,avoid){
      var x,y,tries=0;
      do{x=R(50,W-50); y=R(Y0,Y1); tries++;}while(avoid&&tries<40&&avoid.some(function(a){return Math.abs(a.x-x)<(st.hundred?60:110)&&Math.abs(a.y-y)<(st.hundred?30:60);}));
      var hund=!!st.hundred;
      return {x:x,y:y,tx:x,ty:y,color:color,target:isTarget,size:(hund?(st.size||0.56):1)*(isTarget?1:R(0.94,1.06)),
        speed:st.speed*(isTarget?1:R(0.6,0.95)),wait:Math.floor(R(10,hund?400:90)),dir:Math.random()<0.5?-1:1,phase:R(0,6),moving:false,graze:hund&&Math.random()<0.6,say:0,jump:0,flee:0};
    }
    function makeScene(n){
      var st=mode==='rush'?rushStage(n):stages()[n], s={st:st,clumps:[],props:[],sheep:[],bell:null,fireflies:[],flies:[],fog:[],leaves:[],pred:null,gust:0};
      if(st.hundred){Y0=300;Y1=590;}else{Y0=340;Y1=585;}
      for(var i=0;i<st.clumps;i++) s.clumps.push({x:R(40,W-40),y:R(Y0+20,Y1-10),n:1+(i%2),w:R(300,380)});
      st.props.forEach(function(k){s.props.push({x:R(120,W-120),y:R(Y0+40,Y1-40),k:k});});
      for(i=0;i<14;i++) s.fireflies.push({x:R(0,W),y:R(H*0.3,H),p:R(0,6)});
      if(st.butterflies) for(i=0;i<3;i++) s.flies.push({x:R(0,W),y:R(Y0-60,Y1-60),p:R(0,6),c:['#FFD166','#FF9FB2','#B8A6FF'][i],vx:R(0.6,1.1)*(Math.random()<0.5?-1:1)});
      if(st.fog) for(i=0;i<5;i++) s.fog.push({x:R(0,W),y:R(Y0-20,Y1-30),r:R(120,190),v:R(0.25,0.5)});
      if(st.predator) s.pred={kind:st.predator,on:false,next:performance.now()+R(3500,5500),x:0,y:0,dir:1,growl:false};
      var tc=nextColor||pick(COLORS);
      var pool=COLORS.filter(function(c){return c!==tc&&(st.similar||st.hundred||(SIMILAR[tc]!==c&&SIMILAR[c]!==tc));});
      var tgt=makeSheep(tc,st,true,null); s.sheep.push(tgt);
      for(i=0;i<st.decoys;i++){
        var c=(st.similar&&i<2)?SIMILAR[tc]:pick(pool);
        s.sheep.push(makeSheep(c,st,false,st.hundred?null:[tgt]));
      }
      var cl=s.clumps.length?pick(s.clumps):{x:W/2,y:Y1-20}; s.bell={x:Math.min(W-30,Math.max(30,cl.x+R(-60,60))),y:cl.y-6,got:st.rush&&!st.bell,p:R(0,6)};
      s.target=tgt;
      return s;
    }
    function pickTarget(sh){
      var hund=scene.st.hundred;
      if(sh.target&&!hund&&Math.random()<0.5&&scene.clumps.length){var c=pick(scene.clumps); sh.tx=c.x+R(-50,50); sh.ty=Math.max(Y0,c.y-R(4,20));}
      else{var rx=hund?60:200; sh.tx=sh.x+R(-rx,rx); sh.ty=Math.min(Y1,Math.max(Y0,sh.y+R(-(hund?25:70),hund?25:70)));}
      sh.tx=Math.min(W-40,Math.max(40,sh.tx));
    }

    /* ---- 描画 ---- */
    function drawBg(st){
      var im=IMG[st.bg];
      if(ok(im)){var s=Math.max(W/im.naturalWidth,H/im.naturalHeight), w=im.naturalWidth*s, h=im.naturalHeight*s; ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);}
      else{var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,st.night?'#1b2a4a':'#BFE3F2'); g.addColorStop(0.5,st.night?'#22384a':'#BFE6A8'); g.addColorStop(1,st.night?'#1e3a2e':'#8FCB7B'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);}
    }
    var VS=1, sway=0;
    function sheepBox(sh){var w=118*depth(sh.y)*sh.size*VS; return {w:w,h:w*0.98};}
    function sheepPose(sh,t){
      if(sh.jump) return 'happy';
      if(sh.moving) return Math.floor(t/(sh.flee>t?90:140)+sh.phase)%2?'run1':'run2';
      return sh.graze?'graze':'idle';
    }
    function drawSheep(sh,t){
      var b=sheepBox(sh), w=b.w, h=b.h;
      var bob=sh.moving?-Math.abs(Math.sin(t/140+sh.phase))*3*sh.size:0;
      var jy=0; if(sh.jump){var k=(t-sh.jump)/900; if(k<1) jy=-Math.abs(Math.sin(k*Math.PI*2))*Math.max(0,1-k)*30;}
      ctx.save(); ctx.translate(sh.x,sh.y);
      ctx.fillStyle='rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(0,-2,w*0.34,w*0.06,0,0,Math.PI*2); ctx.fill();
      ctx.translate(0,bob+jy); ctx.scale(sh.dir,1);
      var im=IMG[sh.color+'_'+sheepPose(sh,t)];
      if(ok(im)){var ih=w*im.naturalHeight/im.naturalWidth; ctx.drawImage(im,-w/2,-ih,w,ih);}
      else{ // 画像が読めないときの予備
        ctx.fillStyle='#fff'; ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.lineWidth=2;
        ctx.beginPath(); ctx.ellipse(-4,-h*0.5,w*0.4,h*0.3,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.fillStyle='#4a3428'; ctx.beginPath(); ctx.ellipse(w*0.32,-h*0.62,w*0.11,h*0.13,0.3,0,Math.PI*2); ctx.fill();
        ctx.fillStyle=HEX[sh.color]; ctx.fillRect(w*0.12,-h*0.5,w*0.14,h*0.1);
        ctx.fillStyle='#4a3428'; [-0.25,-0.1,0.1,0.22].forEach(function(lx){ctx.fillRect(w*lx,-h*0.24,4,h*0.22);});
      }
      ctx.restore();
    }
    function drawClump(c,t){
      var im=IMG['grass_clump'+c.n], d=depth(c.y)*VS, w=c.w*d;
      if(!ok(im)){ctx.fillStyle='rgba(70,150,80,.95)'; ctx.beginPath(); ctx.ellipse(c.x,c.y,w*0.4,26*d,0,Math.PI,0); ctx.fill(); return;}
      var h=w*im.naturalHeight/im.naturalWidth, sk=(sway*0.35+Math.sin(t/900+c.x)*0.02); // 風でゆれる
      ctx.save(); ctx.translate(c.x,c.y+h*0.14); ctx.transform(1,0,-sk,1,0,0); ctx.drawImage(im,-w/2,-h,w,h); ctx.restore();
    }
    function drawProp(p){
      var im=IMG[p.k], d=depth(p.y)*VS, w=(p.k==='gate'?120:190)*d;
      if(ok(im)){var h=w*im.naturalHeight/im.naturalWidth; ctx.drawImage(im,p.x-w/2,p.y-h,w,h);}
    }
    function drawPred(pr,t){
      var d=depth(pr.y)*VS, w=(pr.kind==='lion'?190:180)*d, run=pr.state==='run';
      var im=IMG[pr.kind+(run?'_run':'_walk')]; if(!ok(im)) return;
      var h=w*im.naturalHeight/im.naturalWidth, bob=-Math.abs(Math.sin(t/(run?110:170)))*4*d;
      ctx.save(); ctx.translate(pr.x,pr.y+bob); ctx.scale(pr.dir,1);
      ctx.fillStyle='rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0,-2-bob,w*0.36,w*0.06,0,0,Math.PI*2); ctx.fill();
      ctx.drawImage(im,-w/2,-h,w,h); ctx.restore();
    }
    function drawBubble(x,y,text,alpha,color){
      ctx.save(); ctx.globalAlpha=alpha; ctx.font='bold 22px sans-serif'; ctx.textAlign='center';
      var w=ctx.measureText(text).width+20; x=Math.min(Math.max(x,w/2+4),W-w/2-4); y=Math.max(y,26);
      ctx.fillStyle='#fff'; ctx.strokeStyle=color||'#1F3550'; ctx.lineWidth=2;
      ctx.beginPath(); if(ctx.roundRect){ctx.roundRect(x-w/2,y-22,w,30,14);}else{ctx.rect(x-w/2,y-22,w,30);} ctx.fill(); ctx.stroke();
      ctx.fillStyle='#1F3550'; ctx.fillText(text,x,y); ctx.restore();
    }
    function drawBell(bl,t){
      if(bl.got) return; var s=30*depth(bl.y)*VS, im=IMG.bell, a=Math.sin(t/260+bl.p)*0.18;
      ctx.save(); ctx.translate(bl.x,bl.y-s/2); ctx.rotate(a);
      if(ok(im)) ctx.drawImage(im,-s/2,-s/2,s,s*im.naturalHeight/im.naturalWidth);
      else{ctx.fillStyle='#F2C230'; ctx.beginPath(); ctx.arc(0,0,s*0.4,0,Math.PI*2); ctx.fill();}
      ctx.restore();
      if(Math.sin(t/500+bl.p)>0.93){ctx.fillStyle='rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(bl.x+s*0.35,bl.y-s,3,0,Math.PI*2); ctx.fill();}
    }
    function drawFlies(t){
      scene.flies.forEach(function(b){
        var fl=Math.abs(Math.sin(t/70+b.p)), x=b.x, y=b.y+Math.sin(t/500+b.p)*18;
        ctx.save(); ctx.translate(x,y); ctx.fillStyle=b.c; ctx.strokeStyle='rgba(60,40,30,.6)'; ctx.lineWidth=1;
        [-1,1].forEach(function(sd){ctx.beginPath(); ctx.ellipse(sd*6*fl,-2,7*fl+1,5,sd*0.4,0,Math.PI*2); ctx.fill(); ctx.stroke();});
        ctx.fillStyle='#4a3428'; ctx.fillRect(-1,-6,2,10); ctx.restore();
      });
    }
    function drawFog(){
      scene.fog.forEach(function(fg){
        var g=ctx.createRadialGradient(fg.x,fg.y,0,fg.x,fg.y,fg.r); g.addColorStop(0,'rgba(235,240,238,.62)'); g.addColorStop(1,'rgba(235,240,238,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(fg.x,fg.y,fg.r*1.6,fg.r,0,0,Math.PI*2); ctx.fill();
      });
    }
    function drawLeaves(){
      scene.leaves.forEach(function(l){ctx.save(); ctx.translate(l.x,l.y); ctx.rotate(l.r); ctx.fillStyle=l.c; ctx.beginPath(); ctx.ellipse(0,0,7,3.5,0,0,Math.PI*2); ctx.fill(); ctx.restore();});
    }
    var dark=document.createElement('canvas'); dark.width=W; dark.height=H; var dctx=dark.getContext('2d');
    function drawNight(t){
      dctx.globalCompositeOperation='source-over'; dctx.clearRect(0,0,W,H);
      dctx.fillStyle='rgba(6,12,34,.86)'; dctx.fillRect(0,0,W,H);
      dctx.globalCompositeOperation='destination-out';
      var r=(150+Math.sin(t/180)*3)*Math.min(VS,1.35), g=dctx.createRadialGradient(lamp.x,lamp.y,r*0.35,lamp.x,lamp.y,r);
      g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)');
      dctx.fillStyle=g; dctx.beginPath(); dctx.arc(lamp.x,lamp.y,r,0,Math.PI*2); dctx.fill();
      ctx.drawImage(dark,0,0);
      ctx.save(); ctx.globalCompositeOperation='lighter'; var gl=ctx.createRadialGradient(lamp.x,lamp.y,0,lamp.x,lamp.y,r);
      gl.addColorStop(0,'rgba(255,200,110,.16)'); gl.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=gl; ctx.fillRect(lamp.x-r,lamp.y-r,r*2,r*2); ctx.restore();
      scene.fireflies.forEach(function(ff){var a=(Math.sin(t/400+ff.p)+1)/2; ctx.fillStyle='rgba(220,255,140,'+(a*0.8)+')'; ctx.beginPath(); ctx.arc(ff.x+Math.sin(t/900+ff.p)*12,ff.y+Math.cos(t/1100+ff.p)*10,2.2,0,Math.PI*2); ctx.fill();});
      var im=IMG.lantern; if(ok(im)){var lw=46,lh=lw*im.naturalHeight/im.naturalWidth; ctx.drawImage(im,lamp.x+30,lamp.y-lh-4,lw,lh);}
    }
    function heart(x,y,s,a){
      if(a<=0) return; ctx.save(); ctx.globalAlpha=a; var im=IMG.ic_heart;
      if(ok(im)) ctx.drawImage(im,x-s,y-s,s*2,s*2);
      else{ctx.fillStyle='#FF6F91'; ctx.beginPath(); ctx.moveTo(x,y+s*0.35); ctx.bezierCurveTo(x-s*1.2,y-s*0.5,x-s*0.4,y-s*1.2,x,y-s*0.45); ctx.bezierCurveTo(x+s*0.4,y-s*1.2,x+s*1.2,y-s*0.5,x,y+s*0.35); ctx.fill();}
      ctx.restore();
    }

    /* ---- ステージのしかけ(風・きり・ちょうちょ・クマ/ライオン) ---- */
    function updateStage(t,dt){
      var st=scene.st, now=performance.now();
      // 風:7秒ごとに約2.5秒ふく
      if(st.wind){
        var ph=((now-start)%7000)/7000, g=ph>0.62?Math.sin((ph-0.62)/0.38*Math.PI):0;
        if(g>0&&!scene.gust){scene.gust=1; if(playing) sndWind();} if(g<=0) scene.gust=0;
        sway+=((g*1.0)-sway)*0.12*dt;
        if(g>0.2&&Math.random()<0.5*dt) scene.leaves.push({x:-10,y:R(Y0-120,H),vx:R(7,11),vy:R(-1,1.5),r:R(0,6),c:pick(['#7CB342','#C0CA33','#F9A825'])});
      } else sway*=0.9;
      scene.leaves.forEach(function(l){l.x+=l.vx*dt; l.y+=l.vy*dt+Math.sin(l.x/40); l.r+=0.2*dt;});
      scene.leaves=scene.leaves.filter(function(l){return l.x<W+20;});
      scene.fog.forEach(function(fg){fg.x+=fg.v*dt; if(fg.x-fg.r*1.6>W) fg.x=-fg.r*1.6;});
      scene.flies.forEach(function(b){b.x+=b.vx*dt; if(b.x<-20) b.x=W+20; if(b.x>W+20) b.x=-20;});
      // クマ・ライオン:ときどき横切り、近くの羊がにげる
      var pr=scene.pred;
      if(pr&&playing){
        if(!pr.on&&now>pr.next){pr.on=true; pr.dir=Math.random()<0.5?1:-1; pr.x=pr.dir>0?-140:W+140; pr.y=R(Y0+40,Y1-20); pr.state='walk'; pr.growl=false;}
        if(pr.on){
          pr.state=Math.abs(pr.x-W/2)<W*0.3?'run':'walk';
          pr.x+=pr.dir*(pr.state==='run'?4.2:2.6)*dt;
          if(!pr.growl&&pr.x>40&&pr.x<W-40){pr.growl=true; sndGrowl(pr.x/W*2-1);}
          scene.sheep.forEach(function(sh){
            if(sh.jump) return;
            if(Math.abs(sh.x-pr.x)<170&&Math.abs(sh.y-pr.y)<90&&sh.flee<t){
              sh.flee=t+1400; sh.wait=0; sh.graze=false;
              sh.tx=Math.min(W-40,Math.max(40,sh.x+(sh.x<pr.x?-1:1)*R(160,260))); sh.ty=Math.min(Y1,Math.max(Y0,sh.y+R(-40,40)));
            }
          });
          if(pr.x<-160||pr.x>W+160){pr.on=false; pr.next=now+R(6000,9000);}
        }
      }
    }

    /* ---- 毎フレーム ---- */
    var lastT=0;
    function frame(t){
      if(!scene) return;
      var dt=lastT?Math.min(50,t-lastT)/16.7:1; lastT=t;
      var st=scene.st;
      var cw=cv.clientWidth||W; VS=cw<520?1.4:cw<760?1.12:1;
      if(playing||foundAt){
        scene.sheep.forEach(function(sh){
          if(sh.jump){sh.moving=false; return;}
          var fleeing=sh.flee>t;
          if(sh.wait>0&&!fleeing){sh.wait-=dt; sh.moving=false;} else {
            var dx=sh.tx-sh.x, dy=sh.ty-sh.y, d=Math.hypot(dx,dy);
            if(d<3){sh.wait=Math.floor(st.hundred?R(80,400):(sh.target?R(30,90):R(50,170))); sh.graze=!sh.target?Math.random()<0.6:Math.random()<0.3; pickTarget(sh); sh.moving=false;}
            else {
              var sp=sh.speed*dt*(0.6+0.5*depth(sh.y))*(fleeing?3.2:1)*(scene.gust&&!fleeing?0.35:1)*(st.hundred&&!fleeing?0.7:1);
              sh.x+=dx/d*Math.min(sp,d); sh.y+=dy/d*Math.min(sp*0.5,d); sh.moving=true; sh.graze=false; if(Math.abs(dx)>1) sh.dir=dx>0?1:-1;
            }
          }
        });
      }
      updateStage(t,dt);
      if(playing){
        var now=performance.now();
        if(mode==='rush'){
          var left=Math.max(0,deadline-now);
          tEl.innerHTML='⏱ '+rbHtml(f(T.sec,{s:(left/1000).toFixed(1)})); tEl.style.color=left<10000?'#C83C28':'';
          var sc=Math.ceil(left/1000); if(sc!==lastSec){lastSec=sc; if(sc<=5&&sc>0&&soundOn) tone(880,0.07,'sine',0.07);}
          if(left<=0){rushEnd(); }
        } else
        tEl.innerHTML=rbHtml(f(T.sec,{s:Math.max(0,(now-start)/1000).toFixed(1)}));
        if(t-lastBleat>4200){lastBleat=t; bleatUntil=t+900; var tg0=scene.target; sndBleat(tg0.x/W*2-1,1);}
        bgmTick(now,!!st.night);
      }
      bgmFile(playing||(round>0&&round<ROUNDS));
      drawBg(st);
      // 奥から手前へ:羊・草むら・小物・鈴・クマを足もとの位置でならべてかく
      var items=[];
      scene.sheep.forEach(function(sh){items.push({y:sh.y,f:function(){drawSheep(sh,t);}});});
      scene.clumps.forEach(function(c){items.push({y:c.y+0.5,f:function(){drawClump(c,t);}});});
      scene.props.forEach(function(p){items.push({y:p.y+0.5,f:function(){drawProp(p);}});});
      if(scene.pred&&scene.pred.on) items.push({y:scene.pred.y,f:function(){drawPred(scene.pred,t);}});
      items.push({y:scene.bell.y-1,f:function(){drawBell(scene.bell,t);}});
      items.sort(function(a,b){return a.y-b.y;}).forEach(function(it){it.f();});
      if(ok(IMG.fg_grass)){var gi=IMG.fg_grass, gh=W*gi.naturalHeight/gi.naturalWidth*0.75; ctx.save(); ctx.translate(0,H); ctx.transform(1,0,-sway*0.12,1,0,0); ctx.drawImage(gi,0,0,gi.naturalWidth,gi.naturalHeight,-10,-gh*0.62,W+20,gh); ctx.restore();}
      if(st.fog) drawFog();
      if(st.butterflies) drawFlies(t);
      drawLeaves();
      if(st.dusk){var g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(255,130,50,.4)'); g.addColorStop(1,'rgba(150,70,120,.26)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);}
      if(st.night) drawNight(t);
      var tg=scene.target, tb=sheepBox(tg);
      if(playing && t<bleatUntil) drawBubble(tg.x,tg.y-tb.h-10,rbPlain(T.bleat),1);
      scene.sheep.forEach(function(sh){ if(sh.say>t){var b=sheepBox(sh); drawBubble(sh.x,sh.y-b.h-10,XX.notMe,Math.min(1,(sh.say-t)/300),HEX[sh.color]);} });
      if(playing && t<hintUntil){ctx.save();ctx.strokeStyle='rgba(245,154,58,'+((hintUntil-t)/1500)+')';ctx.lineWidth=5;ctx.beginPath();ctx.arc(tg.x,tg.y-tb.h/2,Math.max(50,tb.w*0.9),0,Math.PI*2);ctx.stroke();ctx.restore();}
      if(foundAt){
        var k=(t-foundAt)/900;
        for(var i=0;i<6;i++){var ang=i/6*Math.PI*2, rr=20+k*70; heart(tg.x+Math.cos(ang)*rr,tg.y-tb.h/2+Math.sin(ang)*rr*0.7-k*20,11,Math.max(0,1-k));}
      }
      if(mode==='rush'&&(playing||foundAt)) drawChip(t);
      marks=marks.filter(function(m){return t-m.t<500;});
      marks.forEach(function(m){ctx.strokeStyle='rgba(200,60,40,'+(1-(t-m.t)/500)+')';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(m.x-9,m.y-9);ctx.lineTo(m.x+9,m.y+9);ctx.moveTo(m.x+9,m.y-9);ctx.lineTo(m.x-9,m.y+9);ctx.stroke();});
      pops=pops.filter(function(p){return t-p.t<900;});
      pops.forEach(function(p){var k=(t-p.t)/900; ctx.save(); ctx.globalAlpha=1-k; ctx.font='bold 28px sans-serif'; ctx.textAlign='center'; ctx.lineWidth=5; ctx.strokeStyle='#fff'; ctx.fillStyle=p.c; ctx.strokeText(p.s,p.x,p.y-k*40); ctx.fillText(p.s,p.x,p.y-k*40); ctx.restore();});
      requestAnimationFrame(frame);
    }

    // 60秒チャレンジ:いまさがす羊を、空の所にいつも出しておく(色が変わるたびに、ぽんと大きくなる)
    function drawChip(t){
      var im=IMG[nextColor+'_idle'], k=Math.max(0,1-(performance.now()-chipAt)/380), sc=VS*(1+0.35*k);
      var w=330*sc, h=92*sc, x=W/2-w/2, y=12;
      ctx.save(); ctx.globalAlpha=0.94; ctx.fillStyle='#fff'; ctx.strokeStyle=HEX[nextColor]; ctx.lineWidth=5*sc;
      ctx.beginPath(); var r=18*sc; ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.globalAlpha=1;
      if(ok(im)){var ih=78*sc, iw=ih*im.naturalWidth/im.naturalHeight; ctx.drawImage(im,x+10*sc,y+(h-ih)/2,iw,ih);}
      else{ctx.fillStyle=HEX[nextColor]; ctx.beginPath(); ctx.arc(x+46*sc,y+h/2,26*sc,0,Math.PI*2); ctx.fill();}
      ctx.fillStyle='#1F3550'; ctx.font='bold '+Math.round(24*sc)+'px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle';
      var tx=rbPlain(XX.nextR), mx=w-104*sc; if(ctx.measureText(tx).width>mx) ctx.font='bold '+Math.round(24*sc*mx/ctx.measureText(tx).width)+'px sans-serif';
      ctx.fillText(tx,x+96*sc,y+h/2);
      ctx.restore();
    }
    function rushScene(){
      var last=nextColor; do{nextColor=pick(COLORS);}while(nextColor===last);
      scene=makeScene(rushCount); marks=[]; foundAt=0; start=performance.now(); lastBleat=performance.now()-2600; sway=0;
      chipAt=performance.now(); rEl.textContent='🐑 × '+rushCount;
    }
    function startRush(){
      if(window.kTrack) kTrack('game/sheep/start','mode:rush');
      if(board) board.hide();
      rushCount=0; rushBells=0; combo=0; maxCombo=0; lastSec=-1; pops=[]; nextColor=null;
      rushScene(); playing=true; over.hidden=true; lamp={x:W/2,y:H*0.72}; bgmStep=0; bgmNext=0;
      // はじめの1匹は、ふだを見る間(0.8秒)時計を止めておく
      deadline=performance.now()+RUSH_MS+800; rushHold=performance.now()+300;
      cv.style.touchAction='manipulation'; ac();
    }
    function rushFound(){
      var now=performance.now(), tg=scene.target, b=sheepBox(tg);
      rushCount++; combo++; if(combo>maxCombo) maxCombo=combo;
      tg.jump=now; foundAt=now; sndFound(); rEl.textContent='🐑 × '+rushCount;
      if(combo>=3) pops.push({x:Math.min(W-150,Math.max(150,tg.x)),y:tg.y-b.h-34,s:f(rbPlain(XX.comboR),{n:combo}),c:'#E8A317',t:now});
      if(rushCount>=RUSH_CAP){rushEnd(); return;}
      // 見つけたあとの0.75秒は時計を止め、つぎの場面に変える
      var hold=750; deadline+=hold; rushHold=now+hold;
      setTimeout(function(){ if(mode==='rush'&&playing) rushScene(); },450);
    }
    function rushEnd(){
      playing=false; round=1; foundAt=0; tEl.innerHTML='⏱ '+rbHtml(f(T.sec,{s:'0.0'})); tEl.style.color='';
      if(window.kTrack) kTrack('game/sheep/end','mode:rush');
      sndBell();
      var isBest=rushCount>0&&(!best||rushCount>best); if(isBest){try{localStorage.setItem(bestKey(),String(rushCount));}catch(err){} showBest();}
      shepImg.src=BASE+'img/sheep/sh_care.webp'; shepImg.style.display='block';
      title.innerHTML=rbHtml(XX.upR+(isBest?' '+T.newBest:''));
      resultEl.innerHTML='<span style="font-size:1.7rem;letter-spacing:.02em;color:#1F3550">🐑 × '+rushCount+'</span>';
      msg.hidden=false;
      msg.innerHTML=rbHtml(XX.gotR)+' ・ '+rbHtml(f(XX.maxR,{n:maxCombo}))+'<br>'+rbHtml(T.finalMsg);
      card.style.display='none'; btn.innerHTML=rbHtml(T.again); b100.style.display='none'; bR.style.display='none';
      if(board&&rushCount>0) board.offer(rushCount);
      over.hidden=false; over.style.display='';
    }

    /* ---- 進行 ---- */
    function starsFor(sec){var k=mode==='100'?2:1; return sec<5*k?3:sec<10*k?2:1;}
    function starStr(n){return '★★★'.slice(0,n)+'☆☆☆'.slice(0,3-n);}
    function setMode(m){
      mode=m; ROUNDS=m==='rush'?1:stages().length; showBest();
      if(board) board.setMode(m==='normal'?'':m,m==='rush'?rbKanji(XX.bR):m==='100'?rbKanji(XX.b100):m==='flock'?rbKanji(XX.bS):'');
    }
    function startRound(){
      if(round===0&&window.kTrack) kTrack('game/sheep/start', 'mode:' + mode);
      if(board&&round===0) board.hide();
      scene=makeScene(round); marks=[]; pops=[]; foundAt=0; playing=true; start=performance.now(); over.hidden=true; lastBleat=performance.now()-3000;
      lamp={x:W/2,y:H*0.72}; bgmStep=0; bgmNext=0; sway=0;
      cv.style.touchAction=scene.st.night?'none':'manipulation';
      rEl.innerHTML=rbHtml(f(T.round,{n:round+1,t:ROUNDS}));
      ac();
    }
    function endRound(){
      // 1ラウンド最低1秒(鈴のボーナスがあっても合計はラウンド数以上になり、ランキングの下限3秒にかからない)
      var sec=Math.max(1,(performance.now()-start)/1000); total+=sec; playing=false; round++;
      if(round>=ROUNDS&&window.kTrack) kTrack('game/sheep/end', 'mode:' + mode);
      var sN=starsFor(sec); starsGot+=sN; roundStars.push(sN);
      cv.style.touchAction='manipulation';
      scene.target.jump=performance.now(); foundAt=performance.now(); sndFound();
      tEl.innerHTML=rbHtml(f(T.sec,{s:total.toFixed(1)}));
      setTimeout(function(){
        foundAt=0;
        if(round<ROUNDS){
          title.innerHTML=rbHtml(f(T.found,{s:sec.toFixed(1)})); resultEl.textContent=starStr(sN);
          msg.innerHTML=''; msg.hidden=true; setTarget(round); card.style.display='flex'; btn.innerHTML=rbHtml(T.nextBtn); b100.style.display='none';
        } else {
          var isBest=!best||total<best; if(isBest){try{localStorage.setItem(bestKey(),String(total));}catch(err){} showBest();}
          shepImg.src=BASE+'img/sheep/sh_care.webp'; shepImg.style.display='block';
          var allF=mode==='100'?rbHtml(XX.b100)+' ':mode==='flock'?rbHtml(XX.bS)+' ':'';
          title.innerHTML=allF+rbHtml(f(T.allFound.replace(/5/,String(ROUNDS)),{s:total.toFixed(1)})+(isBest?T.newBest:''));
          resultEl.innerHTML='<span style="font-size:.95rem;letter-spacing:.02em">'+esc(roundStars.map(starStr).join(' '))+'</span>';
          msg.hidden=false;
          msg.innerHTML=rbHtml(f(XX.stars,{n:starsGot,t:ROUNDS*3}))+' ・ 🔔 '+rbHtml(f(XX.bells,{n:bellsGot,t:ROUNDS}))+'<br>'+rbHtml(T.finalMsg);
          card.style.display='none'; btn.innerHTML=rbHtml(T.again); b100.style.display='none';
          if(board) board.offer(total);
          rEl.innerHTML=rbHtml(f(T.round,{n:ROUNDS,t:ROUNDS}));
        }
        over.hidden=false; over.style.display='';
      },950);
    }
    function go(m){ if(round===0) sndStart();
      if(round>=ROUNDS){showIntro(); return;} // もう一度:まず、さがす羊とモードをえらぶ画面へ
      if(round===0&&m) setMode(m);
      shepImg.style.display='none'; msg.hidden=false; resultEl.textContent=''; b100.style.display='none'; bR.style.display='none';
      if(mode==='rush'){startRush(); return;}
      if(round===0) setTarget(0,true);
      startRound();
    }
    btn.addEventListener('click',function(){go(round===0?'normal':null);});
    b100.addEventListener('click',function(){go(small()?'flock':'100');});
    bR.addEventListener('click',function(){go('rush');});
    var hb=document.getElementById('g-hint');
    if(hb) hb.addEventListener('click',function(){ if(!playing) return; if(mode==='rush') deadline-=2000; else start-=2000; hintUntil=performance.now()+1500; });

    /* ---- 操作 ---- */
    function pos(e){var r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)*W/r.width, y:(e.clientY-r.top)*H/r.height, k:W/r.width};}
    var down=null;
    cv.addEventListener('pointermove',function(e){
      if(!playing||!scene||!scene.st.night) return;
      if(e.pointerType==='mouse'||down){var p=pos(e); lamp.x=p.x; lamp.y=p.y; if(down&&Math.hypot(p.x-down.x,p.y-down.y)>14*p.k) down.drag=true;}
    });
    cv.addEventListener('pointerdown',function(e){
      if(!playing) return;
      var p=pos(e); down={x:p.x,y:p.y,drag:false};
      if(scene.st.night){ e.preventDefault(); if(e.pointerType!=='mouse'){lamp.x=p.x; lamp.y=p.y; return;} }
      tap(p,e);
    });
    cv.addEventListener('pointerup',function(e){
      var d=down; down=null;
      if(!playing||!d||!scene.st.night||e.pointerType==='mouse'||d.drag) return;
      tap(pos(e),e);
    });
    cv.addEventListener('pointercancel',function(){down=null;});
    function tap(p,e){
      if(e.cancelable) e.preventDefault();
      var x=p.x, y=p.y, now=performance.now(), touch=e.pointerType==='touch', rush=mode==='rush';
      if(rush&&now<rushHold) return;
      var bl=scene.bell, bs=30*depth(bl.y)*VS;
      if(!bl.got&&Math.hypot(x-bl.x,y-(bl.y-bs/2))<bs*0.6+(touch?22:10)){bl.got=true; bellsGot++; sndBell(); if(rush){rushBells++; deadline=Math.min(now+RUSH_MS,deadline+3000); pops.push({x:bl.x,y:bl.y-bs,s:'🔔 +3',c:'#C88A00',t:now});} else {start+=2000; pops.push({x:bl.x,y:bl.y-bs,s:'🔔 −2',c:'#C88A00',t:now});} return;}
      var hit=null, hd=1e9, tol=(touch?(scene.st.hundred?8:16):6)*p.k;
      scene.sheep.forEach(function(sh){
        var b=sheepBox(sh), cx=sh.x, cy=sh.y-b.h*0.48, rx=b.w*0.46+tol, ry=b.h*0.46+tol;
        var nd=Math.pow((x-cx)/rx,2)+Math.pow((y-cy)/ry,2);
        if(nd<1&&nd<hd){hd=nd; hit=sh;}
      });
      if(hit&&hit.target){ if(rush) rushFound(); else endRound(); return;}
      var pr=scene.pred; // クマ・ライオンをタップしても減点しない
      if(!hit&&pr&&pr.on){var pw=180*depth(pr.y)*VS; if(Math.abs(x-pr.x)<pw*0.5&&y<pr.y&&y>pr.y-pw*0.7) return;}
      var pen=rush?'−2':'+1'; if(rush){deadline-=2000; combo=0;} else start-=1000; sndMiss();
      if(hit){hit.say=now+1100; hit.wait=Math.max(hit.wait,40); hit.moving=false; sndBleat(hit.x/W*2-1,1.35); pops.push({x:x,y:y-10,s:pen,c:'#C83C28',t:now});}
      else {marks.push({x:x,y:y,t:now}); pops.push({x:x,y:y-16,s:pen,c:'#C83C28',t:now});}
    }

    scene=makeScene(0); scene.sheep.forEach(function(s){s.wait=1e9;}); requestAnimationFrame(frame);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
