// Reads the public Last.fm library page and returns the most recent tracks as JSON.
// No API key needed. Usage: /api/recent?user=skiesgg
const parseRecent = require("./parse.js");

module.exports = async (req, res) => {
  const q = (req.query && req.query.user) || "";
  const user = /^[A-Za-z0-9_-]{2,15}$/.test(q) ? q : "skiesgg";
  try {
    const r = await fetch(`https://www.last.fm/user/${user}/library`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; skies-bio/1.0)", "Accept-Language": "en-US,en;q=0.9" }
    });
    if (!r.ok) throw new Error("lastfm " + r.status);
    const tracks = parseRecent(await r.text(), 21);
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.status(200).json({ user, tracks });
  } catch (e) {
    res.status(502).json({ error: "couldn't reach last.fm", tracks: [] });
  }
};
