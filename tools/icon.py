"""Draws the phone icon (the N from the home page lettering). Usage: python3 tools/icon.py"""
import io, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from hero import LET, G, R, P, W, INK, DEEP, downtown
from PIL import Image
from playwright.sync_api import sync_playwright
d = LET['N']
def icon(k):  # k = size of the letter; the smaller one keeps clear of Android's round crop
    x, y = 256 - 185 * k, 256 - 240 * k
    deep = ''.join(f'<path d="{d}" transform="translate({j} {j})" fill="{INK}" stroke="{INK}" stroke-width="22" stroke-linejoin="round"/>' for j in range(30, 0, -3))
    s = '<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e2bd"/><stop offset="1" stop-color="#f6bf86"/></linearGradient>' + R(0, 0, 512, 512, 'url(#s)') + P('M0 300C90 250 170 290 270 268S430 240 512 280V512H0Z', '#74a3a8') + P('M0 382C150 350 330 400 512 362V512H0Z', DEEP)
    return s + G(f'translate({x} {y}) scale({k})', f'<clipPath id="c"><path d="{d}"/></clipPath>', deep, f'<path d="{d}" fill="{W}" stroke="{W}" stroke-width="22" stroke-linejoin="round"/>', f'<g clip-path="url(#c)">{downtown()}</g>')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(viewport=dict(width=512, height=512))
    def shot(k): g.set_content(f'<style>body{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">{icon(k)}</svg>'); return Image.open(io.BytesIO(g.screenshot())).convert('RGB')
    big, safe = shot(.82), shot(.66); b.close()
for im, n, z in ((big, 'phone-180', 180), (big, 'phone-192', 192), (big, 'phone-512', 512), (safe, 'phone-512-round', 512)): im.resize((z, z), Image.LANCZOS).save(f'assets/favicons/{n}.png')
