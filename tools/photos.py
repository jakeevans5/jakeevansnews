"""Prepares Jake's own photos of town: turns them upright, crops, hides plates and house numbers, removes hidden data.
Usage: python3 tools/photos.py FOLDER   (FOLDER holds the originals; crops are left, top, right, bottom as parts of 1)"""
import io, os, sys
from PIL import Image, ImageOps, ImageCms, ImageFilter
JOBS = dict(  # name: (file, crop, width, [areas to blur])
 sign=('ab23f231-image.jpg', (0, 0, 1, 1), 1800, [(.518, .712, .551, .748), (.878, .634, .914, .655)]),
 flowerbox=('ddb6c7d5-image.jpg', (.03, .10, .97, .62), 1400, []),
 clock=('f255989f-image.jpg', (0, .47, 1, 1), 900, []),
 stage=('e3d3eab6-image.jpg', (.08, .41, .92, .80), 900, []),
 main=('d2513b44-image.jpg', (.08, .24, .92, .70), 900, []),
 sunset=('d81ce8e3-image.jpg', (.1, .16, 1, .84), 900, []),
 cityhall=('e0661f47-image.jpg', (.30, .27, .90, .60), 900, []))
for name, (f, c, w, blur) in JOBS.items():
    i = Image.open(os.path.join(sys.argv[1], f)); icc = i.info.get('icc_profile'); i = ImageOps.exif_transpose(i).convert('RGB')
    if icc: i = ImageCms.profileToProfile(i, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'))
    W, H = i.size; box = lambda b: tuple(round(v * (W, H)[n % 2]) for n, v in enumerate(b))
    for b in blur: p = i.crop(box(b)); i.paste(p.resize((max(1, p.width // 14), max(1, p.height // 14))).resize(p.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(3)), box(b)[:2])
    i = i.crop(box(c)); i = i.resize((min(w, i.width), round(i.height * min(w, i.width) / i.width)), Image.LANCZOS)
    i.info.clear(); i.save(f'assets/images/town/{name}.webp', quality=82, method=6); print(name, i.size, os.path.getsize(f'assets/images/town/{name}.webp') // 1024, 'KB')
