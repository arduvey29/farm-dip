"""
Cuts the circular Farm Dip logo out of public/logo.jpeg onto a transparent square canvas, keeping the
interior of the emblem opaque white so it stays crisp on both cream headers and dark green footers.

  python -I scripts/logo-cutout.py <src.jpeg> <out.png> [size] [pad_ratio]

- size: output square pixel size (default 512)
- pad_ratio: padding on each side as a fraction of output size (default 0.015)
"""
import sys
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

src = sys.argv[1]
out = sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 512
pad_ratio = float(sys.argv[4]) if len(sys.argv) > 4 else 0.015

img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
a = np.asarray(img, dtype=np.float32)
h, w, _ = a.shape

# Neutral near-white pixels (tolerant of slight JPEG compression near 250-255).
spread = a.max(axis=-1) - a.min(axis=-1)
min_ch = a.min(axis=-1)
bg_candidate = (min_ch >= 228) & (spread <= 20)
fg_raw = ~bg_candidate

# Build a sealed interior barrier: bridging small white gaps where the side olive leaves meet
# the outer dark-green ring guarantees the flood-fill never leaks into the sky or wordmark banner.
yy, xx = np.mgrid[0:h, 0:w]
# Find the circular seal's centre and radius from the dark-green outer ring (top and bottom arcs).
dark = (a[..., 0] < 60) & (a[..., 1] < 80) & (a[..., 2] < 50)
dys, dxs = np.where(dark)
# Exclude the small top/bottom side-leaf tips by fitting on columns in the middle 50% width.
mid = (dxs > w * 0.25) & (dxs < w * 0.75)
top_y = float(np.percentile(dys[mid], 0.1))
bot_y = float(np.percentile(dys[mid], 99.9))
cy = (top_y + bot_y) / 2.0
ry = (bot_y - top_y) / 2.0
# Use rows in the middle 30% height to measure the horizontal outer edge of the ring.
# (The side leaf flourishes stick slightly outside the ring just below the midline, so sample slightly above.)
ring_rows = (dys > cy - ry * 0.55) & (dys < cy - ry * 0.15)
left_x = float(np.percentile(dxs[ring_rows], 0.2))
right_x = float(np.percentile(dxs[ring_rows], 99.8))
# At y = cy - ry * 0.35 (mean), solve for rx from ellipse equation.
ring_ys_band = dys[ring_rows]
dx_from_top_mid = np.abs(ring_ys_band - cy) / ry
valid = dx_from_top_mid < 0.7
cx = float((np.percentile(dxs[ring_rows][valid], 0.2) + np.percentile(dxs[ring_rows][valid], 99.8)) / 2.0)
rx_samples = np.abs(dxs[ring_rows][valid] - cx) / np.sqrt(1.0 - dx_from_top_mid[valid] ** 2)
rx = float(np.percentile(rx_samples, 99.2))
# Protect strictly inside the outer ring (1.5% inset) so the sky, banner, and text stay opaque white
# while every exterior background gap around the ring and side leaves becomes cleanly transparent.
inside_ring = ((xx - cx) / (rx * 0.99)) ** 2 + ((yy - cy) / (ry * 0.99)) ** 2 <= 1.0
barrier = fg_raw | inside_ring

# Flood-fill from the image border around the sealed barrier.
seed = np.zeros((h, w), dtype=bool)
seed[0, :] = True
seed[-1, :] = True
seed[:, 0] = True
seed[:, -1] = True
exterior = ndimage.binary_propagation(seed & (~barrier), mask=~barrier)

# Clean anti-aliased edge: compute soft alpha only in a 2px band immediately bordering exterior,
# and de-fringe near-white RGB so there is no white halo on dark backgrounds.
edge_band = ndimage.binary_dilation(exterior, iterations=2) & (~exterior) & (~inside_ring)
white_dist = np.linalg.norm(255.0 - a, axis=-1)
soft_alpha = np.clip((white_dist - 18.0) / 70.0, 0.0, 1.0)

alpha = np.ones((h, w), dtype=np.float32)
alpha[exterior] = 0.0
# Only soften bright edge pixels so dark green outer ring / leaf pixels remain solid.
bright_edge = edge_band & (min_ch >= 140)
alpha[bright_edge] = np.minimum(alpha[bright_edge], soft_alpha[bright_edge])

# Color decontamination against white background for semi-transparent edge pixels.
rgb = a.copy()
semi = (alpha > 0.02) & (alpha < 0.98)
for c in range(3):
    rgb[..., c][semi] = np.clip((a[..., c][semi] - 255.0 * (1.0 - alpha[semi])) / alpha[semi], 0.0, 255.0)

# Remove tiny isolated stray speckles outside the main logo (if any).
solid = alpha > 0.08
lab, n = ndimage.label(solid)
if n > 1:
    sizes = ndimage.sum(solid, lab, range(1, n + 1))
    keep = np.zeros(n + 1, dtype=bool)
    max_sz = max(sizes)
    for idx, sz in enumerate(sizes, start=1):
        if sz >= max_sz * 0.002:
            keep[idx] = True
    alpha[~keep[lab]] = 0.0

ys, xs = np.where(alpha > 0.05)
t, btm = int(ys.min()), int(ys.max()) + 1
l, r = int(xs.min()), int(xs.max()) + 1
crop = np.dstack([rgb, alpha * 255.0]).astype(np.uint8)[t:btm, l:r]
crop_img = Image.fromarray(crop, "RGBA")

# Fit cleanly onto a square transparent canvas with balanced padding.
cw, ch = crop_img.size
inner = max(1, int(round(size * (1.0 - 2.0 * pad_ratio))))
scale = inner / max(cw, ch)
nw = max(1, int(round(cw * scale)))
nh = max(1, int(round(ch * scale)))
resized = crop_img.resize((nw, nh), Image.Resampling.LANCZOS)

canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
canvas.save(out, "PNG", optimize=True)
print(f"{out} {size}x{size} (cropped {cw}x{ch}, placed {nw}x{nh})")
