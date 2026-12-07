// 羊飼いの旅 〜ダビデとひつじの冒険〜「みんなのランキング」(ぼうけんポイント:全7章それぞれの自己ベストの合計)
// 1つの章のポイント = ★×1000 + 鈴×100 + 羊の元気(平均)×10 + 隠れ子羊500 + はやく着いたボーナス(最大480)。
// 「やさしい」で出したポイントは7割になります(ゲームの画面側で計算)。
import { getStore } from "../_lib/store.js";

const NS = 7;          // 章の数
const CH_MAX = 6800;   // 1つの章で出せるのは 3000+1800+1000+500+480 = 6780 まで
const KEEP = 300;
const HDR = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HDR });
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, "").trim().slice(0, n);
const cmp = (a, b) => b.score - a.score || a.created_at.localeCompare(b.created_at);

export const onRequest = async ctx => {
  const req = ctx.request;
  const store = getStore(ctx.env, "shepherd-ranking");

  if (req.method === "GET") {
    const rows = (await store.get("b:pts", { type: "json" })) || [];
    return json(rows.slice(0, 100));
  }

  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "body" }, 400); }
    const name = clean(b && b.name, 12);
    const ch = Array.isArray(b && b.ch) ? b.ch.map(v => Math.round(Number(v))) : null;
    const stars = Math.round(Number(b && b.stars));
    // 章ごとのポイントが7つそろっていて、どれも出せる範囲か。★は全部で21こまで
    if (!name || !ch || ch.length !== NS || !ch.every(v => Number.isFinite(v) && v >= 0 && v <= CH_MAX)) return json({ error: "invalid" }, 400);
    if (!Number.isFinite(stars) || stars < 1 || stars > NS * 3) return json({ error: "invalid" }, 400);
    const score = ch.reduce((a, v) => a + v, 0);
    const cleared = ch.filter(v => v > 0).length;
    // クリアした章には★が1つ以上ある。★1つで700ポイント(やさしい)以上になる
    if (score < 1 || stars < cleared || stars > cleared * 3 || score < stars * 700) return json({ error: "invalid" }, 400);

    const ip = req.headers.get("cf-connecting-ip") || "unknown";
    const rlKey = "rl:" + ip.replace(/[^0-9a-fA-F:.]/g, "");
    const last = await store.get(rlKey, { type: "json" });
    const now = Date.now();
    if (last && now - last.t < 3000) return json({ error: "slow down" }, 429);
    await store.setJSON(rlKey, { t: now });

    const key = "b:pts";
    const rows = (await store.get(key, { type: "json" })) || [];
    const i = rows.findIndex(r => r.name === name);
    if (i >= 0) {
      if (rows[i].score >= score) return json({ ok: true, improved: false, rank: i + 1 });
      rows.splice(i, 1);
    }
    rows.push({ name, score, stars, cleared, created_at: new Date(now).toISOString() });
    rows.sort(cmp);
    const kept = rows.slice(0, KEEP);
    await store.setJSON(key, kept);
    return json({ ok: true, improved: true, rank: kept.findIndex(r => r.name === name) + 1 });
  }

  return json({ error: "method" }, 405);
};
