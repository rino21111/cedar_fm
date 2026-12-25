"""Take the painted sunshine off the peak hut's timber, for after dark.
python3 tools/night-timber.py

The hut is painted on a bright morning, with sun falling in patches over the
boards. Under the night wash those patches still read as sunlight. This finds
them and paints the same boards in shade, keeping every pixel of the grain.
Writes assets/refuge-shade.webp and assets/crest-shade.webp, clear everywhere
else. js/refuge.js and js/alpine.js lay them down as the daylight goes.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

A = Path(__file__).resolve().parent.parent / 'assets'


def shade(name, wide, timber, keep, size=61, level=38):
    """timber and keep are boxes in room units, x0 y0 x1 y1."""
    im = np.asarray(Image.open(A / f'{name}.png').convert('RGB'))
    k = im.shape[1] / wide
    area = np.zeros(im.shape[:2], bool)
    for boxes, on in ((timber, True), (keep, False)):
        for b in boxes:
            x0, y0, x1, y1 = (round(v * k) for v in b)
            area[y0:y1, x0:x1] = on
    f = im.astype(np.float32)
    lum = f @ np.float32([.3, .59, .11])
    hue = cv2.cvtColor(im, cv2.COLOR_RGB2HSV)
    wood = (hue[..., 0] < 26) & (hue[..., 1] > 70)
    # The boards in shade nearby: a low percentile over a small neighbourhood
    half = size // 2
    base = np.zeros_like(f)
    ys = range(0, im.shape[0], 12)
    xs = range(0, im.shape[1], 12)
    grid = np.zeros((len(ys), len(xs), 3), np.float32)
    for i, y in enumerate(ys):
        for j, x in enumerate(xs):
            cut = np.s_[max(0, y - half):y + half, max(0, x - half):x + half]
            m = wood[cut] & area[cut]
            if m.sum() < 60:
                m = wood[cut]
            if m.sum() < 60:
                continue
            l = lum[cut][m]
            lo, hi = np.percentile(l, [level - 18, level + 12])
            grid[i, j] = f[cut][m][(l >= lo) & (l <= hi)].mean(0)
    base = cv2.resize(grid, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_LINEAR)
    bl = base @ np.float32([.3, .59, .11]) + 1
    over = np.clip((lum / bl - 1.12) / .3, 0, 1) * wood * area
    # Press the sunlit range into the last fifth above the shaded boards
    want = bl * (1.1 + .16 * np.clip(lum / bl - 1.1, 0, 2))
    out = base / bl[..., None] * want[..., None]
    rgba = np.dstack([np.clip(out, 0, 255), over * 255]).round().astype(np.uint8)
    rgba[rgba[..., 3] < 8] = 0
    Image.fromarray(rgba).save(A / f'{name}-shade.webp', lossless=True, method=6)
    return im, rgba


if __name__ == '__main__':
    shade('refuge', 960, [(0, 0, 960, 333)], [
        (56, 137, 116, 183), (113, 180, 128, 220),  # door glass and latch
        (175, 165, 235, 300),   # kettle and stove
        (257, 97, 731, 254),    # the view
        (386, 240, 620, 274),   # mugs, register and radio
        (785, 60, 960, 168), (875, 240, 960, 285),  # tools and pillows
        (745, 170, 960, 195)])
    shade('crest', 1620, [(166, 225, 520, 352)], [
        (242, 268, 334, 330), (420, 255, 482, 352)])
