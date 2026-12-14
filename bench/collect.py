"""Export paired, successful benchmark checks from the pilot repository."""
import csv
import json
import subprocess
import sys
from datetime import datetime
from urllib.parse import parse_qs, urlsplit

REPO = "celest1al/luxor-skills-pilot"
JOBS = ("go", "python", "typescript")


def export(sha):
    path = f"repos/{REPO}/commits/{sha}/check-runs?filter=all&per_page=100"
    data = json.loads(subprocess.check_output(["gh", "api", path]))
    checks = data["check_runs"]
    if len(checks) != data["total_count"]:
        raise ValueError("Incomplete response")
    for app in ("github-actions", "luxor-runner"):
        group = [c for c in checks if c["app"]["slug"] == app and c["name"] in JOBS]
        if sorted(c["name"] for c in group) != sorted(JOBS):
            raise ValueError(f"Missing or duplicate benchmark jobs on {app}")
        for c in sorted(group, key=lambda c: c["name"]):
            if c["conclusion"] != "success" or not c["head_sha"].startswith(sha):
                raise ValueError(f"Unsuccessful or mismatched check {c['id']}")
            start, end = (datetime.fromisoformat(c[k].replace("Z", "+00:00"))
                          for k in ("started_at", "completed_at"))
            url = urlsplit(c["details_url"])
            job = (parse_qs(url.query)["job"][0] if app == "luxor-runner"
                   else url.path.split("/")[-1])
            yield [c["head_sha"], app, c["name"], c["started_at"], c["completed_at"],
                   int((end - start).total_seconds()), job, c["details_url"]]


if __name__ == "__main__":
    rows = [row for sha in sys.argv[1:] for row in export(sha)]
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["sha", "app", "language", "started", "completed", "seconds", "job", "url"])
    writer.writerows(rows)
