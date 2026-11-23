"""Genera la imagen para compartir (1200x630) de una edición o la general.

Uso:
  python3 scripts/og_image.py 1        -> public/og/edicion-01.jpg (4 videos de la Edición 01)
  python3 scripts/og_image.py general  -> public/og/gatitos.jpg   (primeros videos del catálogo)

Requiere Pillow y acceso a i.ytimg.com. Lee los identificadores de src/data/catalog.js.
"""
import io
import re
import sys
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630
INK, GOLD, PAPER, MUTED = (12, 10, 11), (227, 168, 111), (244, 237, 227), (168, 156, 144)


def catalog():
    text = (ROOT / 'src/data/catalog.js').read_text(encoding='utf8')
    rows = []
    for line in text.splitlines():
        m = re.search(r"\{ id: '([A-Za-z0-9_-]{11})'", line)
        if m:
            ed = re.search(r'edition: (\d+)', line)
            rows.append((m.group(1), int(ed.group(1)) if ed else 1))
    return rows


def font(size, bold=False):
    names = ['DejaVuSerif-Bold.ttf' if bold else 'DejaVuSerif.ttf', 'Georgia.ttf', 'arial.ttf']
    for name in names:
        for base in ['/usr/share/fonts/truetype/dejavu', 'C:/Windows/Fonts', '/Library/Fonts']:
            p = Path(base) / name
            if p.exists():
                return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def thumb(video_id):
    with urllib.request.urlopen(f'https://i.ytimg.com/vi/{video_id}/oar2.jpg', timeout=20) as r:
        return Image.open(io.BytesIO(r.read())).convert('RGB')


def build(ids, title, subtitle, out):
    canvas = Image.new('RGB', (W, H), INK)
    glow = Image.new('RGB', (W, H), INK)
    ImageDraw.Draw(glow).ellipse((700, -300, 1500, 500), fill=(70, 48, 30))
    canvas = Image.blend(canvas, glow.filter(ImageFilter.GaussianBlur(120)), 0.9)
    cw, ch, gap, x0 = 122, 217, 16, 648
    for i, vid in enumerate(ids[:4]):
        img = thumb(vid).resize((cw, ch))
        mask = Image.new('L', (cw, ch), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, cw, ch), 16, fill=255)
        y = 206 + (-26 if i % 2 else 26)
        canvas.paste(img, (x0 + i * (cw + gap), y), mask)
    d = ImageDraw.Draw(canvas)
    d.text((64, 70), 'GATIT@S', font=font(26, True), fill=GOLD)
    d.text((64, 200), title, font=font(54, True), fill=PAPER)
    d.text((64, 290), subtitle, font=font(28), fill=MUTED)
    d.text((64, 520), 'Siempre hay algo nuevo por descubrir', font=font(26), fill=GOLD)
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out, quality=86)
    print('imagen:', out.relative_to(ROOT))


def main():
    arg = sys.argv[1] if len(sys.argv) > 1 else 'general'
    rows = catalog()
    if arg == 'general':
        build([r[0] for r in rows[:4]], 'Videos de gatos', f'{len(rows)} piezas · todo público', ROOT / 'public/og/gatitos.jpg')
    else:
        n = int(arg)
        ids = [r[0] for r in rows if r[1] == n]
        if not ids:
            sys.exit(f'No hay videos de la edición {n} en el catálogo.')
        build(ids, f'Edición {n:02d}', f'{len(ids)} videos de gatos · todo público', ROOT / f'public/og/edicion-{n:02d}.jpg')


if __name__ == '__main__':
    main()
