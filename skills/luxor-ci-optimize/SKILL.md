---
name: luxor-ci-optimize
description: Diagnose slow or expensive Luxor CI pipelines and design a measured experiment with test sharding, duration-based distribution or luxor/fork after shared setup. Use for existing CI jobs, not standalone sandbox sessions.
---

# Optimize a Luxor CI pipeline

Collect recent comparable workflow links. Trace the longest dependency path, separating queue, setup, tests, teardown, retries and cache state. Record elapsed time, summed billable job time and test identities. Ask which constraint matters if lower latency conflicts with higher spend. Recommend one experiment with a rollback and an explicit success criterion. Keep changes on a trial branch within the authorized concurrency and spend.

## Choose a split

- If queueing dominates, adding jobs may make it worse. If one file dominates, file-level distribution cannot divide it. Surface the bottleneck first.
- For independent tests, start with two matrix legs using `strategy.matrix.shard: [0, 1]`. Keep checkout and setup in each leg. Run `luxor test split --help` inside the job first. The default image may lack the CLI and older releases may lack this command. Install a reviewed CLI release before the split or fork. Version 2.27.1 passed the pilot. See [the pilot setup](https://github.com/celest1al/luxor-skills-pilot/blob/e7bfe17/bench/setup-split.sh) when available. Put the binary on PATH or use its absolute path.
- When setup dominates and local state can be cloned safely, replace the shard matrix with a fork after setup. Matrix legs multiply copies. Never duplicate external writers, live external connections, shared database mutations or deploy steps. Use separate service namespaces and artifact names per copy.

For a pytest matrix, replace only the test step, preserving suite filters and working directory.

```yaml
- run: luxor test split --framework pytest --shards 2 --index ${{ matrix.shard }} -- pytest --junitxml=reports/junit.xml
```

The command appends assigned files and skips empty shards. Avoid a second positional suite path that reruns everything. Confirm the discovered set matches the original suite. JUnit XML must be newly written, untracked and inside the job workspace. First runs can use file size. Keep job identity stable to build duration history. Vitest uses `--reporter=junit --outputFile.junit=reports/junit.xml`, Jest needs jest-junit with file attributes, and Go splits packages with `gotestsum --junitfile reports/junit.xml --`. Consider `luxor test plan --framework pytest --target 8m --job tests` for a measured time target once history exists.

For the fork variant, use one top-level fork per job, with a literal 2–16 copies. Called reusable workflows, composite actions and jobs declaring outputs or snapshot are ineligible.

```yaml
- uses: luxor/fork@v1
  with:
    copies: 2
- run: luxor test split --framework pytest --shards "$LUXOR_FORK_COUNT" --index "$LUXOR_FORK_INDEX" -- pytest --junitxml=reports/junit.xml
```

Compare the entire parent-to-last-copy interval against the baseline, including provisioning. A quick fork step can still incur significant waiting. Verify zero-based indices, all child conclusions and merged test IDs against the baseline. Reject missing or duplicate tests, lost failure propagation or unexpected skipped tests. Compare slowest shard, end-to-end time and total cost including setup and children over equivalent runs. Keep the simpler baseline if the experiment misses its goal.
