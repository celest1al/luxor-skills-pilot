set -euo pipefail
npm ci --prefix ci --ignore-scripts --no-audit --no-fund
mkdir -p dist/site
cp -R docs/assets docs/index.html dist/site/
ci/node_modules/.bin/esbuild docs/app.js --bundle --minify --format=esm --outfile=dist/site/app.js
ci/node_modules/.bin/esbuild docs/style.css --minify --outfile=dist/site/style.css
npm pack --ignore-scripts --pack-destination dist
(cd dist && find site -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > SHA256SUMS && sha256sum *.tgz >> SHA256SUMS && sha256sum SHA256SUMS)
