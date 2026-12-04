// Your 20 most recently played Spotify songs, as JSON for the site.
// Needs three Vercel environment variables: SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN
let cache = { token: "", exp: 0 };

async function accessToken() {
  if (cache.token && Date.now() < cache.exp) return cache.token;
  const clean = v => String(v || "").trim().replace(/^["']|["']$/g, "");
  const id = clean(process.env.SPOTIFY_CLIENT_ID), secret = clean(process.env.SPOTIFY_CLIENT_SECRET), refresh = clean(process.env.SPOTIFY_REFRESH_TOKEN);
  if (!id || !secret || !refresh) throw new Error("spotify not connected yet");
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: "Basic " + Buffer.from(id + ":" + secret).toString("base64") },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error("token refresh failed " + r.status);
  cache = { token: j.access_token, exp: Date.now() + ((j.expires_in || 3600) - 60) * 1000 };
  return cache.token;
}

module.exports = async (req, res) => {
  try {
    const t = await accessToken();
    const r = await fetch("https://api.spotify.com/v1/me/player/recently-played?limit=20", { headers: { Authorization: "Bearer " + t } });
    if (!r.ok) throw new Error("spotify " + r.status);
    const j = await r.json();
    const tracks = (j.items || []).filter(it => it && it.track).map(it => {
      const tr = it.track, imgs = (tr.album && tr.album.images) || [];
      return {
        song: tr.name,
        artist: (tr.artists || []).map(a => a.name).join(", "),
        album: tr.album ? tr.album.name : "",
        art: (imgs[1] || imgs[0] || {}).url || "",
        url: (tr.external_urls && tr.external_urls.spotify) || "",
        time: Date.parse(it.played_at) || 0,
        now: false
      };
    });
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");
    res.status(200).json({ tracks });
  } catch (e) {
    res.status(502).json({ error: String((e && e.message) || e).slice(0, 100), tracks: [] });
  }
};
