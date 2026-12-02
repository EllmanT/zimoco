// Builds data/catalog/chery.json (Chery Tiggo 4 Pro, Tiggo 7 Pro, Tiggo Cross, Tiggo 8 Pro Max) for load-catalog.mjs.
// Models and images come from the FM Motors / Asia Mobility brochure repo (fmmotors); every spec, variant and price was
// re-checked against Chery South Africa and SA dealer/press listings (see source_urls), because the brochure data was
// thin or wrong (e.g. it gave the Tiggo 7 Pro a 1.6 TGDI AWD, and the Tiggo Cross and 8 Pro Max had no variants).
//   node _tools/build-chery.mjs
import fs from "node:fs";

const SA = "https://www.chery.co.za";
const est = (rand) => Math.round(((rand / 18) * 1.2) / 500) * 500; // SA list incl VAT / 18, +20% import/duty/margin, nearest $500
const FM = "https://images.prismic.io/fmmotors/";
const WARRANTY = "Chery South Africa quotes a 5-year/150,000 km vehicle warranty and a 10-year/1,000,000 km engine warranty. Ask Zimoco which cover applies to a vehicle supplied in Zimbabwe.";

// variants: [id, name, rand, blurb, engine, fuel, kw, nm, gearbox, drive, l100, seats, length, safety]
const mkVariants = (rows) => rows.map(([variant_id, name, rand, blurb, engine, fuel, power_kw, torque_nm, transmission, drive, economy_l100, seats, length_mm, safety]) => ({
  variant_id, name, from_price_usd: est(rand), blurb, engine, fuel, power_kw, torque_nm, transmission, drive, economy_l100,
  seats, payload_kg: null, towing_kg: null, length_mm, safety, _rand: rand,
}));

// Group variants that share a value into one spec row (variant_ids "" when it applies to all).
function rowsBy(vs, section, label, get, key = false) {
  const groups = new Map();
  for (const v of vs) {
    const val = get(v);
    if (val === null || val === undefined || val === "") continue;
    groups.set(val, [...(groups.get(val) ?? []), v.variant_id]);
  }
  return [...groups].map(([value, idsArr]) => ({ variant_ids: idsArr.length === vs.length ? "" : idsArr.join(","), section, label, value, key_figure: key }));
}
const specRows = (vs, extra) => [
  ...rowsBy(vs, "Performance", "Power", (v) => v.power_kw && `${v.power_kw} kW`, true),
  ...rowsBy(vs, "Performance", "Torque", (v) => v.torque_nm && `${v.torque_nm} Nm`, true),
  ...rowsBy(vs, "Efficiency", "Fuel consumption (claimed)", (v) => v.economy_l100 && `${v.economy_l100.toFixed(1)} L/100 km`, true),
  ...rowsBy(vs, "Engine", "Engine", (v) => v.engine),
  ...rowsBy(vs, "Transmission", "Gearbox", (v) => v.transmission),
  ...rowsBy(vs, "Transmission", "Drive", (v) => v.drive),
  ...rowsBy(vs, "Dimensions", "Seats", (v) => v.seats && String(v.seats)),
  ...extra,
].map((r) => ({ ...r }));
const strip = (vs) => vs.map(({ _rand, ...v }) => v);
const offers = (name) => [
  { variant_ids: "", type: "Finance", title: `Finance the ${name}`, text: `Ask Zimoco about finance for the ${name}, and which deposit and term would suit your budget.`, cta_label: "Enquire now" },
  { variant_ids: "", type: "Trade-in", title: "Trade in your current vehicle", text: `Tell Zimoco what you drive now and we will advise whether it can go towards a ${name}.`, cta_label: "Enquire now" },
];
const basis = (vs, extra = "") => `Chery SA list prices incl VAT (${vs.map((v) => "R" + v._rand.toLocaleString("en-ZA").replace(/\s/g, ",")).join(" / ")}) / 18 + 20% import/duty/margin, rounded to $500; ESTIMATE.${extra}`;
const base = (vs) => Math.min(...vs.map((v) => v.from_price_usd));
const mk = (o) => ({ featured: false, ...o });

