/*
  Turns the original product photos into web images for the site and the Shopify store.

  Run once per folder of originals; each run makes the photos whose files are in that folder:
    node scripts/product-photos.mjs "D:/Downloads/ghee-pics"            (1 L jar, real photos)
    node scripts/product-photos.mjs "D:/Downloads/Farm_Dip_5L_500mL"    (500 ml and 5 L jars, generated)

  Every output is 1200 x 1440 (5:6) and nothing is padded or blurred:
  - Front shots: the jar is cut out of its studio backdrop (scripts/jar-cutout.py, needs Python with
    numpy, scipy and Pillow) and placed on white, standing on the same line, at a height that matches
    the pack: 500 ml smaller than 1 L, 5 L the biggest. On the size cards the white disappears into
    the card (mix-blend-multiply), so only the jar shows.
  - Every other shot is cropped to 5:6 around the jar.
  Close-ups (lid, back label) come only from the real 1 L photos and are shown for every size.
  File names starting photo-500- and photo-5l- belong to those sizes; the originals are not committed.
*/
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const src = process.argv[2];
if (!src) throw new Error('Pass the folder of original photos, e.g. node scripts/product-photos.mjs "D:/Downloads/ghee-pics"');
sharp.cache(false);
sharp.concurrency(1);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDirs = [join(root, "public/images/products/pure-desi-buffalo-ghee"), join(root, "shopify/setup/images")];
outDirs.forEach((d) => mkdirSync(d, { recursive: true }));

const W = 1200;
const H = 1440;
const BASELINE = 0.92; // where every front-shot jar stands, as a fraction of the height
const BACKDROP = [246, 242, 234]; // warm off-white the studio backdrops are balanced to

/* Front shots, cut out. height: jar height as a fraction of the frame; thresh: how different from the backdrop counts as jar. */
const fronts = [
  { file: "IMG_8038.JPG.jpeg", out: "photo-front", height: 0.73 },
  { file: "500mL (1).png", out: "photo-500-front", height: 0.6 },
  { file: "5L (1).jpg", out: "photo-5l-front", height: 0.86, thresh: 30 },
];

/* Everything else, cropped to 5:6. cx, cy: crop centre as a fraction of the upright photo; zoom: 1 is the
   largest 5:6 crop the photo allows, 1.5 shows two thirds of that; turn: clockwise rotation in degrees;
   balance: white-balance a studio backdrop to the warm off-white. */
const crops = [
  // 1 L, real photos
  { file: "WhatsApp Image 2026-12-02 at 10.10.23 PM.jpeg", out: "photo-log", cy: 0.53 },
  { file: "WhatsApp Image 2026-12-02 at 10.10.23 PM (2).jpeg", out: "photo-stone", cy: 0.46 },
  { file: "WhatsApp Image 2026-12-02 at 10.10.24 PM.jpeg", out: "photo-leaves", cy: 0.5 },
  { file: "WhatsApp Image 2026-12-02 at 10.10.24 PM (1).jpeg", out: "photo-log-2", cy: 0.5 },
  // close-ups of the real 1 L jar, shown for every size
  { file: "IMG_8036.JPG.jpeg", out: "photo-lid", turn: 270, cy: 0.483, balance: true },
  { file: "WhatsApp Image 2026-12-02 at 10.10.24 PM (2).jpeg", out: "photo-back", cx: 0.56, cy: 0.52, zoom: 1.35, balance: true },
  // 500 ml and 5 L scenes (generated)
  { file: "500mL (3).png", out: "photo-500-brass", cy: 0.5 },
  { file: "500mL (4).png", out: "photo-500-kitchen", cy: 0.5 },
  { file: "5L (6).jpg", out: "photo-5l-kitchen", cy: 0.43 },
  { file: "5L (7).jpg", out: "photo-5l-garden", cy: 0.45 },
];
const has = (file) => existsSync(join(src, file));

async function save(img, name) {
  const buf = await img.jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: "4:4:4" }).toBuffer();
  for (const d of outDirs) await sharp(buf).toFile(join(d, `${name}.jpg`));
  console.log(`${name}.jpg ${(buf.length / 1024).toFixed(0)} KB`);
}

/* Average colour of the photo's border, to white-balance the backdrop. */
async function backdrop(buf) {
  const { data, info } = await sharp(buf).resize(60, 90, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  const sum = [0, 0, 0];
  let n = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      if (x > 3 && x < info.width - 4 && y > 3 && y < info.height - 4) continue;
      const i = (y * info.width + x) * info.channels;
      sum[0] += data[i];
      sum[1] += data[i + 1];
      sum[2] += data[i + 2];
      n++;
    }
  return sum.map((s) => s / n);
}

for (const f of fronts.filter((x) => has(x.file))) {
  const tmp = join(tmpdir(), `farm-dip-${f.out}.png`);
  execFileSync("python", ["-P", join(root, "scripts/jar-cutout.py"), join(src, f.file), tmp, "0", String(f.thresh ?? 22)], { stdio: "inherit" });
  const meta = await sharp(tmp).metadata();
  const jh = Math.round(H * f.height);
  const jw = Math.round((meta.width * jh) / meta.height);
  const jar = await sharp(tmp).resize(jw, jh, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).png().toBuffer();
  rmSync(tmp);
  const left = Math.round((W - jw) / 2);
  const top = Math.round(H * BASELINE - jh);
  // A soft contact shadow so the jar stands on the white rather than floating.
  const sw = Math.round(jw * 1.05);
  const sh = Math.round(jw * 0.16);
  const shadow = `<svg xmlns="http://www.w3.org/2000/svg" width="${sw}" height="${sh}"><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${(jw * 0.025).toFixed(1)}"/></filter><ellipse cx="${sw / 2}" cy="${sh / 2}" rx="${sw * 0.42}" ry="${sh * 0.2}" fill="#3a2a14" fill-opacity="0.28" filter="url(#b)"/></svg>`;
  const img = sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } }).composite([
    { input: Buffer.from(shadow), left: Math.round((W - sw) / 2), top: Math.round(H * BASELINE - sh / 2 - jh * 0.01) },
    { input: jar, left, top },
  ]);
  await save(sharp(await img.png().toBuffer()), f.out);
}

for (const c of crops.filter((x) => has(x.file))) {
  let upright = await sharp(join(src, c.file)).rotate().resize({ width: 3000, height: 3000, fit: "inside", withoutEnlargement: true }).png().toBuffer();
  if (c.turn) upright = await sharp(upright).rotate(c.turn).png().toBuffer();
  const meta = await sharp(upright).metadata();
  const zoom = c.zoom ?? 1;
  const ch = Math.round(Math.min(meta.height, (meta.width * 6) / 5) / zoom);
  const cw = Math.round((ch * 5) / 6);
  const clamp = (v, max) => Math.min(max, Math.max(0, Math.round(v)));
  const left = clamp((c.cx ?? 0.5) * meta.width - cw / 2, meta.width - cw);
  const top = clamp(c.cy * meta.height - ch / 2, meta.height - ch);
  let gain = [1.03, 1.03, 1.03];
  if (c.balance) {
    const bg = await backdrop(upright);
    gain = BACKDROP.map((t, i) => Math.min(1.35, Math.max(1, t / bg[i])));
  }
  const img = sharp(upright).extract({ left, top, width: cw, height: ch }).resize(W, H, { kernel: "lanczos3" }).linear(gain, [0, 0, 0]).sharpen({ sigma: 0.5 });
  await save(img, c.out);
}
