// Step 2: Spotify sends you back here; this shows the long-lasting key to paste into Vercel as SPOTIFY_REFRESH_TOKEN.
const REDIRECT = "https://skies-bio.vercel.app/api/spotify-callback";
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const page = body => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>spotify connected</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070c22;color:#eef6ff;font:16px/1.5 system-ui,sans-serif;padding:20px}main{max-width:560px}textarea{width:100%;height:120px;background:#0f1a3d;color:#9fdcff;border:1px solid #2a3b70;border-radius:12px;padding:12px;font:13px monospace}button{margin-top:10px;padding:12px 18px;border:0;border-radius:12px;background:#1ed760;color:#04110a;font-weight:600;font-size:16px;cursor:pointer}</style></head><body><main>${body}</main></body></html>`;

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  const code = req.query && req.query.code;
  if (!code) { res.status(400).send(page(`<h1>No code from Spotify</h1><p>${esc(req.query && req.query.error)}</p>`)); return; }
  const clean = v => String(v || "").trim().replace(/^["']|["']$/g, "");
  const id = clean(process.env.SPOTIFY_CLIENT_ID), secret = clean(process.env.SPOTIFY_CLIENT_SECRET);
  if (!id || !secret) { res.status(500).send(page("<h1>Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET in Vercel</h1>")); return; }
  try {
    const r = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: "Basic " + Buffer.from(id + ":" + secret).toString("base64") },
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT })
    });
    const j = await r.json();
    if (!r.ok || !j.refresh_token) throw new Error(j.error_description || j.error || ("status " + r.status));
    res.status(200).send(page(`<h1>Spotify connected</h1><p>Copy this key and paste it into Vercel as <b>SPOTIFY_REFRESH_TOKEN</b>. Don't share it with anyone.</p>
<textarea id="t" readonly>${esc(j.refresh_token)}</textarea><button onclick="navigator.clipboard.writeText(document.getElementById('t').value).then(()=>this.textContent='Copied')">Copy key</button>`));
  } catch (e) {
    res.status(500).send(page(`<h1>Spotify said no</h1><p>${esc(e.message)}</p>`));
  }
};
