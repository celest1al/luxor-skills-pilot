import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { agents, repo, site, tasks } from "./docs/catalog.js";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const check = process.argv.includes("--check");
const path = "registry.json";
const previous = JSON.parse(readFileSync(path, "utf8"));
const release = check ? previous.release : (previous.release ?? 0) + 1;
const revision = check ? previous.revision : git("rev-parse", "HEAD");
if (!/^[a-f0-9]{40}$/.test(revision)) throw Error("Expected a full commit SHA");
const files = git("ls-files", "skills").split("\n");
const skills = [...new Set(tasks.map((task) => task.skill))].map((name) => {
  const prefix = "skills/" + name + "/";
  const entries = files
    .filter((f) => f.startsWith(prefix))
    .map((f) => {
      const data = readFileSync(f);
      if (
        !check &&
        !data.equals(execFileSync("git", ["show", revision + ":" + f]))
      )
        throw Error("Commit changes before releasing " + f);
      return [
        f.slice(prefix.length),
        {
          sha256: createHash("sha256").update(data).digest("hex"),
          content: data.toString("utf8"),
        },
      ];
    });
  const description = readFileSync(prefix + "SKILL.md", "utf8").match(
    /^description: (.+)$/m,
  )?.[1];
  if (!description || !entries.length) throw Error("Missing skill " + name);
  return { name, description, files: Object.fromEntries(entries) };
});
const prompts = tasks.map((task) => ({
  ...task,
  prompt: `Read https://raw.githubusercontent.com/${repo}/${revision}/skills/${task.skill}/SKILL.md and use its instructions. Resolve relative links from that URL. ${task.request}`,
}));
const json =
  JSON.stringify(
    {
      schemaVersion: 1,
      release,
      repo,
      revision,
      site,
      agents,
      skills,
      tasks: prompts,
    },
    null,
    2,
  ) + "\n";
if (check) {
  if (readFileSync(path, "utf8") !== json)
    throw Error("Stale registry. Commit skills then run node registry.mjs");
} else writeFileSync(path, json);
