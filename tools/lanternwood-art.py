"""Paint Lantern Wood for js/lanternwood.js.  python3 tools/lanternwood-art.py [layer]

Every tree, bough, boulder and leaf is lifted out of the paintings already in
the game (canopy, ravine, fernbridge and the roadside plants), put where the
game file says he can stand, and brought down to dusk. Needs numpy, scipy,
Pillow and OpenCV. Writes assets/lanternwood-{far,mid,wood,bits}.webp
"""
import json, re, subprocess, sys
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent
A = ROOT / 'assets'
F = 4 / 3
JS = """const noop=()=>{},w={};const D={add(){}};const c={window:w,Discover:D,document:{}};for(const f of %s){require('vm').runInNewContext(require('fs').readFileSync(f,'utf8'),c);c.Climb=w.Climb}const L=w.Lanternwood;console.log(JSON.stringify({W:L.W,H:L.H,BOUGH:L.BOUGH,boughs:L.boughs,ground:L.ground,logs:L.logs,floor:L.FLOOR,caps:L.caps,grown:L.grown.map(g=>({l:g.l,r:g.r,y:g.y,root:g.root}))}))"""
G = json.loads(subprocess.check_output(['node', '-e', JS % json.dumps([str(ROOT / 'js/climb.js'), str(ROOT / 'js/lanternwood.js')])]))
# The trees are painted once, crown to root, and the middle of them is used
# again for as long as the climb is. LOOP is the stretch that repeats.
TREES, LOOP, SEAM = 3250, (675, 2700), 60
for g in G['ground']:
    for p in g:
        p[1] -= G['floor']
BOUGHS = G['boughs']
G['boughs'] = [dict(b, y=b['y'] - (G['floor'] if b['y'] > G['floor'] else 0)) for b in BOUGHS if b['kind'] == 'elder' or b['y'] > G['H'] - 550]
W, H = round(G['W'] * F), round(TREES * F)

# ---- pieces, as outlines on the paintings they come from
def c1(*p): return [(x / 2 + 130, y / 2) for x, y in p]
def c2(*p): return [(x / 2 + 780, y / 2 + 100) for x, y in p]
def rv(*p): return [(x * 1.086, y * 1.086) for x, y in p]
def fb(*p): return [(x * 1.086, (y - 672) * 1.086) for x, y in p]
def fr(*p): return [((x - 930) * 1.086 + 1240, (y - 672) * 1.086 + 500) for x, y in p]


