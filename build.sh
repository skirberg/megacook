set -e
command -v lake >/dev/null || { curl -sSfL https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y --default-toolchain none; export PATH="$HOME/.elan/bin:$PATH"; }
lake build
mkdir -p public bin
cp -f --remove-destination .lake/build/bin/swarm bin/swarm
./bin/swarm --html > public/index.html
cp node_modules/@fontsource-variable/special-gothic/files/special-gothic-latin-wdth-normal.woff2 public/gothic.woff2
cp node_modules/@fontsource/special-gothic-condensed-one/files/special-gothic-condensed-one-latin-400-normal.woff2 public/condensed.woff2
cp node_modules/@fontsource/special-gothic-condensed-one/files/special-gothic-condensed-one-latin-400-normal.woff public/condensed.woff
cp web/vendor/office.glb web/vendor/tile.png web/vendor/share.jpg public/
rm -f public/three.js public/floor.js public/m.woff2 public/chunk-*.js
npx esbuild web/floor.js web/boss.js --bundle --splitting --format=esm --minify --target=es2022 --outdir=public --external:/vision/* --log-level=warning
mkdir -p public/vision && cp web/vendor/selfie.tflite node_modules/@mediapipe/tasks-vision/vision_bundle.mjs node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.* public/vision/