// ---------------------------------------------------------------- Tiggo 4 Pro
const t4 = (() => {
  const SAFE = "Airbags, tyre-pressure monitoring and electronic parking brake with auto hold";
  const variants = mkVariants([
    ["1.5-lit-mt", "1.5 LiT 5MT", 269900, "Entry Tiggo 4 Pro with a manual gearbox", "1.5L petrol", "Petrol", 83, 138, "5-speed manual", "FWD", null, 5, 4318, SAFE],
    ["1.5-lit-cvt", "1.5 LiT CVT", 299900, "Entry trim with a CVT automatic", "1.5L petrol", "Petrol", 83, 138, "CVT automatic", "FWD", 6.8, 5, 4318, SAFE],
    ["1.5-comfort-cvt", "1.5 Comfort CVT", 355900, "More equipment on the same 1.5 petrol", "1.5L petrol", "Petrol", 84, 138, "CVT automatic", "FWD", null, 5, 4318, SAFE],
    ["1.5t-elite-cvt", "1.5T Elite CVT", 386900, "Turbo petrol with 108 kW", "1.5L turbo petrol", "Petrol", 108, 210, "CVT automatic", "FWD", null, 5, 4318, SAFE],
  ]);
  const dims = [
    { variant_ids: "", section: "Dimensions", label: "Length", value: "4,318 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Width", value: "1,831 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Height", value: "1,662 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Wheelbase", value: "2,610 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Ground clearance", value: "180 mm", key_figure: false },
    { variant_ids: "", section: "Capacities", label: "Boot", value: "340 L to 1,100 L with seats folded", key_figure: false },
    { variant_ids: "", section: "Safety", label: "Standard safety", value: SAFE, key_figure: false },
  ];
  return mk({
    model_name: "Tiggo 4 Pro", uid: "chery-tiggo-4-pro", category: "SUV",
    tagline: "Compact SUV with manual, CVT and turbo choices",
    summary: "The Tiggo 4 Pro is Chery's compact five-seat SUV, with a 1.5 petrol or a 1.5 turbo, front-wheel drive and a manual or CVT gearbox.",
    short_description: "The Tiggo 4 Pro is a compact front-wheel-drive SUV that sits at the affordable end of the Chery range. Buyers choose a 1.5-litre petrol with 83 kW or a 1.5 turbo with 108 kW, and a five-speed manual or a CVT automatic, in trims from LiT to Elite.",
    long_description: [
      "The Tiggo 4 Pro is a small SUV that keeps things simple. It seats five, is 4,318 mm long and has a 340-litre boot that grows to 1,100 litres with the rear seats folded, so it copes with a weekly shop or a weekend away.",
      "### Engines and gearboxes",
      "The naturally aspirated 1.5-litre makes 83 kW and 138 Nm and is offered with a five-speed manual or a CVT. The Elite adds a turbocharged 1.5 with 108 kW and 210 Nm, which is the better choice if you carry a full car or drive out of town often.",
      "### What you get",
      "- 10.25-inch touchscreen and 7-inch digital driver display",
      "- Electronic parking brake with auto hold",
      "- Choice of LiT, Comfort and Elite trims",
      "### Buying through Zimoco",
      "Zimoco can source the trim you want as a duty-paid import. Prices shown are indicative estimates built from South African list prices, so confirm the exact specification and a current quote before you commit.",
    ],
    meta_title: "Chery Tiggo 4 Pro | Zimoco", meta_description: "Chery Tiggo 4 Pro compact SUV: 1.5 petrol or 1.5 turbo, manual or CVT. Ask Zimoco for a duty-paid quote.",
    base_price_usd: base(variants), price_basis: basis(variants, " Trim prices vary slightly between SA dealers."),
    source_urls: [`${SA}/models/tiggo-4-pro`, "https://www.evonline.co.za/new-car/model/tiggo-4-pro/", "https://thorpchery.co.za/new-vehicles/tiggo-4-pro/", "https://www.group1chery.co.za/chery-tiggo-cross-vs-tiggo-4-pro/"],
    variants: strip(variants),
    colours: [{ colour_name: "Glacier White", hex: "#f2f3f1", variant_ids: "" }],
    highlights: [
      { variant_ids: "", title: "Manual, CVT or turbo", text: "Pick a five-speed manual or CVT, or step up to the 108 kW turbo." },
      { variant_ids: "", title: "Two-screen cabin", text: "A 10.25-inch touchscreen and a 7-inch digital instrument display." },
      { variant_ids: "", title: "Easy-parking size", text: "At 4,318 mm it is short enough for tight parking and city streets." },
      { variant_ids: "", title: "Real boot space", text: "340 litres, or 1,100 litres with the rear seats folded." },
      { variant_ids: "", title: "Long engine cover", text: "Chery South Africa quotes a 10-year/1,000,000 km engine warranty." },
    ],
    equipment: [
      { variant_ids: "", category: "Multimedia", title: "10.25-inch touchscreen", text: "Central touch display for media and vehicle settings." },
      { variant_ids: "", category: "Multimedia", title: "7-inch digital cluster", text: "Digital instrument display ahead of the driver." },
      { variant_ids: "", category: "Comfort", title: "Multifunction steering wheel", text: "Audio and driver controls on the wheel." },
      { variant_ids: "1.5-lit-cvt,1.5-comfort-cvt,1.5t-elite-cvt", category: "Comfort", title: "Driver footrest", text: "A dead pedal for the left foot on the CVT cars." },
      { variant_ids: "", category: "Safety", title: "Airbags and tyre-pressure monitoring", text: "Standard on the Tiggo 4 Pro range." },
      { variant_ids: "", category: "Safety", title: "Electronic parking brake", text: "With auto hold for stop-start traffic." },
      { variant_ids: "", category: "Exterior", title: "Alloy wheels and diamond grille", text: "10-spoke alloy wheels and a diamond-pattern front grille." },
      { variant_ids: "", category: "Utility", title: "Folding rear seats", text: "Boot grows from 340 to 1,100 litres." },
    ],
    spec_rows: specRows(variants, dims),
    interior_options: [], wheel_options: [],
    offers: offers("Tiggo 4 Pro"),
    faq: [
      { question: "What engines does the Tiggo 4 Pro have?", answer: "A 1.5-litre petrol with 83 kW and 138 Nm, and a 1.5 turbo with 108 kW and 210 Nm in the Elite." },
      { question: "Is there a manual Tiggo 4 Pro?", answer: "Yes. The 1.5 LiT is offered with a five-speed manual. The other trims here use a CVT automatic." },
      { question: "How big is the boot?", answer: "340 litres with the seats up and 1,100 litres with the rear seats folded." },
      { question: "What warranty does Chery offer?", answer: WARRANTY },
    ],
    rivals: ["Haval Jolion", "Toyota Corolla Cross", "Chery Tiggo Cross"],
    image_needs: ["Side and rear 3/4 studio shots", "Dashboard and rear seats at higher resolution", "Boot"],
    data_confidence: "medium",
    notes: "Prices vary by SA dealer and date. Chery SA's own site no longer lists the Tiggo 4 Pro, but SA dealers and press still do; confirm availability before quoting. Manual gearbox gear count taken from the FM brochure.",
    images: {
      hero: `${FM}AuMt965zXo01A4OZ_tiggo4promain.jpg`,
      card: `${FM}AuMt965zXo01A4OZ_tiggo4promain.jpg`,
      exterior: [{ url: `${FM}AuMt965zXo01A4OZ_tiggo4promain.jpg`, caption: "Front three-quarter" }, { url: `${FM}ldTNRNsAk04WsYJs_tiggo4proreat.jpg`, caption: "Rear" }],
      interior: [{ url: `${FM}-sZalcqocKhFzSMO_tiggo4prointerior2.jpg`, caption: "Cabin" }],
    },
  });
})();