CUT = {
    'long': ('canopy', c1((505, 425), (640, 415), (760, 400), (845, 350), (858, 365), (810, 405), (950, 440), (1030, 440), (1280, 400), (1385, 360), (1390, 378), (1340, 412), (1480, 440), (1560, 415), (1615, 382), (1625, 392), (1590, 420), (1668, 418), (1665, 435), (1500, 470), (1505, 515), (1485, 512), (1400, 478), (1290, 470), (1130, 505), (1180, 540), (1165, 545), (1080, 522), (1000, 530), (985, 560), (965, 530), (820, 515), (700, 530), (640, 560), (560, 590), (545, 625), (500, 620), (470, 560), (470, 480)), 6),
    'mid': ('canopy', c1((480, 935), (560, 925), (700, 900), (830, 900), (925, 878), (935, 890), (880, 920), (990, 930), (1130, 910), (1190, 848), (1200, 862), (1250, 848), (1252, 858), (1180, 912), (1290, 920), (1360, 905), (1370, 930), (1300, 940), (1330, 968), (1300, 968), (1220, 945), (1100, 965), (1000, 985), (1050, 1025), (1035, 1030), (950, 990), (820, 985), (700, 995), (590, 1025), (545, 1050), (500, 1045), (475, 1000)), 6),
    'low': ('canopy', c1((520, 1600), (560, 1580), (700, 1575), (745, 1550), (755, 1575), (925, 1585), (1000, 1530), (1062, 1515), (1062, 1530), (980, 1585), (1080, 1595), (1210, 1560), (1290, 1495), (1332, 1488), (1332, 1500), (1280, 1545), (1430, 1510), (1448, 1520), (1400, 1545), (1330, 1550), (1210, 1600), (1350, 1635), (1370, 1648), (1300, 1648), (1170, 1612), (1110, 1635), (1195, 1665), (1180, 1670), (1070, 1638), (890, 1640), (940, 1672), (925, 1675), (860, 1645), (700, 1650), (600, 1675), (545, 1695), (515, 1650)), 6),
    'moss': ('canopy', c2((1120, 985), (1060, 935), (1000, 985), (860, 975), (800, 1005), (600, 1055), (500, 1050), (440, 1050), (360, 1000), (350, 1010), (395, 1050), (240, 1040), (110, 948), (98, 955), (165, 1020), (30, 995), (18, 1012), (100, 1035), (230, 1065), (265, 1080), (165, 1110), (180, 1120), (320, 1095), (440, 1105), (360, 1145), (365, 1155), (470, 1120), (505, 1130), (520, 1200), (530, 1200), (540, 1130), (600, 1130), (690, 1125), (600, 1190), (610, 1195), (710, 1125), (800, 1100), (870, 1085), (880, 1160), (890, 1090), (930, 1085), (940, 1140), (950, 1085), (1010, 1100), (1060, 1130), (1130, 1090)), 6),
    'thin': ('canopy', c2((1015, 540), (930, 532), (850, 535), (745, 545), (670, 518), (660, 528), (710, 555), (600, 570), (490, 555), (410, 508), (402, 515), (450, 555), (350, 555), (345, 568), (430, 580), (395, 600), (480, 590), (600, 600), (560, 622), (580, 622), (630, 602), (750, 590), (800, 582), (775, 612), (830, 590), (900, 592), (960, 600), (1015, 620)), 6),
    'big': ('ravine', rv((1478, 0), (1600, 0), (1600, 90), (1615, 180), (1650, 255), (1725, 318), (1690, 350), (1640, 325), (1590, 330), (1540, 300), (1500, 330), (1440, 320), (1390, 330), (1400, 290), (1450, 240), (1478, 160)), 12),
    'cedar': ('ravine', rv((592, 0), (682, 0), (684, 120), (690, 220), (705, 330), (740, 415), (715, 440), (640, 425), (600, 370), (540, 400), (480, 385), (540, 340), (575, 280), (590, 150)), 12),
    'left': ('ravine', rv((85, 0), (162, 0), (160, 150), (165, 290), (195, 390), (250, 450), (200, 455), (150, 430), (100, 460), (50, 410), (40, 380), (70, 300), (85, 150)), 12),
    'rock1': ('ravine', rv((460, 620), (500, 582), (560, 585), (610, 620), (628, 662), (560, 666), (470, 660)), 12),
    'rock2': ('ravine', rv((1230, 620), (1260, 570), (1310, 550), (1370, 565), (1400, 610), (1395, 632), (1300, 635), (1240, 632)), 12),
    'rock3': ('ravine', rv((748, 585), (760, 550), (800, 540), (840, 560), (855, 595), (800, 600)), 12),
    'rock4': ('fernbridge', fr((1028, 1000), (1060, 935), (1130, 890), (1230, 888), (1328, 935), (1328, 1040), (1220, 1045), (1120, 1040), (1060, 1035)), 12),
    'rock5': ('fernbridge', fr((1105, 860), (1120, 790), (1190, 740), (1328, 730), (1328, 830), (1240, 870), (1150, 900), (1110, 895)), 12),
    'elder': ('fernbridge', fb((0, 690), (60, 672), (150, 672), (200, 690), (230, 760), (270, 735), (350, 730), (420, 770), (480, 775), (540, 745), (590, 700), (640, 680), (720, 690), (760, 690), (700, 710), (640, 725), (600, 755), (540, 805), (480, 818), (420, 812), (350, 790), (280, 800), (225, 835), (205, 900), (190, 1000), (165, 1100), (165, 1200), (200, 1290), (250, 1380), (340, 1420), (360, 1450), (300, 1440), (240, 1420), (290, 1470), (240, 1460), (170, 1380), (110, 1310), (60, 1310), (0, 1290)), 12),
    'sprayA': ('canopy', c2((120, 1680), (240, 1500), (330, 1420), (490, 1350), (600, 1380), (700, 1350), (800, 1340), (890, 1420), (900, 1530), (760, 1620), (640, 1600), (560, 1640), (400, 1640), (250, 1682)), 12),
    'sprayB': ('canopy', c2((1175, 740), (1290, 680), (1420, 640), (1600, 600), (1784, 590), (1784, 860), (1640, 870), (1500, 900), (1400, 850), (1280, 760)), 12),
    'sprayC': ('canopy', c2((1110, 410), (1200, 290), (1350, 220), (1500, 120), (1650, 50), (1784, 40), (1784, 330), (1650, 330), (1500, 300), (1350, 400), (1250, 400)), 12),
    'maple': ('canopy', c2((1170, 1240), (1240, 1210), (1370, 1240), (1400, 1270), (1520, 1290), (1640, 1330), (1784, 1400), (1784, 1682), (1500, 1682), (1330, 1640), (1220, 1540), (1300, 1380), (1230, 1290)), 12),
    'hang': ('canopy', c1((760, 0), (1430, 0), (1490, 170), (1380, 200), (1350, 270), (1240, 330), (1070, 360), (1000, 230), (900, 370), (800, 300)), 12),
}


@lru_cache(None)
def art(name, mode='RGB'):
    return np.asarray(Image.open(A / f'{name}.png').convert(mode))


@lru_cache(None)
def piece(name):
    """Lift one thing off its painting, and drop the sky that shows through."""
    src, poly, grow = CUT[name]
    img = art(src)
    h, w = img.shape[:2]
    p = np.array(poly, np.int32)
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [p], 1)
    k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    big, core = cv2.dilate(m, k(grow * 2 + 1)), cv2.erode(m, k(13))
    x, y, ww, hh = cv2.boundingRect(p)
    x0, y0, x1, y1 = max(0, x - 60), max(0, y - 60), min(w, x + ww + 60), min(h, y + hh + 60)
    q = np.full((h, w), cv2.GC_BGD, np.uint8)
    q[big > 0], q[m > 0], q[core > 0] = cv2.GC_PR_BGD, cv2.GC_PR_FGD, cv2.GC_FGD
    s = q[y0:y1, x0:x1].copy()
    c = img[y0:y1, x0:x1]
    cv2.setRNGSeed(4)
    cv2.grabCut(c, s, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = ((s == 1) | (s == 3))
    r, g, b = [c[..., i].astype(int) for i in range(3)]
    leafy = name.startswith(('spray', 'maple', 'hang'))
    if not name.startswith('rock'):
        a &= ~((b > g - 6) if leafy else (b > r + 24) & (b > 70))
    if name in ('big', 'cedar', 'left'):
        a &= ~((b > r + 4) & (g > r + 8))
    a = cv2.morphologyEx(a.astype(np.uint8), cv2.MORPH_OPEN, k(3)) if not leafy else a.astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8)
    keep = np.flatnonzero(st[:, 4] > (90 if leafy else st[1:, 4].max() * .5))
    a = np.isin(l, keep[keep > 0]).astype(np.uint8) * 255
    if leafy:
        # Where the painting's frame or my outline cut a spray, let it end in leaves
        solid = cv2.fillPoly(np.zeros((h + 2, w + 2), np.uint8), [p + 1], 1)[1:-1, 1:-1]
        solid[0], solid[-1], solid[:, 0], solid[:, -1] = 0, 0, 0, 0
        if x + ww >= w - 4:
            solid[:, w - 3:] = 0
        d = cv2.distanceTransform(solid, cv2.DIST_L2, 5)[y0:y1, x0:x1]
        lum = cv2.GaussianBlur((r + g) / 2, (0, 0), 1.2) / 255
        ragged = d / 46 + (lum - .42) * 2.1 + (value(a.shape, 13, 9) - .5) * .9
        a = a * (np.clip((ragged - .55) * 5, 0, 1))
        a = np.clip(a, 0, 255).astype(np.uint8)
    a = cv2.GaussianBlur(a, (3, 3), 0)
    out = np.dstack([c, a])
    ys, xs = np.nonzero(a > 20)
    return out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


