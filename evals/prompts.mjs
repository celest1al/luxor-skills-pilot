import { readFileSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8");
const mode = process.argv[2];
if (!["standalone", "installed"].includes(mode))
  throw Error("Choose installed or standalone");
const registry = JSON.parse(read("registry.json"));
const cases = JSON.parse(read("evals/cases.json"));
for (const task of registry.tasks) {
  if (!cases[task.id]) throw Error("Missing case for " + task.id);
  console.log(task.id, task.prompt, cases[task.id]);
  if (mode === "installed") {
    const base = "skills/" + task.skill + "/";
    console.log(read(base + "SKILL.md"));
    if (task.id === "compare")
      console.log(read(base + "references/compare.md"));
  }
}
