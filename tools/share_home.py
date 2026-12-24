"""Picture shown when someone shares the home page. Usage: python3 tools/share_home.py OUTPUT.jpg"""
import base64, io, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from hero import land, letter
from PIL import Image
from playwright.sync_api import sync_playwright
w, h, k = 1200, 630, .5; step = 350 * k + 13; x0 = (w - step * 6 + 13) / 2 - 7
font = base64.b64encode(open('fonts/newsreader.woff2', 'rb').read()).decode()
t = lambda y, z, s, f='#fff': f'<text x="600" y="{y}" text-anchor="middle" font-family="N" font-weight="650" font-size="{z}" fill="{f}">{s}</text>'
art = land(w, h, 350) + ''.join(letter(i, x0 + i * step, 112 + (-5 if i % 2 else 3), k) for i in range(6)) + t(484, 56, 'See what’s happening in our town') + t(560, 38, 'jakeevansnews.com', '#f7e2bd')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(viewport=dict(width=w, height=h), device_scale_factor=2)
    g.set_content(f'<style>@font-face{{font-family:N;src:url(data:font/woff2;base64,{font});font-weight:200 800}}body{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}">{art}</svg>'); g.wait_for_timeout(500)
    Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((w, h), Image.LANCZOS).save(sys.argv[1], quality=90); b.close()