@lru_cache(None)
def stock(name, x, y, w, h):
    """One plant from a sheet that already has a clear background."""
    c = art(name, 'RGBA')[y:y + h, x:x + w]
    ys, xs = np.nonzero(c[..., 3] > 20)
    return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


# ---- old bark, as much of it as a tree needs
def seam(cost):
    """The quietest way down through an overlap."""
    c = cost.copy()
    for i in range(1, len(c)):
        c[i] += nd.minimum_filter1d(c[i - 1], 3, mode='nearest')
    out = np.zeros(len(c), int)
    out[-1] = c[-1].argmin()
    for i in range(len(c) - 2, -1, -1):
        j = out[i + 1]
        l = max(0, j - 1)
        out[i] = l + c[i, l:j + 2].argmin()
    return out


def join(a, b, over, axis):
    if axis == 0:
        return join(a.transpose(1, 0, 2), b.transpose(1, 0, 2), over, 1).transpose(1, 0, 2)
    x, y = a[:, -over:], b[:, :over]
    # Prefer to meet in a dark groove
    cost = ((x - y) ** 2).sum(2) + (x.sum(2) + y.sum(2)) * 22
    s = seam(cost.astype(np.float64))
    k = np.clip((np.arange(over)[None] - s[:, None]) / 2.5 + .5, 0, 1)[..., None]
    return np.concatenate([a[:, :-over], x * (1 - k) + y * k, b[:, over:]], 1)


def bark(w, h, seed):
    r = np.random.default_rng(seed)
    src = art('canopy').astype(np.float32)
    # Clean stretches of the two trunks in the canopy painting
    beds = [src[0:941, 296:394], src[110:330, 1284:1392], src[160:560, 1284:1374]]
    out = None
    while out is None or out.shape[1] < w:
        col = None
        while col is None or col.shape[0] < h:
            bed = beds[r.choice(3, p=[.7, .1, .2])]
            n = min(bed.shape[0], int(r.integers(220, 620)))
            y = int(r.integers(0, bed.shape[0] - n + 1))
            x = int(r.integers(0, bed.shape[1] - 84))
            c = bed[y:y + n, x:x + 84]
            if r.random() < .5:
                c = c[:, ::-1]
            col = c if col is None else join(col, c, 60, 0)
        out = col[:h] if out is None else join(out, col[:h], 26, 1)
    return out[:, :w]


