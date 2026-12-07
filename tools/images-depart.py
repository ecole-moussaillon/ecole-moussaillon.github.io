# Images de départ (première image 9:16) des plans Seedance de Moussaillon.
#   python tools/images-depart.py   →   design/com/images-depart/plan-<n>.png (1080 × 1920)
#   python tools/images-depart.py kling   →   image-10.png (packshot final, d'après l'écran titre)
# Les personnages et décors sont les vrais visuels du jeu (design/com/personnage-capitaine, design/seedance-refs,
# assets/*.webp), composés sur un décor flouté : Seedance part de cette image, donc les personnages restent
# identiques à ceux de l'appli. Pour retoucher un plan : modifier sa fonction ci-dessous et relancer.
import os, sys
from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(ROOT, 'design', 'com', 'images-depart')
W, H = 1080, 1920
P = lambda *a: os.path.join(ROOT, *a)
PC = lambda *a: P('design', 'com', 'personnage-capitaine', *a)
SR = lambda f: P('design', 'seedance-refs', f)


def load(path):
    return Image.open(path).convert('RGBA')


def cover(img, fx=0.5, fy=0.5, flip=False):
    """Agrandit le décor pour couvrir 1080 × 1920 et le recadre autour du point (fx, fy)."""
    if flip:
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    s = max(W / img.width, H / img.height)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x = min(max(0, round(img.width * fx - W / 2)), img.width - W)
    y = min(max(0, round(img.height * fy - H / 2)), img.height - H)
    return img.crop((x, y, x + W, y + H)), s, x, y


def scaled(img, width):
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def put(base, obj, x, y):
    layer = Image.new('RGBA', base.size)
    layer.paste(obj, (x, y), obj)
    base.alpha_composite(layer)


def haze(obj, amount, color=(255, 196, 140)):
    """Perspective atmosphérique : un objet lointain prend la couleur de l'air et perd du contraste."""
    rgb = obj.convert('RGB')
    rgb = Image.blend(rgb, Image.new('RGB', obj.size, color), amount)
    out = rgb.convert('RGBA')
    out.putalpha(obj.getchannel('A'))
    return out


def submerge(base, bg, y0, y1):
    """Remet la mer par-dessus le bas d'un objet (coque, tentacules) avec un fondu de y0 à y1."""
    mask = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(mask)
    for y in range(y0, H):
        d.line([(0, y), (W, y)], fill=255 if y >= y1 else round(255 * (y - y0) / max(1, y1 - y0)))
    base.paste(bg, (0, 0), mask)


def rim(obj, color=(255, 200, 120), strength=0.35, dx=-6):
    """Liseré chaud côté soleil : on décale la silhouette, on garde le bord, on l'éclaire."""
    a = obj.getchannel('A')
    edge = ImageChops.subtract(a, ImageChops.offset(a, -dx, 0)).filter(ImageFilter.GaussianBlur(3))
    glow = Image.new('RGBA', obj.size, color + (0,))
    glow.putalpha(edge.point(lambda v: round(v * strength)))
    out = obj.copy()
    out.alpha_composite(glow)
    return out


def finish(img, warm=0.06, vignette=0.28):
    """Étalonnage commun : léger voile chaud et vignettage, pour fondre personnages et décor."""
    rgb = img.convert('RGB')
    rgb = Image.blend(rgb, Image.new('RGB', rgb.size, (255, 170, 90)), warm)
    v = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(v)
    for k in range(60):
        t = k / 60
        d.ellipse([-W * .35 + t * W * .3, -H * .2 + t * H * .18, W * 1.35 - t * W * .3, H * 1.2 - t * H * .18], fill=round(255 * t))
    v = v.filter(ImageFilter.GaussianBlur(80))
    dark = ImageEnhance.Brightness(rgb).enhance(1 - vignette)
    return Image.composite(rgb, dark, v)


# ---------- Les plans ----------

