#!/usr/bin/env python3
"""
OneSash robot — video → transparent frame sequence.

Turns a recorded robot head-turn video into the assets the website's
"sequence" mode loads automatically:

    public/assets/robot/frames/frame_0000.webp ...
    public/assets/robot/frames/manifest.json

Steps
  1. Extract frames at 24 FPS with FFmpeg.
  2. Detect the two glowing amber eyes in every frame.
  3. Use the midpoint between the eyes as the head-direction coordinate.
  4. Interpolate frames where the eyes were not found (e.g. blinks).
  5. Median-filter the track to remove jitter.
  6. Cut the robot out with rembg (isnet-general-use).
  7. Use each frame's own mask for the moving head ...
  8. ... and the FIRST frame's body mask + pixels so the shoulders never move.
  9. Blend head and body across a soft band around the neck.
 10. Export transparent WebP frames.
 11. Write manifest.json (frame size, per-frame eye coordinates, rest frame).

Usage
  pip install -r scripts/robot-pipeline/requirements.txt
  python scripts/robot-pipeline/build_frames.py path/to/robot.mp4 --neck-y 0.70

  --neck-y      neck line as a fraction of frame height (head above, body below)
  --band        half-height of the neck blend band, in px (default 18)
  --rest        index of the front-facing rest frame (default 0)
  --max-width   downscale frames wider than this (default 1600)

Requires ffmpeg on PATH.
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "public" / "assets" / "robot" / "frames"


# ----------------------------------------------------------------- 1. extract
def extract_frames(video: Path, tmp: Path, fps: int, max_width: int) -> list[Path]:
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg not found on PATH")
    scale = f"scale='min({max_width},iw)':-2"
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", str(video), "-vf", f"fps={fps},{scale}", str(tmp / "f_%05d.png")],
        check=True,
    )
    frames = sorted(tmp.glob("f_*.png"))
    if not frames:
        sys.exit("no frames extracted")
    return frames


# --------------------------------------------------------------- 2. eye detect
def detect_eyes(rgb: np.ndarray) -> tuple[tuple[float, float], tuple[float, float]] | None:
    """Return (left, right) eye centroids or None.

    Amber eye pixels are bright, strongly red/orange and low in blue. The two
    largest such blobs of similar size and height are the eyes.
    """
    r, g, b = (rgb[..., i].astype(np.int16) for i in range(3))
    amber = (r > 200) & (g > 110) & (g < 235) & (b < 120) & (r - b > 110)
    amber = ndimage.binary_opening(amber, iterations=1)
    labels, n = ndimage.label(amber)
    if n < 2:
        return None
    sizes = ndimage.sum(amber, labels, range(1, n + 1))
    order = np.argsort(sizes)[::-1][:6]
    blobs = []
    for i in order:
        if sizes[i] < 40:
            continue
        cy, cx = ndimage.center_of_mass(amber, labels, i + 1)
        blobs.append((cx, cy, sizes[i]))
    # pick the pair with the most similar size and height
    best = None
    for a in range(len(blobs)):
        for c in range(a + 1, len(blobs)):
            (x1, y1, s1), (x2, y2, s2) = blobs[a], blobs[c]
            if abs(y1 - y2) > 0.06 * rgb.shape[0]:
                continue
            score = abs(s1 - s2) / max(s1, s2) + abs(y1 - y2) / rgb.shape[0]
            if best is None or score < best[0]:
                best = (score, (x1, y1), (x2, y2))
    if best is None:
        return None
    p, q = best[1], best[2]
    return (p, q) if p[0] < q[0] else (q, p)


# ------------------------------------------------------ 4 + 5. clean the track
def interpolate(track: np.ndarray) -> np.ndarray:
    """Linear interpolation over NaN rows (columns independently)."""
    out = track.copy()
    idx = np.arange(len(track))
    for c in range(track.shape[1]):
        col = track[:, c]
        ok = ~np.isnan(col)
        if ok.sum() == 0:
            sys.exit("eyes were not detected in any frame — check the thresholds in detect_eyes()")
        out[:, c] = np.interp(idx, idx[ok], col[ok])
    return out


def median_filter(track: np.ndarray, size: int = 5) -> np.ndarray:
    return ndimage.median_filter(track, size=(size, 1), mode="nearest")


# ------------------------------------------------------------- 6. segmentation
def make_segmenter():
    from rembg import new_session, remove

    session = new_session("isnet-general-use")

    def mask(img: Image.Image) -> np.ndarray:
        m = remove(img, session=session, only_mask=True, post_process_mask=True)
        return np.asarray(m, dtype=np.float32) / 255.0

    return mask


# ---------------------------------------------------------------- 7–9. compose
def neck_weight(h: int, w: int, neck_y: int, band: int) -> np.ndarray:
    """1 above the neck (use the moving head), 0 below (use the frozen body)."""
    y = np.arange(h, dtype=np.float32)[:, None]
    t = np.clip((neck_y + band - y) / (2 * band), 0, 1)
    t = t * t * (3 - 2 * t)  # smoothstep
    return np.repeat(t, w, axis=1)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--neck-y", type=float, default=0.70)
    ap.add_argument("--band", type=int, default=18)
    ap.add_argument("--rest", type=int, default=0)
    ap.add_argument("--max-width", type=int, default=1600)
    ap.add_argument("--quality", type=int, default=88)
    args = ap.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for old in OUT_DIR.glob("frame_*.webp"):
        old.unlink()

    with tempfile.TemporaryDirectory() as td:
        paths = extract_frames(args.video, Path(td), args.fps, args.max_width)
        print(f"[1] extracted {len(paths)} frames")

        # 2–3. eye track
        raw = np.full((len(paths), 4), np.nan, dtype=np.float32)
        for i, p in enumerate(paths):
            eyes = detect_eyes(np.asarray(Image.open(p).convert("RGB")))
            if eyes:
                (lx, ly), (rx, ry) = eyes
                raw[i] = (lx, ly, rx, ry)
        found = int((~np.isnan(raw[:, 0])).sum())
        print(f"[2] eyes found in {found}/{len(paths)} frames")

        # 4–5.
        track = median_filter(interpolate(raw), 5)
        mid = np.stack([(track[:, 0] + track[:, 2]) / 2, (track[:, 1] + track[:, 3]) / 2], axis=1)
        print("[4-5] interpolated + median filtered")

        # 6–10.
        segment = make_segmenter()
        first = Image.open(paths[0]).convert("RGB")
        w, h = first.size
        neck_y = int(h * args.neck_y)
        wgt = neck_weight(h, w, neck_y, args.band)
        body_rgb = np.asarray(first, dtype=np.float32)
        body_mask = segment(first)

        manifest_frames = []
        for i, p in enumerate(paths):
            img = Image.open(p).convert("RGB")
            rgb = np.asarray(img, dtype=np.float32)
            head_mask = segment(img)
            alpha = head_mask * wgt + body_mask * (1 - wgt)
            colour = rgb * wgt[..., None] + body_rgb * (1 - wgt[..., None])
            rgba = np.dstack([colour, alpha * 255]).clip(0, 255).astype(np.uint8)
            name = f"frame_{i:04d}.webp"
            Image.fromarray(rgba, "RGBA").save(OUT_DIR / name, "WEBP", quality=args.quality, method=6)
            manifest_frames.append(
                {
                    "src": name,
                    "eye": [round(float(mid[i, 0]), 2), round(float(mid[i, 1]), 2)],
                    "eyes": {
                        "left": [round(float(track[i, 0]), 2), round(float(track[i, 1]), 2)],
                        "right": [round(float(track[i, 2]), 2), round(float(track[i, 3]), 2)],
                    },
                }
            )
            if i % 24 == 0:
                print(f"[6-10] {i + 1}/{len(paths)}")

    # 11.
    manifest = {
        "version": 1,
        "mode": "sequence",
        "fps": args.fps,
        "width": w,
        "height": h,
        "restFrame": max(0, min(args.rest, len(manifest_frames) - 1)),
        "frames": manifest_frames,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=1))
    print(f"[11] wrote {OUT_DIR / 'manifest.json'}")

    # tell the site a sequence exists (it only probes for one when flagged)
    layers_path = OUT_DIR.parent / "layers.json"
    if layers_path.exists():
        layers = json.loads(layers_path.read_text())
        layers["sequence"] = True
        layers_path.write_text(json.dumps(layers, indent=2))
        print(f"    flagged sequence in {layers_path}")


if __name__ == "__main__":
    main()