// ---------------------------------------------------------------- Tiggo 7 Pro
const t7 = (() => {
  const SAFE = "Airbags and driver-assistance systems; exact list varies by trim, confirm per specification";
  const variants = mkVariants([
    ["1.5t-distinction-cvt", "1.5T Distinction CVT", 389900, "Entry Tiggo 7 Pro with the 1.5 turbo", "1.5L turbo petrol", "Petrol", 108, 210, "9-speed stepped CVT", "FWD", 6.8, 5, 4500, SAFE],
    ["1.5t-executive-cvt", "1.5T Executive CVT", 449900, "Higher-spec trim, same turbo and CVT", "1.5L turbo petrol", "Petrol", 108, 210, "9-speed stepped CVT", "FWD", 6.8, 5, 4500, SAFE],
  ]);
  const dims = [
    { variant_ids: "", section: "Dimensions", label: "Length", value: "4,500 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Width", value: "1,824 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Height", value: "1,746 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Wheelbase", value: "2,670 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Ground clearance", value: "210 mm", key_figure: false },
    { variant_ids: "", section: "Capacities", label: "Boot", value: "475 L to 1,500 L with seats folded", key_figure: false },
    { variant_ids: "", section: "Safety", label: "Body", value: "Ultra-high-strength steel body shell", key_figure: false },
  ];
  return mk({
    model_name: "Tiggo 7 Pro", uid: "chery-tiggo-7-pro", category: "SUV",
    tagline: "Mid-size family SUV with a 1.5 turbo and CVT",
    summary: "The Tiggo 7 Pro is Chery's mid-size five-seat SUV, with a 108 kW 1.5 turbo, a CVT and front-wheel drive. The updated Tiggo 7 now sits above it.",
    short_description: "The Tiggo 7 Pro is a five-seat family SUV powered by one engine, a 1.5-litre turbo with 108 kW and 210 Nm, paired with a stepped CVT and front-wheel drive. It has a large boot and 210 mm of ground clearance, and Chery South Africa claims 6.8 L/100 km.",
    long_description: [
      "The Tiggo 7 Pro is built for family use. It is 4,500 mm long with a 2,670 mm wheelbase, seats five, and has a 475-litre boot that expands to 1,500 litres with the rear seats folded.",
      "### One engine, front-wheel drive",
      "Every Tiggo 7 Pro uses a 1.5-litre turbo petrol making 108 kW and 210 Nm, sent to the front wheels through a nine-speed stepped CVT. Chery South Africa claims 6.8 L/100 km. Ground clearance of 210 mm helps on broken tar and gravel, but it is not an all-wheel-drive vehicle.",
      "### Trims",
      "- 1.5T Distinction: the entry trim, with the full turbo drivetrain",
      "- 1.5T Executive: the higher trim, with the same turbo and CVT",
      "### A note on the range",
      "Chery has since launched an updated Tiggo 7 with DCT gearboxes and a 1.6 turbo, so the Tiggo 7 Pro is now the lower-priced option. Zimoco can quote either as a duty-paid import. Prices shown are indicative estimates, so confirm the specification before you commit.",
    ],
    meta_title: "Chery Tiggo 7 Pro | Zimoco", meta_description: "Chery Tiggo 7 Pro mid-size SUV: 1.5 turbo with 108 kW, CVT, 210 mm ground clearance. Ask Zimoco for a quote.",
    base_price_usd: base(variants), price_basis: basis(variants, " Executive price from one SA dealer listing; Distinction from TopAuto/Group1."),
    source_urls: ["https://www.group1chery.co.za/chery-tiggo-7-vs-tiggo-7-pro/", "https://topauto.co.za/car-prices/Chery/Tiggo-7-Pro/755", "https://www.heycarter.co.za/cardetails/Chery/Classic%20Tiggo%207%20Pro/1.5T%20Executive/CherTigg7_1e2", `${SA}/models/tiggo-7`],
    variants: strip(variants),
    colours: [
      { colour_name: "White", hex: "#f2f3f1", variant_ids: "" },
      { colour_name: "Black", hex: "#16171a", variant_ids: "" },
      { colour_name: "Silver", hex: "#b8bbc0", variant_ids: "" },
    ],
    highlights: [
      { variant_ids: "", title: "108 kW turbo", text: "A 1.5-litre turbo with 108 kW and 210 Nm in every Tiggo 7 Pro." },
      { variant_ids: "", title: "210 mm ground clearance", text: "Extra height for broken roads and speed humps." },
      { variant_ids: "", title: "Big family boot", text: "475 litres, or 1,500 litres with the rear seats folded." },
      { variant_ids: "", title: "Claimed 6.8 L/100 km", text: "Chery's combined figure for the 1.5 turbo and CVT." },
    ],
    equipment: [
      { variant_ids: "", category: "Utility", title: "Front-wheel drive", text: "All Tiggo 7 Pro trims drive the front wheels only." },
      { variant_ids: "", category: "Utility", title: "Stepped CVT", text: "A nine-speed stepped CVT for smoother everyday driving." },
      { variant_ids: "", category: "Safety", title: "High-strength body", text: "Ultra-high-strength steel body shell on the T1X platform." },
      { variant_ids: "", category: "Comfort", title: "Synthetic leather seats", text: "Leather-look upholstery is listed for the range by SA dealers." },
    ],
    spec_rows: specRows(variants, dims),
    interior_options: [], wheel_options: [],
    offers: offers("Tiggo 7 Pro"),
    faq: [
      { question: "Is the Tiggo 7 Pro all-wheel drive?", answer: "No. It is front-wheel drive only, with a 1.5 turbo and a CVT." },
      { question: "How much power does it make?", answer: "108 kW and 210 Nm from the 1.5-litre turbo petrol." },
      { question: "What is the difference between the Tiggo 7 Pro and the Tiggo 7?", answer: "The newer Tiggo 7 uses dual-clutch gearboxes and adds a 1.6 turbo with 145 kW. The Tiggo 7 Pro keeps the 1.5 turbo and CVT." },
      { question: "What warranty does Chery offer?", answer: WARRANTY },
    ],
    rivals: ["Haval H6", "Toyota RAV4", "Chery Tiggo 8 Pro Max"],
    image_needs: ["Studio colour shots (white, black, silver)", "Side and rear 3/4", "Dashboard and rear seats", "Boot"],
    data_confidence: "medium",
    notes: "The FM brochure listed a 1.6TGDI 290T Premium AWD for this model; that is the Tiggo 7 Pro Max/Tiggo 7 range, not the Tiggo 7 Pro, so it was removed. Equipment lists per trim were not available from the sources.",
    images: {
      hero: `${FM}iObWFKZbqxeSfhUM_tiggo7promain.webp`,
      card: `${FM}JrhQuyCn9Y8IyTK8_tiggo7promain.jpg`,
      exterior: [{ url: `${FM}JrhQuyCn9Y8IyTK8_tiggo7promain.jpg`, caption: "Front three-quarter" }, { url: `${FM}er8D000mw0pXcJ6N_tiggo-7-ext.jpg`, caption: "Rear three-quarter" }],
      interior: [{ url: `${FM}Gx4PShuAAyQ-Owic_tiggo7prointerior.webp`, caption: "Front seats" }],
    },
  });
})();

