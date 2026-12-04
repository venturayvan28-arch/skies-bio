// Step 1 of connecting Spotify: sends you to Spotify to approve "read my recently played songs".
const REDIRECT = "https://skies-bio.vercel.app/api/spotify-callback";
module.exports = (req, res) => {
  const id = String(process.env.SPOTIFY_CLIENT_ID || "").trim();
  if (!id) { res.status(500).send("SPOTIFY_CLIENT_ID is not set in Vercel yet."); return; }
  const q = new URLSearchParams({ client_id: id, response_type: "code", redirect_uri: REDIRECT, scope: "user-read-recently-played", show_dialog: "true" });
  res.writeHead(302, { Location: "https://accounts.spotify.com/authorize?" + q.toString() });
  res.end();
};
