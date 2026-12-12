// Cloudflare Pages 用の保存先(D1)。名前つきの入れ物(store)に、キーごとに JSON を出し入れする小さな部品です。
// Pages の「Settings > Bindings」で、D1 データベースを変数名 DB でつないでください(手順は docs/Cloudflare引っ越し手順.md の 3)。
// 表は最初のアクセスで自動的に作ります。1行 = 1つの保存データ(JSON)。
let ready = null;

async function init(db) {
  if (!ready) {
    ready = db
      .prepare("CREATE TABLE IF NOT EXISTS kv (store TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (store, key))")
      .run()
      .catch(e => { ready = null; throw e; });
  }
  return ready;
}

export function getStore(env, name) {
  const db = env && env.DB;
  if (!db) throw new Error("D1 binding DB is not set");
  return {
    async get(key) {
      await init(db);
      const v = await db.prepare("SELECT value FROM kv WHERE store = ?1 AND key = ?2").bind(name, key).first("value");
      if (v == null) return null;
      try { return JSON.parse(v); } catch { return null; }
    },
    async getMany(keys) {
      if (!keys.length) return {};
      await init(db);
      const placeholders = keys.map(() => "?").join(", ");
      const { results } = await db.prepare(
        "SELECT key, value FROM kv WHERE store = ? AND key IN (" + placeholders + ")"
      ).bind(name, ...keys).all();
      const values = {};
      for (const row of results) {
        try { values[row.key] = JSON.parse(row.value); } catch { values[row.key] = null; }
      }
      return values;
    },
    async setJSON(key, data) {
      await init(db);
      await db
        .prepare("INSERT INTO kv (store, key, value) VALUES (?1, ?2, ?3) ON CONFLICT (store, key) DO UPDATE SET value = excluded.value")
        .bind(name, key, JSON.stringify(data))
        .run();
    },
  };
}
