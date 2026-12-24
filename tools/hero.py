"""Draws the big NEOSHO lettering on the home page. Each letter is a window onto a place in town.
Usage: python3 tools/hero.py   (writes assets/images/neosho-wide.webp and neosho-tall.webp)"""
import io, math, random
from PIL import Image
from playwright.sync_api import sync_playwright
DEEP, MID, WATER, PALE, INK, PIN, SAND, W = '#0b4a5e', '#2f6f85', '#5c93a8', '#b7d0d5', '#10252d', '#c01853', '#f3e6cb', '#ffffff'
BRICK, BRICK2, CREAM, LEAF, LEAF2, STONE = '#b4512f', '#8f3b25', '#efe3cc', '#2f6b4a', '#4d8c5f', '#8b8577'
R = lambda x, y, w, h, f, r=0, k='': f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {k}/>'
C = lambda x, y, r, f, k='': f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{f}" {k}/>'
P = lambda d, f, k='': f'<path d="{d}" fill="{f}" {k}/>'
L = lambda d, s, w=4, k='': f'<path d="{d}" fill="none" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {k}/>'
G = lambda t, *s: f'<g transform="{t}">' + ''.join(s) + '</g>'

# block letters, 350 wide and 460 tall
LET = dict(
 N='M0 0H124L226 196V0H350V460H226L124 264V460H0Z',
 E='M0 0H338V112H126V174H304V286H126V348H338V460H0Z',
 O='M74 0H276L350 74V386L276 460H74L0 386V74ZM126 124V336H224V124Z',
 S='M74 0H338V112H126V174H276L350 248V386L276 460H12V348H224V286H74L0 212V74Z',
 H='M0 0H126V166H224V0H350V460H224V294H126V460H0Z')

def flower(x, y, s, c):
    return ''.join(C(x + s * .62 * math.cos(a), y + s * .62 * math.sin(a), round(s * .5, 1), c) for a in [i * 2 * math.pi / 5 for i in range(5)]) + C(x, y, round(s * .32, 1), '#ffd98a')

