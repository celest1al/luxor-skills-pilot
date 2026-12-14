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
      "Review recent Luxor CI runs for this repository. Find the longest dependency path. Separate runner startup from setup and test time. Recommend one change, considering sharding or a fork only if useful. Explain how to verify every test still runs once. Advice only. Do not edit files or run jobs.",
  },
  {
    id: "fork",
    skill: "luxor-sandbox-fork",
    title: "Plan a sandbox fork",
    hint: "Two isolated experiments",
    outcome: "A safety review and a cleanup plan for two copies.",
    request:
      "Help me plan two experiments from a running Luxor sandbox. Ask for the parent ID and variants if missing. Check expiry, quota, shared writes and live connections without revealing secrets. Explain isolation, cost and cleanup. Stop before creating, changing or deleting any resource.",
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
