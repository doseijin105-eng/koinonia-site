/* 帰り道の余白 — 灯りの町(v1.4.0)
   線路つなぎのあとに建物や木をひとつ選び、自分の町に置いていく。置き方で「町の出来事」が起こる。
   物語の進みぐあい・選択とは関係しない。数や点数は出さない。保存は K.S.town / K.S.gifts / K.S.neigh(端末の中だけ)。 */
(function(){
'use strict';
const el = K.el, img = f => K.art.url('img/' + f + '.webp');
/* [id, 名前, 大きさ, ひとこと, 種類] 種類: b=建物 g=木や道具 k=ほかのゲームから届くもの。並び順は合言葉の番号に使うので、途中に足したり入れかえたりしない(足すときは末尾へ) */
const IT = K.TOWN = [
  ['aka', '赤い屋根の家', 1, 'だれかが帰ると、二階の窓から先に灯りがつく。', 'b'], ['ao', '青い屋根の家', 1, '夜おそくまで、机の灯りがついている。', 'b'], ['pan', 'パン屋', 1, '朝いちばんの匂いは、始発の電車にも届くらしい。', 'b'], ['hon', '本屋', 1, '立ち読みの人のために、丸い椅子がひとつ置いてある。', 'b'],
  ['kyokai', '小さな教会', 1.1, '日曜の朝、扉が開いている。どなたでも、と札に書いてある。', 'b'], ['hana', '花屋', 1, '名前を知らない花の、名前を教えてくれる。', 'b'], ['eki', '駅', 1, '終電のあとも、時計だけは動いている。', 'b'], ['gakko', '学校', 1.05, '音楽室の窓が、ひとつだけ開いている。', 'b'],
  ['shokudo', '食堂', 1, '「今日の魚」の札が、まだ裏返っていない。', 'b'], ['sento', '銭湯', 1.05, '湯あがりの人が、風にあたっている。', 'b'], ['kanran', '観覧車', 1.3, 'てっぺんから、海が見えるという話だ。', 'b'], ['todai', '灯台', 1.3, '遠くの船にも、この町の夜が見えている。', 'b'],
  ['ki', '大きな木', 1.05, '夏になると、この下だけ少し涼しい。', 'g'], ['sakura', '桜', 1.05, '咲く日を、みんながなんとなく気にしている。', 'g'], ['kaede', '楓', 1.05, '一枚だけ、早く赤くなる葉がある。', 'g'], ['momi', 'もみの木', 1, '雪の日に、いちばん似合う木。', 'g'],
  ['gaito', '街灯', .95, '家まであと少し、の目じるし。', 'g'], ['bench', 'ベンチ', .5, 'ふたり座ると、ちょうどいい。', 'g'], ['hashi', '橋', .5, '渡りきるまでに、話がひとつ終わる長さ。', 'g'], ['neko', '塀の上の黒猫', .6, '呼ばれても、来るとはかぎらない。', 'g'],
  ['jitensha', '自転車', .5, 'かごに、買いもの袋がひとつ。', 'g'], ['post', 'ポスト', .55, '返事を急がない手紙も、ちゃんと運んでくれる。', 'g'], ['funsui', '噴水', .7, '水の音のそばだと、だまっていても平気だ。', 'g'], ['hanabatake', '花畑', .5, '種をまいた人の名前は、だれも知らない。', 'g'],
  ['usagi', 'うさぎの小屋', .75, '耳をすませて、町の音を聞いている。', 'k'], ['hakobune', '箱舟', 1, '丘の上に、大きな舟。動物たちの声がする。', 'k'], ['hoshi', '星の塔', 1.2, 'あの星をたどって、遠くまで旅をした人たちがいた。', 'k'], ['hitsuji', 'ひつじの囲い', .6, '迷子になっても、さがしに来てくれる人がいる。', 'k'],
  ['tosho', '本の図書館', .95, '大きな本をひらいた形の図書館。どの一冊にも、だれかが読んだあとがある。', 'k'], ['type', 'タイプライターの家', .9, '一文字ずつ、ことばが町に増えていく。', 'k'], ['hanabi', '花火の筒', .8, '音がおくれて届くくらい、遠くでも見える。', 'k'], ['shindai', '夜行の客車', .8, '忘れものがあれば、車掌さんがあずかってくれる。', 'k'],
  ['kujira', 'くじらの家', .95, '背中に家をのせて、川をのぼってきた。だれも、おどろかない。', 'k'], ['ichijiku', 'いちじく桑の木', 1.1, '登ると、通りのむこうまでよく見える。', 'k'], ['ishi', 'つみ石', .75, '川でひろった石。いちばん上のひとつは、なめらかで、よく飛びそうだ。', 'k'], ['isu', '東屋の椅子', 1, '屋根の下に、椅子がひとつ。あとから来る人のために、空けてある。', 'k']];
const BY = K.TOWNBY = Object.fromEntries(IT.map((x, i) => [x[0], { id: x[0], n: x[1], k: x[2], t: x[3], c: x[4], i }]));
/* 町の土台: 段々の丘。[横, 縦(見えている絵の中の割合), 建物の高さ(絵の幅に対して)] 奥から手前へ */
const PL = K.PLOTS = []; [[5, .300, .165, .02], [5, .390, .185, -.02], [4, .497, .225, 0], [4, .635, .27, .03], [3, .800, .32, -.04]].forEach(([n, y, h, off], r) => { for (let i = 0; i < n; i++) PL.push([(i + .5) / n * .94 + .03 + off * (r % 2 ? 1 : .6), y + ((i * 7 + r * 3) % 3 - 1) * .006, h, r]); });
const T0 = .14, TA = .8, IA = 884 / 1504;   // 絵のどこから見せるか・見えている所の縦横比・絵の縦横比
/* 町の出来事 [id, いるもの, 題, 文] */
const EV = K.TOWNEV = [
  ['pan-gakko', ['pan', 'gakko'], '放課後のパン屋', '学校がおわる時間になると、パン屋の前に列ができる。いちばん人気は、きのうの残りを使ったラスクらしい。'], ['neko-bench', ['neko', 'bench'], '先客', 'ときどき、猫が塀からおりて、ベンチのまんなかで寝ている。町の人は、だれも起こさない。'], ['hon-gaito', ['hon', 'gaito'], '待ちきれない人', '本屋を出てすぐの街灯の下で、買ったばかりの本を開いている人がいる。'],
  ['eki-jitensha', ['eki', 'jitensha'], '駅前の自転車', '朝とおなじ場所で、自転車が一台、帰りを待っている。'], ['sento-shokudo', ['sento', 'shokudo'], '湯あがり定食', '銭湯の帰りに食堂へ寄る人が多いので、「湯あがり定食」ができた。中身は、ふつうの焼き魚。'], ['post-ao', ['post', 'ao'], '手紙の家', '青い屋根の家から、毎週ひとり、ポストまで歩いていく人がいる。'],
  ['hana-kyokai', ['hana', 'kyokai'], '土曜の花', '土曜の夕方、花屋から教会へ、小さな花束がひとつ運ばれていく。だれに頼まれたのでもなく、ずっと続いている。'], ['sakura-bench', ['sakura', 'bench'], '花の下', '花びらの積もったベンチに、ふたり。どちらも、しばらく何も言わない。'], ['kanran-todai', ['kanran', 'todai'], '高いところどうし', '観覧車のてっぺんと、灯台のあかりが、一周に一度だけ同じ高さになる。'],
  ['hashi-funsui', ['hashi', 'funsui'], '水の道', '川から引いた水が、橋の下を通って、噴水になる。設計した人の自慢だった。'], ['ki-aka', ['ki', 'aka'], 'ブランコ', '赤い屋根の家の子が、大きな木にブランコをつけた。夜は風が乗っている。'], ['momi-kyokai', ['momi', 'kyokai'], '冬のしたく', 'もみの木に、だれかが小さな灯りを巻いた。教会の人も、パン屋の人も、自分ではないと言う。'],
  ['kaede-hon', ['kaede', 'hon'], 'しおり', '楓の葉を、本屋がしおりのかわりに配っている。赤いのから、なくなる。'], ['hanabatake-hana', ['hanabatake', 'hana'], '種の交換', '花屋の店先に「種、あります。種、ください」の箱が置いてある。'], ['usagi-hanabatake', ['usagi', 'hanabatake'], '食べあと', '花畑のはしが、少しだけ丸く食べられている。うさぎは、知らない顔をしている。'],
  ['hitsuji-neko', ['hitsuji', 'neko'], 'にらめっこ', 'ひつじと猫が、にらめっこをしている。先に寝たのは、ひつじ。'], ['hoshi-todai', ['hoshi', 'todai'], '灯りを消す夜', '星のきれいな夜、町の人が十分だけ家の灯りを消す。灯台だけは、休まずに回っている。'], ['shindai-eki', ['shindai', 'eki'], '夜行が着く', '時刻表にない列車が、朝の少し前に着く。降りる人は、みんな眠そうに笑っている。'],
  ['type-post', ['type', 'post'], '代筆屋', '「手紙、打ちます」の貼り紙。頼む人は、たいてい一行目で考えこむ。'], ['kujira-hashi', ['kujira', 'hashi'], '橋の下の大きな影', '橋の下を、大きな影が通った。見たのは、子どもがふたりと、釣りの人がひとり。'], ['tosho-gakko', ['tosho', 'gakko'], '貸し出しの列', '昼休みになると、学校から図書館まで、小さな列ができる。返す人と借りる人が、本の感想を言いあっている。'],
  ['hanabi-kanran', ['hanabi', 'kanran'], '特等席', '花火の夜、観覧車は、いちばんゆっくり回る。'], ['isu-shokudo', ['isu', 'shokudo'], 'あとから来る人', '東屋の椅子がひとつ、いつも空けてある。食堂の人が、毎朝ふいているらしい。「あとから来る人の席です」と言う。'], ['hakobune-ki', ['hakobune', 'ki'], '鳥の枝', '大きな木に、箱舟から飛んできた鳥がとまっている。口に、葉を一枚くわえて。'],
  ['ichijiku-aka', ['ichijiku', 'aka'], '木登りの人', 'いい年をした人が木に登っていた。わけを聞くと、「よく見たかったので」と笑った。'], ['ishi-hashi', ['ishi', 'hashi'], '水切り', '川で石を選ぶ子がいる。五つひろって、一つも投げずに帰った。']];

/* ほかのゲーム [贈りもの, ゲーム名, サイトの中の場所, 端末に残る記録の名前(前だけ合えばよい)] */
const GM = K.GAMES = [
  ['usagi', 'モフ博士のうさぎクイズ', 'usagi-quiz/', ['rq2-', 'exam-progress']], ['hakobune', 'ノアの箱舟パズル', 'noah-ark/', ['arkSave', 'arkUnlocked']], ['hoshi', '星をたどって', 'star-journey/', ['starjourney_save']], ['hitsuji', '羊飼いの旅', 'shepherd/', ['shepherd']], ['hitsuji', '迷子の羊をさがせ', 'play.html#game', ['koinonia-sheep-'], 'sheep'],
  ['tosho', '聖書クイズ', 'bible-quiz/', ['bible-quiz-']], ['type', 'みことばタイピングクエスト!', 'typing/', ['typingQuestSave']], ['kujira', 'ヨナと大きな魚', 'jonah/', ['koinonia-jonah']], ['ichijiku', '木の上の特等席', 'zacchaeus/', []], ['ishi', 'ダビデとゴリヤテ', 'goliath/', ['goliath5_']],
  ['hanabi', '花火まで、あと20秒。', 'hanabi/', ['hanabi20.']], ['shindai', '午前零時の忘れ物係', 'wasuremono/', ['shinonome_wasuremono']], ['shindai', '夜行列車と赤い糸', 'akaito/', ['yakou_akaito']], ['kujira', '背中の上の百年市', 'hyakunen/', ['hyakunen.']], ['isu', '最後の椅子', 'isu/', ['saigo-no-isu'], 'saigo-no-isu'],
  /* ここから下は、線路つなぎでも手に入る品が一つ届く */
  ['hashi', 'モーセと海の道', 'moses/', []], ['hanabatake', 'ルツと黄金の穂', 'ruth/', []], ['gaito', '夜明けの153', 'dawn153/', []], ['todai', 'エリコの城壁', 'jericho/', ['jericho_save']], ['shokudo', 'ヨセフの七つの倉', 'joseph/', ['joseph7-']],
  ['pan', '五つのパンと二匹の魚', 'five-loaves/', ['fiveloaves_save']], ['funsui', 'ギボリム', 'ichido800/', ['ichido800']], ['ao', '真夜中のうた', 'midnight-song/', ['mayonaka-no-uta']], ['sakura', '風を縫う', 'kaze/', ['kazenuu.']]];
const HOME = 'https://koinonia-nagoya.pages.dev/', onSite = () => /koinonia/.test(location.hostname) || !!K.T.site;
const T = () => { const s = K.S; const w = s.town = s.town || {}; w.at = w.at || {}; w.bag = w.bag || []; w.ev = w.ev || {}; w.nm = w.nm || ''; w.day = w.day || ''; s.gifts = s.gifts || {}; s.neigh = s.neigh || []; return s.town; };
K.townState = T;
/* 記録の「名前」があるかどうかだけを見る。中身(点数や回答)は読まない */
K.scanGames = function(){
  const has = new Set(); try { const ks = []; for (let i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i) || ''); GM.forEach(g => { if (g[3].some(p => ks.some(k => k.startsWith(p)))) has.add(g[0]); });
    const ps = JSON.parse(localStorage.getItem('koinonia.pass.v1') || 'null'); if (ps && ps.games) GM.forEach(g => { const id = g[4] || g[2].replace(/\W+$/, ''); if (Object.prototype.hasOwnProperty.call(ps.games, id)) has.add(g[0]); }); } catch(e){}
  return [...has];
};
/* 共通の「通行手形」。このゲームを開いたことだけを、同じ端末・同じサイトのほかのゲームが見られるように置く */
K.passWrite = function(off){
  if (!onSite()) return; try { const p = JSON.parse(localStorage.getItem('koinonia.pass.v1') || 'null') || { v: 1, games: {} }; p.games = p.games || {}; if (off || K.S.set.nosave) delete p.games.kaerimichi; else p.games.kaerimichi = 1; if (Object.keys(p.games).length) localStorage.setItem('koinonia.pass.v1', JSON.stringify(p)); else localStorage.removeItem('koinonia.pass.v1'); } catch(e){}
};
function gift(id){ const s = T(); if (K.S.gifts[id]) return false; K.S.gifts[id] = Date.now(); s.bag.push(id); K.save(); return true; }

/* ---------- 町の絵 ---------- */
/* 手前の絵の透けている所をたたいたときは、その奥に見えているものを選ぶ */
const px = {};
function solid(im, u, v){ const k = im.src.slice(-60); try { if (!px[k]){ const c = document.createElement('canvas'); c.width = 48; c.height = 48; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 48, 48); px[k] = x.getImageData(0, 0, 48, 48).data; } return px[k][(Math.min(47, Math.floor(v * 48)) * 48 + Math.min(47, Math.floor(u * 48))) * 4 + 3] > 60; } catch(e){ return true; } }
function hit(st, ev, own){
  if (!ev.detail) return own; const a = K.$$('.tnm', st).map(e => [e, e.querySelector('img').getBoundingClientRect()]).filter(([, r]) => ev.clientX >= r.left && ev.clientX < r.right && ev.clientY >= r.top && ev.clientY < r.bottom).sort((p, q) => q[0].style.zIndex - p[0].style.zIndex);
  const h = a.find(([e, r]) => solid(e.querySelector('img'), (ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height)); return h ? +h[0].dataset.p : own;
}
const have = at => new Set(Object.values(at));
function stage(at, o){
  o = o || {}; const st = el('div', { class: 'stage' + (o.hold ? ' hold' : ''), style: 'background-image:url(' + img('bg_hill') + ')' });
  st.append(el('i', { class: 'ttr', 'aria-hidden': 'true' })); for (let i = 0; i < 7; i++) st.append(el('i', { class: 'ff', 'aria-hidden': 'true', style: 'left:' + (8 + i * 13.3) + '%;top:' + (62 + (i * 17 % 31)) + '%;--d:' + (i * 1.3 % 5) + 's' }));
  PL.forEach((p, i) => {
    const id = at[i], b = id && BY[id]; if (!b && !o.hold) return;
    const css = 'left:' + p[0] * 100 + '%;top:' + p[1] * 100 + '%;z-index:' + (10 + p[3]) + ';';
    if (b){ const e = el(o.tap ? 'button' : 'div', { class: 'tnm' + (o.sel === i ? ' sel' : '') + (o.fresh === i ? ' pop' : ''), 'data-p': i, 'aria-label': o.tap ? b.n : null, style: css + '--th:' + p[2] * b.k * 100 + ';' }, el('img', { alt: '', src: img('tw_' + id) })); if (o.tap) e.addEventListener('click', ev => o.tap(hit(st, ev, i))); st.append(e); }
    else { const e = el('button', { class: 'plot', 'data-p': i, 'aria-label': '空いている場所', style: css + 'z-index:' + (30 + p[3]) }); e.addEventListener('click', () => o.tap(i)); st.append(e); }
  });
  return st;
}
/* 絵はがき用に、同じ町を canvas に描く。幅 w で、縦は w/.8 */
K.townPaint = async function(c, at, x, y, w){
  const need = ['bg_hill', ...new Set(Object.values(at).map(i => 'tw_' + i))], im = {}; await Promise.all(need.map(n => K.loadImg('img/' + n + '.webp').then(v => { im[n] = v; })));
  const h = w / TA, b = im.bg_hill, sh = b.naturalWidth / TA; c.drawImage(b, 0, b.naturalHeight * T0, b.naturalWidth, sh, x, y, w, h);
  PL.map((p, i) => [p, i]).sort((a, z) => a[0][3] - z[0][3]).forEach(([p, i]) => { const id = at[i]; if (!BY[id]) return; const m = im['tw_' + id], ih = p[2] * BY[id].k * w, iw = ih * m.naturalWidth / m.naturalHeight, g = c.createRadialGradient(x + p[0] * w, y + p[1] * h, 0, x + p[0] * w, y + p[1] * h, iw * .7); g.addColorStop(0, 'rgba(255,205,130,.22)'); g.addColorStop(1, 'rgba(255,205,130,0)'); c.fillStyle = g; c.fillRect(x + p[0] * w - iw, y + p[1] * h - iw, iw * 2, iw * 2); c.filter = 'brightness(.93)'; c.drawImage(m, x + p[0] * w - iw / 2, y + p[1] * h - ih * .96, iw, ih); c.filter = 'none'; });
};
K.loadImg = f => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ng(new Error('絵を読めませんでした')); i.src = K.art.url(f); });

