"""Facebook pictures of the dollar and the sales tax receipt, taken from the built Money page. Usage: python3 tools/money_posts.py OUTPUT_FOLDER"""
import http.server, functools, os, sys, threading
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
FOOT = '<p class="pf"><b>jakeevansnews.com</b><span>%s</span></p>'
CSS = '''body{margin:0;width:1080px;height:1350px;overflow:hidden}.po{box-sizing:border-box;width:1080px;height:1350px;padding:64px 60px 48px;display:flex;flex-direction:column;background:var(--land);color:var(--ink)}.po.dk{background:var(--deep);color:#fff}
.po h1{font-size:76px;line-height:1.02;margin:0 0 14px}.po .in{font-size:30px;line-height:1.4;margin:0;max-width:none}.po .bill{height:230px;margin:34px 0 10px}.po .bill b{font-size:44px}.po .bl{columns:1;margin:8px 0 0}.po .bl li{grid-template-columns:30px 100px minmax(0,1fr);padding:12px 0}.po .bl em,.po .bl small{display:none}.po .bl i{width:30px;height:30px;margin-top:6px}.po .bl strong{font-size:42px}.po .bl span{font-size:33px}
.po .rc{margin:30px auto 0;width:820px;padding:30px 48px 40px}.po .rch{font-size:36px}.po .rc li{padding:9px 0}.po .rc li span{font-size:31px}.po .rc small{display:none}.po .rc li strong{font-size:33px}.po .rc li i{height:11px}.po .rct{font-size:36px}.po .rct output{font-size:54px}
.pf{margin:auto 0 0;display:flex;justify-content:space-between;align-items:baseline;gap:30px;font-size:24px;max-width:none}.pf b{font:650 36px var(--serif)}'''
with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'
    g = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None, args=['--no-sandbox']).new_page(viewport={'width': 1080, 'height': 1350})
    for name, cls, title, intro, sel, foot in (
        ('where-a-dollar-goes', '', 'Where does a city dollar go?', 'Everyday Neosho city services, this budget year', '.bill|.bl', 'Source: City of Neosho FY2027 budget'),
        ('sales-tax-on-100', ' dk', 'Spend $100 in Neosho', '$3 of the sales tax goes to the city. Here is where it goes.', '.rc', 'State and county taxes are extra.')):
        g.goto(f'http://127.0.0.1:{srv.server_port}/money/'); g.wait_for_timeout(400); g.add_style_tag(content=CSS)
        g.evaluate('([c,t,i,s,f])=>{const h=s.split("|").map(x=>document.querySelector(x).outerHTML).join("");document.body.innerHTML=`<div class="po${c}"><h1>${t}</h1><p class="in">${i}</p>${h}${f}</div>`}', [cls, title, intro, sel, FOOT % foot])
        g.wait_for_timeout(200); assert g.evaluate('document.querySelector(".po").scrollHeight') <= 1350, name; g.screenshot(path=f'{out}/{name}.png')
