"""Paint the Weeping Stair for js/weepingstair.js.  python3 tools/weepingstair-art.py [layer]

The wet rock, moss and falling water are quilted out of the waterfall
paintings already in the game (fallsview, ravine and crag), shaped round the
walks in the game file and put under a full moon. Shares its tools with
lanternwood-art.py. Writes assets/weepingstair-{far,mid,rock,bits}.webp
"""
import importlib.util, json, subprocess, sys
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('wood_art', HERE / 'lanternwood-art.py')
T = importlib.util.module_from_spec(spec)
spec.loader.exec_module(T)
A, F, value, smooth, join, dusk, Sheet, stock, art = T.A, T.F, T.value, T.smooth, T.join, T.dusk, T.Sheet, T.stock, T.art
JS = """const w={};const c={window:w,Discover:{add(){}},document:{}};for(const f of %s){require('vm').runInNewContext(require('fs').readFileSync(f,'utf8'),c);c.Climb=w.Climb}const L=w.Weepingstair;console.log(JSON.stringify({W:L.W,H:L.H,floor:L.floorway.path,islands:L.islands.map(p=>p.path),stones:L.stones.map(s=>s.surface.path),falls:L.falls,wells:L.wells.map(w=>({x:w.x,y:w.y,great:w.great}))}))"""
G = json.loads(subprocess.check_output(['node', '-e', JS % json.dumps([str(HERE.parent / 'js' / f) for f in ('climb.js', 'weepingstair.js')])]))
W, H = round(G['W'] * F), round(G['H'] * F)

# ---- moonlight
ROCK = [(0, '#050716'), (.14, '#0c1433'), (.32, '#1d2f5c'), (.52, '#3f6090'), (.74, '#93b6d8'), (1, '#f1fbff')]
MOSS = [(0, '#04101f'), (.16, '#08283a'), (.36, '#0f5158'), (.58, '#2f8c7a'), (.8, '#93d6ac'), (1, '#f4ffe0')]


def moss(c, gain=.8):
    return dusk(c, .26, gain, MOSS, (.5, .86, .92))


def stone(c, gain=.8):
    c = c.astype(np.float32)
    green = np.clip((c[..., 1] - np.maximum(c[..., 2] + 24, c[..., 0] * .94)) / 34, 0, 1)[..., None]
    return dusk(c, .2, gain, ROCK, (.66, .8, 1.1)) * (1 - green) + moss(c, gain) * green


def bloom(c, gain=.9):
    return dusk(c, .72, gain, MOSS, (.86, .86, 1.12))


def air(depth, colour=(70, 104, 168)):
    fog = np.array(colour, np.float32)
    return lambda c, gain=.82: stone(c, gain) * (1 - depth) + fog * depth


# ---- quilts
@lru_cache(None)
def beds(kind):
    """Clean patches of one stuff, at the size they are painted in the room."""
    cut = lambda n, x0, y0, x1, y1, z=F: cv2.resize(art(n)[y0:y1, x0:x1], None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC).astype(np.float32)
    if kind == 'wet':
        # Even out the daylight they were painted in, so nothing repeats
        even = lambda c: np.clip(c * (92 / np.maximum(cv2.GaussianBlur(c.mean(2), (0, 0), 26), 30))[..., None] ** .85, 0, 255)
        return [even(c) for c in [cut('fallsview', 905, 212, 1070, 395), cut('fallsview', 1278, 206, 1400, 335), cut('ravine', 1290, 70, 1362, 170), cut('fallsview', 930, 230, 1050, 380)]]
    if kind == 'crag':
        return [cut('crag', 230, 90 + i * 210, 860, 90 + i * 210 + 330, 1.05) for i in range(5)]
    if kind == 'moss':
        return [cut('fallsview', 905, 136, 1062, 178), cut('fallsview', 1290, 138, 1400, 180), cut('ravine', 1262, 216, 1330, 262)]
    return [cut('fallsview', 1092, 212, 1262, 398), cut('fallsview', 1092, 212, 1262, 398)[:, ::-1]]


