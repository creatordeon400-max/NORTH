from PIL import Image, ImageDraw, ImageFont
import os

D = r"C:\Users\hp\Documents\North\research\terry\renders\rev03"
items = [
    ("rev03_expr_neutral.png", "NEUTRAL"),
    ("rev03_expr_smile.png", "SMILE"),
    ("rev03_expr_frown.png", "FROWN"),
    ("rev03_expr_surprise.png", "SURPRISE"),
    ("rev03_expr_thinking.png", "THINKING"),
    ("rev03_expr_blink.png", "BLINK"),
]
cell = 700
margin = 28
label_h = 56
W = margin * 2 + 3 * cell
H = margin * 2 + 2 * (cell + label_h)
canvas = Image.new("RGB", (W, H), (10, 10, 12))
d = ImageDraw.Draw(canvas)
try:
    font = ImageFont.truetype("arial.ttf", 30)
    small = ImageFont.truetype("arial.ttf", 22)
except Exception:
    font = ImageFont.load_default()
    small = font

red = (200, 16, 46)
for i, (fn, label) in enumerate(items):
    r, c = divmod(i, 3)
    x = margin + c * (cell + margin)
    y = margin + r * (cell + label_h + margin)
    im = Image.open(os.path.join(D, fn)).convert("RGB").resize((cell, cell), Image.LANCZOS)
    canvas.paste(im, (x, y))
    d.rectangle([x, y, x + cell - 1, y + cell - 1], outline=(58, 58, 64), width=2)
    d.rectangle([x, y + cell - 6, x + cell, y + cell], fill=red)
    d.text((x + 18, y + cell + 14), label, font=font, fill=(240, 240, 240))
    d.text((x + cell - 150, y + cell + 20), "Rev03", font=small, fill=(150, 150, 158))

out = os.path.join(D, "rev03_expression_grid.png")
canvas.save(out, "PNG")
print("saved", out, os.path.getsize(out), canvas.size)
