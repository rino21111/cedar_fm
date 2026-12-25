"""Arrows and marks for the Cedar lettering, on the same grid as its letters.
python3 tools/font-symbols.py

Without these each device borrows its own thin, smooth arrows in the middle of
a pixel sentence. The capital T is squared off so it never reads as an up
arrow, and the capital Z so it never reads as a 2. Writes assets/cedar.ttf and assets/cedar-bold.ttf in place,
and can be run again safely. Needs fonttools.
"""
from pathlib import Path
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

A = Path(__file__).resolve().parent.parent / 'assets'
STEP = 90  # one square of the lettering
FOOT = -12  # where the letters stand
# The last row stands on the line, unless a mark says how many squares to lift it
MARKS = {
    '←': (1, '..#...', '.##...', '######', '.##...', '..#...'),
    '→': (1, '...#..', '...##.', '######', '...##.', '...#..'),
    '↑': (0, '..#..', '.###.', '#####', '..#..', '..#..', '..#..'),
    '↓': (0, '..#..', '..#..', '..#..', '#####', '.###.', '..#..'),
    '▲': (1, '..#..', '.###.', '.###.', '#####'),
    '▶': (0, '#...', '##..', '###.', '####', '###.', '##..', '#...'),
    '◀': (0, '...#', '..##', '.###', '####', '.###', '..##', '...#'),
    '▾': (1, '#####', '.###.', '..#..'),
    '●': (1, '.###.', '#####', '#####', '#####', '.###.'),
    '○': (1, '.###.', '#...#', '#...#', '#...#', '.###.'),
    '■': (1, '#####', '#####', '#####', '#####', '#####'),
    '✓': (1, '.....#', '....##', '#..##.', '####..', '.##...'),
    '★': (0, '...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'),
    '✦': (0, '...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'),
    '↻': (0, '.####.#', '#....##', '#...###', '#......', '#.....#', '.#...#.', '..###..'),
    '♯': (0, '.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'),
    '♭': (0, '#...', '#...', '#...', '###.', '#..#', '#.#.', '##..'),
    'T': (0, '#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'),
    'Z': (0, '#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'),
}

for name in ('cedar', 'cedar-bold'):
    path = A / f'{name}.ttf'
    font = TTFont(path)
    cmap = font.getBestCmap()
    dash = font['glyf'][cmap[ord('-')]]
    ink = dash.yMax - dash.yMin  # squares overlap, as they do in the letters
    side = font['hmtx'][cmap[ord('o')]][1]
    order = font.getGlyphOrder()
    for mark, (lift, *rows) in MARKS.items():
        pen = TTGlyphPen(None)
        for r, row in enumerate(rows):
            y = FOOT + (lift + len(rows) - 1 - r) * STEP
            # One bar for each run, so no seams show inside it
            c = 0
            while c < len(row):
                if row[c] == '.':
                    c += 1
                    continue
                end = c
                while end < len(row) and row[end] == '#':
                    end += 1
                x0, x1 = side + c * STEP, side + (end - 1) * STEP + ink
                pen.moveTo((x0, y))
                pen.lineTo((x0, y + ink))
                pen.lineTo((x1, y + ink))
                pen.lineTo((x1, y))
                pen.closePath()
                c = end
        glyph = pen.glyph()
        glyph.flags[0] |= 0x40  # the bars overlap
        label = cmap.get(ord(mark), f'uni{ord(mark):04X}')
        if label not in order:
            order.append(label)
            font.setGlyphOrder(order)
        font['glyf'][label] = glyph
        font['hmtx'][label] = (side * 2 + (len(rows[0]) - 1) * STEP + ink, side)
        for table in font['cmap'].tables:
            if table.isUnicode():
                table.cmap[ord(mark)] = label
    font.save(path)
    print(path.name, len(MARKS), 'marks')
