# Inside Lumify · Reel 01

`assets/inside-lumify.mp4` is the 2:30 1080p24 SDR cut. Its poster is `assets/inside-lumify.jpg`. In `app.js`, entering Reel selects 01 and waits for Play. Animation keeps its HDR/SDR versions in 02. The five Vimeo entries follow. Keep unfinished VFX and Feature Film entries out of the list. Update the initial count and script version in `index.html` if the lineup changes.

## Edit map

| Start | Chapter | Keep |
| --- | --- | --- |
| 0:00 | Inside Lumify | Soft blue light, Ronnie Cleland and Artist & Platform Architect |
| 0:04 | World View | Aligned entrance and corrected platform. Hold camera 04 and 05 prompts for 36 extra frames each |
| 0:27 | LumiLayers | Layer Extraction title, restage the birds, keep the reflection still |
| 0:45 | Cinematic Continuity | Full quartet from 0:49.5 |
| 1:08 | Director Pass | Cake icing comparison and catch |
| 1:20 | Living LookDev | Eclipse and light direction |
| 1:34 | Sparks | Match the selected board and color preview. Hold Look, No Paws! for 2.5 seconds. Beulah starts at 1:45 |
| 2:03 | Hermes | Full wipes for 01, 12 and 16. End with the sisters |
| 2:26.5 | Credit | End at 2:30. Ultramarine stays in the interactive portfolio |

The interactive version lives in `portfolio/`. Preserve its independent pacing. The video uses the expanded workspaces with navigation hidden and plays each finished film once. Sparks previews six boards while the production tool supports four. Beulah uses the revised Kling opening and spinning propeller, with the raspy laugh receding into shot six. Keep barks and flyby wisps out. Local stems are in `artifacts/local-only/beulah/Beulah-Audio.zip`.

## Rebuild and review

Keep the ignored original score `artifacts/local-only/inside-reel/Take-Flight.wav` with the project backup. The site needs only the MP4 and poster. Take Flight fades to silence 1.5 seconds into the quartet and 1.1 seconds into Beulah, then returns over 0.95 seconds after each film. The ending uses the score’s final four bars. The previous cut is archived locally as `Inside-Lumify-Take-Flight-3min.mp4`. `finish.py` reads both embedded mixes from `portfolio/media/`. For audio changes alone, reuse `picture.mp4` and run the mix and mux functions.

Start `python3 scripts/preview_server.py` at the repository root. In a second terminal use Chrome, Node with Playwright, Python with Pillow and NumPy, and FFmpeg with libx264. Run from a work directory two levels below the root.

```sh
mkdir -p tmp/inside-reel
cd tmp/inside-reel
S=../../scripts/inside-reel
node "$S/capture.cjs" 0 4
node "$S/capture.cjs" 4 0
python3 "$S/build.py"
python3 "$S/finish.py"
node "$S/check.cjs"
```

Reuse existing cap0 and cap4 folders to skip capture. Check chapter timing in `build.py` after changes to the live tour. Verify the picture, sound transitions and end stop at `/index.html#reel` before publishing. Keep the MP4 below 100 MiB.
