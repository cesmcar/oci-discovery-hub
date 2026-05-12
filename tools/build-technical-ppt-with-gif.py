from pathlib import Path
from PIL import Image

ROOT = Path(r"C:\Users\Cesar Carrasco\Documents\New project 4")
FRAME_DIR = ROOT / "outputs" / "technical-video" / "frames"
OUT_DIR = ROOT / "outputs" / "technical-ppt-gif"
OUT_DIR.mkdir(parents=True, exist_ok=True)

gif_path = OUT_DIR / "oci_apex_walkthrough.gif"
frames = []

for frame_path in sorted(FRAME_DIR.glob("scene-*.png")):
    img = Image.open(frame_path).convert("RGB")
    img.thumbnail((1280, 720), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (1280, 720), "#F7F4F2")
    canvas.paste(img, ((1280 - img.width) // 2, (720 - img.height) // 2))
    frames.append(canvas.convert("P", palette=Image.Palette.ADAPTIVE, colors=128))

if not frames:
    raise SystemExit("No frames found")

frames[0].save(
    gif_path,
    save_all=True,
    append_images=frames[1:],
    duration=[2200] + [3000] * (len(frames) - 2) + [2600],
    loop=0,
    optimize=True,
    disposal=2,
)

print(gif_path)
