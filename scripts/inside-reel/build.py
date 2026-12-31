import json
import subprocess as sp
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

root = Path("../..")
assets = root / "assets"
media = root / "portfolio/media"
white = "#f5fbff"
mint = "#60efdf"


def font(n):
    return ImageFont.truetype(str(root / "portfolio/BarlowCondensed-ExtraBold.ttf"), n)


def typeLine(draw, x, y, words, n, color, track):
    for c in words:
        draw.text((x, y), c, font=font(n), anchor="ls", fill=color)
        x += font(n).getlength(c) + track


def bg():
    y, x = np.mgrid[:1080, :1920]
    v = np.exp(-(((y - 0.84 * x - 110) / (190 + 0.46 * x)) ** 2) - x / 690 - y / 1350)
    return Image.fromarray(
        (np.array([4, 14, 19]) + v[:, :, None] * [22, 69, 115]).astype("uint8")
    )


def slate(end):
    im = bg()
    if not end:
        scene = Image.open(
            "cap0/" + str(abs(data(0)[1] - data(0)[2][0] - 0.94).argmin()) + ".jpg"
        ).crop((119, 43, 1805, 990))
        im.paste(ImageOps.contain(scene, (1140, 760)), (723, 220))
    draw = ImageDraw.Draw(im)
    if end:
        draw.text((960, 509), "RONNIE CLELAND", anchor="mm", font=font(152), fill=white)
        line = "ARTIST & PLATFORM ARCHITECT"
        typeLine(
            draw,
            (1920 - font(43).getlength(line) - 6 * len(line)) / 2,
            649,
            line,
            43,
            mint,
            6,
        )
    else:
        typeLine(draw, 100, 343, "RONNIE CLELAND", 39, mint, 5)
        for j, txt in enumerate(["INSIDE", "LUMIFY"]):
            draw.text(
                (92, 540 + j * 168),
                txt,
                anchor="ls",
                font=font(210),
                fill=[white, mint][j],
            )
        typeLine(draw, 100, 789, "ARTIST & PLATFORM ARCHITECT", 32, white, 2)
    im.save(["start.png", "end.png"][end])
    if not end:
        im.save(assets / "inside-lumify.jpg", quality=93)


def data(g):
    d = f"cap{g}/"
    times = np.loadtxt(d + "log")[:, 1]
    starts = {}
    for row in json.loads(Path(d + "times").read_text()):
        starts.setdefault(row[1], row[0])
    return d, times, starts


labels = [
    "World View   /   Spatial Camera",
    "LumiLayers   /   Layer Extraction",
    "Audio Studio   /   Cinematic Continuity",
    "Director Pass   /   Creative Direction",
    "Living LookDev   /   Light in Motion",
    "Sparks   /   Story to Film",
    "Hermes   /   Intelligent Art Direction",
]
# Source seconds in each workspace, then length on screen
edit = [
    # Keep World View at 23 seconds. Hold each settled Prompt HUD for
    # 36 extra frames and recover the time in setup and earlier moves.
    [
        (0.8, 8.95, 4.5),
        (9.02, 21.35, 7.5),
        (21.41, 23.54, 1.5),
        (23.54, 23.54, 1.5),
        (23.60, 28.97, 3.875),
        (28.97, 28.97, 1.5),
        (29.03, 32.6, 2.625),
    ],
    [(0.52, 23.35, 18)],
    [(0.5, 3.94, 4.5)],
    [(0.55, 4.4, 3), (8.53, 16.24, 9)],
    [(0.52, 12.38, 9), (12.55, 23.29, 5)],
    # Cut directly to decoded color previews. Keep shot 05 up for 2.5 seconds.
    [(0.55, 10.94, 6.5), (11.12, 13.94, 2), (14.12, 16.94, 2.5)],
    [
        (0.52, 4, 2.5),
        (5, 12, 4.5),
        (39.85, 44.69, 5),
        (44.93, 48.15, 3.5),
        (55.26, 58.49, 3.5),
        (58.72, 61.95, 4.5),
    ],
]
films = {
    2: ("jazz-swing.mp4", 18.5),
    5: ("beulah/flight.mp4", 18),
}


def render(i):
    d, t, s = data(0 if i < 4 else 4)
    if t[-1] - s[i] < edit[i][-1][1] - 0.1:
        raise ValueError("Incomplete recording for " + labels[i])
    frames = []
    for a, b, dur in edit[i]:
        for x in np.linspace(a, b, round(dur * 24)):
            # Sparse screencast events stay on screen until the next paint.
            k = np.searchsorted(t, s[i] + x, side="right") - 1
            frames.append(d + str(max(0, k)) + ".jpg")
    # chapter caption in the space vacated by transport
    title = Image.new("RGBA", (1920, 1080))
    draw = ImageDraw.Draw(title)
    for y in range(943, 1080):
        draw.line(
            (0, y, 1920, y), fill=(4, 14, 19, round(245 * min(1, (y - 943) / 85)))
        )
    label = labels[i]
    x = (1920 - font(35).getlength(label) - 115) / 2
    typeLine(draw, x, 1043, "0" + str(i + 1), 34, mint, 3)
    draw.line((x + 72, 1016, x + 72, 1046), fill=mint, width=2)
    draw.text((x + 108, 1043), label, anchor="ls", font=font(35), fill=white)
    title.save(f"title{i}.png")
    dur = len(frames) / 24
    filt = f"[0:v]scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p[v];[1:v]format=rgba,fade=in:d=0.25:alpha=1,fade=out:st={min(3.55, dur - 0.52)}:d=0.45:alpha=1[o];[v][o]overlay=shortest=1,fade=in:d=0.22,fade=out:st={dur - 0.2}:d=0.2"
    p = sp.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            "24",
            "-vcodec",
            "mjpeg",
            "-i",
            "-",
            "-loop",
            "1",
            "-framerate",
            "24",
            "-i",
            f"title{i}.png",
            "-filter_complex",
            filt,
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "14",
            f"u{i}.mp4",
        ],
        stdin=sp.PIPE,
    )
    for f in frames:
        p.stdin.write(Path(f).read_bytes())
    p.stdin.close()
    assert p.wait() == 0
    print(i, dur, flush=True)


if __name__ == "__main__":
    slate(0)
    slate(1)
    for i in map(int, sys.argv[1:]) if sys.argv[1:] else range(len(edit)):
        render(i)