def plan1():
    """Barbe-Grise et Pi sur le quai du port, au coucher du soleil ; il salue."""
    bg, *_ = cover(load(SR('bg-port-dusk.png')), fx=0.42, fy=0.5)
    bg = bg.filter(ImageFilter.GaussianBlur(7))
    img = bg.copy()
    barbe = scaled(load(PC('1-barbe-grise', 'barbe-grise-buste-avec-pi.png')), 1290)
    put(img, rim(barbe), (W - barbe.width) // 2 + 20, H - barbe.height)
    return finish(img)


def plan2():
    """Le jeune capitaine à la proue, le vent dans les plumes ; une île à l'horizon."""
    bg, s, ox, oy = cover(load(SR('bg-sea-golden.png')), fx=0.58, fy=0.5)
    horizon = round(560 * s) - oy
    isle = haze(scaled(load(P('assets', 'isle-horloge.webp')), 230), 0.35)
    put(bg, isle, 800, horizon - isle.height + 40)
    clean = cover(load(SR('bg-sea-golden.png')), fx=0.58, fy=0.5)[0]
    submerge(bg, clean, horizon + 2, horizon + 14)
    bg = bg.filter(ImageFilter.GaussianBlur(4))
    img = bg.copy()
    kid = load(PC('2-jeune-capitaine', 'tetes', 'capt-a.png')).crop((0, 0, 1254, 1080))
    kid = scaled(kid, 1380)
    put(img, rim(kid, dx=6), -300, H - kid.height)
    return finish(img)


def plan3():
    """Le Kraken surgit de la mer d'orage ; le navire aux voiles rouges lui fait face."""
    raw = load(SR('bg-storm.png'))
    bg, s, ox, oy = cover(raw, fx=0.55, fy=0.5)
    img = bg.copy()
    kraken = scaled(load(SR('boss-kraken.png')), 980)
    kx, ky = W - kraken.width + 190, 260
    put(img, haze(kraken, 0.08, (120, 90, 160)), kx, ky)
    submerge(img, bg, ky + kraken.height - 170, ky + kraken.height - 60)
    ship = scaled(load(SR('ship-player-3.png')), 1180)
    sx, sy = -300, H - ship.height - 120
    put(img, ship, sx, sy)
    submerge(img, bg, sy + round(ship.height * 0.86), sy + round(ship.height * 0.95))
    return finish(img, warm=0.03, vignette=0.32)


def plan4():
    """Pi en gros plan sur le bastingage, au port, il réfléchit avant d'expliquer."""
    bg, *_ = cover(load(SR('bg-port-dusk.png')), fx=0.62, fy=0.45, flip=True)
    bg = bg.filter(ImageFilter.GaussianBlur(16))
    img = bg.copy()
    pi = scaled(load(PC('3-pi-perroquet', 'guide-perroquet-hmm.png')), 1420)
    put(img, rim(pi), (W - pi.width) // 2 + 10, H - pi.height + 200)
    return finish(img)


def plan6():
    """Plan final : le navire file vers les îles, le tiers supérieur du ciel reste libre pour le titre."""
    bg, s, ox, oy = cover(load(SR('bg-sea-golden.png')), fx=0.5, fy=0.5)
    horizon = round(560 * s) - oy
    img = bg.copy()
    for f, w, x, dy, hz in [('isle-horloge.webp', 250, 660, 40, 0.25), ('isle-jungle.webp', 190, 70, 32, 0.32), ('isle-lecture.webp', 150, 390, 26, 0.38)]:
        isle = haze(scaled(load(P('assets', f)), w), hz)
        put(img, isle, x, horizon - isle.height + dy)
    submerge(img, bg, horizon + 2, horizon + 14)  # les îles posées sur l'horizon, pas en l'air
    ship = scaled(load(SR('ship-player-3.png')), 600)
    sx, sy = 170, round(H * 0.70) - ship.height
    put(img, ship, sx, sy)
    submerge(img, bg, sy + round(ship.height * 0.86), sy + round(ship.height * 0.96))
    return finish(img, vignette=0.2)


def couverture():
    """Clip 10 (packshot final) : l'illustration de l'écran titre, sans texte, cadrée comme la couverture
    (design/com/reseaux-story.png). Le titre, le prix et les badges se posent au montage, dans le ciel libre."""
    img, *_ = cover(load(P('assets', 'bg-title.webp')), fx=0.5, fy=0.5)
    return img.convert('RGB')


PLANS = {1: plan1, 2: plan2, 3: plan3, 4: plan4, 6: plan6}
# Images de départ Kling tirées du jeu (les autres image-<id>.png viennent de ChatGPT)
KLING = {'10': couverture}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    if sys.argv[1:2] == ['kling']:            # python tools/images-depart.py kling  ->  image-10.png
        for k, f in KLING.items():
            old, new = os.path.join(OUT, f'image-{k}.png'), os.path.join(OUT, f'image-{k}-v1.png')
            if os.path.exists(old) and not os.path.exists(new):
                os.replace(old, new)          # la première version reste à côté, comme pour 1, 2, 8 et D
            f().save(old, optimize=True)
            print(f'image {k} -> design/com/images-depart/image-{k}.png')
        sys.exit()
    keep = [int(a) for a in sys.argv[1:]] or list(PLANS)
    for n in keep:
        PLANS[n]().save(os.path.join(OUT, f'plan-{n}.png'), optimize=True)
        print(f'plan {n} -> design/com/images-depart/plan-{n}.png')