// ---------------------------------------------------------------- Tiggo Cross
const tc = (() => {
  const S1 = "Front dual airbags, rear-view camera";
  const S2 = "6 airbags including side curtain, rear-view camera";
  const S3 = "6 airbags, 360-degree camera and 8 ADAS functions";
  const variants = mkVariants([
    ["lit-mt", "1.5 LiT MT", 279900, "Lowest-priced Tiggo Cross with a manual", "1.5L petrol", "Petrol", 83, 170, "Manual", "FWD", 7.0, 5, 4350, S1],
    ["lit-cvt", "1.5 LiT CVT", 309900, "Entry trim with a CVT automatic", "1.5L petrol", "Petrol", 83, 170, "CVT automatic", "FWD", 7.3, 5, 4350, S1],
    ["me-1.5t-dct", "ME 1.5T DCT", 359900, "Turbo petrol with 108 kW and dual-zone air-con", "1.5L turbo petrol", "Petrol", 108, 210, "6-speed DCT", "FWD", 7.0, 5, 4350, S2],
    ["elite-1.5t-dct", "Elite 1.5T DCT", 449900, "Top petrol with heated seats and 8 ADAS functions", "1.5L turbo petrol", "Petrol", 108, 210, "6-speed DCT", "FWD", 7.0, 5, 4350, S3],
    ["comfort-hev", "1.5 CSH Hybrid Comfort", 439900, "Full hybrid with 150 kW system output", "1.5L petrol with electric motor, 1.83 kWh battery", "Petrol Hybrid", 150, 310, "Automatic (hybrid drive)", "FWD", 5.4, 5, 4350, "Dual front, front-side and side-curtain airbags, hill-descent control"],
    ["elite-hev", "1.5 CSH Hybrid Elite", 469900, "Hybrid with adaptive cruise and a full ADAS suite", "1.5L petrol with electric motor, 1.83 kWh battery", "Petrol Hybrid", 150, 310, "Automatic (hybrid drive)", "FWD", 5.4, 5, 4350, "Adds inter-seat airbag, adaptive cruise, automatic braking, blind-spot detection, lane-departure warning"],
  ]);
  const dims = [
    { variant_ids: "", section: "Dimensions", label: "Length", value: "4,350 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Width", value: "1,830 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Height", value: "1,670 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Wheelbase", value: "2,630 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Ground clearance", value: "180 mm", key_figure: false },
    { variant_ids: "", section: "Capacities", label: "Boot", value: "340 L to 1,063 L with seats folded", key_figure: false },
    { variant_ids: "comfort-hev,elite-hev", section: "Engine", label: "Petrol engine output", value: "71 kW and 118 Nm", key_figure: false },
    { variant_ids: "comfort-hev,elite-hev", section: "Engine", label: "Hybrid system output", value: "150 kW and 310 Nm combined", key_figure: false },
  ];
  return mk({
    model_name: "Tiggo Cross", uid: "chery-tiggo-cross", category: "SUV",
    tagline: "Compact SUV with petrol, turbo and hybrid options",
    summary: "The Tiggo Cross (badged Tiggo 4 Cross on Chery SA's site) is a compact five-seat SUV with 1.5 petrol, 1.5 turbo and 1.5 hybrid versions, all front-wheel drive.",
    short_description: "The Tiggo Cross is a compact, front-wheel-drive SUV sold with three powertrains: a 1.5 petrol with 83 kW, a 1.5 turbo with 108 kW, and a 1.5 full hybrid with 150 kW of system output and a claimed 5.4 L/100 km. Gearboxes include a manual, a CVT and a six-speed DCT.",
    long_description: [
      "The Tiggo Cross is a small SUV with a 4,350 mm body, 180 mm of ground clearance and a 340-litre boot that grows to 1,063 litres with the rear seats folded. It seats five and is front-wheel drive in every version.",
      "### Three powertrains",
      "The LiT models use a 1.5-litre petrol with 83 kW and 170 Nm, with a manual or a CVT. The ME and Elite use a 1.5 turbo with 108 kW and 210 Nm and a six-speed DCT. The hybrid pairs a 71 kW 1.5 petrol with an electric motor and a 1.83 kWh battery for 150 kW and 310 Nm combined, and Chery claims 5.4 L/100 km.",
      "### Trims",
      "- LiT: entry trim with a rear-view camera and 16-inch wheels",
      "- ME: adds a turbo, dual-zone air-con and a side curtain airbag",
      "- Elite: 18-inch wheels, heated seats, 360-degree camera and 8 ADAS functions",
      "Fuel economy matters on long Zimbabwean roads, and the hybrid is the efficient option. Zimoco can quote any version as a duty-paid import. Prices shown are indicative estimates, so confirm the specification before you commit.",
    ],
    meta_title: "Chery Tiggo Cross | Zimoco", meta_description: "Chery Tiggo Cross compact SUV: 1.5 petrol, 1.5 turbo and a 150 kW hybrid. Ask Zimoco for a duty-paid quote.",
    base_price_usd: base(variants), price_basis: basis(variants),
    source_urls: [`${SA}/models/tiggo-cross`, "https://www.autocitychery.co.za/chery-tiggo-cross-hev-2025/", "https://www.group1chery.co.za/chery-tiggo-cross-vs-tiggo-4-pro/", "https://vehiclesa.co.za/models/chery/tiggo-cross"],
    variants: strip(variants),
    colours: [],
    highlights: [
      { variant_ids: "", title: "Hybrid option", text: "150 kW system output and a claimed 5.4 L/100 km." },
      { variant_ids: "", title: "Petrol, turbo or hybrid", text: "83 kW petrol, 108 kW turbo or the 150 kW hybrid." },
      { variant_ids: "", title: "Dual 10.25-inch screens", text: "A touchscreen and a digital driver display." },
      { variant_ids: "", title: "Manual, CVT or DCT", text: "The LiT has a manual or CVT, the turbo a six-speed DCT." },
      { variant_ids: "", title: "Up to 8 ADAS functions", text: "Elite adds a 360-degree camera and driver-assistance systems." },
    ],
    equipment: [
      { variant_ids: "", category: "Multimedia", title: "10.25-inch touchscreen", text: "With a 10.25-inch digital instrument display." },
      { variant_ids: "me-1.5t-dct,elite-1.5t-dct", category: "Multimedia", title: "Smart voice assistant", text: "Voice control for media and vehicle functions." },
      { variant_ids: "me-1.5t-dct,elite-1.5t-dct", category: "Comfort", title: "Dual-zone air-con", text: "Automatic dual-zone climate control." },
      { variant_ids: "elite-1.5t-dct", category: "Comfort", title: "Heated front seats", text: "With a 6-way power driver seat and lumbar support." },
      { variant_ids: "", category: "Safety", title: "Rear-view camera", text: "Fitted from the entry LiT trim." },
      { variant_ids: "elite-1.5t-dct", category: "Safety", title: "360-degree camera and ADAS", text: "8 ADAS functions and a front centre airbag." },
      { variant_ids: "", category: "Exterior", title: "Alloy wheels", text: "16-inch on LiT, 17-inch on ME, 18-inch on Elite." },
      { variant_ids: "comfort-hev,elite-hev", category: "Utility", title: "Four hybrid modes", text: "Pure electric, series hybrid, parallel hybrid and energy recovery." },
    ],
    spec_rows: specRows(variants, dims),
    interior_options: [], wheel_options: [],
    offers: offers("Tiggo Cross"),
    faq: [
      { question: "Is there a hybrid Tiggo Cross?", answer: "Yes. The 1.5 CSH Hybrid has 150 kW and 310 Nm combined and a claimed 5.4 L/100 km." },
      { question: "Is the Tiggo Cross the same as the Tiggo 4 Cross?", answer: "Chery South Africa's website now calls it the Tiggo 4 Cross. It is the same compact SUV that was launched as the Tiggo Cross." },
      { question: "Is it the same as the Tiggo 4 Pro?", answer: "No. It is a newer, slightly longer car with a more modern cabin and a turbo DCT and hybrid option." },
      { question: "What warranty does Chery offer?", answer: WARRANTY },
    ],
    rivals: ["Chery Tiggo 4 Pro", "Haval Jolion", "Toyota Corolla Cross"],
    image_needs: ["Hero 3/4 front, studio", "Exterior angles in main colour", "Dashboard", "Rear seats", "Boot"],
    data_confidence: "medium",
    notes: "No images or variants in the FM brochure; all variants are from Chery SA and dealer listings. Colours not confirmed, so none listed. Hybrid transmission described only as automatic; exact type not confirmed.",
  });
})();

