"""Generate the responsive WebP files. Bump the version when changing images."""
from pathlib import Path
from PIL import Image

public = Path(__file__).resolve().parents[1] / "public"
output = public / "images" / "v1"
output.mkdir(parents=True, exist_ok=True)

for dish in range(19):
    name = str(dish) if dish < 5 else f"d{dish}"
    with Image.open(public / f"{name}.webp") as original:
        widths = [240, 384]
        if dish <= 6:
            widths.append(112)
        if dish == 0:
            widths.extend([48, 560, 800, 1254])
        for width in widths:
            image = original.resize((width, width), Image.Resampling.LANCZOS)
            target = output / f"{dish}-{width}.webp"
            if target.exists() and target.stat().st_size:
                continue
            image.save(target, quality=78 if width < 400 else 83, method=3)
