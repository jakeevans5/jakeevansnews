"""Facebook cover made from Jake's own photos, unaltered except for crops and a blurred plate and mailbox number.
Usage: python3 tools/fb_cover.py PHOTO_FOLDER OUTPUT.png   (computers show only the middle; everything important stays between y=185 and y=895)"""
import base64, io, sys
from PIL import Image, ImageOps, ImageCms, ImageFilter
from playwright.sync_api import sync_playwright
src, out = sys.argv[1:3]
def pic(f, c, w, h, blur=()):
    i = Image.open(f'{src}/{f}-image.jpg'); icc = i.info.get('icc_profile'); i = ImageOps.exif_transpose(i).convert('RGB')
    if icc: i = ImageCms.profileToProfile(i, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'))
    W, H = i.size
    for b in blur:
        b = tuple(round(v * (W, H)[n % 2]) for n, v in enumerate(b)); i.paste(i.crop(b).filter(ImageFilter.GaussianBlur(9)), b[:2])
    x, y, ww = c[0] * W, c[1] * H, c[2] * W; i = i.crop(tuple(map(round, (x, y, x + ww, y + ww * h / w)))).resize((w, h), Image.LANCZOS)
    b = io.BytesIO(); i.save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
font = base64.b64encode(open('fonts/newsreader.woff2', 'rb').read()).decode()
P = [(0, 0, 520, 534, pic('d81ce8e3', (.312, 0, .427), 520, 534)),
     (0, 546, 520, 534, pic('e3d3eab6', (.10, .383, .80), 520, 534)),
     (532, 0, 856, 500, pic('ab23f231', (.115, .127, .77), 856, 500, [(.518, .712, .551, .748), (.878, .634, .914, .655)])),
     (532, 580, 856, 500, pic('ddb6c7d5', (.03, .06, .90), 856, 500)),
     (1400, 0, 520, 1080, pic('e0661f47', (.295, .09, .55), 520, 1080))]
html = f'''<style>@font-face{{font-family:N;src:url(data:font/woff2;base64,{font});font-weight:200 800}}body{{margin:0;width:1920px;height:1080px;background:#fff;position:relative}}img,div{{position:absolute}}div{{left:532px;top:512px;width:856px;height:56px;background:#0b4a5e;color:#fff;font:650 38px/54px N;text-align:center}}</style>''' + ''.join(f'<img src="{s}" style="left:{x}px;top:{y}px" width="{w}" height="{h}">' for x, y, w, h, s in P) + '<div>jakeevansnews.com</div>'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(viewport=dict(width=1920, height=1080)); g.set_content(html); g.wait_for_timeout(500); g.screenshot(path=out); b.close()
