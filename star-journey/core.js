/* 星をたどって 〜博士たちの旅〜 ― ステージのデータと、道さがしの しくみ(画面なしで動く部分)
   地図の文字:S=出発(ラクダ) G=ゴール(ベツレヘムの家) *=星 c=雲にかくれる星 g=黄金 f=乳香 m=没薬
             P=エルサレムの宮殿(かならず通る) o=宮殿のあとで見える星 ~=砂あらしの場所 .=なにもない
   右が東、左が西。スマホをたてにすると、上が東・下が西になる。 */
(function (root) {
  'use strict';
  const LINK = 2.3;           // この長さ(マスの数)までの星どうしを線でつなげる
  const ITEM = { g: 1, f: 2, m: 4 };

  const STAGES = [
    { id: 1, name: '{東|ひがし}の{国|くに}で {星|ほし}を {見|み}た', ic: '🌟', ref: 'マタイの{福音書|ふくいんしょ} 2{章|しょう}1〜2{節|せつ}',
      map: ['.........',
            '..*...*..',
            'G...*...S',
            '..*...*..',
            '.........'] },
    { id: 2, name: '{黄金|おうごん}を もって', ic: '👑', ref: 'マタイの{福音書|ふくいんしょ} 2{章|しょう}11{節|せつ}', need: 1, cloud: true,
      map: ['.g...*...',
            '...*...*.',
            'G.*..c..S',
            '...*...*.',
            '.*...*...'] },
    { id: 3, name: 'すなあらしの さばく', ic: '🌪', ref: 'マタイの{福音書|ふくいんしょ} 2{章|しょう}1{節|せつ}', need: 2, storm: true,
      map: ['..*..*..*.',
            '.f..*~*...',
            'G..*.~..*S',
            '....*~*...',
            '..*..*..*.'] },
    { id: 4, name: 'エルサレムの {宮殿|きゅうでん}', ic: '🏰', ref: 'マタイの{福音書|ふくいんしょ} 2{章|しょう}3〜8{節|せつ}', palace: true,
      map: ['..o..*...',
            'o...P..*.',
            'G.o..*..S',
            'o...*..*.',
            '..o..*...'] },
    { id: 5, name: 'ふたたび {星|ほし}が', ic: '✨', ref: 'マタイの{福音書|ふくいんしょ} 2{章|しょう}9〜10{節|せつ}', need: 4, cloud: true, storm: true,
      map: ['.*..c..*..',
            '..*.*~*.*.',
            'G.c..~..*S',
            '.m.*.~*.*.',
            '..*..*..c.'] },
    { id: 6, name: 'ベツレヘムの {家|いえ}', ic: '🏠', ref: 'マタイの{福音書|ふくいんしょ} 2{章|しょう}9〜11{節|せつ}', cloud: true, storm: true,
      map: ['..*..*..c..',
            '*..c.~.*..*',
            '.*..*~*..*.',
            'G..*.~..*.S',
            '.*..c..*..*',
            '..*..*..*..'] },
  ];

  // 地図の文字から、星(node)と線(edge)をつくる
  function build(st) {
    const rows = st.map.length, cols = Math.max(...st.map.map(r => r.length));
    const nodes = [], storm = [];
    st.map.forEach((line, y) => [...line].forEach((ch, x) => {
      if (ch === '~') { storm.push([x, y]); return; }
      if (ch === '.' || ch === ' ') return;
      nodes.push({ i: nodes.length, x, y, t: ch, item: ITEM[ch] || 0 });
    }));
    const adj = nodes.map(() => []), edges = [];
    const segDist = (px, py, a, b) => {
      const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
      let t = ((px - a.x) * dx + (py - a.y) * dy) / L; t = Math.max(0, Math.min(1, t));
      return Math.hypot(a.x + t * dx - px, a.y + t * dy - py);
    };
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) > LINK) continue;
      // 間に ほかの星があるときは、つながない(その星を通って行く)
      if (nodes.some(n => n !== a && n !== b && segDist(n.x, n.y, a, b) < 0.4)) continue;
      const isStorm = storm.some(([sx, sy]) => segDist(sx, sy, a, b) < 0.62);
      const e = { a: i, b: j, storm: isStorm };
      edges.push(e); adj[i].push({ to: j, e }); adj[j].push({ to: i, e });
    }
    const start = nodes.find(n => n.t === 'S').i, goal = nodes.find(n => n.t === 'G').i;
    const palace = nodes.findIndex(n => n.t === 'P');
    return { st, rows, cols, nodes, edges, adj, storm, start, goal, palace, need: st.need || 0 };
  }

  // その星に 今いけるか(雲・砂あらしの時間は考えない)
  function canStep(g, path, got, pal, to) {
    if (path.includes(to)) return false;
    const n = g.nodes[to];
    if (n.t === 'o' && !pal) return false;
    if (to === g.goal && ((got & g.need) !== g.need || (g.palace >= 0 && !pal))) return false;
    return true;
  }

  // 今の道から、ゴールまでのいちばん短い道をさがす(同じ星は2回通れない)。見つからないときは null
  function solve(g, path, maxDepth) {
    path = path.slice();
    let got = 0, pal = g.palace < 0;
    path.forEach(i => { got |= g.nodes[i].item; if (i === g.palace) pal = true; });
    const limit = maxDepth || 30;
    let best = null;
    // 反復深化:浅い順にためす
    for (let d = 1; d <= limit && !best; d++) {
      const seen = new Map();
      const dfs = (cur, depth, got, pal, route) => {
        if (best) return;
        if (cur === g.goal) { best = route.slice(); return; }
        if (depth === d) return;
        // 同じ場所・同じ通った星で、もっと少ない歩数で来たことがあれば やめる
        let mask = 0; for (const i of route) mask |= 1 << i;
        const key = cur + ':' + mask;
        const prev = seen.get(key);
        if (prev !== undefined && prev <= depth) return;
        seen.set(key, depth);
        for (const { to } of g.adj[cur]) {
          if (!canStep(g, path.concat(route), got, pal, to)) continue;
          route.push(to);
          dfs(to, depth + 1, got | g.nodes[to].item, pal || to === g.palace, route);
          route.pop();
          if (best) return;
        }
      };
      dfs(path[path.length - 1], 0, got, pal, []);
    }
    return best; // つぎに たどる星の番号のならび
  }

  const api = { STAGES, LINK, ITEM, build, canStep, solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.STAR_CORE = api;
})(typeof window !== 'undefined' ? window : this);
