# Compare runs

1. Match the repository, commit SHA and event. Check both logs for the same tools, test IDs, skips and artifacts. Report failures or differences before comparing speed.
2. Use the helper only for one successful job per provider with the same check name. For other cases, match jobs manually. Never drop extra checks to force a match.

Run from the target repository. For a one-time download or another install location, use the actual path to `scripts/compare.py` inside the skill directory. Replace `test` with the check name. This example uses the current commit. For older runs, replace `$(git rev-parse HEAD)` with their full SHA.

```sh
repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
sha=$(git rev-parse HEAD)
gh api "repos/$repo/commits/$sha/check-runs?filter=all&per_page=100" |
  python3 .agents/skills/luxor-ci-migrate/scripts/compare.py test
```

A negative delta means Luxor used less time or money. Unknown prices stay unknown.

- **Time:** Compare push to last completion. Separate queue, startup and test time when measured. Check timestamps can include dependency waits. For repeated runs, group by runner size and cache state. Give sample count, median, range and failures.
- **Cost:** Verify [GitHub](https://docs.github.com/en/billing/reference/actions-runner-pricing) and [Luxor](https://luxor.ai/pricing) rates. For whole-minute GitHub and per-second Luxor pricing, append `--github-usd-per-minute` and `--luxor-usd-per-minute`, each followed by the full runner rate. Multiply per-core prices by core count. Label script results as estimates. For multiple jobs, use metered time, round each attempt separately and include retries and fork children. Exclude summary checks.
- **Decision:** Link both runs. State whether tests match and what to try next. One pair cannot establish typical savings. Check schedules, permissions, required checks and deployment ownership before any cutover.