def downtown():
    s = R(0, 0, 350, 460, '#f6c793') + C(300, 30, 34, '#fff1d0')
    for x, w, top, f, t in ((0, 124, 74, BRICK, CREAM), (124, 102, 128, CREAM, BRICK2), (226, 130, 52, BRICK2, SAND)):
        s += R(x, top, w, 460, f) + R(x - 3, top - 4, w + 6, 20, t) + ''.join(R(x + 6 + i * 16, top + 16, 9, 9, t) for i in range(w // 16))
        n = 3 if w > 110 else 2; g = w / n
        for r in range(3):
            y = top + 44 + r * 82
            if y > 290: continue
            for i in range(n):
                cx = x + g * (i + .5); s += P(f'M{cx-12:.0f} {y+52}v-38a12 12 0 0 1 24 0v38z', DEEP) + R(round(cx - 15), y + 52, 30, 6, t)
        s += R(x + 6, 372, w - 12, 90, INK) + R(x + 14, 384, w - 28, 50, '#ffdf9f', 0, 'opacity=".9"')
    for x, w, a, b in ((0, 124, PIN, W), (124, 102, DEEP, W), (226, 124, LEAF, W)):
        k = w / 6; s += ''.join(P(f'M{x+i*k:.1f} 340h{k:.1f}l0 34a{k/2:.1f} {k/2:.1f} 0 0 1-{k:.1f} 0z', a if i % 2 == 0 else b) for i in range(6))
    return s

def spring():
    s = R(0, 0, 350, 460, '#cfe3d4') + P('M0 60C60 20 140 40 200 20S320 30 350 10V460H0Z', LEAF2)
    random.seed(4)
    s += ''.join(C(random.randint(120, 350), random.randint(10, 110), random.randint(16, 30), random.choice((LEAF, LEAF2, '#3b7d55'))) for _ in range(34))
    s += P('M-5 70L30 50 80 62 126 48 176 120 190 180 250 176 300 200 350 190V380H-5Z', STONE)
    for y in range(96, 370, 34): s += L(f'M-5 {y}q40-14 80 0t90-2t90 4t100-4', '#6d685c', 5) + L(f'M-5 {y+10}q40-14 80 0t90-2t90 4t100-4', '#a59f8f', 4)
    s += P('M44 58h42c-4 60 14 90 8 150s10 90 6 150H22c-4-60 14-90 8-150S46 118 44 58Z', '#dff1f5')
    for x, o in ((40, 0), (54, 14), (68, 4), (80, 20)): s += L(f'M{x} {70+o}q-8 60 2 120t0 150', W if x % 4 else WATER, 5)
    s += ''.join(C(random.randint(126, 310), random.randint(180, 280), random.randint(12, 22), random.choice((LEAF, LEAF2))) for _ in range(26))
    s += R(0, 352, 350, 110, MID) + ''.join(L(f'M{x} {y}q14-8 28 0t28 0', PALE, 5) for x, y in ((120, 376), (220, 392), (10, 432), (140, 436), (260, 440), (70, 402))) + ''.join(C(x, 354, r, W) for x, r in ((14, 14), (34, 18), (58, 20), (84, 18), (106, 13)))
    return s

def flowers():
    s = R(0, 0, 350, 460, '#bfe0e6') + R(0, 0, 350, 460, BRICK, 0, 'opacity=".18"')
    random.seed(11); pts = []
    for _ in range(4000):
        x, y = random.randint(-6, 356), random.randint(-6, 362)
        if all((x - a) ** 2 + (y - b) ** 2 > 34 ** 2 for a, b in pts): pts.append((x, y))
    s += R(0, 0, 350, 360, LEAF) + ''.join(C(x + 14, y + 12, 17, LEAF2 if (x + y) % 2 else '#3b7d55') for x, y in pts)
    s += ''.join(flower(x, y, 19, random.choice((PIN, PIN, '#d9364a', '#d9364a', '#f08aa5', W))) for x, y in pts)
    return s + R(-4, 362, 360, 100, '#7a4a2b') + ''.join(R(-4, y, 360, 5, '#5f371e') for y in (392, 424)) + R(-4, 354, 360, 18, '#955f3a') + ''.join(C(x, y, 4, '#d9b48c') for x in (20, 100, 250, 330) for y in (380, 410, 444))

def courthouse():
    s = R(0, 0, 350, 460, '#8fc0cf') + C(60, 66, 26, W) + C(96, 54, 32, W) + C(130, 70, 22, W)
    s += R(60, 40, 240, 80, '#f7efdf') + R(52, 30, 256, 14, '#d8cbb0') + R(10, 112, 330, 268, CREAM) + R(4, 104, 342, 16, '#d8cbb0')
    s += ''.join(R(x, 58, 16, 36, DEEP) for x in range(74, 290, 34))
    s += ''.join(R(x, y, 24, 46, DEEP) + R(x - 3, y + 46, 30, 6, '#d8cbb0') + R(x - 3, y + 50, 30, 9, PIN, 3) for x in range(24, 330, 46) for y in (134, 210, 284))
    s += R(0, 378, 350, 90, LEAF2) + P('M150 378h50l50 84H100Z', '#e6dcc6') + ''.join(C(x, 380, 20, LEAF) for x in (18, 52, 86, 262, 298, 334))
    return s

def fish(x, y, k, flip, body='#d8b36a', back='#7d8a4e'):
    return G(f'translate({x} {y}) scale({k*flip} {k})', P('M-62 0L-100-28-92 0-100 28Z', back), P('M-70 0C-40-34 40-38 78 0C40 34-40 34-70 0Z', body), P('M-70 0C-40-34 40-38 78 0C30-14-30-14-70 0Z', back), L('M-58 3C-20 9 30 9 62 3', '#e8607a', 8), P('M-8-27l22-20 14 22z', back), ''.join(C(a, b, 3.4, INK) for a, b in ((-34, -9), (-16, -15), (2, -12), (20, -17), (34, -10), (-48, -4), (10, -22))), C(58, -5, 5, INK), P('M20 12l-18 20 26-10z', back))
def hatchery():
    s = R(0, 0, 350, 460, MID) + R(0, 0, 350, 150, WATER) + ''.join(P(f'M{x} 0h46l-70 460h-70z', W, 'opacity=".09"') for x in (40, 160, 270, 380))
    s += ''.join(L(f'M{x} 470q-22-50 0-90t0-{h}', LEAF2, 11) for x, h in ((16, 50), (44, 90), (106, 40), (246, 70), (286, 40), (330, 100)))
    s += R(0, 436, 350, 30, '#c9b78f') + ''.join(C(x, 438, r, STONE) for x, r in ((30, 12), (76, 16), (110, 10), (240, 14), (290, 18), (334, 11)))
    s += fish(172, 230, 1.45, 1) + fish(58, 84, .56, 1) + fish(290, 96, .56, -1) + fish(62, 352, .56, -1) + fish(288, 344, .56, 1)
    return s + ''.join(C(x, y, r, 'none', f'stroke="{W}" stroke-width="3" opacity=".8"') for x, y, r in ((30, 30, 8), (92, 140, 6), (318, 40, 9), (250, 150, 6), (316, 160, 5), (24, 290, 6), (326, 286, 7)))

def rocket():
    s = R(0, 0, 350, 460, '#132f45') + C(286, 70, 46, '#f4ecd6') + C(272, 58, 9, '#ddd2b6') + C(300, 84, 12, '#ddd2b6') + C(296, 48, 6, '#ddd2b6')
    random.seed(8); s += ''.join(C(random.randint(0, 350), random.randint(0, 350), random.choice((2, 3, 4)), W) for _ in range(70))
    s += P('M38 298C20 350 40 380 63 430C86 380 106 350 88 298Z', '#ff9b3d') + P('M48 298C40 334 52 356 63 386C74 356 86 334 78 298Z', '#ffe08a')
    s += P('M63 66C34 104 32 150 32 190V280H94V190C94 150 92 104 63 66Z', W) + P('M63 66C48 86 40 106 36 128H90C86 106 78 86 63 66Z', PIN) + R(32, 226, 62, 16, DEEP) + C(63, 172, 14, DEEP) + C(63, 172, 8, PALE)
    s += P('M32 232L6 296H32Z', PIN) + P('M94 232L120 296H94Z', PIN) + P('M46 280h34l8 20H38Z', STONE)
    return s + ''.join(C(x, y, r, f) for x, y, r, f in ((20, 440, 34, '#cfdde0'), (70, 446, 40, W), (120, 444, 34, '#cfdde0'), (168, 452, 38, W), (220, 448, 34, '#cfdde0'), (270, 454, 40, W), (320, 440, 36, '#cfdde0')))

SCENES = [('N', downtown), ('E', spring), ('O', flowers), ('S', courthouse), ('H', hatchery), ('O', rocket)]
def letter(i, x, y, k, tilt=0):
    d, scene = LET[SCENES[i][0]], SCENES[i][1]()
    deep = ''.join(f'<path d="{d}" transform="translate({j} {j})" fill="{INK}" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/>' for j in range(26, 0, -3))
    return G(f'translate({x} {y}) scale({k})', f'<clipPath id="c{i}"><path d="{d}" clip-rule="evenodd"/></clipPath>', deep, f'<path d="{d}" fill="{W}" stroke="{W}" stroke-width="16" stroke-linejoin="round" fill-rule="evenodd"/>', f'<g clip-path="url(#c{i})">{scene}</g>')
def tree(x, y, s, f): return G(f'translate({x} {y}) scale({s})', R(-5, -40, 10, 44, INK), C(0, -72, 40, f), C(-26, -52, 26, f), C(26, -52, 26, f))
def land(w, h, y):
    n = lambda pts: 'M' + pts
    def ridge(b, a, p, ph): return f'M0 {h}V' + ' '.join(f'{"" if i else ""}{b + a*math.sin(ph):.0f}' for i in (0,)) + ''.join(f'L{x} {b + a*math.sin(ph + x/p) + a*.45*math.sin(ph*2 + x/p*2.3):.0f}' for x in range(0, w + 20, 20)) + f'V{h}Z'
    s = '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e2bd"/><stop offset=".7" stop-color="#f9d3a4"/></linearGradient></defs>' + R(0, 0, w, h, 'url(#sky)')
    s += P(ridge(y - 170, 34, 190, 1), '#a9c6c4') + P(ridge(y - 95, 30, 230, 3), '#74a3a8') + P(ridge(y - 20, 22, 260, 5), MID)
    return s + ''.join(tree(x, y + 40 + (x * 7 % 30), .7 + (x % 5) * .09, (LEAF, LEAF2, '#3b7d55')[x % 3]) for x in range(17, w, 83)) + P(f'M0 {y+46}Q{w/4} {y+18} {w/2} {y+42}T{w} {y+30}V{h}H0Z', DEEP)
def wide():
    w, h = 3600, 640; k = .98; step = 350 * k + 34; x0 = (w - step * 6 + 34) / 2 - 10
    return w, h, land(w, h, 520) + ''.join(letter(i, x0 + i * step, 66 + (-8 if i % 2 else 6), k) for i in range(6))
def tall():
    w, h = 1000, 880; k = .8; step = 350 * k + 24; x0 = (w - step * 3 + 24) / 2 - 8
    return w, h, land(w, h, 770) + ''.join(letter(i, x0 + (i % 3) * step, 50 + (i // 3) * 410, k) for i in range(6))
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for name, f in (('wide', wide), ('tall', tall)):
            w, h, s = f(); g = b.new_page(viewport=dict(width=w, height=h))
            g.set_content(f'<style>body{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{s}</svg>')
            Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f'assets/images/neosho-{name}.webp', quality=86, method=6); g.close()
        b.close()
