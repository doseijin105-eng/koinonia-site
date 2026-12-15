// ノアの箱舟パズル「みんなのランキング」(きょうのパズル。日ごとに分ける)
// 並べ方は、ヒントを使わずに解いた人が上、その中で早い順(2026-12-13 新井さんの判断)。
// 1端末1行で、その日の自己ベストだけ残す(functions/_lib/rank.js)。
import { getStore } from "../_lib/store.js";
import { pidOf, upsert } from "../_lib/rank.js";

const KEEP = 300;
const HDR = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HDR });
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, "").trim().slice(0, n);
const better = (a, b) => (a.hint ? 1 : 0) - (b.hint ? 1 : 0) || a.time - b.time;
const sort = (a, b) => better(a, b) || a.created_at.localeCompare(b.created_at);

// 日本時間の「きょう」から offset 日ずらした日付(YYYY-MM-DD)
const jstDay = (now, offset = 0) => new Date(now + 9 * 3600e3 + offset * 864e5).toISOString().slice(0, 10);
// 端末の日付で出題するので、日本時間のきのう・きょう・あしたの3日分だけ受け付ける(時差のある国の人も入れる)
const okDay = (d, now) => [-1, 0, 1].some(o => jstDay(now, o) === d);

export const onRequest = async ctx => {
  const req = ctx.request;
  const store = getStore(ctx.env, "noah-ranking");
  const url = new URL(req.url);
  const now = Date.now();

  if (req.method === "GET") {
    const day = url.searchParams.get("day") || jstDay(now);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return json({ error: "day" }, 400);
    const rows = (await store.get("d:" + day, { type: "json" })) || [];
    return json(rows.slice(0, 100));
  }

  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "body" }, 400); }
    const day = String(b && b.day);
    const name = clean(b && b.name, 12);
    const time = Math.round(Number(b && b.time));
    const hint = b && b.hint ? 1 : 0;
    // 動物を全部のせるのに数秒はかかる。1時間をこえる記録はのせない
    if (!okDay(day, now) || !name || !Number.isFinite(time) || time < 3 || time > 3600) return json({ error: "invalid" }, 400);

    const ip = req.headers.get("cf-connecting-ip") || "unknown";
    const rlKey = "rl:" + ip.replace(/[^0-9a-fA-F:.]/g, "");
    const last = await store.get(rlKey, { type: "json" });
    if (last && now - last.t < 3000) return json({ error: "slow down" }, 429);
    await store.setJSON(rlKey, { t: now });

    const key = "d:" + day;
    const rows = (await store.get(key, { type: "json" })) || [];
    const ent = { name, time, hint, created_at: new Date(now).toISOString() };
    const res = upsert(rows, ent, await pidOf(b && b.id), (x, y) => better(x, y) < 0, sort, KEEP);
    if (res.improved) await store.setJSON(key, res.rows);
    return json({ ok: true, improved: res.improved, rank: res.rank, day });
  }

  return json({ error: "method" }, 405);
};
