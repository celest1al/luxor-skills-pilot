# Split tests across two workers

1. Run `luxor test split --help` **inside the CI job**. If missing, [install the CLI](install.md). Stop if the check still fails.
2. For a single pytest job without a matrix, add this at job level. Keep checkout and setup on each worker.

```yaml
strategy:
  matrix:
    shard: [0, 1]
```

3. Replace the pytest step with this step. Keep the original working directory, environment and filters.

```yaml
- run: luxor test split --framework pytest --shards 2 --index ${{ matrix.shard }} -- pytest --junitxml=reports/junit.xml
```

The splitter appends the assigned files. Omit any extra suite path that would run all tests again. Empty workers skip the command. Verify discovery matches the original suite.

Write fresh, untracked JUnit XML inside the workspace. Use unique artifact names for each worker. Keep the job ID stable so Luxor can learn file durations. The first run can use file size.

## Other runners

Use the matching framework and replace the command after `--`.

- Vitest uses `npx vitest run --reporter=junit --outputFile.junit=reports/junit.xml`.
- Jest needs `jest-junit` configured with `JEST_JUNIT_ADD_FILE_ATTRIBUTE=true`. Use `npx jest --runTestsByPath`.
- Go splits packages. Use `gotestsum --junitfile reports/junit.xml --`.

## Automatic sizing

After recording durations, run this in a separate planning job. Replace `tests` with the test job ID and `8m` with the target. Keep the limits within budget.

```sh
luxor test plan --framework pytest --target 8m --job tests --initial-shards 2 --max-shards 2
```

Use the returned count and zero-based indices together. If one shard meets the target, consider keeping the original job to avoid planning overhead.
