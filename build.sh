set -e
command -v lake >/dev/null || { curl -sSfL https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y --default-toolchain none; export PATH="$HOME/.elan/bin:$PATH"; }
lake build
mkdir -p public bin
cp -f --remove-destination .lake/build/bin/swarm bin/swarm
./bin/swarm --html > public/index.html
cp node_modules/@fontsource-variable/anybody/files/anybody-latin-wdth-normal.woff2 public/a.woff2
cp node_modules/@fontsource-variable/martian-mono/files/martian-mono-latin-wght-normal.woff2 public/m.woff2
cp web/floor.js public/floor.js
cp node_modules/three/build/three.module.min.js public/three.js
