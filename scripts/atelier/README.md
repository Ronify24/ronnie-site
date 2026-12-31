# The Workshop

Open /portfolio/#from-concept-to-cinema and select The Workshop. The original URL is retained for the skills link. The walkthrough is a silent reconstruction with prepared assets. It makes no generation requests.

## Capture notes

Disable Auto tour, expand the artwork, then scrub or use the chapter buttons. Pausing freezes the sequence. Compare shows the original plate. Each step starts at the times below.

| Time | Action | Source |
| --- | --- | --- |
| 0:00 | Edit → Crop | 16:9 frame, 85% width, top left at 9.6%, 7.6% |
| 0:07 | Prompt | Artist studying the wing, sketchbook at his side |
| 0:15 | Extract Layers | Scale the 78%-of-plate-height layer to 85%, anchored at the feet |
| 0:24 | Material | Original 2720 × 1530 pixels, SVG mask in portfolio/index.html |
| 0:33 | Time of Day | Empty night plate, offscreen moon and candle |
| 0:41 | Foreground → Actions → Generate a 3D mesh | Textured Hunyuan 3D 3.1 Pro |
| 0:47.35–0:52.20 | Rotate Y and Move X | One continuous turn from −178° to 0°, X from 0 to 45 |
| 0:55 | Lens Finish | Vintage Anamorphic at 85%, with window and candle bloom |
| 1:02 | Before lens | Pause and toggle the finish on the same night frame |
| 1:04 | End | Hold the finished room |

The active workspace lives in portfolio/atelier.js and portfolio/atelier.css. The top bar, dock and rail use Lumify icons. Only the demonstrated workflows are interactive. The source assets are in portfolio/media/atelier. Keep the day plate registered with the ceramic mask and leave the paper roll outside the mask. Do not replace the room to change the pot.

## Local masters and rebuild

The ignored artifacts/local-only/atelier directory holds v1 (previous code and media, including sound), v2 (two-pose version before the continuous turn), sources (separate lossless stills), original.glb (full mesh), and tools. Back up this directory with the project. No recapture or generation is needed to rebuild the viewer.

From the repository root, install missing tools if necessary and run the build script.

```sh
npm install --prefix artifacts/local-only/atelier/tools --ignore-scripts --no-audit --no-fund esbuild@0.28.2 three@0.188.0 gltfpack@1.3.0 sharp@0.35.6
sh scripts/atelier/build.sh
```

Scrub to 0:50 to rotate the mesh or move it along the floor. Press play to restore the authored movement.

The renderer loads on entering The Workshop. A single textured mesh appears from the Prompt reveal through Lens Finish. Its source was the isolated artist looking toward the window. The vertex shader in scripts/atelier/viewer.js turns the head and torso and offsets each boot during the pivot. The two floor compensation constants are the turn in radians (178°) and travel in body heights (0.45 × 0.38 × 2/3 ÷ 0.85). Update them if the angle, translation or scale changes. The 3D chapter demonstrates the workflow using the saved model. No second generation is needed.

Browsers without WebGL use the isolated window-facing still with no orbit controls. Reduced motion skips the interpolated turn. The night lighting on the mesh, contact shadow, atmospheric haze and lens treatment are all live composites. The room plates and the master mesh are unchanged.
