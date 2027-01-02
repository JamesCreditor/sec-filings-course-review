#!/usr/bin/env python3
"""Draw lesson picture cards from code. No generated imagery."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "img" / "pics"
NEO = ROOT / "img" / "neo"
OUT.mkdir(parents=True, exist_ok=True)

W = H = 360
PURPLE = (94, 78, 154)
VIOLET = (124, 92, 196)
CYAN = (55, 211, 230)
SLATE = (71, 85, 105)
INK = (15, 23, 42)
LAV = (238, 232, 255)
WHITE = (255, 255, 255)

def font(size):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def card():
    im = Image.new("RGB", (W, H), LAV)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((8, 8, W - 9, H - 9), 36, fill=WHITE, outline=VIOLET, width=8)
    return im, d

def save(im, name):
    im.save(OUT / f"{name}.webp", "WEBP", quality=86)

def neo_card(sprite, name):
    im, d = card()
    neo = Image.open(NEO / sprite).convert("RGBA")
    neo.thumbnail((250, 300))
    x = (W - neo.width) // 2
    y = H - neo.height - 22
    im.paste(neo, (x, y), neo)
    save(im, name)

def bottle(d, x, y, open_=False):
    d.rounded_rectangle((x, y + 28, x + 70, y + 130), 16, fill=CYAN, outline=PURPLE, width=4)
    d.rectangle((x + 22, y + 8, x + 48, y + 36), fill=VIOLET)
    if open_:
        d.ellipse((x + 8, y - 8, x + 62, y + 22), outline=PURPLE, width=4)
    else:
        d.rounded_rectangle((x + 16, y - 6, x + 54, y + 16), 6, fill=SLATE)

def wand(d, x, y):
    d.line((x, y + 90, x + 70, y + 10), fill=SLATE, width=8)
    d.ellipse((x + 52, y - 8, x + 92, y + 32), outline=CYAN, width=6)

def bubbles(d):
    for cx, cy, r in ((70, 70, 16), (120, 48, 22), (175, 78, 14), (230, 42, 18), (280, 88, 12)):
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=CYAN, width=5)

def bowl(d, x, y, food=False):
    d.pieslice((x, y, x + 120, y + 90), 0, 180, fill=VIOLET, outline=PURPLE)
    d.ellipse((x, y - 8, x + 120, y + 28), fill=LAV, outline=PURPLE, width=4)
    if food:
        d.ellipse((x + 28, y - 2, x + 52, y + 18), fill=(246, 195, 68))
        d.ellipse((x + 58, y - 6, x + 86, y + 16), fill=CYAN)

def cat(d, x, y):
    d.ellipse((x + 20, y + 30, x + 110, y + 120), fill=SLATE)
    d.polygon([(x + 28, y + 48), (x + 18, y + 8), (x + 58, y + 36)], fill=SLATE)
    d.polygon([(x + 78, y + 36), (x + 118, y + 8), (x + 104, y + 50)], fill=SLATE)
    d.ellipse((x + 42, y + 62, x + 58, y + 78), fill=CYAN)
    d.ellipse((x + 74, y + 62, x + 90, y + 78), fill=CYAN)

def bucket(d, x, y, fill=False, flip=False):
    if flip:
        d.polygon([(x + 16, y + 20), (x + 104, y + 20), (x + 88, y + 120), (x + 32, y + 120)], fill=CYAN, outline=PURPLE)
    else:
        d.polygon([(x + 20, y + 36), (x + 100, y + 36), (x + 88, y + 128), (x + 32, y + 128)], fill=CYAN, outline=PURPLE)
        d.arc((x + 28, y + 4, x + 92, y + 56), 200, 340, fill=PURPLE, width=6)
    if fill:
        d.ellipse((x + 34, y + 48, x + 86, y + 78), fill=(246, 195, 68))

def castle(d):
    d.rectangle((110, 180, 250, 280), fill=(246, 195, 68), outline=PURPLE, width=4)
    d.polygon([(100, 180), (180, 110), (260, 180)], fill=VIOLET, outline=PURPLE)
    d.rectangle((160, 220, 200, 280), fill=WHITE, outline=PURPLE, width=3)

def teddy_face(d, x, y):
    d.ellipse((x, y + 28, x + 140, y + 168), fill=(196, 154, 108))
    d.ellipse((x - 8, y + 8, x + 42, y + 58), fill=(196, 154, 108))
    d.ellipse((x + 98, y + 8, x + 148, y + 58), fill=(196, 154, 108))
    d.ellipse((x + 36, y + 78, x + 56, y + 98), fill=INK)
    d.ellipse((x + 84, y + 78, x + 104, y + 98), fill=INK)
    d.ellipse((x + 58, y + 108, x + 82, y + 128), fill=SLATE)

def hands(d, kind):
    # Simple full-figure action icons so small cards stay readable.
    d.ellipse((145, 48, 215, 118), fill=VIOLET)
    d.rounded_rectangle((150, 120, 210, 230), 18, fill=SLATE)
    d.rounded_rectangle((145, 228, 175, 300), 10, fill=SLATE)
    d.rounded_rectangle((185, 228, 215, 300), 10, fill=SLATE)
    if kind == "wave":
        d.line((210, 150, 270, 70), fill=CYAN, width=16)
        d.ellipse((250, 42, 292, 84), fill=CYAN)
    elif kind == "clap":
        d.ellipse((108, 140, 168, 200), fill=CYAN)
        d.ellipse((192, 140, 252, 200), fill=VIOLET)
    elif kind == "bow":
        d.polygon([(150, 130), (250, 175), (150, 220)], fill=CYAN)
    elif kind == "jump":
        d.ellipse((120, 150, 160, 190), fill=CYAN)
        d.ellipse((200, 150, 240, 190), fill=CYAN)

def brush(d):
    d.rounded_rectangle((70, 150, 250, 190), 16, fill=CYAN, outline=PURPLE, width=4)
    d.rectangle((230, 120, 290, 220), fill=WHITE, outline=PURPLE, width=4)
    for i in range(5):
        d.line((240 + i * 10, 120, 240 + i * 10, 96), fill=SLATE, width=4)

def paste(d):
    d.rounded_rectangle((80, 130, 280, 200), 20, fill=VIOLET)
    d.polygon([(280, 140), (320, 165), (280, 190)], fill=CYAN)

def rinse(d):
    d.ellipse((110, 120, 250, 260), outline=CYAN, width=10)
    d.arc((140, 150, 220, 230), 20, 160, fill=VIOLET, width=8)

def shoe(d):
    d.rounded_rectangle((70, 180, 280, 250), 24, fill=VIOLET)
    d.polygon([(70, 200), (40, 230), (90, 250)], fill=SLATE)

# Neo command cards use the approved Module 1 sprites.
neo_card("stand.png", "stand")
neo_card("sit.png", "sit")

def clap_card():
    im, d = card()
    neo = Image.open(NEO / "stand.png").convert("RGBA")
    neo.thumbnail((230, 280))
    x = (W - neo.width) // 2
    y = H - neo.height - 18
    im.paste(neo, (x, y), neo)
    # Clap marks in front of the chest so the card reads as "clap", not a still stand.
    d.rounded_rectangle((118, 168, 168, 214), 14, fill=VIOLET)
    d.rounded_rectangle((192, 168, 242, 214), 14, fill=CYAN)
    for dx in (-18, 18):
        d.line((180 + dx, 150, 180 + dx * 1.6, 128), fill=VIOLET, width=5)
    save(im, "clap")

clap_card()
neo_card("wave.png", "wave")

im, d = card(); bottle(d, 145, 110, False); save(im, "bottle")
im, d = card(); bottle(d, 90, 120, True); wand(d, 170, 140); save(im, "dip")
im, d = card(); bottle(d, 70, 150, True); wand(d, 150, 160); bubbles(d); save(im, "blow")
im, d = card(); bottle(d, 145, 120, True); d.text((150, 250), "?", font=font(72), fill=VIOLET); save(im, "nobub")
im, d = card(); bowl(d, 120, 150, False); save(im, "bowl")
im, d = card(); bowl(d, 120, 170, True); d.polygon([(150, 70), (210, 70), (190, 150), (170, 150)], fill=CYAN); save(im, "pour")
im, d = card(); cat(d, 110, 90); bowl(d, 120, 210, True); save(im, "cateat")
im, d = card(); bucket(d, 120, 110, True); save(im, "fill")
im, d = card(); d.ellipse((70, 200, 290, 290), fill=(246, 195, 68)); d.rounded_rectangle((120, 120, 240, 190), 16, fill=SLATE); save(im, "pat")
im, d = card(); bucket(d, 120, 110, True, True); save(im, "turn")
im, d = card(); bucket(d, 120, 70, False, True); d.polygon([(150, 250), (210, 250), (180, 200)], fill=VIOLET); save(im, "lift")
im, d = card(); castle(d); save(im, "castle")
im, d = card(); teddy_face(d, 110, 70); hands(d, "wave"); save(im, "t_wave")
im, d = card(); teddy_face(d, 110, 70); hands(d, "clap"); save(im, "t_clap")
im, d = card(); teddy_face(d, 110, 90); hands(d, "bow"); save(im, "t_bow")
im, d = card(); teddy_face(d, 110, 80); hands(d, "jump"); save(im, "t_jump")
im, d = card(); hands(d, "wave"); save(im, "i_wave")
im, d = card(); hands(d, "clap"); save(im, "i_clap")
im, d = card(); hands(d, "bow"); save(im, "i_bow")
im, d = card(); paste(d); save(im, "paste")
im, d = card(); brush(d); save(im, "brush")
im, d = card(); rinse(d); save(im, "rinse")
im, d = card(); shoe(d); save(im, "shoe")
im, d = card(); d.text((145, 120), "?", font=font(120), fill=VIOLET); save(im, "gap")
print("pics", len(list(OUT.glob("*.webp"))))
