"""Compare two successful single-job checks from one GitHub commit."""
import argparse
import json
import math
import sys
from datetime import datetime
from decimal import Decimal, InvalidOperation


def price(value):
    try:
        return Decimal(value)
    except InvalidOperation as exc:
        raise argparse.ArgumentTypeError("Expected a decimal price") from exc


def compare(data, job, github_rate=None, luxor_rate=None):
    checks = data["check_runs"]
    if data["total_count"] != len(checks):
        raise ValueError("Incomplete check list")
    pair = []
    for app in ("github-actions", "luxor-runner"):
        matches = [c for c in checks if c["app"]["slug"] == app]
        if app == "luxor-runner":
            summary = [c for c in matches if c["name"] == "Luxor CI"]
            if len(summary) != 1 or summary[0]["conclusion"] != "success":
                raise ValueError("Missing or unsuccessful Luxor CI summary")
            matches.remove(summary[0])
        if len(matches) != 1 or matches[0]["name"] != job or matches[0]["conclusion"] != "success":
            raise ValueError(f"Need one successful {job} job on {app}")
        pair.append(matches[0])
    sha = pair[0]["head_sha"]
    if not sha or any(c["head_sha"] != sha for c in pair + summary):
        raise ValueError("Mismatched commits")
    result = {"sha": sha, "job": job}
    costs = []
    for key, check, rate in zip(("github", "luxor"), pair, (github_rate, luxor_rate)):
        if not all(isinstance(check.get(k), str) for k in ("started_at", "completed_at")):
            raise ValueError("Missing job timestamps")
        start, end = (datetime.fromisoformat(check[k].replace("Z", "+00:00"))
                      for k in ("started_at", "completed_at"))
        seconds = (end - start).total_seconds()
        if seconds <= 0:
            raise ValueError("Need positive job durations")
        result[key] = {"seconds": seconds, "url": check["details_url"], "estimated_usd": None}
        if rate is not None:
            if not rate.is_finite() or rate < 0:
                raise ValueError("Invalid price")
            minutes = (Decimal(math.ceil(seconds / 60)) if key == "github"
                       else Decimal(math.ceil(seconds)) / 60)
            costs.append(minutes * rate)
            result[key]["estimated_usd"] = round(float(costs[-1]), 8)
    result["luxor_minus_github_seconds"] = result["luxor"]["seconds"] - result["github"]["seconds"]
    result["estimated_delta_usd"] = round(float(costs[1] - costs[0]), 8) if len(costs) == 2 else None
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("job")
    parser.add_argument("--github-usd-per-minute", type=price)
    parser.add_argument("--luxor-usd-per-minute", type=price)
    args = parser.parse_args()
    try:
        print(json.dumps(compare(json.load(sys.stdin), args.job, args.github_usd_per_minute,
                                 args.luxor_usd_per_minute), indent=2))
    except (KeyError, TypeError, ValueError) as exc:
        parser.error(str(exc))
