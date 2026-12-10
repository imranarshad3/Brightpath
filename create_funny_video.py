#!/usr/bin/env python3
"""
Create a simple funny animated video using PIL + ffmpeg.
Generates a stick-figure style animation with funny text.
"""

import os
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

# Try to import moviepy as an alternative
try:
    from moviepy.editor import *
    HAS_MOVIEPY = True
except ImportError:
    HAS_MOVIEPY = False

OUTPUT_PATH = "/home/net_imran/CollegeWorkspace/brightpath/funny_video.mp4"
FRAMES_DIR = "/home/net_imran/CollegeWorkspace/brightpath/frames"
WIDTH, HEIGHT = 640, 480
FPS = 10
DURATION_SECONDS = 5
TOTAL_FRAMES = FPS * DURATION_SECONDS


def get_font(size, bold=False):
    """Try to load a font, fall back to default."""
    font_candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf" if bold else "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
    ]
    for path in font_candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_stick_figure(draw, cx, cy, offset, color):
    """Draw a simple stick figure."""
    # Head
    head_r = 25
    draw.ellipse([cx - head_r, cy - head_r - offset, cx + head_r, cy + head_r - offset],
                 outline=color, width=4)
    # Body
    draw.line([cx, cy + head_r - offset, cx, cy + 80 - offset], fill=color, width=4)
    # Arms
    draw.line([cx - 40, cy + 40 - offset, cx + 40, cy + 40 - offset], fill=color, width=4)
    # Legs
    draw.line([cx, cy + 80 - offset, cx - 30, cy + 120 - offset], fill=color, width=4)
    draw.line([cx, cy + 80 - offset, cx + 30, cy + 120 - offset], fill=color, width=4)
    # Funny face
    draw.line([cx - 8, cy - 8 - offset, cx - 8, cy - 2 - offset], fill=color, width=3)  # left eye
    draw.line([cx + 8, cy - 8 - offset, cx + 8, cy - 2 - offset], fill=color, width=3)  # right eye
    draw.arc([cx - 10, cy + 5 - offset, cx + 10, cy + 20 - offset], start=0, end=180, fill=color, width=3)  # smile


def generate_frames():
    """Generate all frames for the animation."""
    os.makedirs(FRAMES_DIR, exist_ok=True)

    colors = ["red", "blue", "green", "orange", "purple"]
    messages = [
        "Why did the chicken cross the road?",
        "To get to the other side!",
        "Ba dum tss! 🥁",
        "I'm a stick figure comedian.",
        "This video was made with Python! 🐍",
    ]

    for i in range(TOTAL_FRAMES):
        img = Image.new("RGB", (WIDTH, HEIGHT), "white")
        draw = ImageDraw.Draw(img)

        # Moving stick figure
        progress = i / TOTAL_FRAMES
        cx = int(100 + progress * (WIDTH - 200))
        cy = HEIGHT // 2
        offset = int(20 * __import__("math").sin(i * 0.5))  # bouncing effect
        color = colors[i % len(colors)]

        draw_stick_figure(draw, cx, cy, offset, color)

        # Funny message
        msg_idx = min(i // (TOTAL_FRAMES // len(messages)), len(messages) - 1)
        msg = messages[msg_idx]
        font = get_font(32, bold=True)
        bbox = draw.textbbox((0, 0), msg, font=font)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        draw.text(((WIDTH - tw) // 2, 50), msg, fill="black", font=font)

        # Frame number / progress
        small_font = get_font(20)
        draw.text((10, HEIGHT - 30), f"Frame {i+1}/{TOTAL_FRAMES}", fill="gray", font=small_font)

        frame_path = os.path.join(FRAMES_DIR, f"frame_{i:04d}.png")
        img.save(frame_path)

    print(f"Generated {TOTAL_FRAMES} frames in {FRAMES_DIR}")


def create_video_with_ffmpeg():
    """Create video from frames using ffmpeg."""
    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", os.path.join(FRAMES_DIR, "frame_%04d.png"),
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "18",
        OUTPUT_PATH,
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print("ffmpeg error:", result.stderr)
        return False
    print(f"Video created: {OUTPUT_PATH}")
    return True


def create_video_with_moviepy():
    """Create video using moviepy."""
    clips = []
    for i in range(TOTAL_FRAMES):
        frame_path = os.path.join(FRAMES_DIR, f"frame_{i:04d}.png")
        clip = ImageClip(frame_path).set_duration(1 / FPS)
        clips.append(clip)

    final = concatenate_videoclips(clips, method="compose")
    final.write_videofile(OUTPUT_PATH, fps=FPS, codec="libx264", audio=False, verbose=False, logger=None)
    print(f"Video created: {OUTPUT_PATH}")


def main():
    print("Creating funny animated video...")
    generate_frames()

    # Check if ffmpeg is available
    ffmpeg_available = subprocess.run(["which", "ffmpeg"], capture_output=True).returncode == 0

    if ffmpeg_available:
        create_video_with_ffmpeg()
    elif HAS_MOVIEPY:
        create_video_with_moviepy()
    else:
        print("Neither ffmpeg nor moviepy is available.")
        print("Frames are saved in", FRAMES_DIR)
        print("You can convert them to a video manually with ffmpeg.")
        sys.exit(1)

    # Cleanup frames
    import shutil
    shutil.rmtree(FRAMES_DIR, ignore_errors=True)
    print("Done! Funny video ready.")


if __name__ == "__main__":
    main()