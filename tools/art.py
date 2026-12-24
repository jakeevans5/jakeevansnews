"""Draws the article pictures in assets/images/art. Usage: python3 tools/art.py [name ...]  (no names = all)"""
import math, os, sys, io, base64
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = 'assets/images/art'
LAND, DEEP, WATER, PALE, INK, PIN, SAND, W, MID = '#dfe9e6', '#0b4a5e', '#5c93a8', '#b7d0d5', '#10252d', '#c01853', '#eadfc8', '#ffffff', '#2f6f85'
R = lambda x, y, w, h, f, r=0, k='': f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {k}/>'
C = lambda x, y, r, f, k='': f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {k}/>'
E = lambda x, y, a, b, f, k='': f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" {k}/>'
P = lambda d, f, k='': f'<path d="{d}" fill="{f}" {k}/>'
L = lambda d, s, w=4, k='': f'<path d="{d}" fill="none" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {k}/>'
T = lambda x, y, t, z, f=INK, a='middle', fam='P', wt=650: f'<text x="{x}" y="{y}" font-size="{z}" fill="{f}" text-anchor="{a}" font-family="{fam}" font-weight="{wt}">{t}</text>'
G = lambda t, *s: f'<g transform="{t}">' + ''.join(s) + '</g>'
bg = lambda f: R(0, 0, 800, 450, f)
pin = lambda x, y, s=1, f=PIN: G(f'translate({x} {y}) scale({s})', P('M0 0C-6-16-24-28-24-48A24 24 0 0 1 24-48C24-28 6-16 0 0Z', f), C(0, -48, 9, W))
lines = lambda x, y, w, n, gap, f, h=6: ''.join(R(x, y + i * gap, w * (0.62 if i == n - 1 else 1), h, f, h / 2) for i in range(n))
def tree(x, y, s=1, f=MID): return G(f'translate({x} {y}) scale({s})', R(-5, -40, 10, 40, INK), C(0, -72, 40, f), C(-26, -52, 26, f), C(26, -52, 26, f))
def mug(x, y, f, s=1, flip=1): return G(f'translate({x} {y}) scale({s * flip} {s})', L('M32-46h14a14 14 0 0 1 0 28h-14', f, 9), P('M-34-58h68v44a14 14 0 0 1-14 14h-40a14 14 0 0 1-14-14z', f))
steam = lambda x, y: L(f'M{x-12} {y}q-10-14 0-28t0-28', W, 5) + L(f'M{x+12} {y}q-10-14 0-28t0-28', W, 5)
def chair(x, y, f, flip=1, s=1): return G(f'translate({x} {y}) scale({s * flip} {s})', L('M-40-190L-34-84M-34-84L-44 0M44-84L52 0', INK, 9), P('M-56-206q28-12 34 0l8 92h-30z', f), R(-46, -96, 102, 18, f, 8))
def mic(x, y, f=INK, s=1, c=PIN): return G(f'translate({x} {y}) scale({s})', L('M0 0C0-34 4-52 18-68', f, 5), G('translate(22 -76) rotate(32)', R(-7, -18, 14, 28, f, 7), R(-7, 2, 14, 5, c)))
def gear(x, y, r, n, f, hole, a=0):
    pts = []
    for i in range(n):
        for da, rr in ((-.27, r), (-.17, r * 1.2), (.17, r * 1.2), (.27, r)):
            t = 2 * math.pi * (i + da) / n + a; pts.append(f'{x + rr * math.cos(t):.1f} {y + rr * math.sin(t):.1f}')
    return P('M' + 'L'.join(pts) + 'Z', f) + C(x, y, r * .36, hole)
def sheet(x, y, w, h, rot=0, f=W, *s): return G(f'translate({x} {y}) rotate({rot})', R(0, 0, w, h, f, 4), *s)
def pencil(x, y, rot, s=1, body=SAND): return G(f'translate({x} {y}) rotate({rot}) scale({s})', P('M0 0L34-13V13Z', '#f7efe0'), P('M0 0L13-5V5Z', INK), R(34, -13, 170, 26, body), R(34, -4, 170, 8, '#d8c9a8'), R(204, -13, 18, 26, WATER), P('M222-13h14a13 13 0 0 1 0 26h-14z', PIN))
A = {}

