#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
work=artifacts/local-only/atelier
out=portfolio/media/atelier
export NODE_PATH="$PWD/$work/tools/node_modules"
"$NODE_PATH/.bin/esbuild" scripts/atelier/viewer.js --format=esm --bundle --minify --outfile="$out/viewer.js"
cp "$NODE_PATH/three/LICENSE" "$out/three-LICENSE.txt"
"$NODE_PATH/.bin/gltfpack" -i "$work/original.glb" -o "$work/proxy.glb" -si 0.12
node scripts/atelier/textures.cjs "$work/proxy.glb" "$out/artist.glb"
