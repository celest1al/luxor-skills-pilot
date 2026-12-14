---
name: luxor-sandbox-fork
description: Compare two experiments in copies of a running Luxor sandbox. Use for Agent Cloud sessions outside CI.
---

# Compare two sandbox copies

## 1. Check the parent

Confirm the workspace, parent ID, two experiments, budget and cleanup plan. Replace `PARENT_ID` with the actual ID.

```sh
luxor status
luxor sandbox get PARENT_ID
luxor sandbox fork --help
```

Forking copies memory, disk and running processes. Stop if the parent contains secrets, shared writable storage or live connections that could repeat external actions.

**Review only? Stop here.** Fork only a safe, running parent with permission for two paid copies.

## 2. Create two copies

Check quota and expiry. Record existing IDs. Replace `UNIQUE_PREFIX` with a fresh name.

```sh
luxor sandbox list
luxor sandbox fork --count 2 --name-prefix UNIQUE_PREFIX --wait --json PARENT_ID
```

Save `source_id`, `snapshot_id` and both IDs from `sessions`. On timeout, list sessions and verify ownership before retrying. Never retry blindly.

## 3. Run and clean up

1. Verify both children are running, distinct and separate from the parent. Check expiry.
2. Use `luxor sandbox exec --session CHILD_ID -- COMMAND` with each actual ID and command. Compare exit codes and output. Verify a private file created in one child is absent from the other.
3. [Clean up and check costs](references/cleanup.md) even on failure or cancellation. Never terminate the parent.
