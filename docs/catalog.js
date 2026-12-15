export const repo = "celest1al/luxor-skills-pilot";
export const site = "https://celest1al.github.io/luxor-skills-pilot/";
export const agents = {
  codex: "Codex",
  "claude-code": "Claude Code",
  cursor: "Cursor",
  "github-copilot": "GitHub Copilot",
};
export const tasks = [
  {
    id: "migrate",
    skill: "luxor-ci-migrate",
    title: "Preview a migration",
    hint: "GitHub Actions → Luxor CI",
    outcome: "A list of compatible jobs, runner changes and blockers.",
    request:
      "Preview moving this repository from GitHub Actions to Luxor CI. Check CLI support and run only the migration dry run. List runner changes, skipped workflows and risky triggers. Leave files, access and CI settings unchanged. Do not push or start jobs.",
  },
  {
    id: "compare",
    skill: "luxor-ci-migrate",
    title: "Compare two runs",
    hint: "Time, cost and test coverage",
    outcome: "A side-by-side report with links and a recommendation.",
    request:
      "Compare GitHub Actions and Luxor CI for the same commit and event in this repository. Ask for the run links if the pair is unclear. Check tests and skips. Separate waiting, setup and execution. Label estimated costs and leave unknown prices blank. Do not start new runs or change files.",
  },
  {
    id: "optimize",
    skill: "luxor-ci-optimize",
    title: "Speed up a pipeline",
    hint: "Test distribution and job forks",
    outcome: "One proposed change, how to measure it and how to undo it.",
    request:
      "Review recent Luxor CI runs for this repository. Find the longest dependency path. Separate runner startup from setup and test time. Recommend one change, considering sharding or a fork only if useful. If one file dominates, split that file first. Verify every test ID runs exactly once. End with how to undo the change. Advice only. Do not edit files or run jobs.",
  },
  {
    id: "fork",
    skill: "luxor-sandbox-fork",
    title: "Plan a sandbox fork",
    hint: "Two isolated experiments",
    outcome: "A safety review and a cleanup plan for two copies.",
    request:
      "Help me plan two experiments from a running Luxor sandbox. Ask for the parent ID and variants if missing. Check expiry, quota, shared writes and live connections without revealing secrets. Block unsafe forks. Leave the parent intact. Explain isolation, cost and child cleanup. Stop before creating, changing or deleting any resource.",
  },
  {
    id: "analyze",
    skill: "luxor-ci-analyze",
    title: "Analyze CI performance",
    hint: "Find where GitHub Actions spends time",
    outcome:
      "A bottleneck backed by run timings or a list of missing evidence.",
    request:
      "Review GitHub Actions workflows and up to five recent successful runs of one workflow on the same branch and event. Separate waiting from execution. Count overlapping time once on the longest dependency path. Name the longest job on that path and cite its duration. With YAML alone, label hypotheses and ask for run links. Do not edit files or start jobs.",
  },
  {
    id: "benchmark",
    skill: "luxor-ci-benchmark",
    title: "Plan a shadow benchmark",
    hint: "Compare identical test workloads",
    outcome: "A paired trial plan with a clear rule for accepting results.",
    request:
      "Plan a test-only shadow benchmark on GitHub Actions and Luxor CI. Keep required checks intact. Exclude deploys, secrets and external writes. Require the same commit, event, commands, matrix, cache state, test IDs and skips. Reject mismatches, even if both runs pass. Treat fewer than three valid pairs as preliminary. Compare paired elapsed time and known costs only. Do not edit files or start jobs.",
  },
  {
    id: "diagnose",
    skill: "luxor-ci-diagnose",
    title: "Diagnose a CI failure",
    hint: "Separate failures from symptoms",
    outcome:
      "The first actionable failure, supporting evidence and one next check.",
    request:
      "Inspect a failed CI job and any existing retries. Ask for a run link or redacted excerpt if missing. Identify the first causal error, distinguish cancelled jobs and flag uncertain causes. A passing retry alone cannot prove flakiness. Never print secrets or rerun jobs. Do not edit files or start jobs.",
  },
  {
    id: "score",
    skill: "luxor-ci-score",
    title: "Score a CI workflow",
    hint: "Check five workflow safeguards",
    outcome: "An evidence table with pass, fail and unknown for each check.",
    request:
      "Score one GitHub Actions workflow. Check explicit read-only token permissions, full SHA pins for external actions, explicit job timeouts, no continue-on-error on required tests and no secrets in pull request test jobs. Evaluate only the listed jobs. A single job can satisfy a check. Fail on a counterexample. Write five rows first. Use P for pass, F for fail and U for missing or inapplicable. No PR jobs means row 5 is U. List the passing row numbers. Count them. Report P/(P+F) and coverage (P+F)/5. Do not edit files or start jobs.",
  },
  {
    id: "cost",
    skill: "luxor-ci-cost",
    title: "Estimate CI spend",
    hint: "Account for parallel jobs and retries",
    outcome: "A cost breakdown by runner with assumptions and missing rates.",
    request:
      "Estimate CI compute spend for a specified period. Count each job attempt once, including retries. Apply the supplied billing unit, rounding and rate per runner. For started minutes, show ceil(seconds / 60) per attempt before summing. Verify with a calculator. Sum parallel jobs separately. Label estimates and report unknown rates separately. Never treat missing costs as zero. Do not edit files or start jobs.",
  },
  {
    id: "sandbox-create",
    skill: "luxor-sandbox-create",
    title: "Plan a first sandbox",
    hint: "Prepare a repository smoke test",
    outcome: "A minimal launch plan with an expiry and cleanup check.",
    request:
      "Plan a disposable Luxor sandbox for this repository. Infer the runtime and package manager from project files. Ask which service, runtime, private access and budget to use. Even if blocked, outline a smoke test, limits, short expiry and how to terminate the new session. Never upload files or secrets. Stop before creating, changing or deleting resources. Do not edit files or run code.",
  },
  {
    id: "sandbox-optimize",
    skill: "luxor-sandbox-optimize",
    title: "Reduce sandbox overhead",
    hint: "Measure startup and idle spend",
    outcome: "One reversible experiment with a cost and readiness check.",
    request:
      "Review Luxor sandbox startup, utilization and idle billing. Ask for redacted timings and rates. Separate provisioning, setup and readiness. Propose one reversible change with a success check. Avoid snapshots containing secrets or live connections. Stop before creating, changing or deleting resources. Do not edit files or run code.",
  },
  {
    id: "sandbox-migrate",
    skill: "luxor-sandbox-migrate",
    title: "Plan a sandbox migration",
    hint: "Map an existing provider to Luxor",
    outcome: "A compatibility checklist, isolated trial and rollback plan.",
    request:
      "Map the current sandbox provider to Luxor. Identify the SDK version, lifecycle, storage, networking and secret requirements. Mark unsupported or unverified features. Plan a disposable smoke test and rollback. Keep the current provider active. Stop before creating, changing or deleting resources. Do not edit files or run code.",
  },
];

export function handoff(task, mode = "once", agent = "codex", tool = "npx") {
  const skill = task.skill;
  const command =
    mode === "once"
      ? `npx --yes skills@1.11.0 use ${repo}@${skill}`
      : tool === "gh"
        ? `gh skill install ${repo} ${skill} --agent ${agent} --scope project`
        : `npx --yes skills@1.11.0 add ${repo} --skill ${skill} -a ${agent} --project`;
  const intro =
    mode === "once"
      ? `Run \`${command}\` from my project root. Read the returned skill and resolve its references from the downloaded directory. Do not install the skill. `
      : `Use the installed ${skill} skill. `;
  return { command, prompt: intro + task.request };
}
