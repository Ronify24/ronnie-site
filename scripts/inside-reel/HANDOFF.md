# Inside Lumify · Reel 01

`assets/inside-lumify.mp4` is the 2:46 1080p24 SDR cut. Its poster is `assets/inside-lumify.jpg`. In `app.js`, entering Reel selects 01 and waits for Play. Animation keeps its HDR/SDR versions in 02. The five Vimeo entries follow. Keep unfinished VFX and Feature Film entries out of the list. Update the initial count and script version in `index.html` if the lineup changes.

## Edit map

| Start | Chapter | Keep |
| --- | --- | --- |
| 0:00 | Inside Lumify | Match the poster with the final moonlit workshop fading behind the left title |
| 0:03 | The Workshop | Let each of the seven edits settle. Show the change from day to night at 0:23, turn the painter at 0:28 and show Lens Finish at 0:34.5. Hold the finished room for three seconds from 0:38.5 |
| 0:41.5 | World View | Aligned entrance and corrected platform. Hold camera 04 and 05 prompts for 36 extra frames each |
| 1:02 | Cinematic Continuity | Multi Shot setup, then full quartet from 1:05.5 |
| 1:24 | Sparks | Match the selected board and color preview. Hold Look, No Paws! for 2.5 seconds. Beulah starts at 1:35 |
| 1:53 | Living Layers | Layer Extraction title, restage the birds, keep the reflection still |
| 2:06 | Light in Motion | Eclipse and white stag relighting |
| 2:17 | Creative Direction | Cake icing comparison and catch |
| 2:25 | Intelligent Art Direction | Hermes direction, four synchronized reveals at 2:28.5, then individual wipes for 01, 09, 12 and 16. End with the sisters |
| 2:42.5 | Credit | End at 2:46. Ultramarine stays in the interactive portfolio |

The interactive version lives in `portfolio/`. Preserve its independent pacing. The video uses the expanded workspaces with navigation hidden and plays each finished film once. Sparks previews six boards while the production tool supports four. Beulah uses the revised Kling opening and spinning propeller, with the raspy laugh receding into shot six. Keep barks and flyby wisps out. Local stems are in `artifacts/local-only/beulah/Beulah-Audio.zip`.

## Rebuild and review

Keep the ignored original score `artifacts/local-only/inside-reel/Take-Flight.wav` with the project backup. The site needs only the MP4 and poster. At 0:28.7, Take Flight crossfades to the matching beat at 0:12.7. This adds eight bars for the longer Workshop while preserving the crescendo into the quartet. The score fades to silence 1.5 seconds into the quartet and 1.1 seconds into Beulah, then returns over 0.95 seconds after each film. The ending uses the score’s final four bars. The seven-chapter cut and poster are archived beside the score as `Inside-Lumify-7-chapters.mp4` and `Inside-Lumify-7-chapters.jpg`. `finish.py` reads both embedded mixes from `portfolio/media/`. For audio changes alone, reuse `picture.mp4` and run the mix and mux functions.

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

For the Workshop, use a fresh capture of the live 3D turn and Lens Finish. Check that the face stays sharp in cool window light, the room softens and warm light catches the cloak. The final caption reads “Moonlight catches his face. Candlelight edges his cloak.” Older cap0 recordings predate this lighting. The local `tmp/reel-lens` cache contains the updated Workshop capture only, plus the remaining rendered chapters and approved audio mix.

Check chapter timing in `build.py` and the film cues in `finish.py` after changes to the live tour. Refresh the changed media versions in `app.js` and the script version in `index.html` after a new export. Verify the picture, sound transitions and end stop at `/index.html#reel` before publishing. Keep the MP4 below 100 MiB.
