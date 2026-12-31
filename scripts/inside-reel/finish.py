import subprocess as sp
import wave

import numpy as np
from build import assets, edit, films, media, root


def ff(*args):
    sp.run(["ffmpeg", "-loglevel", "error", "-y", *map(str, args)], check=True)


# Extend Take Flight by one eight-bar phrase during the Workshop.
extension = 16
runtime = 150 + extension
# Film start, music fade lead and overlap, embedded mix gain in dB.
cues = {2: (49.5 + extension, 0.55, 1.5, 0), 3: (79 + extension, 1.1, 1.1, -1.6)}


def mix():
    score = root / "artifacts/local-only/inside-reel/Take-Flight.wav"
    with wave.open(str(score)) as wav:
        assert (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) == (
            48000,
            2,
            2,
        )
        samples = (
            np.frombuffer(wav.readframes(wav.getnframes()), "<i2")
            .reshape(-1, 2)
            .astype("float32")
            / 32768
        )
    smooth = lambda x: 0.5 - 0.5 * np.cos(np.pi * np.clip(x, 0, 1))
    rate = 48000
    clock = np.arange(runtime * rate) / rate

    def splice(track, at, source):
        # Blend a half-second around matching beats in the existing score.
        count = rate // 2
        a = round(at * rate) - count // 2
        b = round(source * rate) - count // 2
        fade = smooth(np.arange(count) / count)[:, None]
        blend = track[a : a + count] * (1 - fade) + track[b : b + count] * fade
        return np.concatenate(
            (track[:a], blend.astype(track.dtype), track[b + count :])
        )

    # Repeat the phrase before the crescendo, then land the last four bars on the credit.
    samples = splice(samples, 28.7, 28.7 - extension)
    samples = splice(samples, runtime - 8, len(samples) / rate - 8)
    assert len(samples) == len(clock)
    gain = smooth(clock / 0.015) * smooth((runtime - clock) / 1.3)
    # Leave the crescendo intact. Let its quiet plucks trail over the first notes.
    # Start earlier on the busier Sparks groove to keep the plane and flock clear.
    for i, (start, lead, tail, _) in cues.items():
        end = start + films[i][1]
        gain *= 1 - smooth((clock - start + lead) / (lead + tail)) * smooth(
            (end + 0.95 - clock) / 0.95
        )
    # Lift the quieter second movement while the quartet has the foreground.
    gain *= 1.02 + 0.15 * smooth((clock - 55 - extension) / 10)
    samples *= gain[:, None]
    for i, (start, _, _, db) in cues.items():
        src, duration = films[i]
        raw = sp.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                str(media / src),
                "-vn",
                "-ac",
                "2",
                "-ar",
                "48000",
                "-f",
                "f32le",
                "-",
            ]
        )
        segment = np.frombuffer(raw, "<f4").reshape(-1, 2)[: int(duration * 48000)]
        begin = int(start * 48000)
        t = np.arange(len(segment)) / 48000
        samples[begin : begin + len(segment)] += (
            segment
            * (smooth(t / 0.015) * smooth((duration - t) / 0.075) * 10 ** (db / 20))[
                :, None
            ]
        )
    peak = np.max(abs(samples))
    print("peak", peak, flush=True)
    samples *= min(1, 0.89 / peak)
    samples.astype("<f4").tofile("mix.raw")
    ff(
        "-f",
        "f32le",
        "-ar",
        48000,
        "-ac",
        2,
        "-i",
        "mix.raw",
        "-c:a",
        "aac",
        "-b:a",
        "224k",
        "mix.m4a",
    )


def encode():
    inputs = []
    filters = []
    total = 0

    def part(path, dur, fx=""):
        nonlocal total
        j = len(filters)
        if str(path).endswith(".png"):
            inputs.extend(["-loop", "1", "-framerate", "24"])
        inputs.extend(["-t", dur, "-i", path])
        filters.append(f"[{j}:v]{fx}format=yuv420p,setsar=1,setpts=PTS-STARTPTS[v{j}]")
        total += dur

    part(
        "start.png",
        3,
        "scale=3840:2160:out_color_matrix=bt709,zoompan=z=1+0.032*on/96:x=iw/2-iw/zoom/2:y=ih/2-ih/zoom/2:d=1:fps=24:s=1920x1080,fade=out:st=2.7:d=0.3,",
    )
    for i in range(len(edit)):
        dur = sum(row[2] for row in edit[i])
        part(f"u{i}.mp4", dur)
        if i in films:
            src, length = films[i]
            assert total == cues[i][0], "Update mix cues for new timing"
            print(src, total, flush=True)
            part(
                media / src,
                length,
                f"pad=1920:1080:0:(oh-ih)/2,fade=in:d=0.17,fade=out:st={length - 0.25}:d=0.25,",
            )
    part(
        "end.png",
        3.5,
        "scale=1920:1080:out_color_matrix=bt709,fade=in:d=0.55,fade=out:st=2.8:d=0.7,",
    )
    assert total == runtime
    n = len(filters)
    filters.append(
        "".join(f"[v{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[video]"
    )
    params = [
        *inputs,
        "-filter_complex",
        ";".join(filters),
        "-map",
        "[video]",
        "-r",
        24,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        16,
        "-maxrate",
        "4900k",
        "-bufsize",
        "12000k",
        "-g",
        48,
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
    ]
    ff(*params, "picture.mp4")


def mux():
    ff(
        "-i",
        "picture.mp4",
        "-i",
        "mix.m4a",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        "-metadata",
        "title=Inside Lumify",
        "-metadata",
        "artist=Ronnie Cleland",
        assets / "inside-lumify.mp4",
    )


if __name__ == "__main__":
    mix()
    encode()
    mux()