// ---------------------------------------------------------------- Tiggo 8 Pro Max
const t8 = (() => {
  const SAFE = "9 airbags and 15 ADAS functions";
  const variants = mkVariants([
    ["executive-2.0tgdi-7dct", "Executive 2.0 TGDI 7DCT", 669900, "Seven-seat flagship with front-wheel drive", "2.0L turbo petrol", "Petrol", 187, 390, "7-speed DCT", "FWD", 8.7, 7, 4720, SAFE],
    ["executive-2.0tgdi-7dct-awd", "Executive 2.0 TGDI 7DCT AWD", 729900, "Adds all-wheel drive, extra drive modes and a larger tank", "2.0L turbo petrol", "Petrol", 187, 390, "7-speed DCT", "AWD", 8.7, 7, 4720, `${SAFE}, plus far-side airbag`],
  ]);
  const dims = [
    { variant_ids: "", section: "Dimensions", label: "Length", value: "4,720 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Width", value: "1,860 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Height", value: "1,705 mm", key_figure: false },
    { variant_ids: "", section: "Dimensions", label: "Wheelbase", value: "2,710 mm", key_figure: false },
    { variant_ids: "executive-2.0tgdi-7dct", section: "Capacities", label: "Fuel tank", value: "51 L", key_figure: false },
    { variant_ids: "executive-2.0tgdi-7dct-awd", section: "Capacities", label: "Fuel tank", value: "57 L", key_figure: false },
    { variant_ids: "executive-2.0tgdi-7dct-awd", section: "Performance", label: "0-100 km/h", value: "7.3 s", key_figure: true },
    { variant_ids: "", section: "Safety", label: "Airbags", value: "9", key_figure: false },
    { variant_ids: "", section: "Safety", label: "Driver-assistance functions", value: "15 ADAS functions", key_figure: false },
    { variant_ids: "executive-2.0tgdi-7dct-awd", section: "Transmission", label: "Drive modes", value: "Six, including Snow, Mudflat and Off-Road", key_figure: false },
  ];
  return mk({
    model_name: "Tiggo 8 Pro Max", uid: "chery-tiggo-8-pro-max", category: "SUV",
    tagline: "Seven-seat flagship with 187 kW and optional AWD",
    summary: "The Tiggo 8 Pro Max is Chery's seven-seat flagship SUV, with a 2.0 turbo making 187 kW and 390 Nm, a seven-speed DCT and front or all-wheel drive.",
    short_description: "The Tiggo 8 Pro Max seats seven and is powered by a 2.0-litre turbo petrol with 187 kW and 390 Nm through a seven-speed DCT. The Executive is front-wheel drive, and a second Executive adds all-wheel drive, extra drive modes and a larger 57-litre fuel tank.",
    long_description: [
      "The Tiggo 8 Pro Max is the largest SUV in this Chery line-up. It is 4,720 mm long on a 2,710 mm wheelbase, seats seven, and carries 9 airbags and 15 driver-assistance functions as standard.",
      "### Power and drive",
      "A 2.0-litre turbo petrol makes 187 kW and 390 Nm and drives through a seven-speed dual-clutch gearbox. Chery quotes 8.7 L/100 km. The front-wheel-drive Executive has a 51-litre tank. The AWD Executive has a 57-litre tank, a ZF all-wheel-drive system, six drive modes including Snow, Mudflat and Off-Road, and a quoted 0 to 100 km/h time of 7.3 seconds.",
      "### Inside",
      "- Two 12.3-inch screens and a 360-degree camera",
      "- Heated and ventilated front seats",
      "- Wireless phone charging and a panoramic sunroof",
      "### Buying through Zimoco",
      "Zimoco can quote either Executive as a duty-paid import. Prices shown are indicative estimates built from South African list prices, so confirm the specification and current price before you commit.",
    ],
    meta_title: "Chery Tiggo 8 Pro Max | Zimoco", meta_description: "Chery Tiggo 8 Pro Max seven-seat SUV: 2.0 turbo, 187 kW, 7DCT, front or all-wheel drive. Ask Zimoco for a quote.",
    base_price_usd: base(variants), price_basis: basis(variants),
    source_urls: [`${SA}/models/tiggo-8-pro-max`, "https://topauto.co.za/news/100052/all-wheel-drive-chery-tiggo-8-pro-max-launched-in-south-africa-pricing-and-features/", "https://www.cars.co.za/newcars/Chery/Tiggo-8-Pro/Max-2.0TGDI-390T-Executive-AWD/"],
    variants: strip(variants),
    colours: [{ colour_name: "Phantom Gray", hex: "#55585e", variant_ids: "" }],
    highlights: [
      { variant_ids: "", title: "Seven seats", text: "Three rows for a larger family or a group trip." },
      { variant_ids: "", title: "187 kW, 390 Nm", text: "A 2.0-litre turbo petrol with a seven-speed DCT." },
      { variant_ids: "executive-2.0tgdi-7dct-awd", title: "All-wheel drive", text: "Six drive modes including Snow, Mudflat and Off-Road." },
      { variant_ids: "", title: "9 airbags, 15 ADAS", text: "A broad safety and driver-assistance package as standard." },
      { variant_ids: "", title: "Two 12.3-inch screens", text: "Plus a 360-degree camera and 50 W wireless charging." },
    ],
    equipment: [
      { variant_ids: "", category: "Multimedia", title: "Dual 12.3-inch screens", text: "Floating touchscreen and driver display." },
      { variant_ids: "", category: "Multimedia", title: "Wireless charging", text: "50 W wireless phone charger." },
      { variant_ids: "executive-2.0tgdi-7dct", category: "Multimedia", title: "8-speaker Sony audio", text: "Premium sound system." },
      { variant_ids: "executive-2.0tgdi-7dct-awd", category: "Multimedia", title: "10-speaker audio", text: "Power-amplified system on the AWD." },
      { variant_ids: "", category: "Comfort", title: "Heated and ventilated front seats", text: "Standard on both Executives." },
      { variant_ids: "", category: "Comfort", title: "Panoramic sunroof", text: "Glass roof for a lighter cabin." },
      { variant_ids: "", category: "Safety", title: "360-degree camera", text: "All-round camera view for tight spaces." },
      { variant_ids: "executive-2.0tgdi-7dct-awd", category: "Safety", title: "Far-side airbag", text: "Plus a second-row seatbelt reminder." },
      { variant_ids: "", category: "Exterior", title: "19-inch alloy wheels", text: "Aluminium alloys and an illuminated Chery logo." },
      { variant_ids: "executive-2.0tgdi-7dct-awd", category: "Utility", title: "Fragrance system", text: "Three scent options." },
    ],
    spec_rows: specRows(variants, dims),
    interior_options: [], wheel_options: [{ variant_ids: "", name: "19-inch aluminium alloy" }],
    offers: offers("Tiggo 8 Pro Max"),
    faq: [
      { question: "How many seats does the Tiggo 8 Pro Max have?", answer: "Seven, across three rows." },
      { question: "Is there an all-wheel-drive version?", answer: "Yes. The Executive AWD adds a ZF all-wheel-drive system, extra drive modes and a 57-litre fuel tank." },
      { question: "How much power does it make?", answer: "187 kW and 390 Nm from a 2.0-litre turbo petrol with a seven-speed DCT." },
      { question: "What warranty does Chery offer?", answer: WARRANTY },
    ],
    rivals: ["Toyota Fortuner", "Mitsubishi Pajero Sport", "Haval H6"],
    image_needs: ["Hero 3/4 front, studio", "Exterior angles in Phantom Gray", "Dashboard and dual screens", "Second and third rows", "Boot"],
    data_confidence: "high",
    notes: "No images and no variants in the FM brochure (one empty variant row). Prices and specs are from Chery SA's current model page. 8.7 L/100 km is Chery's quoted figure for the range. Only one colour confirmed.",
  });
})();

