// ゲームひろば「みんなの感想」(星1〜5と、ひとこと感想)。Cloudflare D1 に保存
// GET  /api/reviews            → ゲームごとの平均と件数 { game: { avg, count } }
// GET  /api/reviews?game=xxx   → { avg, count, items: 新しい順 30 件 }
// POST /api/reviews            → { game, pid, name, stars, text, tags } 1人1ゲーム1件(書き直すと上書き)
// DELETE /api/reviews?game=xxx&id=yyy  ヘッダー x-admin-key が環境変数 REVIEWS_ADMIN_KEY と同じときだけ消せる
import { getStore } from "../_lib/store.js";

const GAMES = new Set(["moses", "typing", "bible-quiz", "usagi-quiz", "elah", "goliath", "shepherd", "ichido800", "sheep", "news", "star-journey", "noah-ark", "five-loaves", "jericho", "joseph", "zacchaeus", "midnight-song", "hanabi", "wasuremono", "akaito", "dawn153", "ruth", "kaze", "hyakunen", "hitoyasumi", "osusowake", "jonah", "arano", "sagashite", "yane", "arashi", "utsuwa", "emmaus", "kishibe", "kumo", "yohaku", "yohaku4", "isu", "hitsujikai", "shokutaku", "amaoto", "shippo", "hoshimeguri"]);
const TAGS = new Set(["たのしい", "むずかしい", "やさしい", "絵がすき", "音楽がすき", "聖書がわかった", "また遊びたい", "家族と遊んだ"]);
const KEEP = 200;
const HDR = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: HDR });
const strip = s => String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, "").replace(/\s+/g, " ").trim();
const cleanName = s => strip(s).slice(0, 12);
// 連絡先やリンク、乱暴なことばは載せない
const BAD = /(https?:|www\.|\.com|\.jp|\.net|@|[0-9０-９]{6,}|line\s*id|死ね|殺す|ころす|きもい|キモい|うざい|バカ|アホ|クソ)/i;

const summary = rows => {
  const count = rows.length;
  const totalStars = rows.reduce((total, row) => total + row.stars, 0);
  const avg = count ? Math.round(totalStars * 10 / count) / 10 : 0;
  return { avg, count, totalStars };
};
const pub = r => ({ id: r.id, name: r.name, stars: r.stars, text: r.text, tags: r.tags, at: r.at });

export const onRequest = async ctx => {
  const req = ctx.request;
  const store = getStore(ctx.env, "game-reviews");
  const url = new URL(req.url);

  if (req.method === "GET") {
    const game = url.searchParams.get("game");
    if (!game) {
      const out = {};
      const records = await store.getMany(Array.from(GAMES, g => "r:" + g));
      for (const g of GAMES) out[g] = summary(records["r:" + g] || []);
      return json(out);
    }
    if (!GAMES.has(game)) return json({ error: "game" }, 400);
    const rows = (await store.get("r:" + game, { type: "json" })) || [];
    const distribution = [0, 0, 0, 0, 0, 0];
    for (const row of rows) distribution[row.stars]++;
    return json({ ...summary(rows), distribution, items: rows.slice(0, 30).map(pub) });
  }

  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "body" }, 400); }
    const game = b && b.game;
    const pid = strip(b && b.pid).replace(/[^0-9a-zA-Z-]/g, "").slice(0, 80);
    const name = cleanName(b && b.name);
    const stars = Math.round(Number(b && b.stars));
    const text = strip(b && b.text).slice(0, 120);
    const tags = Array.isArray(b && b.tags) ? [...new Set(b.tags.filter(t => TAGS.has(t)))].slice(0, 4) : [];
    if (!GAMES.has(game) || pid.length < 8 || !name || !Number.isInteger(stars) || stars < 1 || stars > 5) return json({ error: "invalid" }, 400);
    if (BAD.test(name) || BAD.test(text)) return json({ error: "words" }, 400);

    // 同じ所からの連続送信をふせぐ(10秒に1回)
    const ip = req.headers.get("cf-connecting-ip") || "unknown";
    const rlKey = "rl:" + ip.replace(/[^0-9a-fA-F:.]/g, "");
    const last = await store.get(rlKey, { type: "json" });
    const now = Date.now();
    if (last && now - last.t < 10000) return json({ error: "slow down" }, 429);
    await store.setJSON(rlKey, { t: now });

    const key = "r:" + game;
    const rows = ((await store.get(key, { type: "json" })) || []).filter(r => r.pid !== pid);
    const id = now.toString(36) + Math.random().toString(36).slice(2, 6);
    rows.unshift({ id, pid, name, stars, text, tags, at: new Date(now).toISOString() });
    const kept = rows.slice(0, KEEP);
    await store.setJSON(key, kept);
    return json({ ok: true, ...summary(kept) });
  }

  if (req.method === "DELETE") {
    const admin = ctx.env.REVIEWS_ADMIN_KEY;
    if (!admin || req.headers.get("x-admin-key") !== admin) return json({ error: "forbidden" }, 403);
    const game = url.searchParams.get("game"), id = url.searchParams.get("id");
    if (!GAMES.has(game) || !id) return json({ error: "invalid" }, 400);
    const key = "r:" + game;
    const rows = ((await store.get(key, { type: "json" })) || []).filter(r => r.id !== id);
    await store.setJSON(key, rows);
    return json({ ok: true, count: rows.length });
  }

  return json({ error: "method" }, 405);
};
