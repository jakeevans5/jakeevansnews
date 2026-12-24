"""Facebook cover with the NEOSHO lettering. Usage: python3 tools/fb_cover.py OUTPUT.png
Computers show only the middle of a cover, so everything important stays between y=185 and y=895."""
import base64, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from hero import land, letter
from playwright.sync_api import sync_playwright
w, h, k = 1920, 1080, .8; step = 350 * k + 20; x0 = (w - step * 6 + 20) / 2 - 10
font = base64.b64encode(open('fonts/newsreader.woff2', 'rb').read()).decode()
t = lambda y, z, s, f='#fff': f'<text x="960" y="{y}" text-anchor="middle" font-family="N" font-weight="650" font-size="{z}" fill="{f}">{s}</text>'
art = land(w, h, 590) + ''.join(letter(i, x0 + i * step, 232 + (-7 if i % 2 else 5), k) for i in range(6)) + t(758, 66, 'See what’s happening in our town') + t(838, 46, 'jakeevansnews.com', '#f7e2bd')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(viewport=dict(width=w, height=h))
    g.set_content(f'<style>@font-face{{font-family:N;src:url(data:font/woff2;base64,{font});font-weight:200 800}}body{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}">{art}</svg>'); g.wait_for_timeout(500); g.screenshot(path=sys.argv[1]); b.close()
