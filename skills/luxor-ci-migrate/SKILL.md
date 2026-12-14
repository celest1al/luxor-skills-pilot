---
name: luxor-ci-migrate
description: Preview a GitHub Actions migration to Luxor CI, run both in parallel, or compare existing runs.
---

# Try Luxor CI alongside GitHub Actions

**Comparing existing runs?** Go straight to [Compare runs](references/compare.md). This guide covers GitHub Actions.

## 1. Preview

From the repository root, run these commands. Stop on errors. Keep credentials private.

```sh
git --no-optional-locks status --short
luxor --version
luxor status
luxor ci migrate --help
```

Confirm that help lists `--dry-run`. If missing, stop and report the CLI version. Otherwise run only the preview.

```sh
luxor ci migrate --dry-run
```

Report runner changes and skipped workflows. Windows, macOS or ARM jobs can cause a whole workflow to be skipped.

**Assessment only? Stop here.** Leave files unchanged.

## 2. Prepare one test workflow

1. Pick a Linux test job. Read its scripts, actions and every workflow triggered by the trial branch.
2. Stop if a push could deploy, publish, expose secrets or change shared data. Use an isolated trial if needed.
3. Follow [Copy one workflow](references/copy.md). Keep GitHub Actions and required checks intact.
4. Show the diff. Stop before pushing unless authorized.

## 3. Run and verify

1. Confirm the Luxor workspace, its CI switch and GitHub App access to this repo. Get authorization for access changes and paid runs.
2. Push the reviewed workflow change. If access came later, a new workflow edit may be needed to start CI.
3. [Compare runs](references/compare.md). Return both links, results and a recommendation. To roll back, remove only the trial changes. Cutover needs separate approval.