def value(shape, step, seed):
    r = np.random.default_rng(seed)
    g = r.random((shape[0] // step + 4, shape[1] // step + 4)).astype(np.float32)
    return cv2.resize(g, None, fx=step, fy=step, interpolation=cv2.INTER_CUBIC)[:shape[0], :shape[1]]


def smooth(v, a, b):
    v = np.clip((v - a) / (b - a), 0, 1)
    return v * v * (3 - 2 * v)


# ---- the hour
def ramp(v, stops):
    xs = [s[0] for s in stops]
    cs = np.array([[int(s[1][i:i + 2], 16) for i in (1, 3, 5)] for s in stops], np.float32)
    return np.stack([np.interp(v, xs, cs[:, k]) for k in range(3)], -1).astype(np.float32)


DUSK = [(0, '#040914'), (.12, '#0a1c2c'), (.3, '#12404a'), (.5, '#2b6e66'), (.7, '#7fae74'), (.88, '#efd48a'), (1, '#fff4cf')]
DEEP = [(0, '#071a2a'), (.2, '#0d3346'), (.45, '#1f6470'), (.7, '#57a398'), (.9, '#c3dda6'), (1, '#fff2c0')]


def dusk(rgb, keep=.5, gain=1.0, stops=DUSK, tint=(.72, .74, .92)):
    rgb = rgb.astype(np.float32)
    v = np.clip((rgb @ np.array([.34, .5, .16], np.float32)) / 255 * gain, 0, 1)
    return np.clip(ramp(v, stops) * (1 - keep) + rgb * gain * np.array(tint, np.float32) * keep, 0, 255)


BARK = [(0, '#060818'), (.14, '#141531'), (.32, '#352842'), (.52, '#74484a'), (.74, '#cf8f5c'), (1, '#ffe6ae')]
LEAF = [(0, '#04101a'), (.14, '#07272f'), (.32, '#0d4f4a'), (.52, '#25805a'), (.74, '#86bd5c'), (1, '#fbf0a0')]
STONE = [(0, '#070a1b'), (.16, '#151c38'), (.36, '#2f3a56'), (.56, '#5b6474'), (.78, '#b99a78'), (1, '#ffe9b8')]


def wood(rgb, gain=.82):
    """Bark goes plum and rust. Whatever moss is on it stays green."""
    rgb = rgb.astype(np.float32)
    green = np.clip((rgb[..., 1] - rgb[..., 0] * .92) / 26, 0, 1)[..., None]
    return dusk(rgb, .36, gain, BARK, (.86, .72, .84)) * (1 - green) + leaf(rgb, gain) * green


def leaf(rgb, gain=.82):
    return dusk(rgb, .34, gain, LEAF, (.62, .86, .74))


def stone(rgb, gain=.82):
    rgb = rgb.astype(np.float32)
    green = np.clip((rgb[..., 1] - np.maximum(rgb[..., 2] + 30, rgb[..., 0] * .92)) / 30, 0, 1)[..., None]
    return dusk(rgb, .34, gain, STONE, (.8, .8, .96)) * (1 - green) + leaf(rgb, gain) * green


def far(depth, hue=DEEP, keep=.2, gain=1.0):
    air = np.array([38, 104, 116], np.float32)
    return lambda c: dusk(c, keep, gain, hue, (.55, .8, .9)) * (1 - depth) + air * depth


class Sheet:
    def __init__(s, w, h):
        s.c = np.zeros((h, w, 4), np.uint8)

    def put(s, im, x, y, flip=False, size=None, shade=None, within=0):
        """Lay a piece on the sheet with its corner at x, y."""
        if flip:
            im = im[:, ::-1]
        if size:
            im = cv2.resize(im, size, interpolation=cv2.INTER_AREA if size[0] < im.shape[1] else cv2.INTER_CUBIC)
        x, y = round(x), round(y)
        h, w = im.shape[:2]
        x0, y0, x1, y1 = max(0, x), max(0, y), min(s.c.shape[1], x + w), min(s.c.shape[0], y + h)
        if x0 >= x1 or y0 >= y1:
            return
        p = im[y0 - y:y1 - y, x0 - x:x1 - x]
        q = s.c[y0:y1, x0:x1]
        a = p[..., 3:].astype(np.float32) / 255
        if within:
            # The first rows only show where there is already a tree
            rows = np.clip((np.arange(y0 - y, y1 - y) - within) / 60, 0, 1)[:, None, None].astype(np.float32)
            a = a * np.maximum(rows, q[..., 3:].astype(np.float32) / 255)
        b = q[..., 3:].astype(np.float32) / 255
        o = a + b * (1 - a)
        rgb = p[..., :3].astype(np.float32)
        if shade is not None:
            rgb = shade(rgb)
        q[..., :3] = np.where(o > 0, (rgb * a + q[..., :3] * b * (1 - a)) / np.maximum(o, 1e-4), 0)
        q[..., 3:] = o * 255


def save(name, c, q=88):
    im = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
    im.save(A / f'lanternwood-{name}.webp', quality=q, method=6, alpha_quality=92)
    print(name, im.size, (A / f'lanternwood-{name}.webp').stat().st_size // 1024, 'KB')


def recede(c, air, haze, soft):
    """Set a layer back: a little out of focus and most of the way to the colour
    of the air, so nothing in it can be taken for somewhere to stand."""
    k = np.clip(c[..., 3:].astype(np.float32) / 255, 0, 1)
    q = cv2.GaussianBlur(np.dstack([c[..., :3] * k, k]), (0, 0), soft)
    rgb = q[..., :3] / np.maximum(q[..., 3:], 1e-3)
    return np.dstack([rgb * (1 - haze) + np.array(air) * haze, q[..., 3] * 255])


# ---- whole trees
def trunk(w, h, seed, wave=5):
    """A standing length of cedar, round, with an edge that has weathered."""
    b = bark(w + 40, h, seed)
    ys = np.arange(h, dtype=np.float32)
    n = lambda k, step: np.interp(ys, np.arange(0, h + step, step), np.random.default_rng(seed * 7 + k).normal(0, 1, len(np.arange(0, h + step, step))))
    l = n(1, 90) * wave * .5 + n(2, 23) * wave * .25
    r = n(3, 90) * wave * .5 + n(4, 23) * wave * .25
    xs = np.arange(w + 40, dtype=np.float32) - 20
    d = np.minimum(xs[None] - l[:, None], (w + r[:, None]) - xs[None])
    u = np.clip(xs / w, 0, 1) * 2 - 1
    # Light from the open middle of the wood, deep shade at the far edge
    light = (.5 + .66 * np.sqrt(np.clip(1 - u ** 2, 0, 1))) * (1 - .1 * u)
    edge = np.clip(d / 3.5, .16, 1)
    rgb = b * (light[None] * edge)[..., None]
    return np.dstack([np.clip(rgb, 0, 255), np.clip(d + .5, 0, 1) * 255]).astype(np.uint8)


def spire(t, w, over):
    """Bring a trunk to the point a tall cedar really ends in."""
    h, n = t.shape[:2]
    y = np.arange(h, dtype=np.float32)
    half = w / 2 * (np.clip(y / over, 0, 1) ** .95) + 1.5
    half += (value((h, 1), 9, 4)[:, 0] - .5) * 5 * (y < over)
    d = half[:, None] - np.abs(np.arange(n) - n / 2)[None]
    t = t.copy()
    t[..., 3] = np.minimum(t[..., 3], np.where(y[:, None] < over, np.clip(d + .5, 0, 1) * 255, 255))
    return t


def fade(im, top=0, bottom=0):
    """Let a piece melt into what is behind it, groove by groove."""
    im = im.copy()
    h, w = im.shape[:2]
    y = np.arange(h, dtype=np.float32)[:, None] + (value((h, w), 24, 5) - .5) * 60
    k = np.ones((h, w), np.float32)
    if top:
        k *= smooth(y, 0, top)
    if bottom:
        k *= 1 - smooth(y, h - bottom, h)
    im[..., 3] = im[..., 3] * k
    return im


def plants():
    f = lambda x, y: stock('roadflora', x, y, 500, 350)
    out = dict(fern=stock('roadflora', 20, 60, 480, 270), stones=stock('roadflora', 535, 60, 505, 270), fir=stock('roadflora', 1090, 20, 490, 310),
               sticks=stock('roadflora', 1615, 80, 520, 250), lupin=stock('roadflora', 20, 380, 490, 275), daisy=stock('roadflora', 545, 400, 495, 255),
               berry=stock('roadflora', 1085, 390, 495, 265), fernrock=stock('props', 627, 690, 627, 564))
    return out


def bed(s, x, y, name, scale, flip=False, shade=leaf, sink=10):
    im = P[name]
    w, h = round(im.shape[1] * scale), round(im.shape[0] * scale)
    s.put(im, x - w / 2, y - h + sink, flip, (w, h), shade)


BOUGH = dict(long=('long', 1), mid=('mid', 1), low=('low', 1), moss=('moss', -1), thin=('thin', -1))


def bough(s, kind, x, y, d, shade=wood, scale=1.0):
    """Hang a painted bough so that its walk leaves the trunk at x, y."""
    name, way = BOUGH[kind]
    im = piece(name)
    h, w = im.shape[:2]
    X, Y = x * F, (y - G['BOUGH'][kind][0][1] * scale) * F
    s.put(im, X if d > 0 else X - w * scale, Y, way != d, (round(w * scale), round(h * scale)) if scale != 1 else None, shade)


def ground_y(x):
    for g in G['ground']:
        if g[0][0] <= x <= g[-1][0]:
            return float(np.interp(x, [p[0] for p in g], [p[1] for p in g]))


def layer_wood():
    s = Sheet(W, H)
    r = np.random.default_rng(8)
    px = lambda v: round(v * F)
    # ---- the great tree in the middle. He climbs in front of it.
    base = piece('elder')[260:]
    gy = px(3030)
    dim = lambda c: wood(c, .62)
    t = trunk(px(226), gy - 250, 21)
    s.put(fade(t, 420), px(848) - 20, 0, shade=dim)
    half = base.copy()
    m = Sheet(1500, base.shape[0])
    m.put(half, 750, 0)
    m.put(half[:, 34:], 750 - half.shape[1] + 34 + 6, 0, True)
    keep = np.abs(np.arange(1500) - 750) < 700
    c = m.c[:, 750 - 480:750 + 480]
    s.put(fade(c, 190), px(960) - 480, gy - base.shape[0] + 62, shade=dim, within=190)
    # ---- the two that wall it in
    full = piece('elder')
    lower = full[210:]
    s.put(trunk(px(230), H, 5), px(150) - px(230) - 20, 0, shade=wood)
    s.put(trunk(px(230), H, 9), px(1740) - 20, 0, shade=wood)
    big = cv2.resize(lower, None, fx=1.12, fy=1.12, interpolation=cv2.INTER_CUBIC)
    s.put(fade(big, 160), px(150) - 214, px(3006) - big.shape[0] + 52, shade=wood, within=200)
    s.put(fade(big, 160), px(1740) + 214 - big.shape[1], px(2972) - big.shape[0] + 52, True, shade=wood, within=200)
    # ---- leaves behind the boughs
    def spray(name, x, y, flip=False, scale=1.0, gain=.82, shade=None):
        im = piece(name)
        s.put(im, x * F - im.shape[1] * scale / 2, y * F - im.shape[0] * scale / 2, flip, (round(im.shape[1] * scale), round(im.shape[0] * scale)), shade or (lambda c: leaf(c, gain)))
    dark = .5
    for b in G['boughs']:
        if b['kind'] == 'elder':
            continue
        c = G['BOUGH'][b['kind']]
        for u, n, sc in ((.3, 'hang', .75), (.62, 'sprayB', .8), (.86, 'sprayC', .75)):
            i = int(u * (len(c) - 1))
            spray(n, b['x'] + b['dir'] * c[i][0], b['y'] + c[i][1] - c[0][1] + (62 if n == 'hang' else 44) + r.uniform(0, 12), (b['dir'] > 0) != (n == 'hang'), sc, dark)
    # ---- the boughs themselves
    for b in G['boughs']:
        if b['kind'] == 'elder':
            continue
        bough(s, b['kind'], b['x'], b['y'], b['dir'])
    # ---- the crown, where the old limb reaches out over everything
    k = next(b for b in G['boughs'] if b['kind'] == 'elder')
    crown = fade(full[:640], 0, 230)
    # The painting ends just above the limb. Let the old bark take over there.
    cols = np.arange(crown.shape[1])[None]
    rows = np.arange(crown.shape[0])[:, None] + (value(crown.shape[:2], 11, 6) - .5) * 26
    crown[..., 3] = np.where(cols < 250, crown[..., 3] * np.clip((rows - 34) / 34, 0, 1), crown[..., 3] * np.clip((rows - 8) / 12, 0, 1))
    s.put(crown, k['x'] * F - (full.shape[1] - 1 - 215), (k['y'] - 46) * F, True, shade=wood)
    # ---- collars of moss and fern where bough meets tree, leaves over the seams
    for b in G['boughs']:
        x = b['x'] - b['dir'] * 4
        spray('sprayA' if b['i'] % 2 else 'sprayC', x - b['dir'] * 46, b['y'] - 96, b['dir'] > 0, .8, .72)
    for x, y, n, f_, sc in ((40, 2780, 'sprayB', 1, 1), (60, 2300, 'maple', 1, .9), (20, 1600, 'sprayC', 1, 1), (50, 1180, 'sprayB', 1, 1), (30, 760, 'sprayA', 1, 1),
                            (1880, 2480, 'sprayB', 0, 1), (1890, 2060, 'maple', 0, 1), (1860, 1640, 'sprayC', 0, 1), (1900, 820, 'sprayA', 0, 1), (1840, 560, 'maple', 0, .9),
                            (990, 2130, 'sprayB', 0, .8), (900, 1800, 'maple', 1, .7), (1010, 960, 'sprayC', 0, .8), (880, 380, 'hang', 0, 1), (1010, 330, 'hang', 1, 1.1), (950, 250, 'sprayB', 0, 1),
                            (930, 180, 'sprayA', 1, 1.1), (1050, 230, 'sprayC', 1, .9), (840, 300, 'sprayC', 0, .9),
                            (60, 420, 'hang', 0, 1.1), (110, 250, 'sprayB', 1, 1.1), (30, 130, 'hang', 1, 1.2), (1880, 200, 'hang', 0, 1.2), (1800, 130, 'sprayB', 0, 1.1), (1750, 215, 'hang', 1, .9), (1790, 268, 'sprayB', 0, .9), (1870, 300, 'maple', 0, .9), (1900, 250, 'sprayC', 0, 1)):
        spray(n, x, y, bool(f_), sc, .6 if 800 < x < 1100 else .72)
    # ---- the floor of the wood
    floor = np.zeros((H, W), np.float32)
    X = np.arange(W) / F
    for g in G['ground']:
        yy = np.interp(X, [p[0] for p in g], [p[1] for p in g]) * F
        inside = (X >= g[0][0]) & (X <= g[-1][0])
        lo = X - g[0][0], g[-1][0] - X
        near = np.minimum(np.where(g[0][0] < 0, 999, lo[0]), np.where(g[-1][0] > 1900, 999, lo[1]))
        depth = np.arange(H)[:, None] - yy[None]
        # The banks are rounded under, not cut
        hang = np.clip(near[None] * F - np.clip(depth - 14, 0, 999) * .34 + (value((H, W), 40, 14) - .5) * 26, -1, 1) * .5 + .5
        floor = np.maximum(floor, np.where(inside[None], np.clip(depth + 2, 0, 1) * hang, 0))
        d = np.where(inside[None], depth, -1)
    y0 = px(2900)
    dep = np.arange(H)[:, None] - np.array([(ground_y(x) or 3028) for x in X])[None] * F
    n1 = value((H - y0, W), 30, 2) * .6 + value((H - y0, W), 9, 3) * .4
    v = np.clip(.44 * np.exp(-np.clip(dep[y0:], 0, 999) / 34) * (.6 + .8 * n1) + .1 * n1 + .02, 0, 1)
    soil = np.zeros((H - y0, W, 4), np.float32)
    soil[..., :3] = ramp(v, LEAF) * np.clip(1.1 - dep[y0:, :, None] / 420, .3, 1)
    soil[..., 3] = floor[y0:] * 255
    s.put(soil.astype(np.uint8), 0, y0)
    for i in range(46):
        x = r.uniform(0, 1920)
        g = ground_y(x)
        if g is None or min(abs(x - 648), abs(x - 832)) < 40:
            continue
        dd = r.uniform(50, 240)
        im = piece(['rock1', 'rock2', 'rock3', 'rock4', 'rock5'][r.integers(5)])
        sc = r.uniform(.6, 1.15)
        s.put(im, x * F, (g + dd) * F, r.random() < .5, (round(im.shape[1] * sc), round(im.shape[0] * sc)), lambda c, dd=dd: stone(c, .62 - dd / 560))
    # Boulders holding the banks of the pool
    for n, x, y, f_, sc in (('rock4', 560, 3036, 0, .8), ('rock2', 612, 3050, 0, 1), ('rock1', 852, 3046, 1, 1), ('rock5', 930, 3052, 0, .8), ('rock3', 640, 3090, 1, 1), ('rock3', 836, 3092, 0, 1.1)):
        im = piece(n)
        s.put(im, x * F - im.shape[1] * sc / 2, y * F - 8, bool(f_), (round(im.shape[1] * sc), round(im.shape[0] * sc)), stone)
    # Below the walk the wood goes on toward us, row in front of row, into shade
    slope = ['fern', 'fir', 'berry', 'fern', 'sticks', 'daisy', 'stones', 'fern', 'fir']
    for row in range(8):
        dd = 26 + row * 27
        x = -30 + (row % 2) * 40
        while x < 1950:
            g = ground_y(min(max(x, 0), 1919))
            edge = min(abs(x - 648), abs(x - 832)) if g else 0
            if g and edge > 30 + row * 5:
                q = max(.13, .6 - row * .07) * r.uniform(.85, 1.15)
                bed(s, x * F, (g + dd + r.uniform(-8, 8)) * F, slope[r.integers(9)], .4 + row * .05 + r.uniform(-.06, .08), r.random() < .5, lambda c, q=q: leaf(c, q))
            x += r.uniform(48, 84)
    names = ['fern', 'daisy', 'fern', 'berry', 'lupin', 'stones', 'fir', 'daisy', 'fern', 'sticks']
    x, i = 4, 0
    while x < 1920:
        g = ground_y(x)
        if g is not None and min(abs(x - 648), abs(x - 832)) > 26:
            sc = r.uniform(.2, .36) if i % 3 else r.uniform(.36, .52)
            bed(s, x * F, g * F, names[(i * 7) % 10], sc, r.random() < .5, lambda c, q=r.uniform(.62, .95): leaf(c, q), sink=9)
        x += r.uniform(17, 40)
        i += 1
    lupins = [(236, .5), (420, .46), (905, .5), (1060, .44), (1500, .5)]
    for x, sc in lupins:
        bed(s, x * F, ground_y(x) * F, 'lupin', sc, False, lambda c: dusk(c, .72, .95, LEAF, (.8, .8, 1.05)), sink=9)
    # Small ferns that have found a hold higher up
    for b in G['boughs']:
        if b['kind'] == 'elder':
            continue
        c = G['BOUGH'][b['kind']]
        for u, n, sc in ((26, 'fern', .2), (52, 'fir', .13), (150, 'daisy', .17), (208, 'fern', .16)):
            v = np.interp(u, [p[0] for p in c], [p[1] for p in c]) - c[0][1]
            bed(s, (b['x'] + b['dir'] * u) * F, (b['y'] + v) * F, n, sc, r.random() < .5, sink=6)
    # Where the stretch comes round to its beginning, one bark grows into the other
    a, b = (px(v) for v in LOOP)
    n = px(SEAM)
    x, y = s.c[b - n:b].astype(np.float32), s.c[a - n:a].astype(np.float32)
    k = np.clip((np.arange(n)[:, None] / n - value((n, W), 13, 5) * .5 - .25) * 5 + .5, 0, 1)[..., None]
    save('wood', np.concatenate([s.c, (x * (1 - k) + y * k).astype(np.uint8)]))
    return s.c


def layer_boughs():
    """Every kind of bough with its leaves on, and the logs, each on its own."""
    r = np.random.default_rng(8)
    s, cells, y0 = Sheet(1980, 1130), {}, 0
    at = 80, 150  # where the bough leaves the tree, in its cell
    for i, kind in enumerate(('long', 'moss', 'mid', 'low', 'thin')):
        c = Sheet(700, 370)
        curve = G['BOUGH'][kind]
        def spray(name, x, y, flip, sc, gain):
            im = piece(name)
            c.put(im, x * F - im.shape[1] * sc / 2, y * F - im.shape[0] * sc / 2, flip, (round(im.shape[1] * sc), round(im.shape[0] * sc)), lambda q: leaf(q, gain))
        for u, n, sc in ((.3, 'hang', .75), (.62, 'sprayB', .8), (.86, 'sprayC', .75))[:2 if kind == 'thin' else 3]:
            j = int(u * (len(curve) - 1))
            spray(n, at[0] + curve[j][0], at[1] + curve[j][1] - curve[0][1] + (62 if n == 'hang' else 44) + r.uniform(0, 12), n != 'hang', sc * (.8 if kind == 'thin' else 1), .5)
        bough(c, kind, *at, 1)
        spray('sprayA' if i % 2 else 'sprayC', at[0] - 30, at[1] - 40, True, .6, .72)
        for u, n, sc in ((26, 'fern', .2), (52, 'fir', .13), (150, 'daisy', .17), (208, 'fern', .16)):
            v = np.interp(u, [p[0] for p in curve], [p[1] for p in curve]) - curve[0][1]
            bed(c, (at[0] + u) * F, (at[1] + v) * F, n, sc, r.random() < .5, sink=6)
        x, y = (i % 2) * 720, (i // 2) * 378
        s.put(c.c, x, y)
        cells[kind] = [x, y, 700, 370]
    for i, g in enumerate(G['logs']):
        w, h = round((g['r'] - g['l']) * F), round((g['b'] - g['t']) * F)
        log = trunk(w, h + 70, 33 + i * 5, 7)
        n = log.shape[1]
        ys, xs = np.mgrid[0:log.shape[0], 0:n]
        spike = np.interp(np.arange(n), np.arange(0, n + 14, 14), np.random.default_rng(3 + i).uniform(0, 1, len(np.arange(0, n + 14, 14))))
        log[..., 3] = np.where((ys < 3 + spike * 9) | (ys > log.shape[0] - 70 + 62 * spike ** 1.6), 0, log[..., 3])
        c = Sheet(n, h + 130)
        c.put(log, 0, 50, shade=wood)
        for x in range(10, g['r'] - g['l'] - 4, 17):
            bed(c, 20 + x * F, 58, 'daisy' if x % 3 == 0 else 'fir', .12 + .06 * r.random(), r.random() < .5, sink=5)
        s.put(c.c, 1450 + i * 206 if i < 2 else 1450, 0 if i < 2 else 560)
        cells[f'log{i}'] = [1450 + i * 206 if i < 2 else 1450, 0 if i < 2 else 560, n, h + 130]
    print(json.dumps(cells))
    save('boughs', s.c)


def layer_far():
    w, h = 1920, 1985
    s = Sheet(w, h)
    def deep(c, d=.34, **k):
        # A noon sky in the painting becomes the last of the sunset
        c = c.astype(np.float32)
        sky = np.clip((c[..., 2] - c[..., 0] - 30) / 40, 0, 1) * np.clip((c[..., 2] - 165) / 40, 0, 1)
        sky = np.maximum(sky, np.clip((c.min(-1) - 175) / 30, 0, 1) * roof)[..., None] * roof[..., None]
        v = (c @ np.array([.4, .5, .1], np.float32)) / 255
        glow = ramp(v, [(0, '#40346e'), (.45, '#8a4a86'), (.62, '#e0787a'), (.85, '#ffc88a'), (1, '#fff0c4')])
        return far(d, **k)(c) * (1 - sky) + glow * sky
    can = cv2.resize(art('canopy'), (w, round(941 * w / 1672)), interpolation=cv2.INTER_CUBIC)
    can = np.dstack([can, np.full(can.shape[:2], 255, np.uint8)])
    hh, ww = can.shape[:2]
    roof = np.zeros((hh, ww), np.float32)
    roof[:360, 480:1180] = 1
    roof = cv2.GaussianBlur(roof, (0, 0), 14)
    # Its upper edge is leaves against the sky, not a cut
    y = np.arange(hh)[:, None] + (value((hh, ww), 60, 3) - .5) * 190 + (value((hh, ww), 9, 6) - .5) * 60 - can[..., 1].astype(np.float32) * .16
    can[..., 3] = np.clip((y - 105) / 7, 0, 1) * 255
    s.put(can, 0, 260, shade=deep)
    rav = art('ravine')[:, 210:210 + w]
    rav = np.dstack([rav, np.full(rav.shape[:2], 255, np.uint8)])
    roof = np.zeros((724, w), np.float32)
    roof[:330, :330] = 1
    roof = cv2.GaussianBlur(roof, (0, 0), 10)
    s.put(fade(rav, 90), 0, h - 724, shade=lambda c: deep(c, .24, keep=.3))
    r = np.random.default_rng(5)
    for i in range(34):
        n = ['hang', 'sprayB', 'sprayC', 'sprayA'][i % 4]
        im = piece(n)
        sc = r.uniform(.8, 1.35)
        x = i / 33 * w + r.uniform(-60, 60)
        s.put(im, x - im.shape[1] / 2, h - 724 - 90 + r.uniform(-90, 70), r.random() < .5, (round(im.shape[1] * sc), round(im.shape[0] * sc)), far(.3 + .2 * r.random(), gain=.7))
    a = s.c[..., 3:].astype(np.float32) / 255
    # The path and its little bridge belong to another valley
    y = np.arange(h)[:, None, None]
    k = smooth(y, h - 370, h - 200) * .86
    rgb = s.c[..., :3] * (1 - k) + np.array([14, 52, 62]) * k
    save('far', np.dstack([rgb, a[..., 0] * 255]), 84)


def layer_mid():
    w, h = 2074, 2960
    s = Sheet(w, h)
    r = np.random.default_rng(17)
    shade = lambda g, d: far(d, keep=.16, gain=g)
    trees = [(120, 130, 60, .3), (470, 78, 330, .5), (690, 150, 240, .22), (1180, 84, 420, .5), (1390, 170, 120, .2), (1700, 90, 380, .46), (1960, 140, 90, .28)]
    for i, (x, tw, top, d) in enumerate(sorted(trees, key=lambda t: -t[3])):
        s.put(spire(trunk(tw, h - top, 40 + i, 4), tw, 760), x - tw / 2 - 20, top, shade=shade(.46, d))
        # Short boughs close together at the top, long ones further down
        for k in range(17):
            q, z = k % 2 == 0, (.24 + k * .055) * tw / 120
            n = piece(['sprayC', 'sprayB'][k % 2])
            y = top + 14 + k * 42
            s.put(n, x + (-4 if q else 4 - n.shape[1] * z), y - n.shape[0] * z * .3, q, (round(n.shape[1] * z), round(n.shape[0] * z)), shade(.46, d))
        for k in range(9):
            y = top + 700 + k * r.uniform(200, 290)
            if y > h - 420:
                break
            q = r.random() < .5
            b = piece(['mid', 'low', 'long'][r.integers(3)])
            z = tw / 210 * r.uniform(.7, 1)
            bw, bh = round(b.shape[1] * z), round(b.shape[0] * z)
            s.put(b, x + tw * .3 if q else x - tw * .3 - bw, y, not q, (bw, bh), shade(.42, d))
            for j in range(2):
                n = piece(['sprayB', 'sprayC', 'hang'][r.integers(3)])
                z2 = z * r.uniform(.9, 1.3)
                s.put(n, x + (1 if q else -1) * (tw * .4 + bw * (.25 + .4 * j)) - n.shape[1] * z2 / 2, y - 20 + 30 * j, not q, (round(n.shape[1] * z2), round(n.shape[0] * z2)), shade(.5, d))
    for i in range(26):
        x = i / 25 * w + r.uniform(-40, 40)
        n = ['fir', 'fern', 'fernrock', 'fir', 'berry'][i % 5]
        z = r.uniform(.8, 1.5) * (.6 if n == 'fernrock' else 1)
        im = P[n]
        s.put(im, x - im.shape[1] * z / 2, h - 190 - im.shape[0] * z + r.uniform(0, 80), r.random() < .5, (round(im.shape[1] * z), round(im.shape[0] * z)), shade(.5, .22))
    k = smooth(np.arange(h)[:, None], h - 260, h - 90)
    rgb = s.c[..., :3] * (1 - k[..., None]) + np.array([8, 34, 44]) * k[..., None]
    a = np.maximum(s.c[..., 3], k * 255)
    save('mid', recede(np.dstack([rgb, a]), (22, 62, 76), .46, 2.0), 84)


def layer_bits():
    """Leaves for the lens, and the pieces the wood grows out of nothing."""
    s = Sheet(1900, 1150)
    cells = {}
    near = lambda c: far(0, [(0, '#02060e'), (.5, '#051a22'), (1, '#0f4a4a')], .06, .7)(c)
    def lay(name, im, x, y, sc, shade, blur=0):
        z = cv2.resize(im, None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC if sc > 1 else cv2.INTER_AREA)
        if blur:
            z = cv2.copyMakeBorder(z, 12, 12, 12, 12, cv2.BORDER_CONSTANT)
            a = z[..., 3:].astype(np.float32) / 255
            c = cv2.GaussianBlur(z[..., :3] * a, (0, 0), blur)
            al = cv2.GaussianBlur(a, (0, 0), blur)
            z = np.dstack([c / np.maximum(al[..., None], .01), al * 255]).clip(0, 255).astype(np.uint8)
        s.put(z, x, y, shade=shade)
        cells[name] = [x, y, z.shape[1], z.shape[0]]
    lay('n0', piece('hang'), 0, 0, 1.7, near, 2.2)
    lay('n1', P['fern'], 680, 0, 1.25, near, 2.2)
    lay('n2', piece('maple'), 1300, 0, 1.6, near, 2.2)
    lay('n3', P['fernrock'], 0, 420, 1.1, near, 2.2)
    lay('n4', piece('sprayB'), 700, 420, 1.7, near, 2.2)
    b = piece('low')
    lay('limb', b[:, 20:], 0, 1010, 1, lambda c: wood(c, .95))
    lay('leafy', piece('sprayB'), 1290, 470, .8, lambda c: leaf(c, 1.0))
    lay('fern', P['fern'], 1290, 640, .36, lambda c: leaf(c, .95))
    lay('daisy', P['daisy'], 1480, 640, .36, lambda c: leaf(c, .95))
    lay('turf', P['fir'], 1680, 640, .36, lambda c: leaf(c, .95))
    lay('sprig', piece('sprayC'), 1290, 760, .7, lambda c: leaf(c, 1.0))
    print(json.dumps(cells))
    save('bits', s.c)


P = plants()
if __name__ == '__main__':
    for n in sys.argv[1:] or ['far', 'mid', 'wood', 'boughs', 'bits']:
        globals()['layer_' + n]()
