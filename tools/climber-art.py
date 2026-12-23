"""Cut the small climber out of the game's own character paintings.
python3 tools/climber-art.py tools/climber-boots.png

Head, jacket and arms come from actions-coat.png, the pup from pup-home.png.
The boots are drawn by js/boots.js, so they come in as a picture of him
standing at four times size with his soles at 150, 650. Writes
assets/climber.webp and prints the boxes js/windward-climber.js needs.
"""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

A = Path(__file__).resolve().parent.parent / 'assets'
load = lambda p: np.asarray(Image.open(p).convert('RGBA')).copy()


def cut(im, poly, pad=4):
    """One piece, with everything outside the outline gone."""
    p = np.array(poly, np.float32)
    m = np.zeros(im.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.round(p * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    x0, y0 = np.floor(p.min(0)).astype(int) - pad
    x1, y1 = np.ceil(p.max(0)).astype(int) + pad
    x0, y0 = max(0, x0), max(0, y0)
    out = im[y0:y1, x0:x1].copy()
    out[..., 3] = (out[..., 3].astype(int) * m[y0:y1, x0:x1] // 255)
    return out, (x0, y0)


def outline(im, r=2.2, pad=5, colour=(22, 13, 16)):
    """Close the line round a piece where the scissors went through paint."""
    im = cv2.copyMakeBorder(im, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    a = im[..., 3].astype(np.float32) / 255
    d = cv2.distanceTransform((a < .5).astype(np.uint8), cv2.DIST_L2, 5)
    o = np.clip(r + .5 - d, 0, 1)
    k = np.maximum(a, o)
    rgb = im[..., :3] * a[..., None] + np.array(colour) * (1 - a[..., None])
    return np.dstack([rgb, k * 255]).clip(0, 255).astype(np.uint8), pad


def head(src):
    im, (x0, y0) = cut(src, [(84, 28), (200, 28), (202, 100), (192, 128), (172, 133), (158, 131), (153, 138), (134, 125), (108, 121), (96, 112), (84, 96)])
    # Clean shaven. Skin where the stubble was, the outline left alone.
    h, w = im.shape[:2]
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    X, Y = xs + x0, ys + y0
    m = np.zeros((h, w), np.uint8)
    jaw = np.array([(143, 106), (153, 101), (160, 105), (176, 107), (183, 106), (186, 112), (181, 126), (170, 131), (157, 129), (143, 119)], np.float32)
    cv2.fillPoly(m, [np.round((jaw - [x0, y0]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    lum = im[..., :3] @ np.array([.3, .59, .11])
    keep = np.clip((lum - 44) / 26, 0, 1) * (m / 255.)
    under = np.clip((Y - 113 + (X - 165) * .1) / 15, 0, 1)[..., None]
    skin = np.array([240, 171, 118]) * (1 - under) + np.array([203, 124, 84]) * under
    k = keep[..., None]
    im[..., :3] = im[..., :3] * (1 - k) + skin * k
    # A larger eye and brow, to be read at this size
    cx, cy, z = 171.5 - x0, 91.5 - y0, 1.3
    M = np.float32([[z, 0, cx * (1 - z) - .5], [0, z, cy * (1 - z)]])
    big = cv2.warpAffine(im[..., :3], M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    d = np.hypot((xs - cx) / 10.5, (ys - cy) / 15)
    k = np.clip((1 - d) * 6, 0, 1)[..., None] * (X < 180)[..., None]
    im[..., :3] = im[..., :3] * (1 - k) + big * k
    mouth = np.array([(171, 114.5), (175, 115.6), (179, 115), (182, 113.4)]) - [x0, y0]
    cv2.polylines(im, [np.round(mouth * 16).astype(np.int32)], False, (134, 66, 48, 255), 1, cv2.LINE_AA, 4)
    return im, (x0, y0)


def lift(im, gain, sat=1.12):
    """The paintings are lit for a room indoors. Bring up the lights only."""
    c = im[..., :3].astype(np.float32) / 255
    lum = (c @ np.float32([.3, .59, .11]))[..., None]
    g = 1 + (gain - 1) * np.clip((lum - .1) / .12, 0, 1)
    im[..., :3] = ((lum + (c - lum) * sat) * g * 255).clip(0, 255)
    return im


def torso(src):
    s = src.copy()
    # The throwing arm comes away and the jacket front goes on up to the collar
    strip = s[888:910, 934:968].copy()
    s[846:889, 934:968] = cv2.resize(strip, (34, 43), interpolation=cv2.INTER_LINEAR)
    # No seam left where the sleeve was sewn on
    patch = s[884:898, 893:905, :3].reshape(-1, 3).mean(0)
    m = np.zeros(s.shape[:2], np.uint8)
    cv2.ellipse(m, (923, 871), (20, 21), 0, 0, 360, 255, -1)
    m[:, 936:] = 0
    m[:858] = 0
    hood = (s[..., 0].astype(int) > s[..., 1].astype(int) + 14) & (np.arange(s.shape[1])[None] < 912)
    m[hood] = 0
    k = cv2.GaussianBlur(m, (0, 0), 1.6)[..., None] / 255.
    s[..., :3] = s[..., :3] * (1 - k) + patch * k
    return cut(s, [(876, 850), (886, 846), (903, 842), (926, 844), (946, 849), (956, 858), (962, 878), (966, 930), (962, 934), (948, 934), (942, 942), (900, 942), (876, 936), (878, 905), (886, 884), (880, 868)])


def main(boots):
    coat, dog, shoe = load(A / 'actions-coat.png'), load(A / 'pup-home.png'), load(boots)
    got = {}
    # name: piece, where its joint is on the painting
    im, o = head(coat); got['head'] = (im, o, (146, 122))
    im, o = torso(coat); got['torso'] = (im, o, (922, 940))
    got['fist'] = (*cut(coat, [(83, 158), (104, 157), (112, 150), (124, 145), (133, 149), (136, 160), (133, 171), (127, 178), (124, 190), (114, 193), (110, 205), (111, 224), (106, 240), (90, 243), (74, 236), (72, 214), (79, 203), (83, 190), (86, 179), (83, 170)]), (124, 157))
    got['open'] = (*cut(coat, [(906, 872), (912, 862), (930, 856), (931, 846), (948, 843), (960, 845), (990, 834), (999, 821), (1013, 811), (1034, 811), (1040, 832), (1032, 848), (1015, 855), (998, 852), (966, 874), (960, 884), (942, 886), (925, 890), (911, 884)]), (921, 873))
    got['boot'] = (*cut(shoe, [(110, 559), (164, 559), (172, 584), (216, 612), (216, 648), (110, 648)]), (142, 644))
    got['pup'] = (*cut(dog, [(105, 48), (285, 48), (285, 165), (243, 166), (242, 196), (221, 217), (190, 197), (170, 176), (140, 180), (105, 160)]), (205, 190))
    size = dict(head=1.08, torso=.76, fist=.66, open=.6, boot=.6, pup=.6)
    # Arms are laid flat, shoulder to palm, so they can be drawn at any reach.
    palm = dict(fist=(92, 226), open=(1016, 833))
    sheet, boxes, x = np.zeros((190, 760, 4), np.uint8), {}, 2
    for n, (im, (ox, oy), (jx, jy)) in got.items():
        z, jx, jy = size[n], jx - ox, jy - oy
        im = lift(im, dict(head=1.1, torso=1.5, fist=1.1, open=1.1, boot=1.3, pup=1.12)[n])
        # Premultiplied, so no edge picks up the colour of nothing
        f = im.astype(np.float32) / 255
        f[..., :3] *= f[..., 3:]
        w, h = round(im.shape[1] * z), round(im.shape[0] * z)
        f = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA if z < 1 else cv2.INTER_CUBIC)
        jx, jy = jx * z, jy * z
        if n in palm:
            dx, dy = (palm[n][0] - ox) * z - jx, (palm[n][1] - oy) * z - jy
            q, w, h = np.arctan2(dy, dx), round(np.hypot(dx, dy)) + 40, 56
            c, k = np.cos(q), np.sin(q)
            f = cv2.warpAffine(f, np.float32([[c, k, 18 - c * jx - k * jy], [-k, c, 28 + k * jx - c * jy]]), (w, h), flags=cv2.INTER_CUBIC)
            jx, jy = 18, 28
        f = f.clip(0, 1)
        f[..., :3] /= np.maximum(f[..., 3:], 1e-3)
        f, pad = outline((f * 255).clip(0, 255).astype(np.uint8), 4.6 if n != 'pup' else 7, 9)
        jx, jy, (h, w) = jx + pad, jy + pad, f.shape[:2]
        sheet[2:2 + h, x:x + w] = f
        boxes[n] = [x, 2, w, h, round(jx, 1), round(jy, 1)]
        x += w + 4
    Image.fromarray(sheet[:, :x]).save(A / 'climber.webp', lossless=True, method=6)
    print(json.dumps(boxes), x)


main(sys.argv[1])
