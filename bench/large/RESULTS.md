# Large CI · 14 December 2026

All seven jobs passed on both providers in three consecutive paired runs. The final run verified the exact count from each suite. The two earlier diagnostic runs are preserved separately in the [check history](checks.csv).

| Trial                                |                                                                    GitHub Actions |                                                                                                                         Luxor CI |
| ------------------------------------ | --------------------------------------------------------------------------------: | -------------------------------------------------------------------------------------------------------------------------------: |
| Single worker per Django job         | [110 s](https://github.com/celest1al/luxor-skills-pilot/actions/runs/49261393024) | [111 s](https://app.luxor.ai/runners/ci/run/ff16085c-13c9-56a8-923d-39f20bce806d?workspace=01968c29-d432-7c9a-9ff5-efdfd0045c14) |
| Four workers for core and web        | [101 s](https://github.com/celest1al/luxor-skills-pilot/actions/runs/49261672835) | [100 s](https://app.luxor.ai/runners/ci/run/bd74ad12-7fcd-501b-80fd-0fc38c86b4fa?workspace=01968c29-d432-7c9a-9ff5-efdfd0045c14) |
| Four workers with exact count checks | [103 s](https://github.com/celest1al/luxor-skills-pilot/actions/runs/49261924250) |  [79 s](https://app.luxor.ai/runners/ci/run/d5cbff0f-fa04-5142-ad8f-b503c9ab918c?workspace=01968c29-d432-7c9a-9ff5-efdfd0045c14) |

Each pair ran at the same SHA. Elapsed seconds use GitHub's completed workflow duration and the Luxor CI aggregate check timestamps. The dashboard can differ by one second. Some pushes overlapped the tail of a previous run. Three pairs with varying startup latency cannot support a general speedup claim.

## Workload

The [script](run.sh) verifies SHA-256 checksums of pinned upstream archives. Six independent jobs feed one output validation job. The workflow uses read-only repository permissions. It publishes nothing.

| Job              | Work                                                                | Reported count |
| ---------------- | ------------------------------------------------------------------- | -------------: |
| Zap 1.27.0       | Go 1.25.5 build, vet, race detection and coverage                   |            803 |
| Zod 3.24.2       | Node 22.14.0, locked dependencies, TypeScript build, 58 Jest suites |            544 |
| Django 5.2.8 ORM | Python 3.12.9 and SQLite                                            |          2,287 |
| Django web       | Admin, auth, sessions, client and requests                          |          3,311 |
| Django forms     | Forms, models, relationships and validation                         |          2,194 |
| Django core      | Cache, storage, templates, serializers and utilities                |          4,172 |

The 13,311 reported cases include Go subtests and Django's selected modules. Django's GitHub logs include 545 skips and four expected failures. The gate checks totals and process exits. It does not compare individual test IDs or skip lists.

## Findings

Django core fell from 108 to 33 seconds in both four-worker Luxor runs. Web fell from 49 to 28 and 27 seconds. Keep the internal parallelism for these two suites. The runner choices were standard Ubuntu 24.04 on GitHub and the CLI-selected 4-vCPU, 8 GiB Ubuntu runner on Luxor.

Runner startup determined the critical path in both optimized Luxor runs. The first spent 64 seconds starting the final validation runner. The repeat spent 61 seconds starting the forms runner. HyperDX recorded 1.645 and 12.798 seconds respectively inside the agent attempts. Grafana did not establish the cause of the startup delay. Investigate these [job IDs and trace timings](spans.csv) before drawing any conclusions about capacity.

Check duration can include waiting for dependencies. The first optimized totals check lasted 96 seconds even though its actual command ran for 0.110 seconds. Never add these check durations to estimate billed compute. No invoice amounts are asserted here.

The first two pushes failed on both providers. Zap expects a lowercase caller directory matching its own pattern. A randomized temporary directory violated that assumption. We reproduced the failure locally, extracted each project into its canonical directory and kept the upstream assertions intact.

## Repeat

Dispatch Large CI on both providers at the same revision. On the default branch the workflows are manual. The original paired pushes used a branch filter. Inspect the logs for skips, coverage and reported totals. Recreate the historical CSV from an authenticated clone with the following command.

```sh
python3 bench/large/checks.py f8106f6 171c312 8ddf960 0b0519b 6fe6d3f
```

The exporter rejects missing or duplicate checks. The HyperDX export joins native attempt and execute-job spans by Luxor job ID. These spans overlap.
