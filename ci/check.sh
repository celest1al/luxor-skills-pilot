set -euo pipefail
(cd dist && sha256sum -c SHA256SUMS && sha256sum SHA256SUMS)
npm ci --prefix ci --ignore-scripts --no-audit --no-fund
npm install --prefix installed --ignore-scripts --no-audit --no-fund ./dist/*.tgz
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist/site > /tmp/pilot-http.log 2>&1 &
pid=$!
trap 'kill "$pid" || true' EXIT
curl --retry 5 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:8765/ -o /dev/null
node ci/smoke.mjs
