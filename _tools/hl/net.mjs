// Polite fetching for Wikimedia: generic client name, spacing between requests, retry with back-off.
export const UA = { "User-Agent": "ZimocoDemoImageTool/1.0 (dealer website demo)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
export async function get(url, kind = "buf", tries = 6) {
  for (let t = 0; t < tries; t++) {
    const wait = Math.max(0, last + 1500 - Date.now()); if (wait) await sleep(wait); last = Date.now();
    const r = await fetch(url, { headers: UA });
    if (r.status === 429 || r.status >= 500) { await sleep(4000 * (t + 1)); continue; }
    if (!r.ok) throw new Error(r.status + " " + url);
    if (kind === "json") { const txt = await r.text(); try { return JSON.parse(txt); } catch { await sleep(4000 * (t + 1)); continue; } }
    return Buffer.from(await r.arrayBuffer());
  }
  throw new Error("gave up: " + url);
}
export const api = (params) => get("https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ format: "json", ...params }), "json");