def quilt(kind, w, h, seed, tile=(150, 170), over=34, dark=22):
    r = np.random.default_rng(seed)
    out = None
    while out is None or out.shape[1] < w:
        col = None
        while col is None or col.shape[0] < h:
            b = beds(kind)[r.integers(len(beds(kind)))]
            th, tw = min(tile[1], b.shape[0]), min(tile[0], b.shape[1])
            tw = min(tw, min(q.shape[1] for q in beds(kind)))
            y, x = r.integers(0, b.shape[0] - th + 1), r.integers(0, b.shape[1] - tw + 1)
            c = b[y:y + th, x:x + tw]
            if r.random() < .5:
                c = c[:, ::-1]
            col = c if col is None else join(col, c, min(over, col.shape[0] // 2, th // 2), 0)
        col = col[:h]
        out = col if out is None else join(out, col, over, 1)
    return out[:, :w]


def line(n, step, seed, amp=1.0):
    """A wandering line of n samples."""
    r = np.random.default_rng(seed)
    k = np.arange(0, n + step * 2, step)
    return np.interp(np.arange(n), k, r.normal(0, amp, len(k)))


def turf(s, x0, tops, seed, thick=1.0, gain=.8, shade=moss):
    """Moss along a walk: blades standing up from it, tongues hanging over it."""
    n = len(tops)
    r = np.random.default_rng(seed)
    top = int(tops.min()) - 14
    h = int(tops.max()) - top + 90
    lo = np.clip((15 + line(n, 34, seed + 1, 7) + line(n, 9, seed + 2, 5)) * thick, 5, 64)
    # Now and then a longer tongue
    for _ in range(n // 70):
        c, wd, d = r.integers(0, n), r.uniform(7, 16), r.uniform(12, 40) * thick
        lo += d * np.exp(-((np.arange(n) - c) / wd) ** 2)
    blades = np.maximum(line(n, 2, seed + 3, 2.0), 0) * 1.6 + 1.5
    ends = np.clip(np.minimum(np.arange(n), n - np.arange(n)) / 16, 0, 1)
    y = np.arange(h)[:, None] + top
    d = y - tops[None]
    a = np.clip(d + blades[None] * ends + .5, 0, 1) * np.clip(lo[None] * (.35 + .65 * ends) - d + .5, 0, 1)
    c = shade(quilt('moss', n, h, seed + 5, (120, 54), 24), gain)
    # The moon is on top of it and nothing is underneath
    u = np.clip(d / np.maximum(lo[None], 1), 0, 1)
    c = c * (1.25 - .95 * u)[..., None] + np.array([150, 214, 214]) * np.exp(-((d - .5) / 2.0) ** 2)[..., None] * .55
    s.put(np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8), x0, top)


def vines(s, x, y, length, seed, gain=.7):
    r = np.random.default_rng(seed)
    n = max(6, int(length / 5))
    w = 50
    im = np.zeros((int(length) + 20, w, 4), np.uint8)
    q = np.linspace(0, 1, n)
    px = w / 2 + np.sin(q * r.uniform(2, 5) + r.uniform(0, 6)) * 5 * q
    pts = np.stack([px, q * length + 4], 1)
    cv2.polylines(im, [(pts * 16).astype(np.int32)], False, (10, 40, 52, 255), 2, cv2.LINE_AA, 4)
    for i, (a, b) in enumerate(pts):
        z = (1 - q[i] * .6) * r.uniform(2.2, 4.4)
        d = 1 if i % 2 else -1
        col = np.array([46, 128, 118]) * gain * r.uniform(.5, 1.35)
        cv2.ellipse(im, (int((a + d * z) * 16), int(b * 16)), (int(z * 16), int(z * 9)), d * 28, 0, 360, (*[int(v) for v in np.clip(col, 0, 255)], 255), -1, cv2.LINE_AA, 4)
    s.put(im, x - w / 2, y)


def island(s, path, depth, seed, shade=stone, gain=.86, kind='wet', green=1.0, hang=True, ends=(True, True), mossy=moss):
    """A piece of the gorge that never came down. Flat on top, roots below."""
    p = np.array(path, np.float32)
    x0, x1 = p[0, 0] - 7, p[-1, 0] + 7
    n = int(x1 - x0)
    tops = np.interp(np.arange(n) + x0, p[:, 0], p[:, 1])
    u = np.arange(n) / n
    r = np.random.default_rng(seed)
    lean = r.uniform(.4, .6)
    v = np.where(u < lean, u / lean, (1 - u) / (1 - lean))
    if not ends[0]:
        v = np.where(u < lean, 1, v)
    if not ends[1]:
        v = np.where(u > lean, 1, v)
    body = np.clip(v, 0, 1) ** .62 * depth
    # Broken off in columns, some longer than others
    k = 0
    while k < n:
        wd = int(r.uniform(26, 74))
        q = np.arange(k, min(n, k + wd))
        z = (q - k) / wd
        body[q] = body[q] * r.uniform(.76, 1.06) + np.sin(z * np.pi) ** .7 * r.uniform(6, 24)
        k += wd
    body = np.maximum(body + line(n, 7, seed + 3, 3), 13)
    top = int(tops.min()) - 4
    h = int((tops + body).max()) - top + 6
    y = np.arange(h)[:, None] + top
    d = y - tops[None]
    a = np.clip(d + .5, 0, 1) * np.clip(body[None] - d + .5, 0, 1)
    solid = cv2.copyMakeBorder((a > .5).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT)
    if not ends[0]:
        solid[:, 0] = solid[:, 1]
    if not ends[1]:
        solid[:, -1] = solid[:, -2]
    e = cv2.distanceTransform(solid, cv2.DIST_L2, 5)[1:-1, 1:-1]
    c = shade(quilt(kind, n, h, seed + 9, (150, 170) if kind == 'wet' else (260, 280)), gain)
    round_ = .22 + .78 * smooth(e, 0, 26)
    down = 1.12 - .86 * np.clip(d / (depth * 1.05), 0, 1) ** .8
    c = c * (round_ * down)[..., None]
    # A cold edge where the moon comes round the side
    gx = cv2.Sobel(cv2.GaussianBlur(e, (0, 0), 3), cv2.CV_32F, 1, 0)
    rim = np.exp(-((e - 2.2) / 1.8) ** 2) * np.clip(-gx * .5 + .1, 0, 1) * np.clip(1.1 - d / depth, 0, 1)
    c += rim[..., None] * np.array([104, 150, 200]) * gain
    im = np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8)
    if hang:
        for i in range(max(2, n // 90)):
            i_ = int(r.uniform(.06, .94) * n)
            vines(s, x0 + i_, tops[i_] + body[i_] - 10, r.uniform(26, 110), seed * 31 + i, gain)
    s.put(im, x0, top)
    turf(s, int(x0), tops, seed + 40, green, gain, mossy)


def save(name, c, q=88):
    im = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
    f = A / f'weepingstair-{name}.webp'
    im.save(f, quality=q, method=6, alpha_quality=92)
    print(name, im.size, f.stat().st_size // 1024, 'KB')


PLANT = dict(fern=(20, 60, 480, 270), stones=(535, 60, 505, 270), lupin=(20, 380, 490, 275), daisy=(545, 400, 495, 255), fir=(1090, 20, 490, 310))


def bed(s, x, y, name, scale, flip=False, shade=moss, sink=8):
    im = stock('roadflora', *PLANT[name])
    w, h = round(im.shape[1] * scale), round(im.shape[0] * scale)
    s.put(im, x - w / 2, y - h + sink, flip, (w, h), shade)


def cliff(s, side, edge, seed, shade, gain, kind='wet', top=0, tile=(150, 170)):
    """The wall of the gorge. `edge` is where it faces the open air."""
    h = s.c.shape[0] - top
    w = int(edge if side < 0 else s.c.shape[1] - edge) + 14
    e = line(h, 120, seed, 4) + line(h, 31, seed + 1, 3) + line(h, 8, seed + 2, 1.4)
    c = shade(quilt(kind, w, h, seed + 3, tile), gain)
    x = np.arange(w)[None]
    d = (w - 14 - x if side < 0 else x - 14) + e[:, None] + 3
    c = c * (.2 + .8 * smooth(d, 0, 30))[..., None] * (1 - .55 * smooth(d, 70, 260))[..., None]
    c += (np.exp(-((d - 2.4) / 2) ** 2) * (.4 + .6 * value((h, w), 60, seed)))[..., None] * np.array([92, 136, 190]) * gain
    s.put(np.dstack([np.clip(c, 0, 255), np.clip(d, 0, 1) * 255]).astype(np.uint8), 0 if side < 0 else edge - 14, top)


def scaled(path):
    return [(x * F, y * F) for x, y in path]


def layer_rock():
    s = Sheet(W, H)
    r = np.random.default_rng(5)
    px = lambda v: v * F
    cliff(s, -1, px(150), 11, stone, .8)
    cliff(s, 1, px(1770), 23, stone, .8, top=int(px(352)))
    # Shelves the moss has found on the way up the walls
    for i, y in enumerate((5980, 5610, 5220, 4960, 4560, 4300, 3920, 3460, 3180, 2860, 2440, 2120, 1880, 1700, 1300, 1020, 700, 420, 160)):
        n = int(r.uniform(90, 190))
        e = np.arange(n)
        t = px(y) + 34 * (e / n) ** 2 + line(n, 20, i + 70, 3)
        turf(s, int(px(150) - n + 6), t, 200 + i, 1.5, .62)
        bed(s, px(150) - n * .5, px(y) + 12, ('fern', 'fir', 'lupin')[i % 3], r.uniform(.26, .4), i % 2 > 0, lambda c: moss(c, .62))
    for i, y in enumerate((5900, 5650, 5120, 4800, 4440, 4160, 3700, 3420, 3090, 2760, 2380, 2060, 1840, 1560, 1290, 900, 640)):
        n = int(r.uniform(90, 190))
        e = np.arange(n)
        t = px(y) + 34 * (1 - e / n) ** 2 + line(n, 20, i + 90, 3)
        turf(s, int(px(1770) - 6), t, 230 + i, 1.5, .62)
        bed(s, px(1770) + n * .5, px(y) + 12, ('fir', 'fern', 'lupin')[i % 3], r.uniform(.26, .4), i % 2 > 0, lambda c: moss(c, .62))
    # ---- the islands
    depths = [250, 170, 230, 250, 170, 210, 150, 160, 240, 200, 220, 330]
    for i, p in enumerate(G['islands']):
        q = scaled(p)
        if i in (1, 4, 11):
            q = q + [(W + 20, q[-1][1])]
            island(s, q, depths[i] * F, 300 + i, gain=.88, ends=(True, False))
        else:
            island(s, q, depths[i] * F, 300 + i, gain=.88)
        a, b = p[0][0], min(1900, p[-1][0])
        x, k = a + 16, 0
        while x < b - 14:
            y = np.interp(x, [t[0] for t in p], [t[1] for t in p])
            near = min([abs(x - w['x']) for w in G['wells'] if abs(w['y'] - y) < 40] + [999])
            if near > 58:
                n = ('daisy', 'fern', 'lupin', 'daisy', 'stones', 'fern', 'fir')[(k * 3 + i) % 7]
                sc = r.uniform(.12, .22) if k % 3 else r.uniform(.22, .34)
                bed(s, px(x), px(y), n, sc, r.random() < .5, bloom if n == 'lupin' else (lambda c, g=r.uniform(.6, .85): moss(c, g)), 7)
            x += r.uniform(24, 60)
            k += 1
    # ---- the floor, and a stream over it that is only ankle deep
    p = np.array(scaled(G['floor']))
    xs = np.arange(W)
    tops = np.interp(xs, p[:, 0], p[:, 1])
    y0 = int(tops.min()) - 4
    hh = H - y0
    d = np.arange(hh)[:, None] + y0 - tops[None]
    c = stone(quilt('wet', W, hh, 77), .8) * np.clip(1.05 - d / 260, .12, 1)[..., None]
    s.put(np.dstack([np.clip(c, 0, 255), np.clip(d + .5, 0, 1) * 255]).astype(np.uint8), 0, y0)
    l, rr = int(px(545)), int(px(1452))
    turf(s, 0, tops[:l], 61, 1.6, .8)
    turf(s, rr, tops[rr:], 62, 1.6, .8)
    for x in list(np.arange(160, 540, 34)) + list(np.arange(1466, 1780, 34)):
        x += r.uniform(-10, 10)
        n = ('fern', 'daisy', 'lupin', 'fern', 'stones', 'daisy')[r.integers(6)]
        bed(s, px(x), np.interp(px(x), xs, tops), n, r.uniform(.16, .4), r.random() < .5, bloom if n == 'lupin' else (lambda c, g=r.uniform(.6, .85): moss(c, g)))
    for row in range(3):
        for x in np.arange(-20, 1940, 62):
            if 556 + row * 26 < x < 1444 - row * 26:
                continue
            bed(s, px(x + r.uniform(-14, 14)), np.interp(px(x), xs, tops) + 50 + row * 46, ('fern', 'fir', 'stones', 'fern')[r.integers(4)], .44 + row * .06, r.random() < .5, lambda c, g=.52 - row * .13: moss(c, g))
    save('rock', s.c)


def column(s, x, w, top, seed, shade, gain, kind):
    """One tower of the gorge: a bundle of upright slabs, no two as tall."""
    r = np.random.default_rng(seed)
    n = int(w * 1.7)
    h = s.c.shape[0] - int(top)
    tex = shade(quilt(kind, n, h, seed + 4, (150, 170) if kind == 'wet' else (260, 280)), gain)
    k = 5
    at = np.linspace(-.42, .42, k) + r.uniform(-.05, .05, k)
    tall = (np.abs(at) * 1.5) ** 1.4 * w * 1.5 + r.uniform(0, w * .45, k)
    tall -= tall.min()
    for i in np.argsort(tall):
        half = w * r.uniform(.15, .22)
        cx = n / 2 + at[i] * w
        # Edges break off in steps, and the foot is wider than the head
        def side(q):
            e = np.repeat(np.random.default_rng(seed * 9 + i * 2 + q).normal(0, w * .022, h // 46 + 2), 46)[:h]
            return half + e + line(h, 9, seed + i + q, 1.4) + np.arange(h) * .02
        l, rr = side(0), side(1)
        xs, ys = np.arange(n)[None], np.arange(h)[:, None]
        slope = tall[i] + (xs - cx) * r.uniform(-.35, .35) + line(n, 11, seed + i, 5)[None]
        d = np.minimum(np.minimum(xs - (cx - l[:, None]), (cx + rr[:, None]) - xs), (ys - slope) * .8)
        lit = (.42 + .58 * smooth(d, 0, w * .055)) * (.74 + .44 * np.clip((xs - cx) / half, -1, 1) * .8 + .1)
        c = tex * lit[..., None]
        s.put(np.dstack([np.clip(c, 0, 255), np.clip(d + .5, 0, 1) * 255]).astype(np.uint8), x - n / 2, top)
        e = np.arange(int(half * 1.9)) + int(cx - half * .95)
        e = e[(e >= 0) & (e < n)]
        green = lambda c, g=.8: shade(c, g)
        turf(s, int(x - n / 2 + e[0]), top + slope[0, e] + 1, seed + 7 + i, 1.0, gain, green)
        for _ in range(1 + int(half > 20)):
            q = r.choice(e)
            q = int(np.clip(q, cx - half * .4, cx + half * .4))
            bed(s, x - n / 2 + q, top + slope[0, q] + 4, ('fir', 'fir', 'fern')[r.integers(3)], half * r.uniform(.0026, .0036), r.random() < .5, green, 5)


def fog(s, colour, a, b, power):
    """Lower down there is more air in the way."""
    h = s.c.shape[0]
    k = (smooth(np.arange(h), a, b) * power)[:, None, None].astype(np.float32)
    s.c[..., :3] = s.c[..., :3] * (1 - k) + np.array(colour, np.float32) * k


def layer_far():
    # Moves .3 as far as he does
    w, h = 1440 * 4 // 3, 1560 * 4 // 3
    s = Sheet(w, h)
    r = np.random.default_rng(3)
    for depth, tops, n, wd in ((.8, (240, 760), 15, (70, 150)), (.62, (420, 1050), 11, (110, 220))):
        for i in range(n):
            x = (i + r.uniform(.1, .9)) / n * w
            column(s, x, r.uniform(*wd), r.uniform(*tops) + 560 * np.sin(x / w * np.pi) ** 2, 400 + i + int(depth * 100), air(depth), .82, 'crag')
    for i, (x, y, l) in enumerate(((700, 900, 150), (1240, 1130, 170), (420, 1300, 130))):
        p = [(x, y + 4), (x + l * .4, y), (x + l, y + 5)]
        island(s, p, l * .8, 500 + i, lambda c, g: air(.76)(c), .82, hang=False, green=.6, mossy=lambda c, g: moss(c, .9) * .26 + np.array([70, 104, 168]) * .74)
    fog(s, (58, 82, 150), h * .35, h, .72)
    save('far', T.recede(s.c, (52, 74, 142), .42, 1.6), 84)


def layer_mid():
    # Moves .62 as far as he does
    w, h = 1560 * 4 // 3, 2630 * 4 // 3
    s = Sheet(w, h)
    r = np.random.default_rng(9)
    f = lambda c, g=.8: stone(c, .62) * .5 + np.array([42, 68, 140]) * .5
    m = lambda c, g=.8: moss(c, .62) * .5 + np.array([42, 68, 140]) * .5
    for i, (x, wd, top) in enumerate(((120, 330, 700), (1900, 380, 420), (620, 230, 1750), (1560, 240, 1500), (1060, 200, 2350), (300, 260, 2250), (1960, 300, 1900))):
        column(s, x, wd, top, 600 + i, f, .8, 'crag')
    for i, (x, y, l) in enumerate(((300, 1250, 230), (980, 1480, 260), (1500, 1120, 200), (760, 2080, 300), (1330, 2240, 240), (160, 1880, 220))):
        p = [(x, y + 5), (x + l * .3, y), (x + l * .7, y + 4), (x + l, y + 7)]
        island(s, p, l * .82, 700 + i, f, .8, green=.9, mossy=m)
        for u in (.24, .46, .76):
            bed(s, x + l * u, y + 4, ('fir', 'fern', 'fern', 'fir')[r.integers(4)], l * r.uniform(.0006, .00095), r.random() < .5, m)
    fog(s, (32, 56, 118), h * .5, h, .5)
    save('mid', T.recede(s.c, (40, 60, 126), .56, 2.2), 86)


def water():
    """One stretch of falling water that meets itself end to end."""
    a = quilt('fall', 220, 860, 4, (224, 230), 80, 0)[:, :220]
    n, over = 640, 90
    # Wrap: blend the overrun back over the start along a quiet seam
    b = join(a[40:n + 40], a[40 - 0:40 + 0 + over] * 0 + a[40:40 + over], 1, 0)[:n]
    k = smooth(np.arange(over), 0, over)[:, None, None]
    b[:over] = a[n + 40:n + 40 + over] * (1 - k) + a[40:40 + over] * k
    lum = b @ np.array([.3, .45, .25], np.float32) / 255
    # Bring the threads out of the white
    wide = cv2.GaussianBlur(np.concatenate([lum] * 3), (0, 0), 15)[n:2 * n]
    lum = np.clip(.56 + (lum - wide) * 1.5 + (wide - .6) * .35, 0, 1)
    blue = np.clip((b[..., 2] - b[..., 0] * .8 + 10) / 60, 0, 1)
    al = np.clip(smooth(lum, .2, .62) * (.35 + .65 * blue), 0, 1)
    x = np.arange(220)
    ph = np.arange(n) / n * 2 * np.pi
    ed = 13 + 5 * np.sin(ph * 5)[:, None] + 4 * np.sin(ph * 11 + 1)[:, None]
    er = 13 + 5 * np.sin(ph * 4 + 2)[:, None] + 4 * np.sin(ph * 13)[:, None]
    al = al * smooth(x[None], ed - 10, ed + 8) * smooth(219 - x[None], er - 10, er + 8)
    c = T.ramp(np.clip(lum * 1.05, 0, 1), [(0, '#0b2c66'), (.35, '#2c78c4'), (.6, '#7cc8f4'), (.8, '#d3f3ff'), (1, '#ffffff')])
    return np.dstack([c, al * 255]).astype(np.uint8)


def ring(rx, ry, tall, seed, glyphs=True):
    """A hoop of old masonry seen a little from above. Back half, then front."""
    w, h = int(rx * 2 + 8), int(ry * 2 + tall + 10)
    cx, cy = w / 2, ry + 4
    tex = stone(quilt('crag', int(np.pi * rx * 2.1), int(tall + 30), seed, (200, 200)), 1.05)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    out = []
    for front in (False, True):
        u = np.clip((xs - cx) / rx, -1, 1)
        q = np.sqrt(1 - u ** 2) * ry
        rim = cy + (q if front else -q)
        inner = cy + (np.sqrt(np.clip(1 - ((xs - cx) / (rx - 9)) ** 2, 0, 1)) * (ry - 5)) * (1 if front else -1)
        d = ys - rim
        a = np.where(np.abs(xs - cx) <= rx, np.clip(d + .5, 0, 1) * np.clip(tall - d + .5, 0, 1), 0)
        ang = np.arcsin(u) / np.pi + .5
        tx = np.clip(ang * (tex.shape[1] / 2 - 2) + (0 if front else tex.shape[1] / 2), 0, tex.shape[1] - 1).astype(int)
        c = tex[np.clip(d, 0, tex.shape[0] - 1).astype(int), tx].copy()
        blocks = 9
        g = np.abs(((ang * blocks) % 1) - .5) > .46
        c *= np.where(g | (np.abs(d - tall * .5) < 0), .35, 1)[..., None]
        c *= ((.45 + .75 * np.sqrt(1 - u ** 2)) * (1.15 - .75 * np.clip(d / tall, 0, 1)) * (1 if front else .5))[..., None]
        if glyphs and front:
            # A row of moons, new to full to new
            for k in range(1, 8):
                f = (k - 4) / 4.6
                gx, gy = cx + np.sin(f * np.pi / 2) * rx, cy + np.cos(f * np.pi / 2) * ry + tall * .52
                sq = np.cos(f * np.pi / 2)
                rr = tall * .24
                disc = ((xs - gx) / max(sq, .2)) ** 2 + (ys - gy) ** 2 < rr ** 2
                cut = ((xs - gx) / max(sq, .2) - (k - 4) * rr * .62) ** 2 + (ys - gy) ** 2 < (rr * .96) ** 2 if k != 4 else np.zeros_like(disc)
                c = np.where((disc & ~cut)[..., None], np.array([190, 244, 255]), c)
        # Its lit upper lip
        lip = np.abs(np.hypot((xs - cx) / rx, (ys - cy) / ry) - .955)
        half = (ys >= cy - .5) if front else (ys < cy + .5)
        la = np.clip((.05 - lip) * 60, 0, 1) * half
        lc = np.array([176, 212, 238]) * (.62 + .38 * value((h, w), 9, seed))[..., None] * (1 if front else .7)
        c = np.where(la[..., None] > 0, c * (1 - la[..., None]) + lc * la[..., None], c)
        a = np.maximum(a, la)
        out.append(np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8))
    return out


def moon(n):
    """A full one, with its seas where they belong."""
    ys, xs = (np.mgrid[0:n, 0:n].astype(np.float32) - n / 2 + .5) / (n / 2 - 3)
    d = np.hypot(xs, ys)
    sea = np.zeros((n, n), np.float32)
    for x, y, a, b, p in ((-.42, -.28, .3, .26, 1), (-.02, -.4, .22, .18, .9), (.24, -.22, .2, .17, .95), (.42, .02, .17, .2, .85), (.62, -.24, .1, .13, .9), (-.62, .1, .2, .34, .8), (-.28, .34, .22, .17, .75), (-.36, .02, .22, .2, .6), (.3, .24, .12, .12, .5)):
        sea = np.maximum(sea, p * np.clip(1.25 - np.hypot((xs - x) / a, (ys - y) / b) + (value((n, n), 12, 3) - .5) * .5, 0, 1) ** .6)
    v = 1 - sea * .2 - (value((n, n), 7, 8) - .5) * .07 - (value((n, n), 22, 9) - .5) * .07
    r = np.random.default_rng(6)
    for _ in range(34):
        x, y, q = r.uniform(-.85, .85), r.uniform(-.85, .85), r.uniform(.012, .05)
        e = np.hypot(xs - x, ys - y) / q
        v += .045 * np.exp(-((e - 1) / .3) ** 2) - .03 * (e < .85)
    # Tycho, with its rays
    a = np.arctan2(ys - .66, xs + .1)
    v += .1 * np.exp(-np.hypot(xs + .1, ys - .66) * 3) * (np.sin(a * 9) * .5 + .7)
    v *= np.sqrt(np.clip(1 - d ** 2 * .3, 0, 1))
    c = np.array([255, 250, 232]) * np.clip(v, 0, 1)[..., None] + np.array([10, 20, 44]) * sea[..., None] * .5
    return np.dstack([np.clip(c, 0, 255), np.clip((1 - d) * (n / 2) + .5, 0, 1) * 255]).astype(np.uint8)


def layer_bits():
    s = Sheet(1160, 1300)
    at = {}

    def lay(name, im, x, y):
        s.put(im, x, y)
        at[name] = [x, y, im.shape[1], im.shape[0]]
    lay('water', water(), 0, 0)
    lay('moon', moon(400), 240, 0)
    for i, (rx, ry, t) in enumerate(((104, 22, 30), (62, 14, 30), (96, 20, 40))):
        b, f = ring(rx, ry, t, 40 + i)
        y = 420 + i * 90
        lay(f'back{i}', b, 240, y)
        lay(f'front{i}', f, 470, y)
    for i, p in enumerate(G['stones']):
        q = [(x * F, y * F) for x, y in p]
        ox, oy = q[0][0] - 20, min(y for _, y in q) - 34
        t = Sheet(220, 250)
        island(t, [(x - ox, y - oy) for x, y in q], 120, 800 + i, gain=.95)
        for u, n, z in ((.16, 'fern', .16), (.82, 'daisy', .17), (.6, 'lupin', .15)):
            bed(t, 20 + u * (q[-1][0] - q[0][0]), 34 + 6, n, z, i > 0, bloom if n == 'lupin' else moss, 7)
        lay(f'stone{i}', t.c, 700 + i * 230, 0)
    for i, (n, z, g) in enumerate((('fern', 1, .3), ('stones', 1, .3), ('lupin', 1, .34), ('fir', 1, .26))):
        im = stock('roadflora', *PLANT[n])
        c = (moss if n != 'lupin' else bloom)(im[..., :3], g)
        lay(f'near{i}', np.dstack([c, im[..., 3]]).astype(np.uint8), [0, 520, 0, 520][i], [720, 720, 980, 1000][i])
    save('bits', s.c, 90)
    print(json.dumps(at))


if __name__ == '__main__':
    for n in sys.argv[1:] or ('far', 'mid', 'rock', 'bits'):
        globals()['layer_' + n]()
