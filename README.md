# Luxor skills

Try Luxor CI alongside GitHub Actions, tune an existing pipeline or run parallel sandbox experiments. This private pilot requires repository access. Review the skill and scripts before installing.

## Install in your project

```sh
npx skills add celest1al/luxor-skills-pilot --skill luxor-ci-migrate -a codex -a claude-code
```

Select the agents you use. Substitute another skill name below to install it. If your Git client cannot clone the private repository via HTTPS, clone it with your authenticated GitHub CLI and pass its absolute local path to `npx skills add`.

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

Run `python3 -m unittest discover -v` for local tests. Both CI workflows run on pushes to this pilot. Remove the Luxor workflow to end the shadow trial here.

## Live benchmarks

[See six paired trials, trace timings and costs](bench/RESULTS.md). The language benchmarks, fixed shard and fork experiment, and automatic planner are manual workflows. The small pilot test still runs on push. For a fresh test of the planner, run the automatic workflow twice on the same branch so its first run can supply history.

[Large CI benchmark](bench/large/RESULTS.md) runs Zap, Zod and four Django suites. Use the manual Large CI workflows to repeat it.
