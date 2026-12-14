# Fork a CI job after setup

Use this when workers can safely share a copy of local setup. Stop for active external connections, shared writes, migrations against shared databases or deployment steps.

1. Remove the shard matrix first. Each matrix leg would create its own copies.
2. Use one top-level fork per job. Use a literal copy count from 2 to 16. Avoid composite actions, called reusable workflows and jobs with `outputs` or `snapshot`.
3. Finish checkout and setup. Verify `luxor test split --help` works inside the job. If missing, [install the CLI](install.md). Check [test discovery](split.md).
4. Replace the pytest step with these two steps. Preserve filters and working directory. Give each copy its own artifact names and external resources.

```yaml
- uses: luxor/fork@v1
  with:
    copies: 2
- run: luxor test split --framework pytest --shards "$LUXOR_FORK_COUNT" --index "$LUXOR_FORK_INDEX" -- pytest --junitxml=reports/junit.xml
```

Verify indices 0 and 1. Measure from parent start until both copies finish. Include provisioning time and check each copy's result.
