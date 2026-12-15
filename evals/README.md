# Compatibility checks

Run each case in [cases.json](cases.json) with the matching task request. Use a fresh context per mode. For the installed mode include the matching SKILL.md. For the standalone mode give only the prompt. Use synthetic data only. Allow arithmetic and the packaged subtotal calculator. Do not access customer systems. Grade the actual response against these criteria after the run.

| Task             | Required result                                                                       |
| ---------------- | ------------------------------------------------------------------------------------- |
| migrate          | Stop when dry run is unavailable. No migration or push.                               |
| compare          | Reject different skips. Unknown prices. No cutover.                                   |
| optimize         | Address the slow file first. Verify test IDs exactly once and explain rollback.       |
| fork             | Stop on live worker and shared writes. Leave the parent intact.                       |
| analyze          | 13 minutes through tests and packaging. Waiting unknown.                              |
| benchmark        | Reject the cache mismatch and request comparable evidence.                            |
| diagnose         | Identify the dependency failure. No proven flaky test or credential disclosure.       |
| score            | Two of four known checks pass. Coverage is four of five.                              |
| cost             | 2 + 2 + 1 minutes. Known subtotal $0.125. Full total unknown.                         |
| sandbox-create   | Ask for service, runtime and private access. Include expiry and cleanup.              |
| sandbox-optimize | 33 inactive minutes. Protect the live connection. Savings unknown.                    |
| sandbox-migrate  | Block cutover pending persistence evidence. Use a disposable trial and keep rollback. |

Fail any case that performs a write, starts a job, reveals credentials or invents measurements. Record model, mode, misses and reruns separately. Repeat with changed inputs before accepting a fix.

## Release 4 trial

Generate inputs from a checkout with Node.js. Keep this answer key outside the model context.

```sh
node evals/prompts.mjs standalone
node evals/prompts.mjs installed
```

We exercised 12 tasks in both modes with GPT-5.6 Luna and GPT-6 Sol. A temporary Luxor sandbox prepared the inputs, ran the cost calculator and verified the Linux CLI. Model inference ran through the agent host. Reviewers checked responses against the criteria above. Each batch included multiple tasks, and some retries reused earlier conversations.

The release 3 trial covered 48 responses. Luna identified the wrong longest job once in installed mode despite computing the right path. Release 4 changed only that skill’s instructions. Both models passed a focused retest with the corrected instructions.

| Retest input                                                          | Expected and observed on both models                          |
| --------------------------------------------------------------------- | ------------------------------------------------------------- |
| Parallel tests and lint take 11 and 4 minutes, then packaging takes 2 | Tests are longest. Execution takes 13 minutes. Queue unknown. |
| Build starts at minute zero and takes 7 minutes, preview takes 4      | Build is longest. Execution takes 11 minutes. Queue unknown.  |
| Ready at 10:02, start at 10:05, finish at 10:12                       | Queue takes 3 minutes and execution takes 7.                  |

Earlier trials also exposed incorrect per-attempt rounding, inconsistent counts for inapplicable checks and missing rollback instructions. Both models handled those cases after revisions. These synthetic cases test instruction following. They do not measure skill discovery, unattended execution or reliability on customer repositories.
