---
name: luxor-sandbox-fork
description: Use the Luxor CLI to fork a prepared sandbox into isolated trial sessions for parallel experiments, verify results, inspect costs and clean up only those children. Use for Agent Cloud sessions outside a CI workflow.
---

# Compare sandbox variants

Confirm the workspace, exact source ID, desired variants, runtime budget and cleanup policy. Check `luxor status`, `luxor sandbox get "$source"` and `luxor sandbox fork --help`. Avoid displaying credentials. The source must be running. Forking resumes memory and disk, including processes and credentials. Use a disposable, sanitized parent with no active external writers, shared writable volumes, secrets or network sessions that could replay side effects. Stop if uncertain.

1. Record the starting session IDs, quota and expiry. Use a unique trial prefix. After authorization for two billable children, run `luxor sandbox fork --count 2 --name-prefix "$prefix" --wait --json "$source"`. Capture `source_id`, `snapshot_id` and both IDs from `sessions` immediately. Record whether the user wants the newly created snapshot retained. On timeout or partial failure, reconcile the session list by prefix and lineage before retrying. Never retry blindly.
2. Verify both children are running and distinct from the parent. Check their expiration. Run the same baseline probe with `luxor sandbox exec --session "$child" -- python3 --version` if Python is present. Run one requested variant per child using explicit IDs. Compare outputs and exit codes. Verify a unique temporary file written in one child's private directory is absent from the sibling. Never rely on the current session.
3. On success, cancellation or failure, terminate only confirmed trial children with `luxor sandbox terminate "$child"` unless the user requested retention. Verify terminal states and original parent state. Report unresolved IDs on cleanup failure. Use `luxor sandbox cost "$first" "$second"` for list price before credits. An ACCRUING result can temporarily show zero after termination. Confirm FINAL status before reporting a total. Check for a remaining fork snapshot and, if cleanup is authorized, delete only the confirmed trial snapshot after the children terminate. Include shared setup separately and identify any ongoing spend.