// Extra paragraph (inserted before the closing buying paragraph) so long descriptions meet the 180-300 word brief.
const extra = {
  "chery-tiggo-4-pro": "Cabin tech is a step above the price. A 10.25-inch touchscreen sits beside a 7-inch digital instrument cluster, and the electronic parking brake has auto hold. Chery South Africa quotes a 5-year/150,000 km vehicle warranty and a 10-year/1,000,000 km engine warranty, which is worth asking about when you compare it with rivals.",
  "chery-tiggo-7-pro": "At 1,824 mm wide and 1,746 mm tall it feels roomier than its price suggests, and the 2,670 mm wheelbase leaves decent rear legroom. The body is built from ultra-high-strength steel on Chery's T1X platform. Chery South Africa quotes a 5-year/150,000 km vehicle warranty and a 10-year/1,000,000 km engine warranty.",
  "chery-tiggo-cross": "The cabin carries a 10.25-inch touchscreen and a 10.25-inch digital driver display, and a smart voice assistant on the ME and Elite. The body is 4,350 mm long and 1,830 mm wide, only slightly longer than the Tiggo 4 Pro, so it stays easy to park in town. Chery South Africa quotes a 5-year/150,000 km vehicle warranty.",
  "chery-tiggo-8-pro-max": "Size is the main reason to look at this model. With a 2,710 mm wheelbase and three rows, it suits a large family or regular group trips, and the 2.0 turbo has the power to carry a full load. The cabin adds a Sony audio system on the front-wheel-drive car and a 10-speaker system on the AWD.",
};
for (const m of [t4, t7, tc, t8]) {
  const ld = m.long_description;
  const at = ld[ld.length - 2]?.startsWith("### ") ? ld.length - 2 : ld.length - 1; // before the closing heading + paragraph
  ld.splice(at, 0, extra[m.uid]);
}

const out = { brand: "Chery", models: [t4, t7, tc, t8] };
fs.writeFileSync("data/catalog/chery.json", JSON.stringify(out, null, 1) + "\n");
for (const m of out.models) console.log(m.uid, "base $" + m.base_price_usd, "variants", m.variants.length, "spec rows", m.spec_rows.length);
