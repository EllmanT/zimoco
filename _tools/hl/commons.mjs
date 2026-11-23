// Wikimedia Commons helper (generic client name, no personal details).
//   node _tools/hl/commons.mjs search "Mercedes-Maybach GLS 600" [minWidth=1920]
//   node _tools/hl/commons.mjs get "File:Name.jpg" outfile.jpg [width=2400]
import fs from "node:fs";
const UA = { "User-Agent": "ZimocoDemoImageTool/1.0 (dealer website demo)" };
const API = "https://commons.wikimedia.org/w/api.php";
const strip = (s) => (s ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const [cmd, a, b, c] = process.argv.slice(2);
async function q(params) {
  const u = API + "?" + new URLSearchParams({ format: "json", origin: "*", ...params });
  return (await fetch(u, { headers: UA })).json();
}
if (cmd === "search") {
  const min = Number(b ?? 1920);
  const d = await q({ action: "query", generator: "search", gsrnamespace: "6", gsrlimit: "40", gsrsearch: a + " filetype:bitmap", prop: "imageinfo", iiprop: "url|size|extmetadata", iiextmetadatafilter: "LicenseShortName|Artist" });
  const pages = Object.values(d.query?.pages ?? {}).sort((x, y) => x.index - y.index);
  for (const p of pages) {
    const i = p.imageinfo?.[0]; if (!i || i.width < min) continue;
    console.log(`${p.title} | ${i.width}x${i.height} | ${strip(i.extmetadata?.LicenseShortName?.value)} | ${strip(i.extmetadata?.Artist?.value).slice(0, 40)}`);
  }
} else if (cmd === "get") {
  const w = Number(c ?? 2400);
  const d = await q({ action: "query", titles: a, prop: "imageinfo", iiprop: "url|size|extmetadata", iiurlwidth: String(w), iiextmetadatafilter: "LicenseShortName|Artist|LicenseUrl" });
  const i = Object.values(d.query.pages)[0].imageinfo[0];
  const url = i.width > w ? i.thumburl : i.url;
  const buf = Buffer.from(await (await fetch(url, { headers: UA })).arrayBuffer());
  fs.writeFileSync(b, buf);
  console.log(JSON.stringify({ title: a, source_url: "https://commons.wikimedia.org/wiki/" + encodeURIComponent(a.replace(/ /g, "_")), author: strip(i.extmetadata?.Artist?.value), license: strip(i.extmetadata?.LicenseShortName?.value), license_url: i.extmetadata?.LicenseUrl?.value, width: i.width, height: i.height, bytes: buf.length }));
}
