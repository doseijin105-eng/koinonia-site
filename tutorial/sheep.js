/* れんしゅうの中身。書き方は docs/games/tutorial.md */
KTutorial({
 "name": "{迷子|まいご}の{羊|ひつじ}をさがせ",
 "lead": "スカーフの {色|いろ}を てがかりに、1ぴきを さがそう。",
 "c": "#2F7A4B",
 "b": "linear-gradient(#C9E9F5,#9CCB7C)",
 "steps": [
  {
   "k": "tap",
   "t": "おなじ {羊|ひつじ}を さがす",
   "d": "さがすのは {赤|あか}い スカーフの {羊|ひつじ}。ほかの {羊|ひつじ}は タップしないでね。",
   "items": [
    "/img/sheep/sheep_teal_idle.webp",
    "/img/sheep/sheep_yellow_idle.webp",
    "/img/sheep/sheep_red_idle.webp"
   ],
   "no": [
    0,
    1
   ],
   "ng": "ちがうよ〜。{赤|あか}い スカーフだよ"
  }
 ],
 "tips": [
  "ちがう {羊|ひつじ}を タップすると、{時間|じかん}が 1びょう ふえるよ。",
  "「メェ〜」と なくのは、さがしている {羊|ひつじ}だけ。",
  "{金|きん}の {鈴|すず}を みつけると、2びょう へるよ。"
 ]
});
