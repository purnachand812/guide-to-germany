"""Generate Android launcher icons from the Otto master artwork."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
MASTER = ROOT / "store-assets" / "playstore-icon-512.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"

master = Image.open(MASTER).convert("RGBA")
W, H = master.size
cx, cy = W // 2, H // 2


def is_blue(px):
    r, g, b = px[0], px[1], px[2]
    return b > 150 and r < 90 and g < 150


def ring_radius():
    px = master.load()
    radii = []
    # left
    for x in range(W):
        if not is_blue(px[x, cy]):
            radii.append(cx - x)
            break
    # right
    for x in range(W - 1, -1, -1):
        if not is_blue(px[x, cy]):
            radii.append(x - cx)
            break
    # top
    for y in range(H):
        if not is_blue(px[cx, y]):
            radii.append(cy - y)
            break
    # bottom
    for y in range(H - 1, -1, -1):
        if not is_blue(px[cx, y]):
            radii.append(y - cy)
            break
    return max(radii)


R_ring = ring_radius()
R_cut = min(R_ring + 8, min(cx, cy))
print("ring radius:", R_ring, "cut radius:", R_cut)

# Circle cut of ring+owl on transparent background
mask = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(mask)
d.ellipse((cx - R_cut, cy - R_cut, cx + R_cut, cy + R_cut), fill=255)
cut = master.copy()
cut.putalpha(mask)
cut = cut.crop((cx - R_cut, cy - R_cut, cx + R_cut, cy + R_cut))

LEGACY = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
FOREGROUND = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}
# fraction of the adaptive canvas that the ring's OUTER diameter should occupy
RING_FRACTION = 0.66

for dens, size in LEGACY.items():
    folder = f"{RES}\\mipmap-{dens}"
    # square icon (full artwork)
    sq = master.resize((size, size), Image.LANCZOS)
    sq.save(f"{folder}\\ic_launcher.png", "PNG")
    # round icon (circular mask, transparent corners)
    rmask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(rmask).ellipse((0, 0, size - 1, size - 1), fill=255)
    rnd = sq.copy()
    rnd.putalpha(rmask)
    rnd.save(f"{folder}\\ic_launcher_round.png", "PNG")

for dens, canvas in FOREGROUND.items():
    folder = f"{RES}\\mipmap-{dens}"
    target_ring_d = RING_FRACTION * canvas
    sf = target_ring_d / (2 * R_ring)
    new_d = max(1, round((2 * R_cut) * sf))
    scaled = cut.resize((new_d, new_d), Image.LANCZOS)
    fg = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    off = (canvas - new_d) // 2
    fg.paste(scaled, (off, off), scaled)
    fg.save(f"{folder}\\ic_launcher_foreground.png", "PNG")

print("done")
