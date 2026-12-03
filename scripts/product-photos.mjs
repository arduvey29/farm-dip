/*
  Turns the original product photos into web images for the site and the Shopify store.

  Run once per folder of originals; each run makes the photos whose files are in that folder:
    node scripts/product-photos.mjs "D:/Downloads/ghee-pics"            (1 L jar)
    node scripts/product-photos.mjs "D:/Downloads/Farm_Dip_5L_500mL"    (500 ml and 5 L jars)

  Studio shots (grey backdrop) are white-balanced to a warm off-white, scaled so the jar is the same
  size in every frame, and placed on a 1600 x 1920 (5:6) canvas with room around the jar, so the
  square crop on phone size cards never cuts the lid. Outdoor shots are cropped to 5:6 around the jar.
  The 500 ml and 5 L shots are fitted whole into a 1000 x 1200 (5:6) frame; their file names start with
  photo-500- and photo-5l-, which is how the product gallery groups photos by size.
  The originals are not committed (about 40 MB); only these outputs are.
*/
import { existsSync, mkdirSync } from "node:fs";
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

const W = 1600;
const H = 1920;
const BACKDROP = [244, 240, 232]; // warm off-white the studio backdrop is balanced to

/* Studio shots. cx, cy: jar centre as a fraction of the upright photo; h: jar height as a fraction of its height. */
// turn: extra clockwise rotation in degrees, applied before cx, cy and h are read.
const studio = [
  { file: "IMG_8038.JPG.jpeg", out: "photo-front", cx: 0.5, cy: 0.523, h: 0.75, jar: 1380 },
  { file: "IMG_8035.JPG.jpeg", out: "photo-angle", cx: 0.49, cy: 0.441, h: 0.79, jar: 1380 },
  { file: "WhatsApp Image 2026-12-02 at 10.10.24 PM (2).jpeg", out: "photo-back", cx: 0.565, cy: 0.488, h: 0.85, jar: 1380 },
  { file: "IMG_8036.JPG.jpeg", out: "photo-lid", turn: 270, cx: 0.505, cy: 0.483, h: 0.583, jar: 1240 },
];

/* Outdoor shots, cropped to 5:6 around the jar (cy: crop centre as a fraction of the height). */
const outdoor = [
  { file: "WhatsApp Image 2026-12-02 at 10.10.23 PM.jpeg", out: "photo-log", cy: 0.53 },
  { file: "WhatsApp Image 2026-12-02 at 10.10.23 PM (2).jpeg", out: "photo-stone", cy: 0.46 },
  { file: "WhatsApp Image 2026-12-02 at 10.10.24 PM.jpeg", out: "photo-leaves", cy: 0.5 },
  { file: "WhatsApp Image 2026-12-02 at 10.10.24 PM (1).jpeg", out: "photo-log-2", cy: 0.5 },
];

/* 500 ml and 5 L shots, fitted whole into 1000 x 1200. balance: white-balance a plain backdrop like the studio shots.
   mirror: the scene behind is extended by mirroring it (softly blurred) rather than smearing its edges.
   cover: fill the frame and crop instead (close-ups, where the edges do not matter); cy: where the crop sits, 0 top to 1 bottom.
   shrink: scale the photo down inside the frame, so on the size cards the 500 ml jar reads smaller than the 1 L. */
