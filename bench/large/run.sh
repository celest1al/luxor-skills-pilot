#!/usr/bin/env bash
set -euo pipefail
export CI=true
case "$1" in
  django)
    repo=django/django
    rev=47fe39af56ecd0ad73b9c7562511015e96b91b80
    digest=c5d999d1f226a8cb2f93974a9940de77f77d9927ecb57d0de21adb6b654680db
    ;;
  zap)
    repo=uber-go/zap
    rev=fcf8ee58669e358bbd6460bef5c2ee7a53c0803a
    digest=17b648af57fc0e608f22731d78b7754586373e659b185b557badf91224e57f29
    ;;
  zod)
    repo=colinhacks/zod
    rev=e30870369d5b8f31ff4d0130d4439fd997deb523
    digest=34d6943168210fba885b7206d47e7fc032d595e21a26ea56c8b7e8df9fa53465
    ;;
  *) exit 2 ;;
esac
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
curl --retry 2 --max-time 90 -fsSL "https://codeload.github.com/$repo/tar.gz/$rev" -o source.tgz
echo "$digest  source.tgz" | sha256sum -c -
mkdir "$1"
tar xzf source.tgz --strip-components=1 -C "$1"
cd "$1"
case "$1" in
  django)
    python --version
    python -m pip install --disable-pip-version-check --no-cache-dir asgiref==3.9.1 sqlparse==0.5.3 tzdata==2025.2 pillow==11.3.0 PyYAML==6.0.2 Jinja2==3.1.6 MarkupSafe==3.0.2
    export PYTHONPATH="$PWD"
    workers=1
    if [[ "$2" == core || "$2" == web ]]; then
      workers=4
    fi
    case "$2" in
      orm) set -- aggregation aggregation_regress annotations queries expressions expressions_case expressions_window db_functions lookup prefetch_related select_related select_related_regress queryset_pickle bulk_create constraints composite_pk indexes transactions transaction_hooks ;;
      web) set -- admin_views admin_widgets admin_inlines admin_filters admin_checks admin_changelist admin_utils admin_registration auth_tests contenttypes_tests sessions_tests messages_tests csrf_tests test_client test_client_regress generic_views requests_tests responses ;;
      forms) set -- forms_tests model_forms model_formsets model_formsets_regress model_fields model_meta model_options model_inheritance model_regress validation validators inline_formsets many_to_many many_to_one one_to_one ;;
      core) set -- template_tests template_loader template_backends utils_tests urlpatterns_reverse urlpatterns serializers i18n timezones cache middleware httpwrappers files file_uploads file_storage staticfiles_tests shortcuts pagination signing ;;
      *) exit 2 ;;
    esac
    python tests/runtests.py --settings=test_sqlite --parallel="$workers" --verbosity=0 "$@" 2>&1 | tee result.log
    count=$(awk '/^Ran [0-9]+ tests in/{print $2}' result.log | tail -1)
    ;;
  zap)
    go version
    export GOCACHE="$work/.build-cache"
    go mod download
    go mod verify
    go build ./...
    go vet ./...
    go test -json -count=1 -race -coverprofile=coverage.out ./... > tests.json || {
      python3 - <<'PYTHON'
import json
from collections import defaultdict, deque

logs = defaultdict(lambda: deque(maxlen=18))
with open("tests.json") as stream:
    for line in stream:
        event = json.loads(line)
        key = (event.get("Package"), event.get("Test"))
        if "Output" in event:
            logs[key].append(event["Output"][:500])
        if event["Action"] in ("fail", "build-fail"):
            print(key, "".join(logs[key]))
PYTHON
      exit 1
    }
    go tool cover -func=coverage.out | tail -1
    count=$(python3 -c 'import json; print(sum(1 for line in open("tests.json") if (row:=json.loads(line))["Action"]=="pass" and "Test" in row))')
    ;;
  zod)
    node --version
    sed -i 's@https://registry.yarnpkg.com/@https://registry.npmjs.org/@g' yarn.lock
    npx --yes yarn@1.22.22 install --ignore-scripts --frozen-lockfile --non-interactive
    npm run build:cjs
    node_modules/.bin/jest --config configs/ts-jest.config.json --maxWorkers=2 --ci --json --outputFile=tests.json
    count=$(node -p 'require("./tests.json").numPassedTests')
    ;;
esac
echo "Reported tests: $count"
test "$count" -gt 0
echo "count=$count" >> "$GITHUB_OUTPUT"
