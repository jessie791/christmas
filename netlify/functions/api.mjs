// 聖誕交換禮物 — 資料存取 API（Netlify Function + Netlify Blobs）
import { getStore } from "@netlify/blobs";

const VALID = /^(people|wishes)\/n(0[1-9]|1[0-4])$|^meta\/draw$/;
const PIN = /^\d{4}$/;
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
          const { pin, ...rest } = v; // 不把 PIN 傳給瀏覽器
          out[col][id] = rest;
        }
      })
    );
    return json(out);
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    const { op, path, value, pin } = body || {};
    if (!VALID.test(path || "")) return json({ error: "bad path" }, 400);

    const [col, id] = path.split("/");
    const owner = col === "people" || col === "wishes" ? await store.get("people/" + id, { type: "json" }) : null;

    if (op === "check") {
      if (col !== "people") return json({ error: "bad op" }, 400);
      if (owner && !owner.pin) return json({ ok: true }); // 改版前填的資料沒有 PIN，第一次輸入的 PIN 就成為它的 PIN
      return owner?.pin && owner.pin === pin ? json({ ok: true }) : json({ error: "wrong pin" }, 403);
    }

    if (op === "delete") {
      if (path !== "meta/draw") return json({ error: "not allowed" }, 403);
      await store.delete(path);
      return json({ ok: true });
    }

    if (op === "set") {
      if (JSON.stringify(value ?? null).length > 20000) return json({ error: "too large" }, 413);
      if (col === "people") {
        if (!PIN.test(value?.pin || "")) return json({ error: "pin required" }, 400);
        if (owner?.pin && owner.pin !== value.pin) return json({ error: "wrong pin" }, 403);
        await store.setJSON(path, value);
      } else if (col === "wishes") {
        if (!owner) return json({ error: "register first" }, 403);
        if (owner.pin !== value?.pin) return json({ error: "wrong pin" }, 403);
        const { pin: _, ...rest } = value;
        await store.setJSON(path, rest);
      } else {
        await store.setJSON(path, value);
      }
      return json({ ok: true });
    }
    return json({ error: "bad op" }, 400);
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api" };
