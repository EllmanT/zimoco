// Lists each on-site vehicle's highlight tiles: which have an image, and how many more are needed for 5.
//   node _tools/audit-highlights.mjs
import * as p from "@prismicio/client";
const SHOW = "mercedes-benz-a-class mercedes-benz-c-class mercedes-benz-cla mercedes-benz-e-class mercedes-benz-g-class mercedes-benz-gla mercedes-benz-glc mercedes-benz-glc-coupe mercedes-benz-gle mercedes-benz-gle-coupe mercedes-benz-gls mercedes-benz-gls-maybach mercedes-benz-v-class jeep-cherokee jeep-grand-cherokee jeep-wrangler chrysler-pacifica dodge-durango gwm-p300 gwm-tank-300 gwm-tank-500 haval-h6 haval-jolion mitsubishi-triton".split(" ");
const c = p.createClient("xcgt84rk");
const docs = (await c.dangerouslyGetAll()).filter((d) => d.type === "vehicle" && SHOW.includes(d.uid));
for (const uid of SHOW) {
  const d = docs.find((x) => x.uid === uid);
  const rows = d.data.highlights ?? [];
  const withImg = rows.filter((r) => r.image?.url).length;
  console.log(`\n${uid}  rows=${rows.length} images=${withImg} need=${Math.max(0, 5 - withImg)}  (${d.data.name ?? ""})`);
  rows.forEach((r, i) => console.log(`  ${i + 1}. ${r.image?.url ? `IMG ${r.image.dimensions?.width}x${r.image.dimensions?.height}` : "---"}  ${r.title} | ${(r.text ?? "").slice(0, 70)}`));
}
