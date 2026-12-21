import base64
import os
from PIL import Image

BASE = r"C:\Users\hp\Documents\North\research\terry\renders\rev02"
GALLERY = os.path.join(BASE, "gallery")
os.makedirs(GALLERY, exist_ok=True)


def resized_jpeg(src, dst, width, quality=82):
    img = Image.open(src).convert("RGB")
    h = int(img.height * width / img.width)
    img = img.resize((width, h), Image.LANCZOS)
    img.save(dst, "JPEG", quality=quality, optimize=True)
    return os.path.getsize(dst)


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


front = os.path.join(GALLERY, "front_page.jpg")
three_q = os.path.join(GALLERY, "three_quarter_page.jpg")
print("front jpeg", resized_jpeg(os.path.join(BASE, "portrait_front_large.png"), front, 1000, 86))
print("3q jpeg", resized_jpeg(os.path.join(BASE, "portrait_three_quarter_large.png"), three_q, 1000, 86))

front_b64 = b64(front)
three_b64 = b64(three_q)
print("b64", len(front_b64), len(three_b64), "total", len(front_b64) + len(three_b64))

html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Terry — Rev02 Large Portraits</title>
<style>
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; background: transparent; color: var(--foreground, #151515); font-family: var(--font-sans, "Segoe UI", system-ui, sans-serif); }}
  .wrap {{ max-width: 1000px; margin: 0 auto; padding: 18px 0 28px; }}
  .kicker {{ font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: #b01624; font-weight: 700; }}
  h1 {{ font-size: clamp(24px, 3.2vw, 38px); line-height: 1.05; margin: 8px 0 6px; letter-spacing: -.02em; }}
  .sub {{ color: var(--muted, #555); font-size: 14.5px; line-height: 1.45; max-width: 900px; }}
  .rule {{ height: 3px; background: #b01624; width: 120px; margin: 16px 0 22px; }}
  figure {{ margin: 0 0 26px; }}
  figcaption {{ font-size: 14px; color: var(--muted, #555); margin-top: 8px; }}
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
    <img src="data:image/jpeg;base64,{front_b64}" alt="Terry Rev02 large front portrait">
    <figcaption>Large front portrait — natural short hair with a mature hairline, short jaw/beard, rebuilt eyes and eyelids, tapered brows, shaped jaw/chin/cheek/nose/lip structure, navy collar with red piping, placket, buttons and repositioned NORTH-red pin.</figcaption>
  </figure>

  <figure>
    <img src="data:image/jpeg;base64,{three_b64}" alt="Terry Rev02 large three-quarter portrait">
    <figcaption>Large three-quarter portrait — head turn showing the hair volume/ear opening, beard jawline, eye sockets and eyelid placement, and the chest/neck/collar transition.</figcaption>
  </figure>

  <div class="note"><strong>Review notes:</strong> the hair replaces the helmet-like cap with a skull-following shell; the eyes were previously mislocated (sclera/iris far off the face, pupils too close/deep) and are now correctly placed with catchlights; the brows were flat cubes and are now tapered meshes. The short beard is a proposed identity choice, not an approved final decision. The ChatGPT reference link is private/login-gated and could not be inspected. Nothing has been integrated into NORTH, and Terry is not declared complete.</div>
  <div class="footer">Full-resolution sources: research/terry/renders/rev02/portrait_front_large.png and portrait_three_quarter_large.png. Source blend: research/terry/revision/Terry_Rev02.blend. Earlier checkpoints: Terry_Final.blend and Terry.glb.</div>
</div>
</body>
</html>
"""

out = os.path.join(GALLERY, "portraits.html")
with open(out, "w", encoding="utf-8") as f:
    f.write(html)
print("PORTRAITS_HTML", out, len(html))
