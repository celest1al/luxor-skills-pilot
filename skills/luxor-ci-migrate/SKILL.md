---
name: luxor-ci-migrate
description: Assess a GitHub Actions repository for Luxor CI, prepare a reversible shadow workflow and compare performance and cost for equivalent runs. Use for migration or trial requests, including read-only feasibility reviews.
---

# Shadow a workflow on Luxor CI

Start with the user's requested scope. For assessment only, stop after the dry run and return a proposed diff or plan. For other providers, map the trigger, environment and commands explicitly. The automatic importer reads GitHub Actions only.

## Before the first push

1. Inspect the working tree, existing workflows in both providers, repository instructions, required checks and action dependencies. Identify one deterministic Linux test job. Trace local actions, scripts and reusable workflows for side effects. Exclude deploys, publishing, migrations against shared data, writes to shared caches, privileged tokens, OIDC and untrusted code with secrets. Inspect every original workflow triggered by the trial ref too. A push can still publish from GitHub even if the shadow omits that job. Use a safe ref or an isolated repository if needed. Isolate services and artifacts. Stop if equivalent safe execution is unclear.
2. Check `luxor --version`, `luxor status`, `luxor ci migrate --help` and GitHub access. Never print key material or import secrets automatically. Verify the intended workspace and account in Luxor → Runners → Settings, its Luxor CI switch and the production Luxor Runner app's repository selection in GitHub. Keep unrelated access intact. Obtain authorization for access changes or paid runs if missing.
3. Run `luxor ci migrate --dry-run`. List skipped workflows, unsupported OS or architecture and runner size changes. For a single trial, copy only the chosen workflow into a temporary directory under `.github/workflows/`, then use `luxor ci migrate --dir "$tmp" --dry-run` and `luxor ci migrate --dir "$tmp"`. Inspect the result before transferring only the reviewed file. Respect an existing legacy workflow directory. Never overwrite existing work. Preserve GitHub workflows.
4. Use a unique check name if branch protection might be ambiguous. Keep triggers equivalent on the trial ref, restrict the shadow to that ref, minimize permissions and remove all side effects. Print and compare actual compiler and runtime versions in both jobs. Default images can supply different versions. Pin the same tools in both trial workflows for a controlled comparison. Compare commands, dependency versions, service configuration, test selection and expected artifacts. Show the diff. Push only when authorized, following project rules. Keep existing required checks until a separate cutover decision.

## Validate the trial

A push **changing a Luxor workflow** activates the repository. If access came later, check installation and workspace settings, then push a meaningful workflow edit. An unrelated push may leave the dashboard empty. Check both providers at the same SHA and event. A queued check suite alone proves nothing. Link run pages and confirm log output, test counts, failures and artifacts agree.

For one successful job with the same name on both providers, run the bundled Python 3 script from its installed location. Use the exact SHA and check name. Pass only verified full-runner USD rates per minute for GitHub whole-minute and Luxor per-second pricing. Omit unknown prices.

```sh
gh api "repos/$owner/$repo/commits/$sha/check-runs?filter=all&per_page=100" |
  python3 "$skill_dir/scripts/compare.py" "$job" \
    --github-usd-per-minute "$github_rate" --luxor-usd-per-minute "$luxor_rate"
```

Check [GitHub pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing) and [Luxor pricing](https://luxor.ai/pricing). Confirm applicability to the workspace and multiply per-vCPU rates by allocated cores. The script uses check timestamps as a proxy. Providers can start checks at different stages of provisioning. Also compare the elapsed time from the same push to each completion. Treat tool setup downloads separately from test execution. Label estimates, credits, included minutes and invoiced totals separately. Missing billing data is unknown. For multiple jobs, validate each mapping, round each billable attempt separately and sum, including retries and fork children. Exclude aggregate checks.

Report push-to-completion, queue, job time and test time separately where measured. For repeated trials, stratify by cache state and runner size, show paired sample count, median and range, and list failures separately. A single pass proves compatibility only. Give a recommendation and rollback diff removing only the shadow changes. Before retiring originals, verify schedules, required checks, permissions and deployment ownership with the user.