/* ---------- 町の画面 ---------- */
let home = null;
K.town = function(from){
  if (from) home = from; K.audio.init(); K.audio.resume(); K.boxHide(true); K.art.scene('hill'); K.audio.bgm('town'); K.audio.amb('river');
  const t = T(); K.passWrite();
  const came = K.scanGames().filter(id => BY[id] && gift(id)); view({ came });
};
const leave = () => { K.audio.amb(null); K.audio.bgm('dusk'); K.art.scene('title'); (home || K.title)(); };
function newEvent(){ const t = T(), h = have(t.at), e = EV.find(x => !t.ev[x[0]] && x[1].every(k => h.has(k))); if (e){ t.ev[e[0]] = Date.now(); K.save(); } return e; }
function view(o){
  o = o || {}; const t = T(), pad = el('div', { class: 'pad townp' }), say = el('div', { class: 'tsay', 'aria-live': 'polite' }); K.backTo = leave;
  pad.append(...K.topBar(t.nm || '灯りの町', 'もどる')); const S = d => view(Object.assign({}, d));
  const put = i => {
    const id = o.hold, old = t.at[i]; if (o.from != null){ if (old) t.at[o.from] = old; else delete t.at[o.from]; } else { t.bag.splice(t.bag.indexOf(id), 1); if (old) t.bag.push(old); }
    t.at[i] = id; K.save(); K.audio.sfx('place'); const e = newEvent(); if (e) setTimeout(() => K.audio.sfx('soft'), 260); S({ fresh: i, ev: e, sel: e ? null : i });
  };
  const tap = i => { if (o.hold){ if (o.from === i) S({ sel: i }); else put(i); } else { K.audio.sfx(t.at[i] === 'neko' ? 'purr' : 'soft'); S({ sel: o.sel === i ? null : i }); } };
  pad.append(stage(t.at, { hold: o.hold, tap, sel: o.from != null ? o.from : o.sel, fresh: o.fresh }), say);
  const acts = el('div', { class: 'row tacts' }), b = (x, fn, main, d) => acts.append(el('button', { class: 'btn' + (main ? '' : ' ghost'), 'data-t': d || null, text: x, on: { click: () => { K.audio.sfx('tap'); fn(); } } })), sel = o.sel != null && BY[t.at[o.sel]];
  if (o.hold){ say.innerHTML = '<b>' + K.esc(BY[o.hold].n) + '</b>を、どこに置きますか。光っている場所か、入れかえたいものをたたいてください。'; b('やめる', () => S({}), 0, 'cancel'); }
  else if (o.ev){ say.innerHTML = '<small>町の出来事</small><b>' + K.esc(o.ev[2]) + '</b>' + K.esc(o.ev[3]); }
  else if (o.came && o.came.length){ say.innerHTML = '<small>ほかのゲームから</small>' + o.came.map(id => '<b>' + K.esc(BY[id].n) + '</b>').join('・') + 'が、この町に届きました。下の「しまってあるもの」から置けます。'; K.audio.sfx('chime'); }
  else if (sel){ say.innerHTML = '<b>' + K.esc(sel.n) + '</b>' + K.esc(sel.t); b('動かす', () => S({ hold: sel.id, from: o.sel }), 0, 'move'); b('しまう', () => { delete t.at[o.sel]; t.bag.push(sel.id); K.save(); S({}); }, 0, 'keep'); }
  else say.textContent = !Object.keys(t.at).length ? (t.bag.length ? '下の「しまってあるもの」をたたくと、町に置けます。' : 'まだ何もない丘です。線路をつないで、灯りをひとつ、持って帰りましょう。') : ['川の音がする。', 'どの窓も、ちがう夕飯の匂いがする。', '遠くで、電車が鉄橋を渡った。', '今夜は、風がやわらかい。'][new Date().getMinutes() % 4];
  if (acts.childNodes.length) pad.append(acts);
  if (!o.hold && t.bag.length){ const w = el('div', { class: 'chips rstrip bag' }), cnt = {}; t.bag.forEach(i => { cnt[i] = (cnt[i] || 0) + 1; }); Object.keys(cnt).filter(i => BY[i]).forEach(id => w.append(el('button', { class: 'bgi', 'data-b': id, on: { click: () => { K.audio.sfx('tap'); S({ hold: id }); K.$('#screen').scrollTop = 0; } } }, el('img', { alt: '', src: img('tw_' + id) }), el('span', { text: BY[id].n + (cnt[id] > 1 ? '×' + cnt[id] : '') })))); pad.append(el('div', { class: 'lbl', text: 'しまってあるもの' }), w); }
  if (!o.hold){
    const dy = K.railDaily(), done = t.day === K.today(), go = (z, sd, x) => K.rail(z, sd, Object.assign({ back: () => S({}), done: reward }, x));
    pad.append(el('h2', { class: 'sec', text: '線路をつなぐ' }), el('p', { class: 'note', text: 'つなぐたびに線路の形がかわります。つなぎ終えると、町に置くものを一つえらべます。' }),
      el('button', { class: 'btn wide', 'data-r': 'day', text: done ? '今日の線路（もう一度）' : '今日の線路', on: { click: () => { K.audio.sfx('door'); go(dy[0], dy[1], { title: '今日の線路', daily: true }); } } }),
      el('div', { class: 'g3' }, K.RAILSZ.map((z, i) => el('button', { class: 'btn ghost', 'data-r': i, on: { click: () => { K.audio.sfx('door'); go(i, 1 + Math.floor(Math.random() * 99999)); } } }, el('span', { text: z[0] }), el('small', { text: z[1] + '×' + z[2] })))),
      el('div', { class: 'nmr' }, K.el('input', { class: 'nm', id: 'rno', type: 'text', maxlength: 60, placeholder: '番号で遊ぶ（例 2-00123）', 'aria-label': '線路の番号' }), el('button', { class: 'btn ghost', 'data-r': 'no', text: 'ひらく', on: { click: () => { const q = K.railParse(K.$('#rno').value); if (!q){ K.audio.sfx('no'); K.toast('「2-00123」のような番号を入れてください'); return; } K.audio.sfx('door'); go(q[0], q[1]); } } })));
    const g2 = el('div', { class: 'g2' }); pad.append(el('h2', { class: 'sec', text: '町のこと' }), g2);
    [['絵はがき', () => K.postcard(() => S({})), 'card'], ['合言葉', () => K.pwd(() => S({})), 'pwd'], ['となり町', () => K.neighbors(() => S({})), 'neigh'], ['町の出来事', events, 'ev'], ['ほかのゲーム', transfer, 'games'], ['町の名前', naming, 'name']].forEach(([n, fn, d]) => g2.append(el('button', { class: 'btn ghost', 'data-t': d, text: n, on: { click: () => { K.audio.sfx('page'); fn(); } } })));
  }
  const old = K.$('#screen .townp') ? K.$('#screen').scrollTop : 0; K.screen(pad, true); if (o.sel != null || o.hold || o.fresh != null) K.$('#screen').scrollTop = o.hold && o.from == null ? 0 : old;
}
/* つなぎ終えたあと、三つから一つ */
function reward(opt){
  const t = T(), own = new Set([...Object.values(t.at), ...t.bag]), all = IT.filter(x => x[4] !== 'k').map(x => x[0]), sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = sh(sh(all.filter(i => !own.has(i))).slice(0, 2).concat(sh(all))).filter((x, i, a) => a.indexOf(x) === i), nw = pick.filter(i => !own.has(i)).slice(0, 2), three = sh(nw.concat(pick.filter(i => !nw.includes(i))).slice(0, 3));
  if (opt && opt.daily) t.day = K.today(); K.save();
  const pad = el('div', { class: 'pad' }); K.backTo = () => view({}); pad.append(...K.topBar('町へ、ひとつ', '選ばずに町へ'), el('p', { text: '灯りのついた町から、ひとつだけ持って帰れます。' }));
  const g = el('div', { class: 'rw' }); three.forEach(id => g.append(el('button', { class: 'rwi', 'data-w': id, on: { click: () => { t.bag.push(id); K.save(); K.audio.sfx('chime'); view({ hold: id }); } } }, el('img', { alt: '', src: img('tw_' + id) }), el('div', {}, el('b', { text: BY[id].n }), el('span', { text: BY[id].t }))))); pad.append(g); K.screen(pad, true);
}
function events(){
  const t = T(), pad = el('div', { class: 'pad' }); K.backTo = () => view({}); pad.append(...K.topBar('町の出来事', '町へ'), el('p', { class: 'note', text: '町に置いたものの組み合わせで、小さな出来事が起こります。集めなくても、困ることはありません。' }));
  EV.filter(e => t.ev[e[0]]).forEach(e => pad.append(el('div', { class: 'evc' }, el('div', { class: 'evi' }, e[1].map(i => el('img', { alt: '', src: img('tw_' + i) }))), el('div', {}, el('b', { text: e[2] }), el('p', { text: e[3] })))));
  if (!Object.keys(t.ev).length) pad.append(el('p', { text: 'まだ、しずかな町です。' })); const h = new Set([...Object.values(t.at), ...t.bag]), nx = EV.find(e => !t.ev[e[0]] && e[1].some(k => h.has(k)) && e[1].every(k => BY[k].c !== 'k' || h.has(k)));
  if (nx){ const a = nx[1].find(k => h.has(k)); pad.append(el('p', { class: 'note', text: '町のうわさ：「' + BY[a].n + '」のそばで、何か起こりそうだ。' })); } K.screen(pad, true);
}
function transfer(){
  const pad = el('div', { class: 'pad' }); K.backTo = () => view({}); T(); const site = onSite(), found = new Set(K.scanGames());
  pad.append(...K.topBar('乗り換え案内', '町へ'), el('p', { text: 'ほかのゲームで遊ぶと、そのゲームにちなんだものが、この町に届きます。' }), el('p', { class: 'note', text: (site ? '同じ端末で遊んだゲームは、町を開いたときに自動で見つかります。' : '今の置き場所からは、ほかのゲームの記録を見つけられません。遊んだゲームの「遊びました」を押してください。') + '見るのは「遊んだことがあるかどうか」だけで、点数や答えは読みません。' }));
  GM.forEach(g => { const it = BY[g[0]], got = K.S.gifts[g[0]], url = g[2] ? (site ? '../' : HOME) + g[2] : '';
    pad.append(el('div', { class: 'gmr' + (got ? ' got' : ''), 'data-g': g[1] }, el('img', { alt: '', src: img('tw_' + g[0]) }), el('div', {}, el('b', { text: g[1] }), el('span', { class: 'note', text: got ? it.n + 'が届いています' : '届くもの：' + it.n }),
      el('div', { class: 'row' }, url ? el('a', { class: 'btn ghost', href: url, target: '_blank', rel: 'noopener', text: '遊びに行く' }) : null, got ? null : el('button', { class: 'btn ghost', 'data-got': g[0], text: '遊びました', on: { click: () => { if (gift(g[0])) K.audio.sfx('chime'); transferTo(g[1]); } } }))))); });
  K.screen(pad, true);
}
function transferTo(n){ const y = K.$('#screen').scrollTop; transfer(); K.$('#screen').scrollTop = y; K.toast('町に届きました'); }
function naming(){
  const t = T(), pad = el('div', { class: 'pad' }); K.backTo = () => view({}); const inp = el('input', { class: 'nm', id: 'tnm', type: 'text', maxlength: 10, placeholder: '灯りの町', value: t.nm, 'aria-label': '町の名前' }), A = ['みずうみ', '灯', 'こがらし', 'ゆうなぎ', 'わすれな', '坂の上', 'ひだまり', '七つ星', '川ばた', '雨あがり'], B = ['町', '村', '通り', 'ヶ丘', '台'];
  // 英語のときの「おまかせ」は、10文字に入る英語の町の名前にする
  if (window.KI18N && KI18N.lang === 'en') { A.splice(0, 10, 'Lake', 'Lamp', 'Moon', 'Star', 'Sun', 'Hill', 'River', 'Rain', 'Clover', 'Wind'); B.splice(0, 5, 'dale', 'ford', 'port', 'side', 'wood'); }
  pad.append(...K.topBar('町の名前', '町へ'), el('p', { class: 'note', text: '絵はがきと合言葉にのります。自分や人の本名、学校名は使わないでください。' }), el('div', { class: 'nmr' }, inp, el('button', { class: 'btn ghost', text: 'おまかせ', on: { click: () => { const r = a => a[Math.floor(Math.random() * a.length)]; inp.value = r(A) + r(B); K.audio.sfx('pen'); } } })), el('div', { class: 'row' }, el('button', { class: 'btn', text: 'これにする', on: { click: () => { t.nm = inp.value.trim().slice(0, 10); K.save(); K.audio.sfx('stamp'); view({}); } } }))); K.screen(pad, true);
}
/* となり町から見る */
K.neighbors = function(back){
  T(); const pad = el('div', { class: 'pad' }), ns = K.S.neigh; K.backTo = back; pad.append(...K.topBar('となり町', '町へ'), el('p', { class: 'note', text: '友だちの合言葉を読みこむと、その町がここに並びます（八つまで）。' }), el('div', { class: 'row' }, el('button', { class: 'btn', text: '合言葉を読みこむ', on: { click: () => K.pwd(() => K.neighbors(back), true) } })));
  if (!ns.length) pad.append(el('p', { text: 'まだ、となり町はありません。' }));
  ns.forEach((v, i) => pad.append(el('h2', { class: 'sec', text: v.nm || '名前のない町' }), stage(v.at), v.st ? el('p', { class: 'note', text: '空には「' + v.st.name + '」が見えるそうです。' }) : null, el('div', { class: 'row' }, el('button', { class: 'btn ghost', text: 'この町をはずす', on: { click: async () => { if (await K.card({ title: 'この町をはずしますか', body: ['合言葉があれば、また読みこめます。'], btns: [{ t: 'やめる', v: 0 }, { t: 'はずす', v: 1, ghost: true }] })){ ns.splice(i, 1); K.save(); K.neighbors(back); } } } }))));
  K.screen(pad, true);
};
K.townStage = stage; K.townView = view; K.townGift = gift;
})();
