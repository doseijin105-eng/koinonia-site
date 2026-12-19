// 「みんなのランキング」の共通部品:端末ごとに1人1行で自己ベストを残す。
//
// - 画面は端末の目印(id。localStorage の "koinonia-review-pid")を送る。サーバーはそれをハッシュにして pid として保存する(id そのものは残さない)。
// - 同じニックネームでも、端末がちがえば別の行になる(2026-12-13 新井さんの判断)。
// - 端末の目印がない昔の行は、同じニックネームの端末がその記録以上を出したとき、その端末の行として引き継ぐ。
//   こえなかったときは昔の行を残したまま、その端末の行を新しく作る。
// - 目印を送らない古い画面からの送信は、これまでどおりニックネームで、目印のない昔の行だけを相手にする。

export async function pidOf(id) {
  const s = String(id || "");
  if (s.length < 8 || s.length > 80) return "";
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("koinonia-rank:" + s));
  return [...new Uint8Array(h)].slice(0, 6).map(b => b.toString(16).padStart(2, "0")).join("");
}

// rows:今の行(よい順)。ent:新しい記録(name と created_at を含む)。pid:端末の目印のハッシュ(なければ "")。
// beats(a, b):a が b より よい記録なら true。sort:並べ方。keep:残す行数。
// 返り値:{ rows, improved, rank }。improved が false のときは rows を保存しなくてよい。
export function upsert(rows, ent, pid, beats, sort, keep) {
  const legacy = r => !r.pid && r.name === ent.name;
  const findMe = list => list.findIndex(r => (pid ? r.pid === pid : legacy(r)));
  const out = rows.slice();

  const i = findMe(out);
  if (i >= 0) {
    if (!beats(ent, out[i])) return { rows: out, improved: false, rank: i + 1 };
    out.splice(i, 1);
  }
  // 端末の行があってもなくても、新しい記録が昔の行に並んだ(こえた)ら、昔の行はこの端末の行として引き継ぐ。
  if (pid) {
    const j = out.findIndex(legacy);
    if (j >= 0 && !beats(out[j], ent)) out.splice(j, 1);
  }

  const row = pid ? { ...ent, pid } : { ...ent };
  out.push(row);
  out.sort(sort);
  const kept = out.slice(0, keep);
  return { rows: kept, improved: true, rank: kept.indexOf(row) + 1 };
}