# Who I am
def shop(x, w, h, f, trim, n, aw=None, base=392):
    y = base - h; s = R(x, y, w, h, f) + R(x - 4, y - 8, w + 8, 14, trim)
    g = w / n
    for i in range(n):
        cx = x + g * (i + .5)
        for r in range(int((h - 92) // 58)): s += P(f'M{cx-10} {y+62+r*58}v-26a10 10 0 0 1 20 0v26z', W, 'opacity=".9"')
    s += R(x + 10, base - 58, w - 20, 58, INK, 0, 'opacity=".82"') + R(x + w / 2 - 12, base - 50, 24, 50, trim)
    if aw: s += P(f'M{x+4} {base-60}h{w-8}l8 20h{-(w+8)}z', aw)
    return s
A['neosho'] = lambda: bg(PALE) + P('M0 250C120 170 230 190 340 216S600 130 800 206V450H0Z', '#93b9c2') + P('M0 300C160 236 260 268 420 262S700 220 800 262V450H0Z', WATER) + shop(26, 116, 176, MID, DEEP, 3, SAND) + shop(150, 96, 226, SAND, WATER, 2, DEEP) + shop(254, 136, 190, DEEP, PALE, 4, W) + shop(398, 104, 244, '#d9e4e2', MID, 3, WATER) + shop(510, 126, 184, MID, SAND, 3, W) + shop(644, 130, 214, DEEP, WATER, 4, SAND) + R(0, 392, 800, 58, INK) + ''.join(R(20 + i * 90, 420, 44, 5, PALE, 2) for i in range(9)) + pin(450, 132, 1.25)
A['service'] = lambda: bg(LAND) + R(0, 330, 800, 120, DEEP) + R(0, 330, 800, 12, WATER) + L('M170 190v-34a16 16 0 0 1 16-16h108a16 16 0 0 1 16 16v34', INK, 13) + R(96, 186, 288, 144, MID, 10) + R(96, 186, 288, 46, DEEP, 10) + R(96, 222, 288, 10, INK) + R(150, 214, 26, 32, SAND, 3) + R(304, 214, 26, 32, SAND, 3) + mug(500, 330, PIN, 1.45) + mug(676, 330, WATER, 1.45) + steam(500, 226) + steam(676, 226)
A['grounded'] = lambda: bg(PALE) + R(0, 246, 800, 204, DEEP) + R(0, 240, 800, 12, MID) + ''.join(L(d, SAND, w) for d, w in (('M400 236C400 300 396 340 402 424', 15), ('M392 250C360 290 300 292 262 344S196 384 170 396', 11), ('M408 250C440 290 500 292 538 344S604 384 634 398', 11), ('M384 246C330 262 250 262 196 296S120 318 88 322', 8), ('M416 246C470 262 550 262 604 296S680 318 712 324', 8), ('M300 318C312 350 312 380 300 414', 6), ('M500 318C488 350 490 380 504 414', 6), ('M400 330C372 356 362 380 352 420', 6), ('M401 340C430 362 440 384 450 420', 6))) + P('M380 246C390 200 388 170 380 130H420C412 170 410 200 420 246Z', SAND) + ''.join(C(*c, f) for c, f in (((400, 82, 74), MID), ((324, 112, 54), MID), ((476, 112, 54), MID), ((362, 62, 46), WATER), ((436, 100, 40), WATER))) + G('translate(556 214)', E(0, 0, 21, 14, PIN), C(16, -14, 10, PIN), P('M25-16l11 4-11 4z', SAND), P('M-16-4l-24-8 5 16z', PIN), L('M-3 13v14M6 13v14', INK, 3))
A['level'] = lambda: bg(DEEP) + R(0, 300, 800, 150, SAND) + ''.join(L(d, '#d3c3a0', 4) for d in ('M0 340C200 326 420 356 800 336', 'M0 392C260 410 520 372 800 398', 'M0 430C200 420 420 440 800 426')) + R(90, 176, 620, 124, WATER, 8) + R(90, 176, 620, 16, PALE, 8) + R(90, 284, 620, 16, MID, 0) + R(286, 204, 228, 68, INK, 12) + R(300, 216, 200, 44, '#cfe6c9', 22) + E(400, 236, 34, 13, W) + L('M362 214v48M438 214v48', PIN, 5) + ''.join(C(x, 238, 26, DEEP) + C(x, 238, 15, PALE) for x in (164, 636))

# How I think about
A['decisions'] = lambda: bg(LAND) + ''.join(L(d, '#c3d6d3', 5) for d in ('M-20 120C120 60 220 160 360 90S620 40 820 110', 'M-20 180C120 120 240 220 380 150S640 90 820 170', 'M-20 330C140 280 260 380 420 310S660 290 820 350', 'M-20 400C140 350 270 440 430 380S660 360 820 420')) + P('M560 450C540 380 640 330 620 250S700 120 820 90V170C740 190 700 220 712 280S640 390 660 450Z', PALE) + L('M250 262C290 330 370 350 440 392', WATER, 7, 'stroke-dasharray="2 18"') + L('M392 196C420 130 400 92 356 52', WATER, 7, 'stroke-dasharray="2 18"') + L('M96 356C130 280 190 262 250 262S340 200 392 196S500 250 560 210S660 160 690 128', DEEP, 9, 'stroke-dasharray="20 17"') + C(96, 356, 17, DEEP) + C(96, 356, 7, W) + ''.join(C(x, y, 14, W, f'stroke="{DEEP}" stroke-width="7"') for x, y in ((250, 262), (392, 196), (560, 210))) + ''.join(L(f'M{x-9} {y-9}l18 18m0-18l-18 18', WATER, 7) for x, y in ((452, 398), (350, 44))) + pin(694, 126, 1.35)
A['disagreement'] = lambda: bg(PALE) + R(0, 366, 800, 84, WATER) + R(300, 54, 200, 170, W, 4) + R(312, 66, 84, 146, LAND) + R(404, 66, 84, 146, LAND) + P('M312 184q42-30 84-8v36h-84z', '#a9c9b9') + P('M404 176q42-24 84 4v32h-84z', '#a9c9b9') + chair(180, 396, DEEP, 1, 1.12) + chair(620, 396, PIN, -1, 1.12) + R(306, 282, 188, 14, INK, 7) + L('M400 290V390M356 396h88', INK, 11) + mug(356, 282, W, .62, -1) + mug(444, 282, W, .62)
A['listening'] = lambda: bg(DEEP) + ''.join(G(f'translate({x} {y}) scale({s})', R(-34, 0, 68, 74, f, 16), R(-28, 66, 56, 60, f)) for y, s, f, xs in ((186, .9, '#1d5f74', range(40, 800, 90)), (246, 1.15, MID, range(0, 860, 115)), (330, 1.5, WATER, range(50, 860, 140))) for x in xs) + R(389, 206, 22, 260, INK) + G('translate(400 128)', R(-50, -92, 100, 158, W, 50), ''.join(L(f'M-44 {y}H44', PALE, 5) for y in range(-60, 16, 19)), L('M-24-86V20M0-92V20M24-86V20', PALE, 5), R(-50, 16, 100, 16, PIN), L('M-74-6V6a74 74 0 0 0 148 0V-6', INK, 14))
A['transparency'] = lambda: bg(LAND) + R(150, 40, 500, 370, DEEP, 18) + C(400, 225, 158, MID) + C(400, 225, 142, W) + '<clipPath id="k"><circle cx="400" cy="225" r="142"/></clipPath><g clip-path="url(#k)">' + gear(346, 184, 62, 12, WATER, W) + gear(462, 248, 60, 12, PIN, W, .16) + gear(362, 318, 46, 9, PALE, W, .2) + gear(462, 124, 34, 8, SAND, W, .1) + '</g>' + ''.join(C(x, y, 9, WATER) for x in (180, 620) for y in (70, 380)) + L('M302 132A136 136 0 0 1 350 100', W, 10, 'opacity=".9"')
A['correcting'] = lambda: bg(WATER) + sheet(170, 44, 430, 420, -3, W, lines(44, 56, 330, 3, 34, PALE, 9), R(44, 170, 330, 9, PALE, 4), L('M36 176C120 162 250 188 384 170', PIN, 7), L('M44 216q14-20 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0', DEEP, 7), lines(44, 262, 330, 4, 34, PALE, 9)) + pencil(424, 246, -32, 1.28)

# What I'm learning
A['roads'] = lambda: bg(LAND) + G('rotate(-6 400 225)', *(R(x, -80, 13, 620, W) for x in range(-20, 860, 88)), *(R(-80, y, 960, 13, W) for y in range(-30, 520, 74))) + P('M560 40h120v84H560z', '#bcd6c4', 'transform="rotate(-6 400 225)"') + L('M-20 372C160 340 250 250 380 216S640 170 820 40', DEEP, 44) + L('M-20 372C160 340 250 250 380 216S640 170 820 40', SAND, 4, 'stroke-dasharray="22 18"') + R(424, 300, 340, 116, W, 8) + R(448, 324, 60, 22, DEEP, 3) + L('M456 335h44', SAND, 3, 'stroke-dasharray="10 8"') + T(526, 344, 'State road', 25, INK, 'start') + R(448, 370, 60, 22, W, 3, f'stroke="{PALE}" stroke-width="4"') + T(526, 390, 'City street', 25, INK, 'start') + pin(218, 300, 1.1)
def roles():
    s = bg(DEEP) + T(400, 58, 'Council sets the direction', 31, W, fam='N')
    s += ''.join(C(400 + (i - 3) * 76, 106, 17, W) + P(f'M{400+(i-3)*76-28} 164a28 28 0 0 1 56 0z', W) for i in range(7))
    s += L('M400 180V206', PALE, 5) + R(262, 206, 276, 54, PIN, 27) + T(400, 242, 'City manager', 27, W)
    s += L('M400 260V286M130 306V286H670V306M310 286V306M490 286V306', PALE, 5)
    for i, n in enumerate(('Streets', 'Parks', 'Police', 'Fire')): s += R(52 + i * 180, 306, 156, 58, WATER, 8) + T(130 + i * 180, 344, n, 26, W)
    return s + T(400, 416, 'Staff do the daily work', 31, W, fam='N')
A['roles'] = roles
def jar(x, h, name, f, lid): return R(x - 84, 128, 168, 230, W, 26) + P(f'M{x-72} {346-h}h144v{h-14}a14 14 0 0 1-14 14h-116a14 14 0 0 1-14-14z', f) + R(x - 70, 100, 140, 30, lid, 6) + R(x - 62, 214, 124, 50, W, 5, f'stroke="{INK}" stroke-width="3"') + T(x, 248, name, 25)
A['budgets'] = lambda: bg(PALE) + R(0, 356, 800, 94, DEEP) + jar(180, 178, 'Water', WATER, PIN) + jar(400, 112, 'Streets', SAND, DEEP) + jar(620, 82, 'Parks', '#9cc4a8', DEEP)
def cal(x, y, mark): return R(x, y, 142, 150, W, 10) + P(f'M{x} {y+38}v-28a10 10 0 0 1 10-10h122a10 10 0 0 1 10 10v28z', PIN if mark == 3 else DEEP) + ''.join(R(x + 16 + c * 23, y + 54 + r * 23, 15, 15, LAND, 3) for r in range(4) for c in range(5)) + (L(f'M{x+42} {y+98}l22 24 40-50', PIN, 14) if mark == 3 else C(x + 16 + (mark + 1) * 23 + 7, y + 54 + 23 * (mark + 1) - 15, 16, 'none', f'stroke="{MID}" stroke-width="6"'))
A['time'] = lambda: bg(WATER) + L('M108 318C200 390 250 330 296 280S420 330 478 246S600 260 692 176', W, 7, 'stroke-dasharray="2 17"') + cal(36, 236, 0) + cal(228, 186, 1) + cal(420, 136, 2) + cal(612, 72, 3)
def layer(y, f, *s): return G(f'translate(400 {y}) scale(1 .5) rotate(45)', R(-150, -150, 300, 300, f, 10), *s)
A['layers'] = lambda: bg(LAND) + layer(342, INK) + layer(284, MID, *(R(-130, -120 + i * 60, 260, 10, WATER) for i in range(5))) + layer(226, WATER, *(C(-90 + i * 90, -90 + j * 90, 17, PALE) for i in range(3) for j in range(3))) + layer(168, SAND, lines(-120, -110, 240, 6, 40, '#cdbd99', 12)) + layer(110, W, *(R(-150, y, 300, 12, PALE) for y in (-90, -10, 80)), *(R(x, -150, 12, 300, PALE) for x in (-80, 20, 100)), L('M-150 120C-60 100 0 0 150-40', DEEP, 20)) + pin(410, 112, 1.1)

# Before the vote
A['packet'] = lambda: bg(DEEP) + ''.join(G(f'translate({222+i*2.2} {80+i*1.5}) rotate({(i%3-1)*.7})', R(0, 0, 330, 350, W if i % 2 else '#d5e2e1', 3)) for i in range(16, 0, -1)) + ''.join(R(560, 128 + i * 62, 46, 34, f, 4) for i, f in enumerate((SAND, WATER, PIN, PALE))) + R(222, 74, 344, 356, W, 4) + T(394, 134, 'Agenda', 42, INK, fam='N') + ''.join(C(262, 176 + i * 44, 8, DEEP) + R(284, 171 + i * 44, w, 10, PALE, 5) for i, w in enumerate((236, 190, 220, 160, 208))) + R(280, 249, 236, 30, PIN, 5, 'opacity=".22"') + G('translate(394 74)', P('M-46-6h92l-10 34h-72z', INK), L('M-20-6v-30a20 20 0 0 1 40 0v30', PALE, 6))
A['questions'] = lambda: bg(LAND) + G('rotate(-4 400 240)', R(176, 30, 430, 420, DEEP, 12), R(196, 22, 420, 420, W, 6), *(L(f'M196 {y}H616', PALE, 2) for y in range(86, 440, 58)), L('M262 22V442', '#e7b6c8', 3), *(C(218, y, 8, LAND) for y in range(56, 440, 58)), *(T(282 + (i % 2) * 166, 136 + (i // 2) * 116, t, 42, DEEP, 'start', 'N', 600) for i, t in enumerate(('Who?', 'What?', 'When?', 'Where?', 'Why?', 'How?')))) + pencil(596, 404, -36, 1.1)
A['boards'] = lambda: bg(WATER) + E(400, 236, 330, 200, '#6fa1b4') + ''.join(G(f'translate({400+212*math.cos(t):.1f} {225+172*math.sin(t):.1f}) rotate({math.degrees(math.atan2(172*math.sin(t),212*math.cos(t)))+90:.1f})', R(-36, -30, 72, 58, f, 18), R(-40, -38, 80, 20, INK, 10)) for t, f in zip([math.pi * (i / 4 + .125) for i in range(8)], (DEEP, SAND, MID, DEEP, PIN, MID, SAND, DEEP))) + E(400, 225, 176, 134, W) + E(400, 225, 176, 134, 'none', f'stroke="{PALE}" stroke-width="8"') + ''.join(sheet(x, y, 48, 62, r, LAND, lines(8, 12, 32, 4, 11, WATER, 4)) for x, y, r in ((450, 254, -24), (322, 268, 28), (286, 158, 70), (474, 132, -8), (376, 116, 5)))
A['before-meeting'] = lambda: bg(DEEP) + P('M250 46H550V380H250Z', '#f4ecda') + P('M250 380H550L690 450H110Z', '#c9d9d6') + ''.join(R(276 + c * 66, y, 50, 40, f, 8) + R(282 + c * 66, y + 36, 38, 22, f) for y, f in ((222, PALE), (268, WATER), (318, MID)) for c in range(4)) + R(366, 130, 68, 82, SAND) + R(358, 122, 84, 14, '#c9b68c') + mic(392, 122, INK, .55) + P('M250 46L132 10V438L250 380Z', MID) + P('M550 46L668 10V438L550 380Z', MID) + L('M250 46H550V380M250 46V380', INK, 8) + P('M228 78L156 60V214L228 216Z', DEEP) + P('M572 78L644 60V214L572 216Z', DEEP) + R(222, 238, 10, 46, SAND, 5) + R(568, 238, 10, 46, SAND, 5) + C(720, 150, 0, W)
A['dais'] = lambda: bg(PALE) + R(0, 0, 800, 200, LAND) + ''.join(R(x, 0, 6, 220, '#cddcd9') for x in range(60, 800, 113)) + ''.join(R(52 + i * 104, 118 - 4 * (3 - abs(i - 3)), 72, 120, MID, 18) for i in range(7)) + P('M0 226Q400 196 800 226V350Q400 318 0 350Z', DEEP) + P('M0 214Q400 184 800 214V234Q400 204 0 234Z', SAND) + P('M0 350Q400 318 800 350V450H0Z', WATER) + ''.join(L(f'M{x} {y}V{y+100}', MID, 4) for x, y in ((114, 232), (228, 224), (342, 218), (458, 218), (572, 224), (686, 232))) + ''.join(mic(70 + i * 104, 214 - 8 * (1 - ((i - 3) / 3) ** 2) - 4, INK, .78) for i in range(7))

# Before I'm sworn in
def book(x, w, h, f, t, c, band): return R(x, 372 - h, w, h, f, 5) + R(x, 372 - h + 22, w, 9, band) + R(x, 334, w, 9, band) + G(f'translate({x+w/2+11} {372-h/2-2}) rotate(-90)', T(0, 0, t, 31, c, fam='N'))
A['learning'] = lambda: bg(LAND) + R(0, 372, 800, 78, DEEP) + R(0, 372, 800, 12, MID) + book(150, 84, 268, DEEP, 'City Charter', W, PIN) + book(240, 100, 300, WATER, 'City Code', W, DEEP) + book(346, 74, 246, SAND, 'Ordinances', INK, MID) + G('translate(486 372) rotate(-13)', R(0, -262, 70, 262, MID, 5), R(0, -240, 70, 9, SAND), R(0, -38, 70, 9, SAND), G('translate(46 -134) rotate(-90)', T(0, 0, 'Minutes', 31, W, fam='N'))) + mug(672, 372, PIN, 1.25) + steam(672, 282)
A['citizen'] = lambda: bg(PALE) + P('M0 230C200 180 420 210 800 176V450H0Z', '#a9cbb4') + R(470, 120, 210, 96, W) + R(462, 108, 226, 16, DEEP) + R(550, 70, 50, 40, DEEP) + L('M575 70V26', INK, 4) + P('M577 28h38l-8 10 8 10h-38z', PIN) + ''.join(R(486 + i * 34, 140, 16, 40, WATER) for i in range(6) if i not in (2, 3)) + R(556, 144, 38, 72, INK) + tree(720, 224, 1, MID) + tree(424, 226, .8, MID) + P('M555 216H595C600 290 520 330 560 450H380C420 330 560 290 555 216Z', SAND) + P('M0 330C160 316 260 330 400 450H0Z', '#8fb99e') + G('translate(60 0)', *(R(0, y, 280, 20, DEEP, 6) for y in (262, 290, 318)), R(-10, 346, 300, 18, INK, 6), L('M22 256V416M258 256V416', INK, 12))
A['rules'] = lambda: bg(LAND) + ''.join(L(f'M{x} 0V450', '#ccdcd9', 2) for x in range(40, 800, 40)) + ''.join(L(f'M0 {y}H800', '#ccdcd9', 2) for y in range(25, 450, 40)) + G('rotate(-14 400 240)', L('M70 196H560', PIN, 9), R(40, 208, 740, 104, SAND, 6), *(L(f'M{60+i*17.5} 208v{44 if i%8==0 else 30 if i%4==0 else 18}', INK, 3) for i in range(41)), *(T(60 + i * 140, 282, str(i), 25) for i in range(1, 5)), C(752, 270, 11, LAND)) + pencil(549, 157, -58, .95, WATER)
A['gray-areas'] = lambda: '<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3f2" stop-opacity="0"/><stop offset=".5" stop-color="#eef3f2" stop-opacity=".9"/><stop offset="1" stop-color="#eef3f2" stop-opacity="0"/></linearGradient></defs>' + bg('#e6eeed') + P('M0 170C140 90 260 150 380 120S640 60 800 140V450H0Z', '#d2dfdf') + P('M0 226C180 160 300 220 460 180S700 160 800 200V450H0Z', '#b4c9cc') + R(0, 170, 800, 120, 'url(#f)') + P('M0 290C200 230 340 280 500 250S720 240 800 262V450H0Z', '#86a8b0') + P('M452 254C470 290 380 310 400 350S330 420 300 450H500C500 420 500 380 480 350S500 290 466 253Z', '#e9eeea') + R(0, 236, 800, 90, 'url(#f)') + P('M0 396C160 350 260 372 340 450H0Z', DEEP) + P('M800 380C680 350 560 390 500 450H800Z', DEEP) + R(630, 186, 14, 214, INK, 4) + P('M560 200h128l24 22-24 22h-128z', PIN) + P('M714 258h-118l-24 22 24 22h118z', SAND)
def tag(x, y, rot, f, *s): return G(f'translate({x} {y}) rotate({rot})', R(-134, 0, 268, 350, f, 66), R(-124, 10, 248, 330, 'none', 52, f'stroke="{WATER}" stroke-width="4"'), C(0, 34, 11, DEEP), *s)
A['standards'] = lambda: bg(DEEP) + L('M400 92C330 40 250 20 200-20M400 92C470 40 540 20 600-20', PALE, 9, 'stroke-dasharray="1 13"') + tag(432, 62, -9, WATER) + tag(400, 56, 4, '#e8efee', *(T(0, 88 + i * 36, t, 24, PIN if i == 5 else INK) for i, t in enumerate(('Loyalty', 'Duty', 'Respect', 'Selfless Service', 'Honor', 'Integrity', 'Personal Courage'))))
def arm(y, t, f, d, c=W): return (P(f'M306 {y}h214l30 31-30 31H306z', f) if d > 0 else P(f'M494 {y}H280l-30 31 30 31h214z', f)) + T(400, y + 42, t, 31, c)
A['government-101'] = lambda: bg(PALE) + P('M0 330C180 270 330 316 480 292S700 270 800 300V450H0Z', '#a9cbb4') + P('M0 384C200 340 420 384 800 350V450H0Z', '#8fb99e') + tree(110, 366, 1.15) + tree(690, 356, 1.35) + tree(190, 372, .8, WATER) + R(390, 34, 20, 366, INK, 5) + arm(58, 'Structure', DEEP, 1) + arm(140, 'Process', PIN, -1) + arm(222, 'Research', DEEP, 1)

if __name__ == '__main__':
    b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
    css = ''.join(f"@font-face{{font-family:{n};src:url(data:font/woff2;base64,{b64(f)});font-weight:100 900}}" for n, f in (('N', 'fonts/newsreader.woff2'), ('P', 'fonts/public-sans.woff2')))
    with sync_playwright() as pw:
        exe = '/usr/bin/google-chrome'
        b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None, args=['--no-sandbox']); pg = b.new_page(viewport={'width': 800, 'height': 450}, device_scale_factor=2)
        pg.set_content(f'<style>{css}body{{margin:0}}svg{{display:block}}i{{font-family:N}}b{{font-family:P}}</style><i>a</i><b>a</b><div></div>'); pg.wait_for_timeout(400)
        for k in sys.argv[1:] or A:
            pg.evaluate("s=>{document.body.innerHTML=s}", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">{A[k]()}</svg>')
            Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(f'{OUT}/{k}.webp', quality=86, method=6)
        b.close()
