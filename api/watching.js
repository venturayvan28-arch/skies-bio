// Sets or clears the "now watching" status (from /watch) in your Lanyard KV store.
// Your Lanyard key is sent from your phone each time and is never stored on the server.
const DISCORD_ID = "1508347464938291210";

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ ok: false, error: "POST only" }); return; }
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const key = String(b.key || "").trim();
  if (!key) { res.status(401).json({ ok: false, error: "missing Lanyard key" }); return; }
  const url = `https://api.lanyard.rest/v1/users/${DISCORD_ID}/kv/watching`;
  try {
    let r;
    if (b.action === "stop") {
      r = await fetch(url, { method: "DELETE", headers: { Authorization: key } });
    } else {
      const title = String(b.title || "").trim().slice(0, 80);
      if (!title) { res.status(400).json({ ok: false, error: "type a title first" }); return; }
      const episode = String(b.episode || "").trim().slice(0, 60);
      const hours = Math.min(Math.max(Number(b.hours) || 3, 0.5), 12);
      const now = Date.now();
      const value = JSON.stringify({ t: title, e: episode, s: now, x: now + hours * 3600e3 });
      r = await fetch(url, { method: "PUT", headers: { Authorization: key, "Content-Type": "text/plain" }, body: value });
    }
    const text = await r.text();
    res.status(r.ok ? 200 : r.status).json({ ok: r.ok, error: r.ok ? undefined : (r.status === 401 ? "wrong Lanyard key" : text.slice(0, 160)) });
  } catch (e) {
    res.status(502).json({ ok: false, error: "couldn't reach Lanyard" });
  }
};
