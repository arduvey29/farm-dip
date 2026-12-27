"""
Makes the small-size mark of the Farm Dip logo: the banyan and the farmer from the centre of the
badge, in the badge's own dark green and gold rings. The full badge (lettering and all) turns to a
smudge below about 64 px, so favicons up to 48 px use this mark; bigger icons keep the full badge.

  python -P scripts/logo-mark.py <public/logo.jpeg> <out.png> [size]

The crop is in the source logo's pixels (1240 x 1269), so it only fits that artwork. If the client
sends a new logo, check the crop again.
"""
import sys

from PIL import Image, ImageDraw, ImageOps

src, out = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 512

# Tree trunk, canopy and the seated farmer, centred.
CX, CY, R = 400, 420, 260
GREEN = (20, 52, 14, 255)  # the badge's outer ring
GOLD = (165, 118, 12, 255)  # the badge's inner ring

big = 2048  # draw large, then scale down for clean edges
img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
scene = img.crop((CX - R, CY - R, CX + R, CY + R)).resize((big, big), Image.Resampling.LANCZOS).convert("RGBA")

mask = Image.new("L", (big, big), 0)
ImageDraw.Draw(mask).ellipse((0, 0, big - 1, big - 1), fill=255)
mark = Image.new("RGBA", (big, big), (0, 0, 0, 0))
mark.paste(scene, (0, 0), mask)

d = ImageDraw.Draw(mark)
outer = round(big * 0.068)
gap = round(big * 0.018)
gold = round(big * 0.02)
d.ellipse((0, 0, big - 1, big - 1), outline=GREEN, width=outer)
d.ellipse((outer, outer, big - 1 - outer, big - 1 - outer), outline=(255, 255, 255, 255), width=gap)
o = outer + gap
d.ellipse((o, o, big - 1 - o, big - 1 - o), outline=GOLD, width=gold)

mark.resize((size, size), Image.Resampling.LANCZOS).save(out, "PNG", optimize=True)
print(f"OK {out} ({size}x{size})")
