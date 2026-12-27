"""Paint the ice for js/windward.js.  python3 tools/windward-art.py [preview.png]

Reads the rock, shelves and anchors straight out of the game file, so the
picture always fits what he can stand on. The grain comes from the Prow and
the grotto paintings. Needs numpy, scipy and Pillow. Writes
assets/windward-{rock,shelves,back,peaks,peaks-dawn}.webp
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent
A = ROOT / 'assets'
F = 4 / 3
W, H = 2560, 5360
rng = np.random.default_rng(12)
src = (ROOT / 'js/windward.js').read_text()


def table(name):
    body = re.search(r'const %s=\[(.*?)\n? ?\]\.map' % name, src, re.S).group(1)
    return json.loads('[' + re.sub(r'(?<![\d])\.(\d)', r'0.\1', body) + ']')


rock, shelves, anchors = table('rock'), table('shelves'), table('anchors')


def art(name):
    return np.asarray(Image.open(A / f'{name}.png').convert('RGB')).astype(np.float32) / 255


def value(shape, step, seed):
    """Smooth value noise in 0..1, one lattice point every `step` pixels."""
    r = np.random.default_rng(seed)
    sy, sx = (step if isinstance(step, tuple) else (step, step))
    g = r.random((int(shape[0] / sy) + 4, int(shape[1] / sx) + 4)).astype(np.float32)
    z = nd.zoom(g, (sy, sx), order=3, mode='nearest', prefilter=False) if sy == int(sy) else g
    return np.clip(z[:shape[0], :shape[1]], 0, 1)


def fbm(shape, step, seed, octaves=3):
    out, amp, tot = 0, 1, 0
    for i in range(octaves):
        s = max(2, step >> i)
        out = out + value(shape, s, seed + i) * amp
        tot += amp
        amp *= .5
    return out / tot


def tile(t, h, w, oy=0, ox=0):
    t = np.concatenate([t, t[:, ::-1]], 1)
    t = np.concatenate([t, t[::-1]], 0)
    ys = (np.arange(h) + oy) % t.shape[0]
    xs = (np.arange(w) + ox) % t.shape[1]
    return t[ys][:, xs]


def quilt(t, h, w, patch, seed, flip=True):
    """Cover h by w with pieces of t taken from all over it, so nothing repeats
    and nothing is its own mirror image. Each piece ends along a crack."""
    r = np.random.default_rng(seed)
    ph, pw = min(patch, t.shape[0]), min(patch, t.shape[1])
    sy, sx = int(ph * .58), int(pw * .58)
    flat = t.ndim == 2
    t = t[..., None] if flat else t
    out, tot = np.zeros((h + 2 * ph, w + 2 * pw, t.shape[2]), np.float32), np.zeros((h + 2 * ph, w + 2 * pw, 1), np.float32)
    yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    dome = np.minimum(np.minimum(yy, ph - 1 - yy) / (ph * .5), np.minimum(xx, pw - 1 - xx) / (pw * .5))
    for y in range(0, h + ph, sy):
        for x in range(0, w + pw, sx):
            a, b = r.integers(0, t.shape[0] - ph + 1), r.integers(0, t.shape[1] - pw + 1)
            q = t[a:a + ph, b:b + pw]
            if flip and r.random() < .5:
                q = q[:, ::-1]
            k = np.clip(dome + (fbm((ph, pw), 32, int(r.integers(1, 9999))) - .5) * .5 * (dome > .02), 1e-4, 1)[..., None] ** 9
            out[y:y + ph, x:x + pw] += q * k
            tot[y:y + ph, x:x + pw] += k
    out = (out / np.maximum(tot, 1e-30))[ph // 2:ph // 2 + h, pw // 2:pw // 2 + w]
    return out[..., 0] if flat else out


def facets(shape, cell, seed, stretch=1.0):
    """Broken planes. Every cell is a flat face with its own tilt."""
    r = np.random.default_rng(seed)
    h, w = shape
    n = int(h * w / cell**2)
    pts = np.stack([r.uniform(-60, h + 60, n), r.uniform(-60, w + 60, n)], 1)
    from scipy.spatial import cKDTree
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # A slope to the bedding, and a wobble so that no seam is ruler straight
    wob = fbm(shape, 32, seed + 5) * 26
    q = np.stack([(yy + xx * .35 + wob).ravel(), ((xx - yy * .12 + wob) * stretch).ravel()], 1)
    pts[:, 1] *= stretch
    pts[:, 0] += pts[:, 1] * .3
    d, i = cKDTree(pts).query(q, k=2, workers=-1)
    tilt = r.normal(0, 1, (n, 2)).astype(np.float32)
    seam = (d[:, 1] - d[:, 0]).reshape(shape).astype(np.float32)
    return tilt[i[:, 0]].reshape(h, w, 2), seam


def ramp(v, stops):
    xs = [s[0] for s in stops]
    cs = np.array([[int(s[1][i:i + 2], 16) / 255 for i in (1, 3, 5)] for s in stops])
    return np.stack([np.interp(v, xs, cs[:, k]) for k in range(3)], -1).astype(np.float32)


def rects(list_, pad=0):
    m = np.zeros((H, W), bool)
    for l, t, r, b, *_ in list_:
        m[max(0, round(t * F)):max(0, round(b * F)), max(0, round(l * F)):max(0, round(r * F))] = True
    return m


NIGHT = [(0, '#050a1c'), (.12, '#0a1531'), (.28, '#142a52'), (.45, '#27497a'), (.62, '#4a7bab'), (.8, '#8fbfdd'), (1, '#e6f7ff')]
ICE = [(0, '#03183c'), (.2, '#06366f'), (.42, '#0c69ad'), (.62, '#25a9d8'), (.8, '#7fe3f2'), (1, '#f2ffff')]
crag = art('crag')[190:1240, 330:850]
grain = crag.mean(2)
grain = grain - nd.gaussian_filter(grain, 22)
grain = quilt(grain / grain.std(), H, W, 360, 31)
stone = crag.mean(2)
stone = np.clip((stone - nd.gaussian_filter(stone, 90) + .02) / .42 + .5, 0, 1)


stone = quilt(stone, H, W, 440, 32)
ice_art = art('icefall')
ice_a = ice_art[0:300, 760:1240]
ice_b = ice_art[60:430, 1540:1760]


def undercut(m, list_, faces, seed):
    """Bottom corners that nobody stands on or kicks off, broken away."""
    gone = np.zeros_like(m)
    wob = fbm((H, W), 64, seed)
    for l, t, r, b, *_ in list_:
        x0, x1, y0, y1 = (round(v * F) for v in (l, r, t, b))
        R = int(min(150, (x1 - x0) * .34, (y1 - y0) * .55))
        if R < 14 or y1 >= H - 40:
            continue
        for side, x in ((-1, x0), (1, x1 - 1)):
            if x <= 4 or x >= W - 5:
                continue
            if any(abs((f[0] + f[2]) / 2 * F - x) < 60 and f[3] * F > y1 - R for f in faces):
                continue
            # Part of something bigger on this side, or resting on something
            if m[max(0, y1 - R // 2), min(W - 1, max(0, x + side * 6))] or m[min(H - 1, y1 + 6), max(0, min(W - 1, x - side * R // 2))]:
                continue
            ys = np.arange(y1 - R, y1)
            xs = np.arange(x, x + R) if side < 0 else np.arange(x - R + 1, x + 1)
            u = (np.abs(xs - x) / R)[None]
            v = ((y1 - 1 - ys) / R)[:, None]
            gone[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1] |= (1 - u) ** 2 + (1 - v) ** 2 > .72 + .75 * wob[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
    return gone & m


def paint(mask_rects, solid_all, seed, faces, haze=0.0):
    """Turn a plan of rectangles into rock. Tops stay true to the plan."""
    m = rects(mask_rects)
    walk = m
    gone = undercut(m, mask_rects, faces, seed + 15) if len(mask_rects) > 8 else np.zeros_like(m)
    m = m & ~gone
    every = rects(solid_all)
    near, idx = nd.distance_transform_edt(~m, return_indices=True)
    dy = idx[0] - np.arange(H)[:, None]
    above = dy > 0                      # this point is over a walking edge
    quiet = np.zeros((H, W), np.float32)   # keep the kicking faces true
    for l, t, r, b, reach in faces:
        quiet[max(0, int(t * F) - 20):int(b * F) + 20, max(0, int(l * F) - 40):int(r * F) + 40] = 1
    quiet = nd.zoom(nd.gaussian_filter(quiet[::4, ::4], 5), 4, order=1)
    lump = (fbm((H, W), 128, seed) - .3) * 95 * (1 - quiet) + fbm((H, W), 16, seed + 9) * 13 - 5
    off = nd.binary_dilation(gone, np.ones((9, 25), bool), iterations=5)   # nothing hangs on beside a broken corner
    out = (~m) & ~above & (near < lump) & ~off
    # Broken fangs of rock under anything that overhangs
    under = (~m) & (dy < 0) & (np.abs(idx[1] - np.arange(W)[None]) < 2)
    teeth = np.abs(value((64, W), (32, 40), seed + 3)[8] - .5) * 2
    big = value((64, W), (32, 150), seed + 6)[8]
    teeth = (1 - teeth) ** 2 * 40 + value((64, W), (32, 10), seed + 4)[8] * 13 + np.clip(big - .2, 0, 1) * 150
    # A hanging mass is deepest in the middle and broken back at both ends
    for l, t, r, b, *_ in (mask_rects if len(mask_rects) > 8 else []):
        if l <= 0 or r >= 1900 or b > 3800:
            continue
        x0, x1 = round(l * F), round(r * F)
        u = np.clip(np.minimum(np.arange(W) - x0, x1 - np.arange(W)) / 150, 0, 1)
        teeth = np.where((np.arange(W) >= x0) & (np.arange(W) < x1), teeth * (.15 + .85 * u) + 40 * u ** .7, teeth)
    out |= under & (near < teeth[None]) & ~gone
    body = (m | out) & ~(every & ~m)
    # Whatever is no longer joined to the rock has fallen
    lab, _ = nd.label(body)
    body = np.isin(lab, np.setdiff1d(np.unique(lab[m]), [0]))
    d = nd.distance_transform_edt(body)
    # A slab leans out of the face, then breaks away under itself
    tilt, seam = facets((H, W), 74, seed + 20, 1.35)
    fine, seam2 = facets((H, W), 27, seed + 21, 1.2)
    bevel = nd.gaussian_filter(np.minimum(d, 34), 3)
    gy, gx = np.gradient(bevel)
    nx = -gx * 1.0 + tilt[..., 1] * .2 + fine[..., 1] * .08
    ny = -gy * 1.0 + tilt[..., 0] * .2 + fine[..., 0] * .08
    light = np.clip((-nx * .46 - ny * .89 + .42) / 1.5, 0, 1)
    v = light * .3 + np.clip(stone - .12, 0, 1) ** 1.7 * .85 + grain * .035 - .02
    v -= np.exp(-seam / 2.2) * .1 + np.exp(-seam2 / 1.4) * .02
    # The heart of the mountain is dark. The skin catches what light there is.
    skin = np.exp(-np.maximum(d - 6, 0) / 62)
    v = v * (.3 + .7 * skin) + .012
    edge = np.exp(-d / 2.2)
    v += edge * np.clip(-ny * .7 - nx * .35 + .1, 0, 1) * .34 + np.exp(-d / 5) * .17
    col = ramp(np.clip(v, 0, 1), NIGHT)
    # Warmth in the stone, a breath of it, so the blue has something to push on
    warm = fbm((H, W), 128, seed + 40)
    col *= 1 + (warm[..., None] - .5) * np.array([.32, .02, -.18])
    # ---- blue ice where it can be held or kicked
    w = np.zeros((H, W), np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    for l, t, r, b, reach in faces:
        ex = np.maximum(np.maximum(l * F - xx, xx - r * F), 0)
        ey = np.maximum(np.maximum(t * F - yy, yy - b * F), 0)
        w = np.maximum(w, np.clip(1 - np.hypot(ex, ey) / (reach * F), 0, 1))
    chip = nd.gaussian_filter(tilt[..., 0], 1.5) * .12
    # It runs down the stone and gives out in streaks, thin at the edges
    streak = value((H, W), (128, 16), seed + 61) * .6 + value((H, W), (64, 7), seed + 62) * .4
    w = np.clip((w - fbm((H, W), 64, seed + 60) * .35 - streak * .45 + chip * (w > 0) - .02) * 5.5, 0, 1)
    ta = quilt(ice_a, H, W, 260, 33)
    flow = ta.mean(2)
    vi = np.clip(flow * .72 + light * .3 - .1, 0, 1) * (.38 + .62 * np.exp(-d / 70))
    vi += edge * .4
    icy = ramp(np.clip(vi, 0, 1), ICE) * .55 + ta * (.2 + .5 * np.exp(-d / 60))[..., None] * .75
    col = col * (1 - w[..., None]) + icy * w[..., None]
    rim = np.exp(-((w - .5) / .3) ** 2) * (w > .02) * .07
    col += rim[..., None] * np.array([.4, .85, 1])
    # ---- snow on every ledge, rounded over the lip
    top = body & ~np.roll(body, 2, 0)
    plan = walk & ~np.roll(every, 1, 0)
    plan[0] = False
    lip = np.zeros((H, W), bool)
    lip[1:] = plan[1:]
    snow = np.zeros((H, W), np.float32)
    lobes = value((64, W), (32, 34), seed + 70)[9] * 13 + value((64, W), (32, 9), seed + 71)[9] * 5 + 3
    for y in np.unique(np.nonzero(lip)[0]):
        cols = np.nonzero(lip[y])[0]
        for run in np.split(cols, np.nonzero(np.diff(cols) > 1)[0] + 1):
            if len(run) < 20:
                continue
            a, b = run[0], run[-1]
            xs = np.arange(max(0, a - 7), min(W, b + 8))
            fall = np.clip(np.minimum(xs - a + 9, b + 9 - xs) / 26, 0, 1) if True else 1
            if a <= 1:
                fall = np.clip((b + 9 - xs) / 26, 0, 1)
            if b >= W - 2:
                fall = np.clip((xs - a + 9) / 26, 0, 1)
            up = np.sqrt(fall) * (2 + np.clip(value((64, W), (32, 90), seed + 72)[9][xs] - .35, 0, 1) * 21)
            dn = lobes[xs] * (.55 + .45 * fall)
            for x, u, q in zip(xs, up, dn):
                y0, y1 = int(round(y - u)), int(round(y + q))
                k = (np.arange(y0, y1) - y0) / max(1, y1 - y0)
                snow[max(0, y0):y1, x] = np.maximum(snow[max(0, y0):y1, x], (1.02 - .55 * k ** 1.5)[-(y1 - max(0, y0)):])
    sm = nd.gaussian_filter((snow > 0).astype(np.float32), .7)
    sv = np.maximum(nd.gaussian_filter(snow, 1.2), 0) + grain * .012
    scol = ramp(np.clip(sv, 0, 1), [(0, '#1f4a86'), (.45, '#4d86c4'), (.7, '#a9d4f0'), (.92, '#f1fbff'), (1, '#ffffff')])
    # Its shadow on the stone just below
    drop = np.clip(nd.gaussian_filter(np.roll((snow > 0).astype(np.float32), 9, 0), 4) - sm, 0, 1) * body
    col *= 1 - .5 * drop[..., None]
    # Old snow in the cracks of the faces
    dust = np.clip((fbm((H, W), 48, seed + 80) - .56) * 7, 0, 1) * np.clip(-ny * 1.5 - .15, 0, 1) * body * np.exp(-d / 80)
    col = col * (1 - .6 * dust[..., None]) + np.array([.55, .76, .93]) * .6 * dust[..., None]
    alpha = nd.gaussian_filter(body.astype(np.float32), .6)
    alpha = np.maximum(alpha, sm)
    col = col * (1 - sm[..., None]) + scol * sm[..., None]
    return np.clip(col, 0, 1), alpha, body


def icicles(col, alpha, body, spots, seed):
    """Drawn one at a time, so each has a bright side and a root."""
    r = np.random.default_rng(seed)
    big = Image.new('RGBA', (W, H))
    g = ImageDraw.Draw(big)
    for x, y, length, width in spots:
        n = max(3, int(length))
        lean = r.uniform(-.03, .03)
        for i in range(n):
            u = i / n
            wd = width * (1 - u) ** .8 * (1 + .1 * np.sin(i * .5 + x)) + .5
            cx = x + lean * i
            q = .35 + .65 * u
            a = int(255 * (.93 - .25 * u))
            g.line((cx - wd, y + i, cx + wd, y + i), fill=(int(18 + 66 * q), int(98 + 104 * q), int(170 + 66 * q), a))
            g.line((cx - wd * .62, y + i, cx - wd * .1, y + i), fill=(206, 247, 255, a))
            if wd > 2.2:
                g.line((cx + wd * .5, y + i, cx + wd * .8, y + i), fill=(9, 62, 124, a))
    q = np.asarray(big).astype(np.float32) / 255
    a = q[..., 3] * (~nd.binary_erosion(body, iterations=5))
    col = col * (1 - a[..., None]) + q[..., :3] * a[..., None]
    return col, np.maximum(alpha, a)


def hang(list_, body, seed, density=.5, avoid=()):
    r = np.random.default_rng(seed)
    out = []
    below = body & ~np.roll(body, -1, 0)
    for l, t, rr, b, *_ in list_:
        x = l * F
        while x < rr * F:
            x += r.gamma(1.6, 24)
            xi = int(x)
            if not 4 < xi < W - 4 or r.random() > density:
                continue
            ys = np.nonzero(below[int(b * F) - 6:int(b * F) + 170, xi])[0]
            if not len(ys):
                continue
            for k in range(r.integers(1, 5)):
                xx = xi + k * r.uniform(5, 9)
                long = r.gamma(1.7, 17) + 7
                out.append((xx, int(b * F) - 9 + ys[-1], long, 1.5 + long ** .55 * .75))
    return out


def save(col, alpha, name, box=None, quality=88):
    a = np.dstack([np.clip(col, 0, 1), np.clip(alpha, 0, 1)])
    im = Image.fromarray((a * 255 + .5).astype(np.uint8), 'RGBA')
    if box:
        im = im.crop(box)
    im.save(A / f'windward-{name}.webp', quality=quality, method=5)
    return im


def canyon():
    """Two walls of the gully seen through colder air. They lean and break,
    and here and there a rib runs right across."""
    h, w = 2400, 2300
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    n = fbm((h, w), 256, 700, 4) - .5
    r = 1 - np.abs(fbm((h, w), 128, 701, 4) - .5) * 2
    mid = 1080 + np.sin(yy / 330) * 210 + np.sin(yy / 141 + 1) * 60
    half = 380 + np.sin(yy / 260 + 2) * 130 + np.clip((900 - yy) / 900, 0, 1) * 420
    d = np.abs(xx - mid) - half + n * 520 + (r - .8) * 210
    # Leaning ribs of rock
    for y0, slope, thick, x0, x1 in ((590, -.1, 62, 760, 2300), (1168, .12, 96, 0, 1330), (1790, -.1, 92, 760, 2300), (2150, .1, 60, 0, 1500)):
        rib = thick - np.abs(yy - y0 - (xx - 1100) * slope + n * 190) + (r - .8) * 60
        rib -= np.clip(x0 - xx, 0, 1e4) + np.clip(xx - x1, 0, 1e4)
        d = np.maximum(d, rib)
    d -= np.clip((420 - yy) / 420, 0, 1) * 700
    body = nd.binary_opening(d > 0, iterations=7)
    di = nd.distance_transform_edt(body)
    tilt, seam = facets((h, w), 110, 730, 1.7)
    gy, gx = np.gradient(nd.gaussian_filter(np.minimum(di, 70), 7))
    nx, ny = -gx + tilt[..., 1] * .18, -gy + tilt[..., 0] * .18
    st = stone[:h, :w][:, ::-1]
    v = np.clip((-nx * .46 - ny * .89 + .4) / 1.6, 0, 1) * .26 + st * .3 + .03 - np.exp(-seam / 3) * .05
    v = v * (.62 + .38 * np.exp(-di / 120)) + np.exp(-di / 3) * np.clip(.2 - ny * .5 - nx * .3, 0, 1) * .3
    c = ramp(np.clip(v, 0, 1), [(0, '#0a1a3b'), (.2, '#113059'), (.42, '#205080'), (.65, '#4a90b4'), (1, '#bfeaf0')])
    snow = np.clip(-ny * 2 - .75, 0, 1) * np.exp(-di / 13) * body
    c = c * (1 - snow[..., None] * .8) + np.array([.55, .78, .92]) * .8 * snow[..., None]
    al = nd.gaussian_filter(body.astype(np.float32), 1)
    q = np.dstack([np.clip(c, 0, 1), al])
    Image.fromarray((q * 255).astype(np.uint8), 'RGBA').save(A / 'windward-back.webp', quality=84, method=5)


def grotto():
    """The lit grotto of the lower climb, open along the top to the sky."""
    im = Image.open(A / 'icefall.png').convert('RGB').resize((2900, 967), Image.LANCZOS)
    p = np.asarray(im).astype(np.float32) / 255
    h, w = p.shape[:2]
    lum = p.mean(2, keepdims=True)
    p = p * .8 + lum * .2
    p = p ** 1.18 * np.array([.62, .82, .95])
    yy = np.arange(h)[:, None]
    lip = 120 + (value((64, w), (32, 210), 900)[9] - .5) * 190 + (value((64, w), (32, 44), 901)[9] - .5) * 46 + (value((64, w), (32, 13), 902)[9] - .5) * 14
    al = np.clip((yy - lip[None]) / 2.5, 0, 1)
    edge = np.exp(-np.clip(yy - lip[None], 0, None) / 9) * al
    p = p + edge[..., None] * np.array([.3, .5, .55])
    q = np.dstack([np.clip(p, 0, 1), al])
    Image.fromarray((q * 255).astype(np.uint8), 'RGBA').save(A / 'windward-grotto.webp', quality=86, method=5)


def billows():
    """Painted cumulus, cut out whole, for the snow that comes up behind him."""
    blue, sad = art('bluepeaks'), art('saddle')
    cut = [blue[0:196, 100:505], blue[34:150, 495:700], sad[0:150, 1060:1330], sad[70:170, 1290:1440]]
    out = Image.new('RGBA', (1700, 760))
    x = 0
    pal = [(0, '#1c4177'), (.35, '#3f78b4'), (.62, '#86bbdf'), (.82, '#cbe9f7'), (1, '#ffffff')]
    for c in cut:
        h, w = c.shape[:2]
        k = np.clip((c[..., 0] - .3) * 5, 0, 1)
        lab, n = nd.label(k > .5)
        big = lab == 1 + np.argmax(nd.sum(k > .5, lab, range(1, n + 1)))
        big = nd.binary_fill_holes(big)
        yy = np.arange(h)[:, None] / h
        a = nd.gaussian_filter(big.astype(np.float32), .7) * np.clip((1.02 - yy) * 4, 0, 1)
        a = a * np.clip((np.minimum(np.arange(w), w - 1 - np.arange(w))[None] - 3) / 26, 0, 1)
        v = np.clip((c @ np.array([.6, .3, .1]) - .3) / .68, 0, 1) * (1.04 - .3 * yy)
        q = np.dstack([ramp(np.clip(v, 0, 1), pal), a])
        im = Image.fromarray((np.clip(q, 0, 1) * 255).astype(np.uint8), 'RGBA')
        out.alpha_composite(im, (x, 0))
        x += w + 10
    sea = blue[454:724, 300:1900]
    sea = np.concatenate([sea[:, :1500] * 1, ], 1)
    # Join the ends so that it can roll by for ever
    n = 200
    u = np.linspace(0, 1, n)[None, :, None]
    sea = np.concatenate([sea[:, -n:] * (1 - u) + sea[:, :n] * u, sea[:, n:-n]], 1)
    v = np.clip((sea @ np.array([.6, .3, .1]) - .24) / .74, 0, 1)
    c = ramp(v, [(0, '#16335f'), (.4, '#2f629c'), (.7, '#6ea6d0'), (1, '#c3e4f3')])
    al = np.ones(v.shape)
    im = Image.fromarray((np.dstack([c, al]) * 255).astype(np.uint8), 'RGBA')
    out.paste(im, (0, 300))
    out.save(A / 'windward-billows.webp', quality=86, method=5)
    print('sea', sea.shape)


def main():
    if len(sys.argv) > 1 and sys.argv[1] in ('billows', 'canyon', 'grotto'):
        return globals()[sys.argv[1]]()
    solid = rock + shelves
    faces = [(1485, 3400, 1500, 3650, 46), (1620, 3280, 1636, 3770, 60), (170, 2800, 190, 3090, 60), (330, 2845, 346, 2975, 40),
             (1600, 2080, 1620, 2880, 60), (1422, 2195, 1440, 2550, 60), (170, 1300, 190, 1590, 60), (330, 1345, 346, 1475, 40),
             (1560, 700, 1580, 1170, 70), (1412, 815, 1430, 1035, 44), (1300, 815, 1312, 1000, 26), (235, 660, 250, 900, 40)]
    c, a, b = paint(rock, solid, 100, faces)
    spots = hang([q for q in rock if q[3] < 3800], b, 5)
    c, a = icicles(c, a, b, spots, 6)
    front = save(c, a, 'rock')
    c, a, b = paint(shelves, solid, 300, faces)
    # Hairline fractures along the lines where each shelf will part
    c, a = icicles(c, a, b, hang(shelves, b, 8, .62), 9)
    shelf = save(c, a, 'shelves', (0, 960, W, 2180))
    if sys.argv[1:] == ['rock']:
        return
    canyon()
    grotto()
    billows()
    # ---- the range, before dawn and just after
    # The settings below are for a picture 756 pixels high
    import cv2
    p = art('refugeview')
    p = cv2.resize(p, (p.shape[1] * 756 // p.shape[0], 756), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    h, w = p.shape[:2]
    # The sky is whatever can be reached from the top without a jolt
    im = cv2.GaussianBlur((p * 255).astype(np.uint8), (0, 0), .8)
    m = np.zeros((h + 2, w + 2), np.uint8)
    for x in range(5, w, 40):
        if p[2, x, 0] < .3:
            cv2.floodFill(im.copy(), m, (x, 2), 0, (3, 3, 3), (3, 3, 3), 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    al = 1 - nd.gaussian_filter(nd.binary_dilation(m[1:-1, 1:-1] > 0, iterations=2).astype(np.float32), .8)
    lum = p @ np.array([.42, .4, .18])
    night = ramp(np.clip(lum * 1.02 - .05, 0, 1), [(0, '#070f2b'), (.3, '#10244f'), (.55, '#234a80'), (.8, '#5b93bd'), (1, '#b9e4ee')])
    # First light is on the faces that look left, and only near the tops
    gxl = nd.gaussian_filter(np.gradient(nd.gaussian_filter(lum, 2), axis=1), 1)
    high = np.clip((520 - np.arange(h)) / 330, 0, 1)[:, None]
    dawn = ramp(np.clip(lum * 1.05 - .04, 0, 1), [(0, '#1d1840'), (.3, '#4a3568'), (.52, '#96577f'), (.74, '#f39a78'), (.9, '#ffd49a'), (1, '#fff3cf')])
    dawn = dawn * (.62 + .38 * high[..., None]) + p * .1
    for c, name in ((night, 'peaks'), (dawn, 'peaks-dawn')):
        q = np.dstack([np.clip(c, 0, 1), al])
        Image.fromarray((q * 255).astype(np.uint8), 'RGBA').save(A / f'windward-{name}.webp', quality=86, method=5)
    if len(sys.argv) > 1:
        bg = Image.new('RGBA', (W, H), (12, 26, 60, 255))
        bg.alpha_composite(Image.open(A / 'windward-peaks.webp').crop((0, 0, 2454, 756)), (0, 300))
        bg.alpha_composite(Image.open(A / 'windward-grotto.webp').crop((100, 0, 2660, 967)), (0, 2393))
        bg.alpha_composite(Image.open(A / 'windward-back.webp').resize((2560, 2671)), (0, 700))
        bg.alpha_composite(front)
        bg.alpha_composite(shelf, (0, 960))
        bg.convert('RGB').save(sys.argv[1])


main()
