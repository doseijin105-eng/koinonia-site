/* 最後の椅子 ― story/common.js  全話に共通の決まりごと
   ・K.EPS  各話の題と時刻(表示用)
   ・K.EP[n] = { A:会議の場面, B:別の席と言い直し, recap:自分の判断, views:ほかの人の視点 }(各 ep*.js が入れる)
   ・席を替わる K.toSeat / K.backSeat
   登場する教会・人物・行事は、すべて架空です */
'use strict';
(function () {
  const K = window.K, A = K.art;
  K.EPS = [null,
    { n: 1, t: 'その「大丈夫」は、誰のため？', k: '奉仕の同意と、聴くこと', left: '合宿まで あと8週', clock: '16:48', read: 'マルコの福音書 10章35〜45節' },
    { n: 2, t: '答えを言うまでの七秒', k: '聖書を開く会の司会', left: 'あと7週', clock: '16:20', read: 'ルカの福音書 24章13〜35節' },
    { n: 3, t: 'そのアイデア、誰のもの？', k: '成功と、ほめられたい心', left: 'あと6週', clock: '16:35', read: 'コリント人への手紙第一 3章1〜9節' },
    { n: 4, t: '祈祷課題の送信ボタン', k: '打ち明け話と、力の使い方', left: 'あと5週', clock: '21:10', read: 'ペテロの手紙第一 5章1〜4節', heavy: '個人的な打ち明け話の扱いと、威圧を受けている人の話が出てきます。' },
    { n: 5, t: '休んだら誰がやる？', k: '奉仕と限界、家族', left: 'あと4週', clock: '23:05', read: '出エジプト記 18章13〜27節、マルコの福音書 6章30〜34節' },
    { n: 6, t: '残った一万円', k: 'お金と公平、説明する責任', left: 'あと3週', clock: '16:30', read: '使徒の働き 6章1〜7節' },
    { n: 7, t: '先生、それは違います', k: '指摘されること、謝ること', left: 'あと2週', clock: '17:02', read: 'ガラテヤ人への手紙 2章11〜14節、コリント人への手紙第二 7章8〜11節', heavy: '自分の言葉が人を傷つけた場面と、謝罪を扱います。' },
    { n: 8, t: 'あなたのいない45分', k: '次の世代に委ねる', left: '合宿当日', clock: '13:13', read: 'テモテへの手紙第二 2章1〜2節、エペソ人への手紙 4章11〜16節' }];
  K.EP = [];
  K.MOTIVES = [
    ['fast', '早く終わらせたかった'], ['liked', 'きらわれたくなかった'], ['good', 'よい責任者に見られたかった'], ['guard', '相手を守りたかった'],
    ['event', '合宿を成功させたかった'], ['self', '自分でやったほうが早いと思った'], ['honest', '神さまの前に正直でいたかった'], ['dunno', 'よくわからないまま選んだ']];
  const nm = w => (A.cast[w] || {}).name || w;

  /* 席を替わる:同じ部屋を、その人の席の側から見る */
  K.toSeat = async function (who, patch, note) {
    await K.banner(`席を替わる ― ${nm(who)}の席<small>${note || 'この人に見えたこと、聞こえたことだけ。'}</small>`, 'seat', 2000);
    K._bgm = K.audio.cur; K.audio.bgm('seat'); K.audio.se('chair');
    const seat = (K.roomO.seats || {})[who];
    K.roomO = Object.assign({}, K.roomO, { rot: A.rotOf(seat), me: who, hot: null }, patch || {});
    K.scene(A.church(K.roomO), 'seat');
    K._hud = Object.assign({}, K.hudO); K.hud({ title: nm(who) + 'の席から' });
  };
  K.backSeat = async function (patch) {
    await K.banner('自分の席にもどる', '', 1100);
    K.audio.bgm(K._bgm || 'room'); K.audio.se('chair');
    K.roomO = Object.assign({}, K.roomO, { rot: 0, me: null, hot: null }, patch || {});
    K.scene(A.church(K.roomO), '');
    if (K._hud) K.hud(K._hud);
  };
  /* 向こうの席から聞こえる「あなた」の声 */
  K.far = t => K.voice('あなたの声', t);
  /* その話の机の上(毎回どこかで増えるバナナつき) */
  K.BANANA = [null, [4.75, 2.55, 0.72, 1], [1.9, 0.16, 0.8, 2], [0.16, 2.9, 0.76, 3], [2.0, 2.72, 0.73, 1], [1.9, 2.0, 0.73, 2], [3.05, 3.3, 0.9, 3], [6.72, 4.35, 1.0, 4], null];   // 4・5話は家の机の上
  K.bananaSpot = function (n, body) {
    const b = K.BANANA[n]; if (!b) return null;
    return { id: 'banana', hidden: true, label: 'バナナ', title: '差し入れのバナナ', x: b[0], y: b[1], z: b[2], body, se: 'pop', onSee() { K.S.banana[n] = 1; } };
  };
  K.baseProps = () => [{ t: 'papers', x: 3.25, y: 3.0 }, { t: 'minutes', x: 2.55, y: 2.75 }, { t: 'cup', x: 2.9, y: 2.5 }, { t: 'cup', x: 4.15, y: 2.55, c: '#7a5236' }, { t: 'cup', x: 2.2, y: 3.1 }, { t: 'cup', x: 3.7, y: 3.45 }, { t: 'dripper', x: 4.55, y: 2.75 }, { t: 'phone', x: 3.95, y: 3.5 }];
})();
