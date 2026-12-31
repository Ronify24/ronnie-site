import json
import subprocess as sp
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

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
    # Keep the typography above the film grain on both the poster and frame one.
    im = bg() if end else Image.open(Path(__file__).with_name("workshop.png"))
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
        im.save(assets / "inside-lumify.jpg", quality=95, optimize=True)


def data(g):
    d = f"cap{g}/"
    times = np.loadtxt(d + "log")[:, 1]
    starts = {}
    for row in json.loads(Path(d + "times").read_text()):
        starts.setdefault(row[1], row[0])
    return d, times, starts


labels = [
    "Canvas Edit   /   The Workshop",
    "World View   /   Spatial Camera",
    "Multi Shot   /   Cinematic Continuity",
    "Sparks   /   Story to Film",
    "LumiLayers   /   Layer Extraction",
    "Living LookDev   /   Light in Motion",
    "Director Pass   /   Creative Direction",
    "Hermes   /   Intelligent Art Direction",
]
# Source seconds in each workspace, then length on screen.
edit = [
    # Crop, painter, separate, glaze, moonlight, turn and lens finish.
    [
        (0.16, 6.92, 5),
        (11.96, 14.89, 3.5),
        (17.65, 23.89, 4.5),
        # Let the viewer locate the jug, see the new glaze and pull back out.
        (24.08, 26, 1.25),
        (27.64, 31.52, 2.75),
        (31.53, 32.97, 1),
        (35.46, 37.84, 2),
        (37.85, 39.16, 3),
        (39.17, 40.89, 2),
        # Follow the complete turn and let the selection clear before Lens Finish.
        (47.12, 54.87, 6.5),
        (57.8, 60.3, 2.25),
        (60.31, 61.83, 1.75),
        (61.84, 63.86, 3),
    ],
    # The tour enters World View directly from Canvas Edit. Allow 36 extra
    # frames on each of the two settled Prompt HUDs.
    [
        (0.55, 4.03, 2),
        (4.04, 16.4, 7.5),
        (16.41, 18.54, 1.5),
        (18.54, 18.54, 1.5),
        (18.6, 23.97, 3.875),
        (23.97, 23.97, 1.5),
        (24.03, 27.6, 2.625),
    ],
    [(0.5, 3.94, 3.5)],
    # Cut directly to decoded color previews. Keep shot 05 up for 2.5 seconds.
    [(0.55, 10.94, 6.5), (11.12, 13.94, 2), (14.12, 16.94, 2.5)],
    [(0.52, 3.96, 1.75), (4.1, 8.8, 3), (10.5, 14.6, 2), (14.65, 23.57, 6.25)],
    [(0.52, 12.38, 5.5), (12.55, 23.29, 5.5)],
    [(0.55, 4.4, 2.5), (8.53, 16.24, 5.5)],
    # Direction, synchronized four-up comparison, then 01, 09, 12 and 16.
    [
        (0.52, 5.89, 3.5),
        (6.29, 11.91, 4.5),
        (12.32, 14.94, 2.25),
        (15.24, 17.94, 2.25),
        (18.24, 20.94, 2.25),
        (21.24, 23.91, 2.75),
    ],
]
films = {
    2: ("jazz-swing.mp4", 18.5),
    3: ("beulah/flight.mp4", 18),
}


def render(i):
    d, t, s = data(0 if i < 2 else 2 if i < 4 else 4)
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
    # Canvas Edit fills the full height. Leave its step buttons above the caption.
    framing = "w=1824:h=1026:" if i == 0 else ""
    filt = f"[0:v]scale={framing}in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,pad=1920:1080:(ow-iw)/2:0:color=0x040e13[v];[1:v]format=rgba,fade=in:d=0.25:alpha=1,fade=out:st={min(3.55, dur - 0.52)}:d=0.45:alpha=1[o];[v][o]overlay=shortest=1,fade=in:d=0.22,fade=out:st={dur - 0.2}:d=0.2"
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
