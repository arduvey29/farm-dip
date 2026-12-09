"""
Cuts a jar out of a studio photo with a plain backdrop and saves it as a PNG with transparency,
cropped to the jar. Used by scripts/product-photos.mjs for the front shots, which are then placed
on white at sizes that match the pack (500 ml smaller than 1 L, 5 L biggest).

  python -I scripts/jar-cutout.py <photo> <out.png> [rotate_degrees] [threshold]

How: the backdrop is modelled as a smooth surface (a quadratic fitted to the photo's border), every
pixel that differs from it by more than the threshold is "jar", the largest such blob is kept, its
holes filled and its edge softened. The shadow under the jar is dropped because it is only darker
than the backdrop, not a different colour.
"""
import sys

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

src, out = sys.argv[1], sys.argv[2]
turn = float(sys.argv[3]) if len(sys.argv) > 3 else 0
thresh = float(sys.argv[4]) if len(sys.argv) > 4 else 22

img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
if max(img.size) > 2400:
    img = img.reduce(max(1, round(max(img.size) / 2000)))
if turn:
    img = img.rotate(-turn, expand=True)
a = np.asarray(img, dtype=np.float32)
h, w, _ = a.shape

# Backdrop: quadratic in x, y fitted to a border frame 4% wide.
b = max(4, int(min(h, w) * 0.04))
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
xs, ys = xx / w - 0.5, yy / h - 0.5
border = np.zeros((h, w), bool)
border[:b], border[-b:], border[:, :b], border[:, -b:] = True, True, True, True
basis = lambda X, Y: np.stack([np.ones_like(X), X, Y, X * X, Y * Y, X * Y], -1)
A = basis(xs[border], ys[border])
bg = np.empty_like(a)
full = basis(xs, ys)
for c in range(3):
    coef, *_ = np.linalg.lstsq(A, a[..., c][border], rcond=None)
    bg[..., c] = full @ coef
del full, A

# Difference from the backdrop, ignoring pure darkening (shadows): compare chromaticity and brightness separately.
lum = a.mean(-1, keepdims=True) + 1
bl = bg.mean(-1, keepdims=True) + 1
chroma = np.linalg.norm(a / lum - bg / bl, axis=-1) * 255
bright = (lum - bl)[..., 0]
diff = np.maximum(chroma * 1.6, np.abs(bright) * np.where(bright > 0, 1.0, 0.55))
mask = diff > thresh
mask = ndimage.binary_opening(mask, iterations=2)
lab, n = ndimage.label(mask)
if n == 0:
    raise SystemExit("no jar found")
sizes = ndimage.sum(mask, lab, range(1, n + 1))
mask = lab == (int(np.argmax(sizes)) + 1)
mask = ndimage.binary_closing(mask, iterations=6)
mask = ndimage.binary_fill_holes(mask)
# The jar is left-right symmetric and every row of it is one solid span, so near-white ghee that matched
# the backdrop (bites out of one side) is repaired from the other side, and the outline is smoothed.
rows = np.where(mask.any(1))[0]
lefts = np.array([np.argmax(mask[y]) for y in rows])
rights = np.array([w - 1 - np.argmax(mask[y, ::-1]) for y in rows])
centre = np.median((lefts + rights) / 2)
half = np.maximum(centre - lefts, rights - centre)
win = max(5, int(len(rows) * 0.015))
half = ndimage.grey_closing(half, size=win)  # fill narrow dips in the outline
half = ndimage.gaussian_filter1d(half.astype(np.float32), win / 4)
mask = np.zeros_like(mask)
for y, hw in zip(rows, half):
    mask[y, max(0, int(round(centre - hw))) : min(w, int(round(centre + hw)) + 1)] = True
mask = ndimage.binary_erosion(mask, iterations=1)
alpha = ndimage.gaussian_filter(mask.astype(np.float32), 1.2)
alpha = np.clip((alpha - 0.15) / 0.7, 0, 1)

ys_, xs_ = np.where(mask)
pad = 4
t, btm = max(0, ys_.min() - pad), min(h, ys_.max() + pad + 1)
l, r = max(0, xs_.min() - pad), min(w, xs_.max() + pad + 1)
# Colour: lift the studio light toward the warm off-white the other photos are balanced to,
# never darker, at most 1.35x per channel.
gain = np.clip(np.array([246, 242, 234], np.float32) / bg[border].mean(0), 1, 1.35)
a = np.clip(a * gain, 0, 255)
rgba = np.dstack([a, alpha * 255]).astype(np.uint8)[t:btm, l:r]
Image.fromarray(rgba, "RGBA").save(out)
bgc = bg[border].mean(0)
print(f"{out} {r - l}x{btm - t} backdrop {bgc.round().astype(int).tolist()}")
