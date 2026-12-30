"""Rebuild missing numeric clips from the original HamSet GIF cache."""
import argparse
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image


def encode(gif, destination, ffmpeg):
    video = destination / (gif.stem + ".mp4")
    poster = video.with_suffix(".webp")
    if video.exists() and poster.exists():
        return
    with TemporaryDirectory(dir=destination) as tmp:
        if not poster.exists():
            with Image.open(gif) as image:
                image.thumbnail((400, 225))
                image.convert("RGB").save(Path(tmp) / poster.name, quality=87)
            (Path(tmp) / poster.name).rename(poster)
        if not video.exists():
            target = Path(tmp) / video.name
            subprocess.run([ffmpeg, "-v", "error", "-threads", "1", "-i", str(gif),
                            "-vf", "scale=1280:720,fps=30,format=yuv420p",
                            "-threads", "2", "-c:v", "libx264", "-preset", "veryfast",
                            "-crf", "22", "-movflags", "+faststart", "-an", str(target)], check=True)
            target.rename(video)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--renders", required=True, type=Path)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    output = root.parent.parent / "mobile/media/extended27"
    output.mkdir(parents=True, exist_ok=True)
    registry = json.loads((root / "src/extraMedia.json").read_text(encoding="utf8"))
    for key in sorted(set(registry.values())):
        if key.isdecimal():
            encode(args.renders / (key + ".gif"), output, args.ffmpeg)
