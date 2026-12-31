# Cinematic Continuity cleanup

The animated performance is the original Seedance cut. The front panel and keyboard use a generated clean plate (`piano.webp`) derived from the opening still. The offline composite tracks the camera and protects the playing hands with color and motion masks. A local highlight adjustment follows the head in the foreground. No runtime effects or generation are required.

## Originals and rollback

Keep `artifacts/local-only/continuity/original/` with the project backup. It contains the untouched videos, workflow captures, stills and the original 84-frame Reel setup (`setup.mp4`, copied from `tmp/reel-lens/u2.mp4`). To roll back, copy the original Reel to `assets/` and the original quartet media to `portfolio/media/`, keeping the workflows subdirectory. The site files before cleanup are also in Git at `e6dd235`. Never feed a finished composite back into this pass.

## Rebuild

Run from the repository root with Node, Sharp, FFmpeg with libx264 and ffprobe. The commands use the existing Atelier installation of Sharp.

```sh
export NODE_PATH="$PWD/artifacts/local-only/atelier/tools/node_modules"
node scripts/continuity/finish.cjs
node scripts/continuity/finish.cjs reel
node scripts/continuity/check.cjs
```

Review the outputs in `artifacts/local-only/continuity/finished/` before copying them into the site. The first command renders the interactive assets. The second targets only the 166-second master at 24 fps with the quartet starting at 65.5 seconds. For a newly timed Reel, use the normal Reel build with the updated portfolio assets and a fresh setup capture. Refresh the media version strings when replacing the exports. Run `node scripts/continuity/check.cjs site` to check the installed copies against these original edits.

Shot 03 (frames 95–147) uses `reply.cjs` to project the wide shot’s walnut panel into the low keyboard angle. The camera is effectively locked. The panel softens toward the far end, and a separate mask adds key spacing below the fingertips. The clarinet and drums at 39–94 and 148–225 are copied directly. The prior wide-only pass is backed up in `artifacts/local-only/continuity/wide-only/` with both videos, the strip and the shot 03 thumbnail.

Inspect the wide at 0, the piano at 103 and 116, the return at 226, the punched-in cue at 300, the encore at 319 and the hand lift at 354. The verifier checks the presentation timestamps, the picture outside the edit, audio packet hashes and decoding.
