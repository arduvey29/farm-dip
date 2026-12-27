import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const rootDir = process.cwd();
const srcLogo = path.join(rootDir, "public", "logo.jpeg");
const brandDir = path.join(rootDir, "public", "images", "brand");
const iconsDir = path.join(rootDir, "public", "icons");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "farm-dip-logo-"));

function runCutout(outPath, size, padRatio) {
  execFileSync("python", ["-P", path.join(rootDir, "scripts", "logo-cutout.py"), srcLogo, outPath, String(size), String(padRatio)], {
    stdio: "inherit",
  });
}

function wrapPngInSvg(pngBuffer, size) {
  const b64 = pngBuffer.toString("base64");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">\n  <image href="data:image/png;base64,${b64}" width="${size}" height="${size}"/>\n</svg>\n`;
}

async function buildIco(sizes, srcPath) {
  const images = [];
  for (const size of sizes) {
    const buffer = await sharp(srcPath)
      .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toBuffer();
    images.push({ size, buffer });
  }

  // ICO header: 6 bytes
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reserved. Must always be 0.
  header.writeUInt16LE(1, 2); // Image type: 1 for icon (.ICO)
  header.writeUInt16LE(images.length, 4); // Number of images

  let offset = 6 + 16 * images.length;
  const directoryEntries = [];

  for (const img of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(img.size >= 256 ? 0 : img.size, 0);
    entry.writeUInt8(img.size >= 256 ? 0 : img.size, 1);
    entry.writeUInt8(0, 2); // Color count
    entry.writeUInt8(0, 3); // Reserved
    entry.writeUInt16LE(1, 4); // Color planes
    entry.writeUInt16LE(32, 6); // Bits per pixel (32-bit RGBA)
    entry.writeUInt32LE(img.buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    directoryEntries.push(entry);
    offset += img.buffer.length;
  }

  return Buffer.concat([header, ...directoryEntries, ...images.map((img) => img.buffer)]);
}

async function flattenOnWhite(srcPath, size, innerRatio) {
  const inner = Math.round(size * innerRatio);
  const fg = await sharp(srcPath)
    .resize(inner, inner, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([{ input: fg, gravity: "centre" }])
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  if (!fs.existsSync(srcLogo)) {
    throw new Error(`Missing source logo at ${srcLogo}`);
  }

  fs.mkdirSync(brandDir, { recursive: true });
  fs.mkdirSync(iconsDir, { recursive: true });

  console.log("Generating transparent logo cutouts from public/logo.jpeg...");
  const master1024 = path.join(tmpDir, "logo-1024.png");
  const tight1024 = path.join(tmpDir, "logo-tight-1024.png");
  runCutout(master1024, 1024, 0.015);
  runCutout(tight1024, 1024, 0.004);

  // Small sizes (favicon.ico, 16-48 px PNGs, the SVG tab icon) use the banyan-and-farmer mark from the
  // centre of the badge: the full badge's lettering is unreadable that small. Big icons keep the badge.
  const mark1024 = path.join(tmpDir, "logo-mark-1024.png");
  execFileSync("python", ["-P", path.join(rootDir, "scripts", "logo-mark.py"), srcLogo, mark1024, "1024"], { stdio: "inherit" });

  // 1. Brand logo PNG (512x512 RGBA transparent exterior, opaque white interior)
  const logo512 = await sharp(master1024).resize(512, 512).png({ compressionLevel: 9 }).toBuffer();
  const logo512Path = path.join(brandDir, "farm-dip-logo.png");
  fs.writeFileSync(logo512Path, logo512);
  console.log("✓ Created public/images/brand/farm-dip-logo.png (512x512)");

  // 2. Legacy SVG brand wrappers (so any reference to farm-dip-badge.svg / farm-dip-emblem.svg shows the new logo)
  const emblem256 = await sharp(tight1024).resize(256, 256).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(path.join(brandDir, "farm-dip-badge.svg"), wrapPngInSvg(logo512, 512));
  fs.writeFileSync(path.join(brandDir, "farm-dip-emblem.svg"), wrapPngInSvg(emblem256, 256));
  console.log("✓ Created public/images/brand/farm-dip-badge.svg & farm-dip-emblem.svg");

  // 3. Multi-size favicon.ico (16, 32, 48)
  const icoBuffer = await buildIco([16, 32, 48], mark1024);
  fs.writeFileSync(path.join(rootDir, "public", "favicon.ico"), icoBuffer);
  fs.writeFileSync(path.join(rootDir, "src", "app", "favicon.ico"), icoBuffer);
  console.log("✓ Created public/favicon.ico and src/app/favicon.ico (16, 32, 48)");

  // 4. Standard PNG favicons
  const pngSizes = [
    { name: "favicon-16x16.png", size: 16 },
    { name: "favicon-32x32.png", size: 32 },
    { name: "favicon-48x48.png", size: 48 },
    { name: "favicon.png", size: 32 },
  ];
  for (const item of pngSizes) {
    const buf = await sharp(mark1024)
      .resize(item.size, item.size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toBuffer();
    fs.writeFileSync(path.join(rootDir, "public", item.name), buf);
    console.log(`✓ Created public/${item.name}`);
  }

  // 5. SVG favicons (public/favicon.svg & src/app/icon.svg)
  const mark256 = await sharp(mark1024).resize(256, 256).png({ compressionLevel: 9 }).toBuffer();
  const svgIcon = wrapPngInSvg(mark256, 256);
  fs.writeFileSync(path.join(rootDir, "src", "app", "icon.svg"), svgIcon);
  fs.writeFileSync(path.join(rootDir, "public", "favicon.svg"), svgIcon);
  console.log("✓ Created src/app/icon.svg & public/favicon.svg");

  // 6. Apple Touch Icons (180x180 opaque RGB — no alpha so iOS never fills corners with black)
  const appleBuf = await flattenOnWhite(tight1024, 180, 0.88);
  fs.writeFileSync(path.join(rootDir, "src", "app", "apple-icon.png"), appleBuf);
  fs.writeFileSync(path.join(rootDir, "public", "apple-touch-icon.png"), appleBuf);
  fs.writeFileSync(path.join(rootDir, "public", "apple-touch-icon-precomposed.png"), appleBuf);
  console.log("✓ Created src/app/apple-icon.png, public/apple-touch-icon.png & apple-touch-icon-precomposed.png (180x180 opaque)");

  // 7. PWA manifest icons (192x192 & 512x512 opaque RGB; 512 keeps 80% safe zone for maskable launchers)
  const icon192 = await flattenOnWhite(tight1024, 192, 0.88);
  const icon512 = await flattenOnWhite(tight1024, 512, 0.82);
  fs.writeFileSync(path.join(iconsDir, "icon-192.png"), icon192);
  fs.writeFileSync(path.join(iconsDir, "icon-512.png"), icon512);
  console.log("✓ Created public/icons/icon-192.png & public/icons/icon-512.png (opaque)");

  // 8. Shopify checkout logo (912x304 transparent PNG: new circular logo + Adobe Caslon "Farm Dip" + General Sans tagline)
  const checkoutOut = path.join(rootDir, "shopify", "setup", "checkout-logo.png");
  const caslonBold = path.join(rootDir, "src", "assets", "fonts", "adobe-caslon", "ACaslonPro-Bold.otf");
  const generalMed = path.join(rootDir, "src", "assets", "fonts", "fontshare", "GeneralSans-Medium.ttf");
  const socialPath = path.join(rootDir, "shopify", "setup", "social-share.jpg");
  if (fs.existsSync(caslonBold) && fs.existsSync(generalMed)) {
    const pyScript = `
import sys
from PIL import Image, ImageDraw, ImageFont

logo_path, caslon_path, general_path, checkout_out, social_path = sys.argv[1:6]
logo = Image.open(logo_path).convert("RGBA")

# Checkout lockup (912x304 transparent RGBA)
W, H = 912, 304
canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
badge_size = 272
badge = logo.resize((badge_size, badge_size), Image.Resampling.LANCZOS)
canvas.paste(badge, (12, (H - badge_size) // 2), badge)

draw = ImageDraw.Draw(canvas)
f_word = ImageFont.truetype(caslon_path, 142)
f_tag = ImageFont.truetype(general_path, 62)
word_box = draw.textbbox((0, 0), "Farm Dip", font=f_word)
word_w = word_box[2] - word_box[0]
# Fit wordmark cleanly inside canvas width with balanced right margin
if 308 + word_w > W - 20:
    f_word = ImageFont.truetype(caslon_path, int(142 * (W - 328) / word_w))
draw.text((308, 38), "Farm Dip", font=f_word, fill=(35, 27, 30, 255))
draw.text((310, 206), "Pure desi ghee", font=f_tag, fill=(139, 127, 130, 255))
canvas.save(checkout_out, "PNG", optimize=True)
print(f"OK created {checkout_out} ({W}x{H})")

# Update small badge inside shopify/setup/social-share.jpg if present
import os
if os.path.exists(social_path):
    soc = Image.open(social_path).convert("RGBA")
    sd = ImageDraw.Draw(soc)
    sd.rectangle((100, 72, 252, 224), fill=(255, 248, 232, 255))
    sb_size = 132
    sb = logo.resize((sb_size, sb_size), Image.Resampling.LANCZOS)
    soc.paste(sb, (112, 82), sb)
    soc.convert("RGB").save(social_path, "JPEG", quality=92, optimize=True)
    print(f"OK updated {social_path} (2400x1256)")
`;
    execFileSync("python", ["-P", "-c", pyScript, master1024, caslonBold, generalMed, checkoutOut, socialPath], {
      stdio: "inherit",
    });
  } else {
    console.warn("Skipping checkout-logo.png font rendering (missing fonts; run npm run fonts first).");
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log("All logo, favicon, and Shopify brand assets generated successfully!");
}

main().catch((err) => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.error("Error generating favicons:", err);
  process.exit(1);
});
