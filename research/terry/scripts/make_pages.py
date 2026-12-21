import base64
import os
from PIL import Image, ImageDraw, ImageFont

BASE = r"C:\Users\hp\Documents\North\research\terry\renders\rev02"
GALLERY = os.path.join(BASE, "gallery")
os.makedirs(GALLERY, exist_ok=True)


def font(size):
    for p in (r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\arial.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


def js_const(name, value, chunk=120):
    parts = [value[i:i + chunk] for i in range(0, len(value), chunk)]
    body = "\n".join('  "' + p + '" +' for p in parts[:-1]) + "\n  '" + parts[-1] + "'"
    return f"const {name} =\n{body};"


def resized_jpeg(src, dst, width, quality):
    img = Image.open(src).convert("RGB")
    h = int(img.height * width / img.width)
    img = img.resize((width, h), Image.LANCZOS)
    img.save(dst, "JPEG", quality=quality, optimize=True)
    return os.path.getsize(dst)


# ---------- portraits page ----------
front_jpg = os.path.join(GALLERY, "front_page.jpg")
three_jpg = os.path.join(GALLERY, "three_quarter_page.jpg")
print("front", resized_jpeg(os.path.join(BASE, "portrait_front_large.png"), front_jpg, 1000, 86))
print("3q", resized_jpeg(os.path.join(BASE, "portrait_three_quarter_large.png"), three_jpg, 1000, 86))

front_b64 = b64(front_jpg)
three_b64 = b64(three_jpg)
portraits = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Terry — Rev02 Large Portraits</title>
<style>
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; background: transparent; color: var(--foreground, #151515); font-family: var(--font-sans, "Segoe UI", system-ui, sans-serif); }}
  .wrap {{ max-width: 1040px; margin: 0 auto; padding: 18px 0 28px; }}
  .kicker {{ font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: #b01624; font-weight: 700; }}
  h1 {{ font-size: clamp(24px, 3.2vw, 38px); line-height: 1.05; margin: 8px 0 6px; letter-spacing: -.02em; }}
  .sub {{ color: var(--muted, #555); font-size: 14.5px; line-height: 1.45; max-width: 940px; }}
  .rule {{ height: 3px; background: #b01624; width: 120px; margin: 16px 0 22px; }}
  figure {{ margin: 0 0 26px; }}
  figcaption {{ font-size: 14px; color: var(--muted, #555); margin-top: 8px; line-height: 1.45; }}
  img {{ display: block; width: 100%; height: auto; border-radius: var(--radius, 14px); border: 1px solid var(--border, #e2ded6); }}
  .note {{ margin-top: 8px; padding: 14px 16px; border-left: 3px solid #b01624; background: var(--accent, #f7ecef); border-radius: 0 10px 10px 0; font-size: 13.5px; line-height: 1.5; }}
  .footer {{ margin-top: 22px; font-size: 12px; color: var(--muted, #555); line-height: 1.5; }}
</style>
</head>
<body>
<div class="wrap">
  <div class="kicker">NORTH — TERRY / REV02</div>
  <h1>Large portraits — face, hair, beard, eyes and outfit</h1>
  <div class="sub">Development checkpoint for founder review, not the approved final character. The source blend and earlier Terry_Final.blend remain untouched; this pass keeps the rig and animation work.</div>
  <div class="rule"></div>

  <figure>
    <img id="frontImg" alt="Terry Rev02 large front portrait">
    <figcaption>Large front portrait — natural short hair with a mature hairline, short jaw/beard, rebuilt eyes and eyelids, tapered brows, shaped jaw/chin/cheek/nose/lip structure, navy collar with red piping, placket, buttons and repositioned NORTH-red pin.</figcaption>
  </figure>

  <figure>
    <img id="threeImg" alt="Terry Rev02 large three-quarter portrait">
    <figcaption>Large three-quarter portrait — head turn showing hair volume/ear opening, beard jawline, eye sockets and eyelid placement, and the chest/neck/collar transition.</figcaption>
  </figure>

  <div class="note"><strong>Review notes:</strong> the hair replaces the helmet-like cap with a skull-following shell; the eyes were previously mislocated (sclera/iris far off the face, pupils too close/deep) and are now correctly placed with catchlights; the brows were flat cubes and are now tapered meshes. The short beard is a proposed identity choice, not an approved final decision. The ChatGPT reference link is private/login-gated and could not be inspected. Nothing has been integrated into NORTH, and Terry is not declared complete.</div>
  <div class="footer">Full-resolution sources: research/terry/renders/rev02/portrait_front_large.png and portrait_three_quarter_large.png. Source blend: research/terry/revision/Terry_Rev02.blend. Earlier checkpoints: Terry_Final.blend and Terry.glb.</div>
</div>
<script>
{js_const("FRONT_B64", front_b64)}
{js_const("THREE_B64", three_b64)}
document.getElementById("frontImg").src = "data:image/jpeg;base64," + FRONT_B64;
document.getElementById("threeImg").src = "data:image/jpeg;base64," + THREE_B64;
</script>
</body>
</html>
"""
with open(os.path.join(GALLERY, "portraits.html"), "w", encoding="utf-8") as f:
    f.write(portraits)
print("portraits html", len(portraits))

# ---------- expressions page ----------
expr_names = [
    ("neutral.png", "Neutral"), ("smile.png", "Smile"), ("frown.png", "Frown"),
    ("surprise.png", "Surprise"), ("thinking.png", "Thinking"), ("blink.png", "Blink"),
    ("brow_raise.png", "Brow raise"), ("lip_press.png", "Lip press"), ("squint.png", "Squint"),
]
cell_w, cell_h, margin = 260, 320, 20
cols, rows = 3, 3
canvas_w = margin * 2 + cols * cell_w
canvas_h = 74 + margin + rows * cell_h + margin
sheet = Image.new("RGB", (canvas_w, canvas_h), (246, 244, 240))
d = ImageDraw.Draw(sheet)
d.text((margin, 18), "TERRY — REV02 / EXPRESSION COMPARISONS", fill=(20, 20, 20), font=font(24))
for i, (fn, label) in enumerate(expr_names):
    r, c = divmod(i, cols)
    x0 = margin + c * cell_w
    y0 = 74 + margin + r * cell_h
    box = (x0 + 8, y0 + 8, x0 + cell_w - 8, y0 + cell_h - 40)
    img = Image.open(os.path.join(BASE, "expressions", fn)).convert("RGB")
    img.thumbnail((box[2] - box[0] - 12, box[3] - box[1] - 12), Image.LANCZOS)
    px = box[0] + (box[2] - box[0] - img.width) // 2
    py = box[1] + (box[3] - box[1] - img.height) // 2
    sheet.paste(img, (px, py))
    d.rectangle([x0 + 8, y0 + 8, x0 + cell_w - 8, y0 + cell_h - 40], outline=(210, 205, 198), width=1)
    d.text((x0 + 14, y0 + cell_h - 34), label, fill=(25, 25, 25), font=font(16))
sheet_path = os.path.join(GALLERY, "expressions_sheet.jpg")
sheet.save(sheet_path, "JPEG", quality=76, optimize=True)
print("expression sheet", os.path.getsize(sheet_path))

expr_video = os.path.join(BASE, "animations", "expression_test.mp4")
expr_b64 = b64(expr_video)
print("expression video b64", len(expr_b64))

expressions = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Terry — Rev02 Expressions and Animation</title>
<style>
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; background: transparent; color: var(--foreground, #151515); font-family: var(--font-sans, "Segoe UI", system-ui, sans-serif); }}
  .wrap {{ max-width: 1040px; margin: 0 auto; padding: 18px 0 28px; }}
  .kicker {{ font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: #b01624; font-weight: 700; }}
  h1 {{ font-size: clamp(24px, 3.2vw, 38px); line-height: 1.05; margin: 8px 0 6px; letter-spacing: -.02em; }}
  .sub {{ color: var(--muted, #555); font-size: 14.5px; line-height: 1.45; max-width: 940px; }}
  .rule {{ height: 3px; background: #b01624; width: 120px; margin: 16px 0 22px; }}
  .sheet {{ border: 1px solid var(--border, #e2ded6); border-radius: var(--radius, 14px); overflow: hidden; background: #fff; }}
  img {{ display: block; width: 100%; height: auto; }}
  video {{ width: 100%; aspect-ratio: 16 / 9; object-fit: cover; background: #111; border-radius: var(--radius, 14px); display: block; margin-top: 14px; }}
  .section {{ margin-top: 28px; }}
  .section h2 {{ font-size: 20px; margin: 0 0 6px; }}
  .section p {{ margin: 0 0 12px; color: var(--muted, #555); font-size: 14px; line-height: 1.45; }}
  .note {{ margin-top: 18px; padding: 14px 16px; border-left: 3px solid #b01624; background: var(--accent, #f7ecef); border-radius: 0 10px 10px 0; font-size: 13.5px; line-height: 1.5; }}
  .footer {{ margin-top: 20px; font-size: 12px; color: var(--muted, #555); line-height: 1.5; }}
</style>
</head>
<body>
<div class="wrap">
  <div class="kicker">NORTH — TERRY / REV02</div>
  <h1>Expression comparisons and a working expression animation</h1>
  <div class="sub">The face has genuine shape-key controls: blink, smile, frown, surprise, thinking, cheek raise, lip press, lid squint, brow raise and brow knit. The clip below was rendered from those controls, not assembled from static renders.</div>
  <div class="rule"></div>

  <div class="section">
    <h2>Expression comparisons</h2>
    <div class="sheet"><img id="sheetImg" alt="Terry Rev02 expression comparison sheet"></div>
  </div>

  <div class="section">
    <h2>Expression test — 48 frames</h2>
    <p>Blink → smile → brow raise → lip press → thinking. The same controls drive the GLB morph targets.</p>
    <video id="animVideo" controls playsinline preload="metadata"></video>
  </div>

  <div class="note"><strong>Animation files:</strong> the full 48-frame wave test and the 40-frame idle test are rendered at research/terry/renders/rev02/animations/wave_test.mp4 and idle_test.mp4. The expression frame sequence is in animations/expression_test/. The GLB exports the morph targets and Idle / Wave_Rev / Expressions animations. The short beard is a proposed identity choice; founder review is required. Nothing has been integrated into NORTH and Terry is not declared complete.</div>
  <div class="footer">Source blend: research/terry/revision/Terry_Rev02.blend · GLB: Terry_Rev02.glb · Stills: research/terry/renders/rev02/ · Earlier checkpoints unchanged.</div>
</div>
<script>
{js_const("SHEET_B64", b64(sheet_path))}
{js_const("VIDEO_B64", expr_b64)}
document.getElementById("sheetImg").src = "data:image/jpeg;base64," + SHEET_B64;
document.getElementById("animVideo").src = "data:video/mp4;base64," + VIDEO_B64;
</script>
</body>
</html>
"""
with open(os.path.join(GALLERY, "expressions.html"), "w", encoding="utf-8") as f:
    f.write(expressions)
print("expressions html", len(expressions))
