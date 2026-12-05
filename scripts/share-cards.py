# 1200x630 share cards: the top of each example image (its title and the start of the chart), as JPEG.
# python3 scripts/share-cards.py . .tier   (run after npm run examples; needs Pillow)
import sys, os
from PIL import Image
repo, ext = sys.argv[1], sys.argv[2]
ex = os.path.join(repo, 'examples'); out = os.path.join(repo, 'assets', 'share'); os.makedirs(out, exist_ok=True)
for f in sorted(os.listdir(ex)):
    if not f.endswith(ext): continue
    name = f[:-len(ext)]
    img = os.path.join(ex, name + '.webp')
    if not os.path.exists(img): print('no image for', name); continue
    im = Image.open(img).convert('RGB'); w, h = im.size
    ch = round(w * 630 / 1200)
    card = im.crop((0, 0, w, min(h, ch)))
    if card.size[1] < ch:  # a short image: pad with its own background colour
        bg = Image.new('RGB', (w, ch), im.getpixel((2, 2))); bg.paste(card, (0, 0)); card = bg
    card = card.resize((1200, 630), Image.LANCZOS)
    p = os.path.join(out, name + '.jpg'); card.save(p, 'JPEG', quality=86, optimize=True, progressive=True)
    print(f'{p} {os.path.getsize(p)//1024} KB')
