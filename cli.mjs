#!/usr/bin/env node
import { agents, handoff, site, tasks } from "./docs/catalog.js";

const [action = "list", id, agent = "codex", tool = "npx", ...extra] =
  process.argv.slice(2);
const task = tasks.find((t) => t.id === id);
const usage = `Luxor skills · ${site}

${tasks.map((t) => `  ${t.id.padEnd(10)} ${t.title}`).join("\n")}

  luxor-skills prompt <task>                 Print a one-time agent prompt
  luxor-skills command <task> [agent] [tool] Print a project install command
  luxor-skills list                          Show these tasks

Agents: ${Object.keys(agents).join(", ")}. Default: codex.
Tools: npx, gh. Default: npx.
This command only prints text. It does not install skills or start jobs.`;
if (["list", "help", "--help", "-h"].includes(action) && !id) {
  console.log(usage);
} else if (task && action === "prompt" && process.argv.length === 4) {
  console.log(handoff(task).prompt);
} else if (
  task &&
  action === "command" &&
  Object.hasOwn(agents, agent) &&
  ["npx", "gh"].includes(tool) &&
  !extra.length
) {
  console.log(handoff(task, "install", agent, tool).command);
} else {
  console.error(usage);
  process.exitCode = 2;
}
