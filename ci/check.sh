set -euo pipefail
(cd dist && sha256sum -c SHA256SUMS && sha256sum SHA256SUMS)
echo "PHASE npm start"
npm ci --prefix ci --ignore-scripts --no-audit --no-fund
npm install --prefix installed --ignore-scripts --no-audit --no-fund ./dist/*.tgz
echo "PHASE npm done"
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist/site > /tmp/pilot-http.log 2>&1 &
pid=$!
cleanup() {
  kill "$pid" || true
  wait "$pid" || true
  echo "PHASE server stopped"
}
trap cleanup EXIT
curl --retry 5 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:8765/ -o /dev/null
node ci/smoke.mjs
echo "PHASE control exited"
for mode in --close-context --close-context --control; do
  node ci/smoke.mjs "$mode" | sed -u 's/^PASS /REPEAT /'
  echo "PHASE $mode exited"
done
