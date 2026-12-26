"""Makes a private copy of the site that works inside Claude, for review before anything goes live.
Usage: python3 tools/preview.py OUTPUT_FOLDER   (PDFs and the older guide pages link to the live site)"""
import os, re, shutil, sys, glob
out = sys.argv[1]; shutil.rmtree(out, ignore_errors=True); LIVE = 'https://www.jakeevansnews.com'
new = ['index.html', 'money/index.html', 'votes/index.html', 'about-the-data/index.html', 'projects/index.html', 'meetings/index.html', '2026/index.html', 'phone/index.html'] + glob.glob('projects/*/index.html') + glob.glob('topics/*/index.html') + ['topics/index.html'] + glob.glob('meetings/*/index.html')
guides = [f for f in glob.glob('pages/government-101/*/*.html') if '/css/site.css' in open(f, encoding='utf8').read()]; new += guides
def link(m, up):
    q, p = m[1], m[2]
    if p.startswith(('/pages/', '/records/', '/feed')) and p.split('#')[0][1:] not in guides: return q + LIVE + p
    path, _, h = p.partition('#'); path, _, qs = path[1:].partition('?')
    if path == '' or path.endswith('/'): path += 'index.html'
    return q + up + path + ('?' + qs if qs else '') + ('#' + h if h else '')
for f in new:
    up = '../' * f.count('/'); s = re.sub(r'(\.(?:css|js))\?v=\w+"', r'\1"', open(f, encoding='utf8').read())
    s = re.sub(r'<link rel="(icon|apple-touch-icon|manifest|alternate|canonical)"[^>]*>|<meta (property="og|name="twitter)[^>]*>', '', s)
    s = re.sub(r'((?:href|src|srcset)=")(/[^"/][^"]*|/)(?=")', lambda m: link(m, up), s)
    s = re.sub(r'<script data-goatcounter[^>]*></script>\n?', '', s)
    s = s.replace('<script src=', '<script>window.PREVIEW=1</script><script src=')
    if f == 'index.html': s = s.replace('</title>', '</title>\n<meta name="claude:search" content="Private preview of a local news website about Neosho, Missouri city government. Visitors search council votes, read meeting recaps, explore city projects on a street map, follow the city budget and estimate their city property tax. Large postcard letters spell Neosho with town scenes inside.">', 1)
    d = os.path.join(out, f); os.makedirs(os.path.dirname(d) or out, exist_ok=True); open(d, 'w', encoding='utf8').write(s)
for f in glob.glob('assets/images/art/*.webp') + glob.glob('assets/images/town/*.webp') + glob.glob('assets/favicons/phone-*.png') + ['css/site.css', 'css/header.css', 'js/site.js', 'js/welcome.js', 'data/search.json', 'assets/images/neosho-map.webp', 'assets/images/neosho-wide.webp', 'assets/images/neosho-tall.webp', 'assets/images/jake-evans-cc.png', 'fonts/public-sans.woff2', 'fonts/newsreader.woff2']:
    d = os.path.join(out, f); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(f, d)
for f in ('css/site.css', 'css/header.css'):
    s = re.sub(r'\?v=\w+"', '"', open(f'{out}/{f}').read()).replace('"/css/header.css"', '"header.css"').replace('"/fonts/', '"../fonts/'); open(f'{out}/{f}', 'w').write(s)
print(sum(len(x[2]) for x in os.walk(out)), 'files in', out)
