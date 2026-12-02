// Attaches the FM brochure's transparent colour cut-outs to the published Chery vehicles (the site hides vehicles with no cut-out).
//   node --env-file=.env.local _tools/attach-chery-cutouts.mjs --publish
import * as prismic from "@prismicio/client";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const repo = JSON.parse(fs.readFileSync("prismic.config.json", "utf8")).repositoryName;
if (repo !== "xcgt84rk") throw new Error("Wrong repository: " + repo);
const FM = "https://images.prismic.io/fmmotors/";
// uid -> colour name -> FM cut-out (transparent PNG)
const CUTOUTS = {
  "chery-tiggo-4-pro": { "Glacier White": "uYYiKDbiXNr-7gTp_tiggo-4-white.png" },
  "chery-tiggo-7-pro": { White: "XYrbw5q_H-vfwg7N_tiggo-7-white.png", Black: "2bhYAzkGH67ULRcM_tiggo-7-black.png" },
};

const client = prismic.createClient(repo);
const writeClient = prismic.createWriteClient(repo, { writeToken: process.env.PRISMIC_WRITE_TOKEN });
const migration = prismic.createMigration();

for (const [uid, byColour] of Object.entries(CUTOUTS)) {
  const doc = await client.getByUID("vehicle", uid);
  const colour_options = await Promise.all(doc.data.colour_options.map(async (c) => {
    const file = byColour[c.colour_name];
    if (!file) return c;
    const res = await fetch(FM + file);
    if (!res.ok) throw new Error(`${file}: ${res.status}`);
    const png = await sharp(Buffer.from(await res.arrayBuffer())).trim().png().toBuffer(); // crop to the car so it fills the frame
    return { ...c, image: migration.createAsset(png, path.basename(file), { alt: `${doc.data.model_name} in ${c.colour_name}` }) };
  }));
  migration.updateDocument({ ...doc, data: { ...doc.data, colour_options } }, `Chery ${doc.data.model_name}`);
  console.log(uid, colour_options.map((c) => `${c.colour_name}:${c.image?.id || c.image?.url ? "img" : "-"}`).join(" "));
}
await writeClient.migrate(migration, { reporter: (e) => e.type === "end" && console.log(e.data) });
if (process.argv.includes("--publish")) console.log(await writeClient.publishMigrationRelease());
