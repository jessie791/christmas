// 聖誕交換禮物 — 資料存取 API（Netlify Function + Netlify Blobs）
import { getStore } from "@netlify/blobs";

const VALID = /^(people|wishes)\/n(0[1-9]|1[0-4])$|^meta\/draw$/;
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export default async (req) => {
  const store = getStore({ name: "gift-exchange", consistency: "strong" });

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const out = { people: {}, wishes: {}, draw: null };
    await Promise.all(
      blobs.map(async ({ key }) => {
        if (!VALID.test(key)) return;
        const v = await store.get(key, { type: "json" });
        if (v == null) return;
        if (key === "meta/draw") out.draw = v;
        else {
          const [col, id] = key.split("/");
          out[col][id] = v;
        }
      })
    );
    return json(out);
  }

  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "bad json" }, 400);
    }
    const { op, path, value } = body || {};
    if (!VALID.test(path || "")) return json({ error: "bad path" }, 400);
    if (op === "delete") {
      await store.delete(path);
      return json({ ok: true });
    }
    if (op === "set") {
      const text = JSON.stringify(value ?? null);
      if (text.length > 20000) return json({ error: "too large" }, 413);
      await store.setJSON(path, value);
      return json({ ok: true });
    }
    return json({ error: "bad op" }, 400);
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api" };
