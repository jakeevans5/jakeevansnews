"""Makes the before and after Facebook pictures for a council meeting (1080 x 1350).
Usage: python3 tools/posts.py tools/posts/2026-12-15.json OUTPUT_FOLDER
Keep it to four items. Headlines must fit on one line; the script stops if anything does not fit."""
import base64, html, json, os, sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')) if not os.path.exists('fonts') else None
src, out = sys.argv[1], sys.argv[2]; D = json.load(open(src)); os.makedirs(out, exist_ok=True)
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode(); e = html.escape
css = f"""@font-face{{font-family:N;src:url(data:font/woff2;base64,{b64('fonts/newsreader.woff2')});font-weight:200 800}}@font-face{{font-family:P;src:url(data:font/woff2;base64,{b64('fonts/public-sans.woff2')});font-weight:100 900}}
*{{box-sizing:border-box}}body{{margin:0;width:1080px;height:1350px;font:37px/1.3 P;display:flex;flex-direction:column;background:#0b4a5e;color:#fff}}body.after{{background:#dfe9e6;color:#10252d}}
main{{padding:70px 68px 0;flex:1}}.d{{font-size:36px;margin:0 0 18px;font-weight:600}}h1{{font:650 100px/1 N;margin:0;letter-spacing:-.015em}}
ul{{list-style:none;margin:48px 0 0;padding:0}}li{{border-top:3px solid rgba(255,255,255,.4);padding:25px 0 27px}}.after li{{border-color:#0b4a5e}}li b{{display:block;width:max-content;font:650 54px/1.1 N;margin-bottom:8px;white-space:nowrap}}
footer{{background:#fff;color:#10252d;padding:32px 68px;display:flex;align-items:center;gap:26px}}footer img{{width:112px;height:112px;border-radius:50%;object-fit:cover;object-position:center 15%}}footer b{{display:block;font:700 42px/1.1 N}}footer span{{font-size:32px}}"""
TITLE = {'before': 'On tonight’s council agenda', 'after': 'What happened at council'}
FOOT = {'before': 'More at jakeevansnews.com', 'after': 'Every vote: jakeevansnews.com'}
with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'
    b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None, args=['--no-sandbox']); pg = b.new_page(viewport={'width': 1080, 'height': 1350})
    for k in ('before', 'after'):
        if k not in D: continue
        items = ''.join(f'<li><b>{e(a)}</b>{e(t)}</li>' for a, t in D[k]['items'])
        pg.set_content(f"<style>{css}</style><body class='{k}'><main><p class=d>{e(D[k]['date'])}</p><h1>{TITLE[k]}</h1><ul>{items}</ul></main><footer><img src='data:image/png;base64,{b64('assets/images/jake-evans-cc.png')}'><div><b>Jake Evans, Neosho City Council</b><span>{FOOT[k]}</span></div></footer>"); pg.wait_for_timeout(400)
        wide = pg.evaluate("[...document.querySelectorAll('li b')].filter(x=>x.getBoundingClientRect().right>1020).map(x=>x.textContent)")
        tall = pg.evaluate("document.querySelector('footer').offsetTop-document.querySelector('ul').getBoundingClientRect().bottom<20||document.documentElement.scrollHeight>1350")
        if wide or tall: sys.exit(f"{k}: {'shorten ' + str(wide) if wide else 'too much text'}")
        pg.screenshot(path=f"{out}/{D['meeting']}-{k}.png"); print(f"{out}/{D['meeting']}-{k}.png")
    b.close()
