# Draws the iOS app icon (1024 x 1024) and the launch image (2732 x 2732) for Transport & Co.
# Run: python3 scripts/make-icons.py   (needs Pillow)
import sys
from PIL import Image, ImageDraw, ImageFilter
root = sys.argv[1] if len(sys.argv) > 1 else "."
S = 4  # draw big, then shrink for smooth edges

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def icon(size):
    W = size * S
    im = Image.new("RGB", (W, W))
    d = ImageDraw.Draw(im)
    top, bot = (255, 207, 63), (245, 140, 11)          # the game's yellow accent
    for y in range(W): d.line([(0, y), (W, y)], fill=lerp(top, bot, y / W))
    cx, cy, a, b = W * 0.5, W * 0.47, W * 0.25, W * 0.144  # an isometric tile
    def P(u, v, h=0): return (cx + (u - v) * a, cy + (u + v) * b - h)  # u, v in -1..1
    # soft shadow under the tile
    sh = Image.new("L", (W, W), 0); ImageDraw.Draw(sh).polygon([P(-1, -1, -24 * S), P(1, -1, -24 * S), P(1, 1, -24 * S), P(-1, 1, -24 * S)], fill=110)
    sh = sh.filter(ImageFilter.GaussianBlur(22 * S)); im.paste((120, 60, 0), (0, 0), sh)
    th = 40 * S  # tile thickness
    d.polygon([P(-1, 1), P(1, 1), P(1, 1, -th), P(-1, 1, -th)], fill=(92, 64, 38))     # front-left side
    d.polygon([P(1, -1), P(1, 1), P(1, 1, -th), P(1, -1, -th)], fill=(70, 48, 28))     # front-right side
    d.polygon([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], fill=(104, 170, 84))           # grass
    # road along u
    w = 0.34
    d.polygon([P(-1, -w), P(1, -w), P(1, w), P(-1, w)], fill=(70, 75, 82))
    d.polygon([P(1, -w), P(1, w), P(1, w, -th), P(1, -w, -th)], fill=(52, 56, 62))
    for k in range(5):
        u0 = -0.9 + k * 0.4
        d.polygon([P(u0, -0.035), P(u0 + 0.2, -0.035), P(u0 + 0.2, 0.035), P(u0, 0.035)], fill=(250, 250, 245))
    # railway along v
    r = 0.2
    d.polygon([P(-r, -1), P(r, -1), P(r, 1), P(-r, 1)], fill=(154, 144, 129))
    d.polygon([P(-r, 1), P(r, 1), P(r, 1, -th), P(-r, 1, -th)], fill=(110, 100, 88))
    for k in range(11):
        v = -0.95 + k * 0.19
        d.polygon([P(-r * 0.95, v), P(r * 0.95, v), P(r * 0.95, v + 0.06), P(-r * 0.95, v + 0.06)], fill=(90, 70, 48))
    for s in (-0.09, 0.09):
        d.line([P(s, -1), P(s, 1)], fill=(225, 230, 236), width=5 * S)
    # trees on the grass corners
    for (u, v) in [(-0.7, -0.68), (0.66, -0.7), (-0.7, 0.66)]:
        x, y = P(u, v)
        d.ellipse([x - 40 * S, y - 118 * S, x + 40 * S, y - 38 * S], fill=(47, 107, 47))
        d.ellipse([x - 31 * S, y - 118 * S, x + 20 * S, y - 66 * S], fill=(72, 140, 62))
        d.rectangle([x - 6 * S, y - 40 * S, x + 6 * S, y], fill=(90, 61, 26))
    # a red bus on the road, drawn as an isometric box along u
    def box(u0, u1, v0, v1, h, top, left, right):
        d.polygon([P(u0, v1), P(u1, v1), P(u1, v1, h), P(u0, v1, h)], fill=left)
        d.polygon([P(u1, v0), P(u1, v1), P(u1, v1, h), P(u1, v0, h)], fill=right)
        d.polygon([P(u0, v0, h), P(u1, v0, h), P(u1, v1, h), P(u0, v1, h)], fill=top)
    box(0.22, 0.88, -0.27, 0.0, 92 * S, (240, 96, 78), (214, 58, 44), (170, 38, 30))
    for k in range(4):   # windows along the side
        u0 = 0.27 + k * 0.15
        d.polygon([P(u0, 0.0, 74 * S), P(u0 + 0.1, 0.0, 74 * S), P(u0 + 0.1, 0.0, 46 * S), P(u0, 0.0, 46 * S)], fill=(200, 230, 250))
    d.polygon([P(0.88, -0.24, 78 * S), P(0.88, -0.03, 78 * S), P(0.88, -0.03, 42 * S), P(0.88, -0.24, 42 * S)], fill=(170, 215, 245))
    return im.resize((size, size), Image.LANCZOS)

ic = icon(1024)
ic.save(f"{root}/assets/icon-1024.png")
ic.save(f"{root}/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png")
# launch image: the icon art small in the middle of the map colour
sp = Image.new("RGB", (2732, 2732), (32, 48, 24))
small = icon(520)
mask = Image.new("L", (520, 520), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, 519, 519], radius=116, fill=255)
sp.paste(small, ((2732 - 520) // 2, (2732 - 520) // 2), mask)
for n in ["splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"]:
    sp.save(f"{root}/ios/App/App/Assets.xcassets/Splash.imageset/{n}")
print("icons written")
