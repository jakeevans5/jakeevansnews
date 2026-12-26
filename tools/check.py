"""Opens every page like a visitor would, on a computer and a phone. Reports broken links, errors and pages that are too wide. Usage: python3 tools/check.py"""
import json, os, re, threading, http.server, functools
from urllib.parse import urljoin, urldefrag
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_port}'; seen, todo, probs, links = set(), ['/'], [], {}
with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'
    b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None, args=['--no-sandbox']); pg = b.new_page(); pg.add_init_script("localStorage.setItem('welcome-note-seen', Date.now())"); cur = ['']
    pg.on('pageerror', lambda e: probs.append(f'{cur[0]} script error: {e}'))
    pg.on('response', lambda r: r.url.startswith(base) and r.status >= 400 and probs.append(f'{cur[0]} missing: {r.url[len(base):]}'))
    while todo:
        u = todo.pop(0)
        if u in seen: continue
        seen.add(u); cur[0] = u
        for w in (1280, 360):
            pg.set_viewport_size({'width': w, 'height': 800}); pg.goto(base + u, wait_until='load')
            if '/pages/' in u: pg.wait_for_timeout(350)
            if pg.evaluate('document.documentElement.scrollWidth') > w: probs.append(f'{u} is too wide at {w}px')
        if pg.evaluate("document.querySelectorAll('h1').length") == 0 and '/pages/' not in u: probs.append(f'{u} has no main heading')
        for h in pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href)"):
            if not h.startswith(base): continue
            p, frag = urldefrag(h[len(base):] or '/')
            if frag and not re.search(r'\.pdf', p): links.setdefault(p, set()).add((frag, u))
            if re.search(r'\.(pdf|jpg|png|xml)$', p):
                if not os.path.exists('.' + p): probs.append(f'{u} links to missing {p}')
            elif p not in seen: todo.append(p)
    for p, fs in links.items():
        pg.goto(base + p)
        for f, u in fs:
            if f != 'top' and not pg.evaluate('f=>!!document.getElementById(f)', f): probs.append(f'{u} links to {p}#{f}, which is not there')
    pg.set_viewport_size({'width': 1280, 'height': 800}); pg.goto(base + '/')
    for q, need in (('pool', 'Municipal Pool'), ('rocketdyne', 'Rocketdyne'), ('property tax', 'Property tax')):
        pg.fill('#q', q); pg.wait_for_timeout(300)
        if need not in pg.inner_text('#search .hits'): probs.append(f'search for {q} did not find {need}')
    pg.goto(base + '/votes/'); pg.select_option('#v-res', 'split'); n = pg.evaluate("document.querySelectorAll('.vt:not([hidden])').length")
    want = len([v for v in json.load(open('data/votes.json')) if v['yes'] and (v['no'] or v['abstain'])])
    if n != want: probs.append(f'vote filter shows {n}, expected {want}')
    pg.goto(base + '/money/'); pg.fill('#home', '200,000')
    if pg.inner_text('.tax output') != '${:,.2f}'.format(200000 * .19 / 100 * json.load(open('data/budget.json'))['taxRate']): probs.append('property tax estimate is wrong')
    b.close()
print(f'Checked {len(seen)} pages.'); print('\n'.join(dict.fromkeys(probs)) or 'No problems found.')
