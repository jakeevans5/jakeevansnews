"""Makes the picture that shows when a page is shared on Facebook. Usage: python3 tools/cards.py [slug-or-date ...]  (no names = any that are missing)"""
import json, os, subprocess, sys, html, base64
from playwright.sync_api import sync_playwright
OUT = 'assets/images/share'; os.makedirs(OUT, exist_ok=True)
MON = 'January February March April May June July August September October November December'.split()
day = lambda d: f"{MON[int(d[5:7])-1]} {int(d[8:])}, {d[:4]}"
jobs = {'2026': ('Neosho’s 2026 in review', 'The biggest votes, projects and spending'), 'home': ('See what your Neosho city government is doing', 'Votes, projects and spending in plain English')}
for m in json.load(open('data/meetings.json')): jobs[m['date']] = (m['headline'], 'Neosho City Council, ' + day(m['date']))
for p in json.load(open('data/projects.json')): jobs[p['slug']] = (p['name'], p['status'] + ('. ' + p['cost'] if p['cost'] else ''))
for t in json.loads(subprocess.check_output(['node', '-p', "JSON.stringify(require('./data/topics.cjs').map(t=>[t.slug,t.name,t.blurb]))"])): jobs['topic-' + t[0]] = (t[1], t[2])
want = sys.argv[1:] or [k for k in jobs if not os.path.exists(f'{OUT}/{k}.jpg')]
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
css = f"""@font-face{{font-family:N;src:url(data:font/woff2;base64,{b64('fonts/newsreader.woff2')});font-weight:200 800}}@font-face{{font-family:P;src:url(data:font/woff2;base64,{b64('fonts/public-sans.woff2')});font-weight:100 900}}
body{{margin:0;width:1200px;height:630px;background:#0b4a5e;color:#fff;font:30px/1.35 P;overflow:hidden;position:relative}}img{{position:absolute;right:-620px;top:-250px;width:1500px;opacity:.95}}
div{{position:absolute;left:0;top:0;bottom:0;width:800px;box-sizing:border-box;padding:64px 60px;background:#0b4a5e;display:flex;flex-direction:column}}h1{{font:650 66px/1.08 N;margin:0 0 24px;letter-spacing:-.012em;text-wrap:balance}}b{{margin-top:auto;font:700 34px N}}"""
with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'
    b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None, args=['--no-sandbox']); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.set_content(f"<style>{css}</style><img src='data:image/webp;base64,{b64('assets/images/neosho-map.webp')}'><div><h1></h1><span></span><b>Jake Evans News</b></div>"); pg.wait_for_timeout(400)
    for k in want:
        t, s = jobs[k]
        pg.evaluate("([t,s])=>{const h=document.querySelector('h1');h.textContent=t;document.querySelector('span').textContent=s;let z=66;h.style.fontSize=z+'px';while(h.offsetHeight>330&&z>40)h.style.fontSize=(z-=2)+'px'}", [t, s])
        pg.screenshot(path=f'{OUT}/{k}.jpg', type='jpeg', quality=78)
    b.close()
print(len(want), 'share pictures made')
