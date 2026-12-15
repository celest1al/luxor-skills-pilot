---
name: luxor-ci-optimize
description: Find slow or expensive Luxor CI jobs. Try test sharding, automatic shard counts or a CI job fork.
---

# Speed up Luxor CI

## 1. Find the delay

Read recent runs of the same workflow. Follow the chain of jobs that finishes last. Separate queue time, runner startup, setup, tests and retries.

Record the run links, elapsed time, test IDs, skips and known costs.

## 2. Choose one change

- **Waiting for a runner:** Report the delay. Extra jobs may make it worse.
- **One slow test file:** Split that file or tune the test. File sharding cannot divide it.
- **Many independent files:** Start with [two shards](references/split.md). Each shard runs part of the suite.
- **Repeated setup:** Consider [forking after setup](references/fork.md). Each copy resumes from the same prepared machine.

**Advice only?** Return the proposed change and success target. End with a specific rollback step, such as restoring the original test file. Stop here.

## 3. Test it

1. Use a trial branch. Stay within the approved cost and concurrency limits.
2. Compare equivalent runs with the same tools and cache state. Include setup, the slowest worker and all child costs.
3. Check every worker finished. Each baseline test must run exactly once. Reject new skips, missing tests, duplicates or hidden failures.
4. Report before and after times, cost and test coverage. Recommend reverting the trial if it misses the target.
