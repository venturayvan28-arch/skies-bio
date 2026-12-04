function parseRecent(html, limit) {
  const dec = s => String(s || "").replace(/&amp;/g, "&").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const chunks = html.split(/<tr\s+class="\s*chartlist-row/).slice(1);
  const out = [];
  for (const c of chunks) {
    const row = c.split("</tr>")[0];
    const head = row.slice(0, row.indexOf('"'));
    const pick = re => { const m = row.match(re); return m ? dec(m[1]).trim() : ""; };
    const song = pick(/class="\s*chartlist-name\s*"[\s\S]*?<a[^>]*\stitle="([^"]*)"/);
    const artist = pick(/class="\s*chartlist-artist\s*"[\s\S]*?<a[^>]*\stitle="([^"]*)"/);
    if (!song) continue;
    const imgTag = (row.match(/class="\s*chartlist-image\s*"[\s\S]*?(<img[^>]*>)/) || [])[1] || "";
    let art = (imgTag.match(/\ssrc="([^"]*)"/) || [])[1] || "";
    const album = dec((imgTag.match(/\salt="([^"]*)"/) || [])[1] || "");
    if (art.includes("2a96cbd8b46e442fc41c2b86b821562f")) art = "";
    art = art.replace("/i/u/64s/", "/i/u/300x300/");
    const tsM = row.match(/class="\s*chartlist-timestamp[\s\S]*?<span([^>]*)>([\s\S]*?)<\/span>/);
    const tsTitle = tsM ? dec((tsM[1].match(/title="([^"]*)"/) || [])[1] || "") : "";
    const agoText = tsM ? dec(tsM[2].replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim() : "";
    const now = /now-scrobbling/.test(head) || /scrobbling now/i.test(agoText);
    let time = 0;
    const d = tsTitle.match(/(\d{1,2}) (\w{3}) (\d{4}), (\d{1,2}):(\d{2})(am|pm)/i);
    if (d && MON[d[2]] !== undefined) {
      let h = +d[4] % 12; if (d[6].toLowerCase() === "pm") h += 12;
      time = Date.UTC(+d[3], MON[d[2]], +d[1], h, +d[5]);
    }
    out.push({ song, artist, album, art, time, agoText, now });
    if (out.length >= limit) break;
  }
  return out;
}
if (typeof module !== "undefined") module.exports = parseRecent;
