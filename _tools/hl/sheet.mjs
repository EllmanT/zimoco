// Contact sheet of Commons candidates so they can be eyeballed before use.
//   node _tools/hl/sheet.mjs out.jpg "File:A.jpg" "File:B.jpg" ...
import sharp from "sharp";
import { api, get } from "./net.mjs";
const [out, ...titles] = process.argv.slice(2);
const d = await api({ action: "query", titles: titles.join("|"), prop: "imageinfo", iiprop: "url|size", iiurlwidth: "640" });
const byTitle = {};
for (const p of Object.values(d.query.pages)) byTitle[p.title] = p.imageinfo?.[0];
const norm = Object.fromEntries((d.query.normalized ?? []).map((n) => [n.from, n.to]));
const tiles = [];
for (const [n, t] of titles.entries()) {
  const i = byTitle[norm[t] ?? t]; if (!i) { console.log("missing", t); continue; }
  const buf = await get(i.thumburl ?? i.url);
  const img = await sharp(buf).resize(480, 320, { fit: "contain", background: "#222" }).jpeg().toBuffer();
  const lab = Buffer.from(`<svg width="480" height="320"><rect x="0" y="0" width="46" height="34" fill="#d3202a"/><text x="8" y="26" font-size="26" fill="#fff" font-family="Arial" font-weight="700">${n + 1}</text></svg>`);
  tiles.push({ input: await sharp(img).composite([{ input: lab }]).jpeg().toBuffer(), left: (n % 3) * 484, top: Math.floor(n / 3) * 324 });
}
await sharp({ create: { width: 1448, height: Math.ceil(titles.length / 3) * 324, channels: 3, background: "#000" } }).composite(tiles).jpeg({ quality: 80 }).toFile(out);
console.log("ok", out);
