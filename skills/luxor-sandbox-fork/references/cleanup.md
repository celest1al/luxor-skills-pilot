# Clean up this trial

Replace each uppercase ID with its value from the fork result. If the fork failed halfway, verify the prefix and parent lineage. Leave uncertain resources alone and report their IDs.

## Children

Check each child with `luxor sandbox get CHILD_ID`. Skip retained or terminated children. Run these commands for each remaining trial child.

```sh
luxor sandbox terminate CHILD_ID
luxor sandbox get CHILD_ID
```

Confirm the parent is unchanged. If either child is still running, report ongoing spend and stop before deleting the snapshot.

## Snapshot

Continue only when both children reach `TERMINATED` and cleanup is authorized.

1. Run `luxor sandbox snapshot get SNAPSHOT_ID`. Match the trial snapshot ID and parent session ID.
2. Run `luxor sandbox snapshot delete SNAPSHOT_ID`. Confirm `DELETED` in the result.

## Cost

```sh
luxor sandbox cost FIRST_CHILD_ID SECOND_CHILD_ID --json
```

If either cost is `ACCRUING`, recheck once after 30 seconds. Report unsettled amounts as pending, even if zero. When both are `FINAL`, give the total before credits. List parent setup and retained resources separately.
