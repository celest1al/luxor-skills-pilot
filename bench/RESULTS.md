# Luxor CI pilot · 14 December 2026

Three paired pushes per configuration ran the same commands at the same commit on GitHub Actions and Luxor CI. All 36 language checks passed. Only the language checks enter these tables. Separate sharding experiments ran alongside two default rounds, including one failed parallel trial.

## Pinned runtimes

GitHub used a private repository's standard Ubuntu 24.04 runner. The Luxor importer selected a 4-vCPU, 8 GiB Ubuntu runner. Each job includes checkout and tool setup. The numbers compare these offerings with different resources and caches. They do not measure equal hardware or isolated CPU speed.

| Job                             | GitHub seconds | Luxor seconds | Median change      | Luxor agent attempt median | Luxor execute job median |
| ------------------------------- | -------------- | ------------- | ------------------ | -------------------------- | ------------------------ |
| Go 1.25.5                       | 28, 26, 29     | 11, 11, 11    | 28 → 11 (61% less) | 9.163 s                    | 7.658 s                  |
| Python 3.12.9                   | 25, 24, 23     | 13, 13, 13    | 24 → 13 (46% less) | 10.413 s                   | 8.886 s                  |
| Node 22.14.0 / TypeScript 5.9.3 | 14, 18, 17     | 9, 9, 9       | 17 → 9 (47% less)  | 6.184 s                    | 4.561 s                  |

Seconds are GitHub Checks completion minus start, rounded by the provider timestamps. Providers start checks at different phases. Comparing the last language check completion on the same push, Luxor finished 19, 17 and 20 seconds earlier. Jobs ran in parallel. Do not sum job durations for elapsed time.

HyperDX returned a single `ci.agent.attempt` for each pinned Luxor job. We joined its native duration and the nested `ci.agent.execute_job` duration by job ID. The spans overlap. Neither represents invoiced seconds.

## Default images

| Job        | GitHub seconds | Luxor seconds | Median  |
| ---------- | -------------- | ------------- | ------- |
| Go         | 21, 24, 22     | 10, 10, 8     | 22 → 10 |
| Python     | 9, 8, 10       | 11, 10, 8     | 9 → 10  |
| TypeScript | 9, 7, 6        | 8, 8, 6       | 7 → 8   |

Sample logs showed Go 1.26.11 vs 1.22.2, Python 3.14.4 vs 3.12.3 and Node 24.22.3 vs 22.23.5. Pinned trials add downloads and setup. Treat the two configurations separately. Most elapsed time went to setup, installation and compilation. The small synthetic suites and three repetitions do not support a general performance claim.

## Cost scenario

For one pinned three-job run, [GitHub Linux list pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing) rounds each job up to one minute, giving 3 × $0.006 = $0.018. Applying [Luxor x64 runner list pricing](https://luxor.ai/pricing) to 33 check seconds × 4 vCPUs × $0.002 per vCPU-minute ÷ 60 gives $0.0044. The modeled difference is $0.0136 per run. This assumes native CI uses the runner rate and check duration equals metered compute. Neither was verified. No attributable CI charge was found in HyperDX, Grafana or a bounded billing lookup. Actual net prices depend on included usage and discounts. These numbers exclude other workflows, sandbox experiments and unsuccessful attempts.

## Test distribution

- The [initial parallel attempt](https://app.luxor.ai/runners/ci/run/650bc2e5-cd8c-5a89-89cf-de43eb1e5c3b?workspace=01968c29-d432-7c9a-9ff5-efdfd0045c14) failed with exit 127 because the image lacked the CLI. The setup now installs a checksum-verified CLI 2.27.1. Review and refresh the installer checksum if the upstream script changes.
- In the [successful trial](https://app.luxor.ai/runners/ci/run/b1f69f87-792a-5619-a137-e856237add25?workspace=01968c29-d432-7c9a-9ff5-efdfd0045c14), two matrix legs finished in about 7 seconds. Forking after setup took about 54 seconds including provisioning. Both strategies passed levels 1, 3, 5, 7 on one worker and 2, 4, 6, 8 on the other. HyperDX confirmed all four timing writes. The two legs ran concurrently with the fork trial.
- The [planner](https://app.luxor.ai/runners/ci/run/5f2a2182-aef8-51c3-a390-903125e221a5?workspace=01968c29-d432-7c9a-9ff5-efdfd0045c14) found eight of eight durations totaling 150 ms. It selected one shard for a one-second target. All eight tests passed. Keep this small suite serial. Reserve a separate planning job or fork for workloads where saved test or setup time can exceed the overhead.

## Sandbox fork

A disposable parent with networking disabled was forked into two children. Both inherited the seed file. A new file on the first child was absent from the sibling and parent. Gzip levels 1 and 9 both round-tripped the same input, producing 1,352 and 479 bytes. All sessions reached TERMINATED and the trial snapshot was deleted. The CLI returned FINAL list costs of $0.002438 for the parent and $0.001610 and $0.001656 for the children, totaling $0.005704 before credits. These include idle time during verification.

## Reproduce

Run the two language benchmark workflows manually on the same revision. [The workload](run.sh) builds Go with a fresh cache, runs eight pytest gzip round trips in a virtual environment and compiles strict TypeScript before 30 JSON round trips. Do not mix retries or multiple runs for the same SHA. To retrieve the original [default checks](defaults.csv) and [pinned checks](pinned.csv), use authenticated GitHub CLI access.

```sh
python3 bench/collect.py f6a6307 9b7251d e7bfe17
python3 bench/collect.py f1c974e eb4fec4 fe417f8
```

[Trace durations](spans.csv) are a separate export matched to the job column. The benchmark collector selects the three language job names. The migration skill's single-job helper deliberately declines ambiguous multi-job data.
