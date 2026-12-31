# Inside Lumify · Reel 01

`assets/inside-lumify.mp4` is the 2:30 1080p24 SDR cut. Its poster is `assets/inside-lumify.jpg`. In `app.js`, entering Reel selects 01 and waits for Play. Animation keeps its HDR/SDR versions in 02. The five Vimeo entries follow. Keep unfinished VFX and Feature Film entries out of the list. Update the initial count and script version in `index.html` if the lineup changes.

## Edit map

| Start | Chapter | Keep |
| --- | --- | --- |
| 0:00 | Inside Lumify | Match the poster with the final moonlit workshop fading behind the left title |
| 0:03 | The Workshop | Give the daylight-to-moonlight transition 2.75 seconds from 0:14.25. Hold the final lens view for two seconds |
| 0:25.5 | World View | Aligned entrance and corrected platform. Hold camera 04 and 05 prompts for 36 extra frames each |
| 0:46 | Cinematic Continuity | Multi Shot setup, then full quartet from 0:49.5 |
| 1:08 | Sparks | Match the selected board and color preview. Hold Look, No Paws! for 2.5 seconds. Beulah starts at 1:19 |
| 1:37 | Living Layers | Layer Extraction title, restage the birds, keep the reflection still |
| 1:50 | Light in Motion | Eclipse and white stag relighting |
| 2:01 | Creative Direction | Cake icing comparison and catch |
| 2:09 | Intelligent Art Direction | Hermes direction, four synchronized reveals at 2:12.5, then individual wipes for 01, 09, 12 and 16. End with the sisters |
| 2:26.5 | Credit | End at 2:30. Ultramarine stays in the interactive portfolio |

The interactive version lives in `portfolio/`. Preserve its independent pacing. The video uses the expanded workspaces with navigation hidden and plays each finished film once. Sparks previews six boards while the production tool supports four. Beulah uses the revised Kling opening and spinning propeller, with the raspy laugh receding into shot six. Keep barks and flyby wisps out. Local stems are in `artifacts/local-only/beulah/Beulah-Audio.zip`.

## Rebuild and review

Keep the ignored original score `artifacts/local-only/inside-reel/Take-Flight.wav` with the project backup. The site needs only the MP4 and poster. Take Flight fades to silence 1.5 seconds into the quartet and 1.1 seconds into Beulah, then returns over 0.95 seconds after each film. The ending uses the score’s final four bars. The seven-chapter cut and poster are archived beside the score as `Inside-Lumify-7-chapters.mp4` and `Inside-Lumify-7-chapters.jpg`. `finish.py` reads both embedded mixes from `portfolio/media/`. For audio changes alone, reuse `picture.mp4` and run the mix and mux functions.

Start `python3 scripts/preview_server.py` at the repository root. In a second terminal use Chrome, Node with Playwright, Python with Pillow and NumPy, and FFmpeg with libx264. Run from a work directory two levels below the root.

```sh
mkdir -p tmp/reel-v2
cd tmp/reel-v2
S=../../scripts/inside-reel
node "$S/capture.cjs" 0 2
node "$S/capture.cjs" 2 4
node "$S/capture.cjs" 4 0
python3 "$S/build.py"
python3 "$S/finish.py"
node "$S/check.cjs"
```

The poster and three-second opening card share `scripts/inside-reel/workshop.png`, a cinematic interpretation with fine film grain. Cool window light wraps around the painter’s face and near arm, and amber candlelight catches the back of his cloak. The build adds the original typography separately. To capture the original scene for reference, run `node "$S/capture.cjs" title`. This saves the live Workshop at 63 seconds as `moonlight.png`.

Reuse the cap0, cap2 and cap4 folders to skip capture. Check chapter timing in `build.py` and the film cues in `finish.py` after changes to the live tour. Refresh both media versions in `app.js` and the script version in `index.html` after a new export. Verify the picture, sound transitions and end stop at `/index.html#reel` before publishing. Keep the MP4 below 100 MiB.
