"""Collect the seven named checks from a single push of the pilot."""
import csv
import json
import subprocess
import sys
from datetime import datetime

JOBS = ("zap", "zod", "django-orm", "django-web", "django-forms", "django-core", "totals")
APPS = ("github-actions", "luxor-runner")


def collect(ref):
    sha = subprocess.check_output(["git", "rev-parse", "--verify", ref + "^{commit}"], text=True).strip()
    endpoint = f"repos/celest1al/luxor-skills-pilot/commits/{sha}/check-runs?per_page=100&filter=all"
    data = json.loads(subprocess.check_output(["gh", "api", endpoint]))
    if data["total_count"] != len(data["check_runs"]):
        raise ValueError("Incomplete check list")
    for app in APPS:
        for name in JOBS:
            matches = [c for c in data["check_runs"] if c["app"]["slug"] == app and c["name"] == name]
            if len(matches) != 1:
                raise ValueError(f"{ref}: expected one {name} check for {app}")
            check = matches[0]
            if check["head_sha"] != sha or check["status"] != "completed":
                raise ValueError(f"{ref}: mismatched or unfinished check")
            seconds = ""
            if check["conclusion"] != "skipped":
                start, end = (datetime.fromisoformat(check[k].replace("Z", "+00:00"))
                              for k in ("started_at", "completed_at"))
                seconds = int((end - start).total_seconds())
            yield [sha, app, name, check["conclusion"], check["started_at"],
                   check["completed_at"], seconds, check["details_url"]]


if __name__ == "__main__":
    rows = [row for ref in sys.argv[1:] for row in collect(ref)]
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["sha", "app", "job", "result", "start", "end", "check_seconds", "url"])
    writer.writerows(rows)
