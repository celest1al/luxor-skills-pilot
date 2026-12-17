set -euo pipefail
mkdir -p .trial
cd .trial
rev=47fe39af56ecd0ad73b9c7562511015e96b91b80
curl --retry 2 --max-time 90 -fsSL "https://codeload.github.com/django/django/tar.gz/$rev" -o src.tar.gz
echo 'c5d999d1f226a8cb2f93974a9940de77f77d9927ecb57d0de21adb6b654680db  src.tar.gz' | sha256sum -c -
tar xzf src.tar.gz --strip-components=1
export PYTHONPATH="$PWD"
cat > tests/pilot_settings.py <<'PY'
from test_sqlite import *
for alias in DATABASES:
    DATABASES[alias] = dict(ENGINE="django.db.backends.postgresql",HOST="127.0.0.1",USER="postgres",NAME="pilot_"+alias)
PY
cat > tests/record.py <<'PY'
import runpy, unittest
for method, status in [("addSuccess","passed"),("addSkip","skipped"),("addExpectedFailure","xfail")]:
    original = getattr(unittest.TextTestResult,method)
    def record(self, test, *args, original=original, status=status):
        print("DJANGO_CASE", status, test.id(), flush=True)
        return original(self, test, *args)
    setattr(unittest.TextTestResult,method,record)
runpy.run_path("tests/runtests.py", run_name="__main__")
PY
python tests/record.py --settings=pilot_settings --parallel=1 --verbosity=0 aggregation annotations queries expressions db_functions lookup prefetch_related select_related bulk_create transactions transaction_hooks test_client generic_views sessions_tests middleware
