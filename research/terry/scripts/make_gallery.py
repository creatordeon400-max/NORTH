import base64
import os
from PIL import Image, ImageDraw, ImageFont

BASE = r"C:\Users\hp\Documents\North\research\terry\renders\rev02"
GALLERY = os.path.join(BASE, "gallery")
os.makedirs(GALLERY, exist_ok=True)

images = [
    ("portrait_front_large.png", "Front portrait (large)"),
    ("portrait_three_quarter_large.png", "Three-quarter portrait (large)"),
    ("full_front.png", "Full body — front"),
    ("full_three_quarter.png", "Full body — three-quarter"),
    ("full_rear.png", "Full body — rear"),
    ("full_side.png", "Full body — side profile"),
    ("expressions/neutral.png", "Expression — neutral"),
    ("expressions/smile.png", "Expression — smile"),
    ("expressions/frown.png", "Expression — frown"),
    ("expressions/surprise.png", "Expression — surprise"),
    ("expressions/thinking.png", "Expression — thinking"),
    ("expressions/blink.png", "Expression — blink"),
    ("expressions/brow_raise.png", "Expression — brow raise"),
    ("expressions/lip_press.png", "Expression — lip press"),
    ("expressions/squint.png", "Expression — squint"),
]


def font(size):
    for p in (r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\dejavusans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


cell_w, cell_h = 236, 320
margin = 22
header_h = 78
cols, rows = 5, 3
canvas_w = margin * 2 + cols * cell_w
canvas_h = header_h + margin + rows * cell_h + margin
sheet = Image.new("RGB", (canvas_w, canvas_h), (246, 244, 240))
d = ImageDraw.Draw(sheet)
d.text((margin, 20), "TERRY — REV02  /  VISUAL DEVELOPMENT REVIEW", fill=(20, 20, 20), font=font(28))
d.text((margin, 54), "Large portraits, full-body turnaround and expression comparisons. Founder review required — not final.", fill=(90, 90, 90), font=font(17))

for i, (rel, label) in enumerate(images):
    r, c = divmod(i, cols)
    x0 = margin + c * cell_w
    y0 = header_h + margin + r * cell_h
    box = (x0 + 8, y0 + 8, x0 + cell_w - 8, y0 + cell_h - 42)
    img = Image.open(os.path.join(BASE, rel)).convert("RGB")
    img.thumbnail((box[2] - box[0] - 12, box[3] - box[1] - 12), Image.LANCZOS)
    px = box[0] + (box[2] - box[0] - img.width) // 2
    py = box[1] + (box[3] - box[1] - img.height) // 2
    sheet.paste(img, (px, py))
    d.rectangle([x0 + 8, y0 + 8, x0 + cell_w - 8, y0 + cell_h - 42], outline=(210, 205, 198), width=1)
    d.text((x0 + 14, y0 + cell_h - 36), label, fill=(25, 25, 25), font=font(15))

sheet_path = os.path.join(GALLERY, "contact_sheet.jpg")
sheet.save(sheet_path, "JPEG", quality=74, optimize=True)
print("CONTACT_SHEET", sheet_path, os.path.getsize(sheet_path))


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


videos = {}
for tag in ("expression_test", "wave_test", "idle_test"):
    p = os.path.join(BASE, "animations", tag + ".mp4")
    videos[tag] = b64(p)
print("VIDEO_B64", {k: len(v) for k, v in videos.items()})

contact_b64 = b64(sheet_path)
print("CONTACT_B64", len(contact_b64))

html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Terry — Rev02 Visual Development Review</title>
<style>
  :root {{ color-scheme: light; }}
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; background: transparent; color: var(--foreground, #151515); font-family: var(--font-sans, "Segoe UI", system-ui, sans-serif); }}
  .wrap {{ max-width: 1180px; margin: 0 auto; padding: 20px 0 32px; }}
  .kicker {{ font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: #b01624; font-weight: 700; }}
  h1 {{ font-size: clamp(24px, 3.4vw, 42px); line-height: 1.05; margin: 8px 0 6px; letter-spacing: -.02em; }}
  .sub {{ color: var(--muted, #555); font-size: 15px; max-width: 900px; line-height: 1.45; }}
  .rule {{ height: 3px; background: #b01624; width: 120px; margin: 16px 0 24px; }}
  .section {{ margin-top: 30px; }}
  .section h2 {{ font-size: 20px; margin: 0 0 6px; }}
  .section p {{ margin: 0 0 14px; color: var(--muted, #555); font-size: 14px; line-height: 1.45; }}
  figure {{ margin: 0; }}
  img {{ display: block; width: 100%; height: auto; border-radius: var(--radius, 14px); }}
  .sheet {{ border: 1px solid var(--border, #e2ded6); border-radius: var(--radius, 14px); overflow: hidden; background: #fff; }}
  .videos {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 18px; }}
  .video-card {{ border: 1px solid var(--border, #e2ded6); border-radius: var(--radius, 14px); padding: 12px; background: var(--card, #fff); }}
  .video-card h3 {{ margin: 0 0 4px; font-size: 15px; }}
  .video-card p {{ margin: 0 0 10px; font-size: 12.5px; color: var(--muted, #555); line-height: 1.4; }}
  video {{ width: 100%; aspect-ratio: 4 / 3; object-fit: cover; background: #111; border-radius: 10px; display: block; }}
  .meta {{ display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: 18px; font-size: 13px; color: var(--muted, #555); }}
  .meta strong {{ color: var(--foreground, #151515); }}
  .note {{ margin-top: 24px; padding: 14px 16px; border-left: 3px solid #b01624; background: var(--accent, #f7ecef); border-radius: 0 10px 10px 0; font-size: 13.5px; line-height: 1.5; }}
  .footer {{ margin-top: 26px; font-size: 12px; color: var(--muted, #555); line-height: 1.5; }}
</style>
</head>
<body>
<div class="wrap">
  <div class="kicker">NORTH — TERRY / VISUAL DEVELOPMENT</div>
  <h1>Rev02 — refined character, working expression rig, animation tests</h1>
  <div class="sub">This is a development checkpoint for founder review, not the approved final character. The model was kept as a checkpoint; rigging and animation work were preserved. The referenced external ChatGPT image could not be opened (private/login-gated), so this revision is based on the local model and the stated priorities.</div>
  <div class="rule"></div>

  <div class="section">
    <h2>Portraits and full-body turnaround</h2>
    <p>Large front and three-quarter portraits, plus full-body front, three-quarter, rear and side-profile views. The new hair follows the skull with a mature hairline and a closed ear opening; the beard is a short jaw/chin shell; the eyes, iris, pupil, catchlights, eyelids and tapered brows were rebuilt; the navy outfit has a shaped collar, red piping, centre placket and buttons; the NORTH-red pin sits on the left chest.</p>
    <div class="sheet"><img src="data:image/jpeg;base64,{contact_b64}" alt="Terry Rev02 portrait, turnaround and expression comparison sheet"></div>
    <div class="meta">
      <span><strong>Head:</strong> reshaped jaw/chin/cheeks/nose/lips, smooth shading, procedural SSS skin</span>
      <span><strong>Hair/beard:</strong> skull-following shell, hairline above brows, ear cut-outs</span>
      <span><strong>Eyes/brows:</strong> corrected placement, irises/pupils/catchlights, upper/lower lids, tapered brows</span>
      <span><strong>Outfit:</strong> collar, red piping, placket, buttons, pin repositioned</span>
    </div>
  </div>

  <div class="section">
    <h2>Expression comparisons and animation tests</h2>
    <p>The face has working shape-key controls: blink, smile, frown, surprise, thinking, cheek raise, lip press, lid squint, brow raise and brow knit. The three clips below were rendered from those controls (not separate static renders): a 48-frame expression test, a 48-frame wave test, and the existing 40-frame idle test. The GLB exports the morph targets and the Idle / Wave_Rev / Expressions animations.</p>
    <div class="videos">
      <div class="video-card">
        <h3>Expression test — 48 frames</h3>
        <p>Blink → smile → brow raise → lip press → thinking, driven by shape keys.</p>
        <video controls playsinline preload="metadata"><source src="data:video/mp4;base64,{videos['expression_test']}" type="video/mp4"></video>
      </div>
      <div class="video-card">
        <h3>Wave test — 48 frames</h3>
        <p>Right hand/forearm wave on the existing rig; face held neutral.</p>
        <video controls playsinline preload="metadata"><source src="data:video/mp4;base64,{videos['wave_test']}" type="video/mp4"></video>
      </div>
      <div class="video-card">
        <h3>Idle test — 40 frames</h3>
        <p>Existing Idle action on the revised model, preserving the original rig work.</p>
        <video controls playsinline preload="metadata"><source src="data:video/mp4;base64,{videos['idle_test']}" type="video/mp4"></video>
      </div>
    </div>
    <div class="note"><strong>Founder review needed:</strong> the short beard is a proposed identity choice; the haircut is a short, mature crew cut with a subtle temple recession. If the approved design is clean-shaven or a different hair length, say so and this pass can be adjusted. The external ChatGPT reference was not accessible without login. This revision has not been integrated into NORTH and Terry is not declared complete.</div>
    <div class="footer">
      Files: research/terry/revision/Terry_Rev02.blend (source checkpoint) · Terry_Rev02.glb (morph targets + Idle, Wave_Rev, Expressions) ·
      research/terry/renders/rev02/ (full-resolution stills, expression PNGs, animation frame sequences and MP4s).
      The original Terry_Final.blend / Terry.glb remain untouched as earlier checkpoints.
    </div>
  </div>
</div>
</body>
</html>
"""

out_html = os.path.join(GALLERY, "gallery.html")
with open(out_html, "w", encoding="utf-8") as f:
    f.write(html)
print("HTML", out_html, "chars", len(html))
