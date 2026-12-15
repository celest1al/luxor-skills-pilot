# Luxor skills

Try Luxor CI alongside GitHub Actions, tune an existing pipeline or run parallel sandbox experiments. Review the skill and scripts before installing.

**[Choose a task](https://celest1al.github.io/luxor-skills-pilot/)** · [Preview a migration](https://celest1al.github.io/luxor-skills-pilot/#migrate) · [Compare runs](https://celest1al.github.io/luxor-skills-pilot/#compare) · [Optimize CI](https://celest1al.github.io/luxor-skills-pilot/#optimize) · [Plan a fork](https://celest1al.github.io/luxor-skills-pilot/#fork)

Choose **Try once**, copy the prompt and paste it into your coding agent in the target project. The agent uses Node.js and npx to download the skill temporarily. Each starter prompt stops at a review. To keep a skill, choose **Install in project**, select your agent and run the displayed command before pasting the prompt.

## Terminal picker

With Node.js 18+ in a clone of this repo, run:

```sh
node cli.mjs list
node cli.mjs prompt migrate
node cli.mjs command optimize claude-code gh
```

This standalone pilot prints prompts or commands. It does not change your project or add a subcommand to the Luxor CLI. See [distribution research](research/distribution.md) for references and proposed app and CLI entry points.

## Install in your project

```sh
npx skills add celest1al/luxor-skills-pilot --skill luxor-ci-migrate -a codex -a claude-code
```

Select the agents you use. Substitute another skill name below to install it. Use `--skill '*'` to install the full catalog. Running Luxor jobs and sandboxes requires access to a Luxor workspace.

## Additional tasks

- [Analyze CI performance](skills/luxor-ci-analyze/SKILL.md) — Find where GitHub Actions spends time.
- [Plan a shadow benchmark](skills/luxor-ci-benchmark/SKILL.md) — Compare identical test workloads.
- [Diagnose a CI failure](skills/luxor-ci-diagnose/SKILL.md) — Separate failures from symptoms.
- [Score a CI workflow](skills/luxor-ci-score/SKILL.md) — Check five workflow safeguards.
- [Estimate CI spend](skills/luxor-ci-cost/SKILL.md) — Account for parallel jobs and retries.
- [Plan a first sandbox](skills/luxor-sandbox-create/SKILL.md) — Prepare a repository smoke test.
- [Reduce sandbox overhead](skills/luxor-sandbox-optimize/SKILL.md) — Measure startup and idle spend.
- [Plan a sandbox migration](skills/luxor-sandbox-migrate/SKILL.md) — Map an existing provider to Luxor.

## Prompts to try

### [Migrate to Luxor CI](skills/luxor-ci-migrate/SKILL.md)

> Assess our test workflow for Luxor CI. Show what will be skipped and prepare a shadow run on a trial branch. Keep GitHub Actions and required checks intact. Exclude deployments. Stop before pushing.

> Compare these two runs of the same commit. Verify the test counts, separate queue time from execution and estimate cost using our runner rates. Explain whether we have enough evidence to switch.

### [Optimize a pipeline](skills/luxor-ci-optimize/SKILL.md)

> Find the slowest path in our last five successful runs. Would splitting pytest across two shards or forking after database setup help more? Propose one reversible experiment and prove every test still runs exactly once.

### [Fork a sandbox](skills/luxor-sandbox-fork/SKILL.md)

> Review my disposable sandbox for safe forking. After approval, try two dependency versions in separate children, compare test results and cost, and clean up the children. Leave the parent alone.

## Pilot evidence

On [the first paired commit](https://github.com/celest1al/luxor-skills-pilot/commit/dcb388f670b56f4368f28375a176e560e80e8c08), both providers passed the same Python compression test. GitHub Actions took 8 seconds and Luxor CI took 6 seconds in the providers' run views. Both job checks took 5 seconds. This tiny test exercises setup and checkout. It cannot establish a general speedup.

The comparison script accepts one job per provider. Reproduce from this checkout with `gh` and Python 3.9+.

```sh
gh api 'repos/celest1al/luxor-skills-pilot/commits/dcb388f670b56f4368f28375a176e560e80e8c08/check-runs?filter=all&per_page=100' |
  python3 skills/luxor-ci-migrate/scripts/compare.py test
```

Run `python3 -m unittest discover -v` and `npm test` for local tests. Both CI workflows run on pushes to this pilot. Remove the Luxor workflow to end the shadow trial here.

## Live benchmarks

[See six paired trials, trace timings and costs](bench/RESULTS.md). The language benchmarks, fixed shard and fork experiment, and automatic planner are manual workflows. The small pilot test still runs on push. For a fresh test of the planner, run the automatic workflow twice on the same branch so its first run can supply history.

[Large CI benchmark](bench/large/RESULTS.md) runs Zap, Zod and four Django suites. Use the manual Large CI workflows to repeat it.

## Registry releases

The native CLI can refresh skills without a CLI release. It verifies [release.json](release.json) against the pilot signing key, caches the signed catalog and checks installed files before replacing them. The [registry](registry.json) includes the source commit, prompts, file contents and SHA-256 digests.

1. Commit the reviewed skill and catalog changes locally. Run `node registry.mjs` once to increment the release number and pin the source revision.
2. Review the registry diff. Run `node sign-registry.mjs` with the pilot SSH signing key configured in Git. It uses the `luxor-skills` namespace. Never commit a private key.
3. Run `npm test`. Commit the registry and signed release together and push both commits. Run `luxor skills check` to verify availability and `luxor skills update` to refresh existing managed installations.
4. Refresh the docs snapshot in `src/lib/skills-registry.json` when publishing documentation. The bundled CLI snapshot is an offline fallback. Changing the trusted signing key requires a CLI update.

The standalone picker follows the pilot branch. Its GitHub CLI and npx installs use those tools’ own update mechanisms.