const fitted = [
  { file: "500mL (1).png", out: "photo-500-front", balance: true, shrink: 0.8 },
  { file: "500mL (3).png", out: "photo-500-brass" },
  { file: "500mL (6).png", out: "photo-500-lid", balance: true },
  { file: "500mL (4).png", out: "photo-500-kitchen" },
  { file: "500mL (5).png", out: "photo-500-label" },
  { file: "500mL (2).png", out: "photo-500-back", balance: true },
  { file: "5L (1).jpg", out: "photo-5l-front", balance: true },
  { file: "5L (6).jpg", out: "photo-5l-kitchen", mirror: true },
  { file: "5L (2).jpg", out: "photo-5l-angle", balance: true },
  { file: "5L (7).jpg", out: "photo-5l-garden", mirror: true },
  { file: "5L (4).jpg", out: "photo-5l-lid", balance: true },
  { file: "5L (5).jpg", out: "photo-5l-label", cover: true, cy: 0.3 },
  { file: "5L (8).jpg", out: "photo-5l-back", balance: true },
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

/* Puts a w x h photo at (left, top) on a W x H canvas. Wherever the photo falls short, the backdrop is
   extended: edge pixels repeated outwards and heavily blurred, with the photo's edges feathered into it. */
async function place(balanced, w, h, left, top, W, H, { extendWith = "copy", blur = 70 } = {}) {
  const pad = { left: Math.max(0, left), top: Math.max(0, top), right: Math.max(0, W - left - w), bottom: Math.max(0, H - top - h) };
  const crop = { left: Math.max(0, -left), top: Math.max(0, -top), width: W, height: H };
  // Under the photo: the same photo with its edges repeated outwards and heavily blurred, so the added
  // backdrop has the photo's own light. On top: the photo itself, its edges feathered into that.
  const under = await sharp(await sharp(balanced).extend({ ...pad, extendWith }).toBuffer()).extract(crop).blur(blur).toBuffer();
  const vis = { left: crop.left, top: crop.top };
  vis.width = Math.min(w, W - left) - vis.left;
  vis.height = Math.min(h, H - top) - vis.top;
  const visible = await sharp(balanced).extract(vis).toBuffer();
  // Feather only the sides where backdrop was added; sides that run off the canvas stay sharp.
  const f = 60;
  const x0 = pad.left ? f : -2 * f;
  const y0 = pad.top ? f : -2 * f;
  const x1 = pad.right ? vis.width - f : vis.width + 2 * f;
  const y1 = pad.bottom ? vis.height - f : vis.height + 2 * f;
  const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${vis.width}" height="${vis.height}"><rect width="100%" height="100%" fill="#000"/><filter id="f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f / 2}"/></filter><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#fff" filter="url(#f)"/></svg>`;
  const mask = await sharp(Buffer.from(maskSvg)).resize(vis.width, vis.height).extractChannel(0).toBuffer();
  const feathered = await sharp(visible).removeAlpha().joinChannel(mask).png().toBuffer();
  return sharp(under).composite([{ input: feathered, left: Math.max(0, left), top: Math.max(0, top) }]).toBuffer();
}

for (const s of studio.filter((x) => has(x.file))) {
  let upright = await sharp(join(src, s.file)).rotate().resize({ width: 2600, height: 2600, fit: "inside", withoutEnlargement: true }).png().toBuffer();
  if (s.turn) upright = await sharp(upright).rotate(s.turn).png().toBuffer(); // the lid shot is turned so the badge reads upright
  const meta = await sharp(upright).metadata();
  const bg = await backdrop(upright);
  const gain = BACKDROP.map((t, i) => t / bg[i]);
  const scale = s.jar / (s.h * meta.height);
  const w = Math.round(meta.width * scale);
  const h = Math.round(meta.height * scale);
  const balanced = await sharp(upright).resize(w, h, { kernel: "lanczos3" }).linear(gain, [0, 0, 0]).toBuffer();
  // Where the jar centre lands on the canvas.
  const left = Math.round(W / 2 - s.cx * w);
  const top = Math.round(H * 0.51 - s.cy * h);
  const img = await place(balanced, w, h, left, top, W, H);
  await save(sharp(img).sharpen({ sigma: 0.6 }), s.out);
}

for (const o of outdoor.filter((x) => has(x.file))) {
  const upright = await sharp(join(src, o.file)).rotate().toBuffer();
  const meta = await sharp(upright).metadata();
  const cw = meta.width;
  const ch = Math.round((cw * 6) / 5);
  const top = Math.min(meta.height - ch, Math.max(0, Math.round(o.cy * meta.height - ch / 2)));
  const img = sharp(upright).extract({ left: 0, top, width: cw, height: ch }).resize(1000, 1200, { kernel: "lanczos3" }).modulate({ brightness: 1.03 });
  await save(img, o.out);
}

for (const p of fitted.filter((x) => has(x.file))) {
  const FW = 1000;
  const FH = 1200;
  const upright = await sharp(join(src, p.file)).rotate().png().toBuffer();
  const meta = await sharp(upright).metadata();
  const scale = p.cover ? Math.max(FH / meta.height, FW / meta.width) : (FH * (p.shrink ?? 1)) / meta.height;
  const w = Math.round(meta.width * scale);
  let gain = [1, 1, 1];
  if (p.balance) {
    const bg = await backdrop(upright);
    gain = BACKDROP.map((t, i) => Math.min(1.25, t / bg[i]));
  }
  const h = Math.round(meta.height * scale);
  let fit = await sharp(upright).resize(w, h, { kernel: "lanczos3" }).linear(gain, [0, 0, 0]).toBuffer();
  let fw = w;
  if (w > FW) {
    fit = await sharp(fit).extract({ left: Math.round((w - FW) / 2), top: 0, width: FW, height: h }).toBuffer();
    fw = FW;
  }
  if (h > FH) fit = await sharp(fit).extract({ left: 0, top: Math.round((h - FH) * (p.cy ?? 0.5)), width: fw, height: FH }).toBuffer();
  const opts = p.mirror ? { extendWith: "mirror", blur: 14 } : {};
  const fh = Math.min(h, FH);
  const img = fw < FW || fh < FH ? await place(fit, fw, fh, Math.round((FW - fw) / 2), Math.round((FH - fh) / 2), FW, FH, opts) : fit;
  await save(sharp(img).sharpen({ sigma: 0.6 }), p.out);
}
