import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { agents, handoff, tasks, repo } from "./docs/catalog.js";

function cli(...args) {
  return spawnSync(process.execPath, ["cli.mjs", ...args], {
    encoding: "utf8",
  });
}

test("task links are unique and listed", () => {
  const ids = tasks.map((t) => t.id);
  assert.deepEqual(ids, [
    "migrate",
    "compare",
    "optimize",
    "fork",
    "analyze",
    "benchmark",
    "diagnose",
    "score",
    "cost",
    "sandbox-create",
    "sandbox-optimize",
    "sandbox-migrate",
  ]);
  assert.deepEqual(
    Object.keys(JSON.parse(readFileSync("evals/cases.json", "utf8"))),
    ids,
  );
  const result = cli("list");
  assert.equal(result.status, 0);
  for (const task of tasks) assert.ok(result.stdout.includes(task.title));
});

for (const task of tasks) {
  test(task.id + " uses a named skill and a bounded first request", () => {
    const file = readFileSync("skills/" + task.skill + "/SKILL.md", "utf8");
    assert.ok(file.startsWith("---\nname: " + task.skill + "\n"));
    const { prompt, command } = handoff(task);
    assert.equal(
      command,
      "npx --yes skills@1.11.0 use " + repo + "@" + task.skill,
    );
    assert.ok(prompt.includes(command));
    assert.match(
      prompt,
      /Do not push|Do not start|Do not edit|Stop before creating/,
    );
    assert.equal(cli("prompt", task.id).stdout, prompt + "\n");
    for (const agent of Object.keys(agents)) {
      for (const tool of ["npx", "gh"]) {
        const install = handoff(task, "install", agent, tool);
        assert.equal(
          install.command,
          tool === "npx"
            ? "npx --yes skills@1.11.0 add " +
                repo +
                " --skill " +
                task.skill +
                " -a " +
                agent +
                " --project"
            : "gh skill install " +
                repo +
                " " +
                task.skill +
                " --agent " +
                agent +
                " --scope project",
        );
        assert.ok(install.prompt.includes(task.skill));
        assert.ok(install.prompt.endsWith(task.request));
      }
    }
  });
}
test("CLI defaults to Codex and rejects unsupported arguments", () => {
  assert.equal(
    cli("command", "fork").stdout,
    handoff(tasks[3], "install").command + "\n",
  );
  assert.equal(
    cli("command", "optimize", "claude-code", "gh").stdout,
    handoff(tasks[2], "install", "claude-code", "gh").command + "\n",
  );
  for (const args of [
    ["prompt", "unknown"],
    ["prompt", "fork", "extra"],
    ["command", "fork", "constructor"],
    ["command", "fork", "codex", "gh;echo"],
    ["command", "fork", "codex", "gh", "extra"],
  ]) {
    const result = cli(...args);
    assert.equal(result.status, 2);
    assert.equal(result.stdout, "");
  }
});

test("the picker requests fresh assets whenever their content changes", () => {
  const result = spawnSync(
    process.execPath,
    ["version-assets.mjs", "--check"],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
});

test("registry includes current prompts and digests of all tracked skill files", () => {
  const result = spawnSync(process.execPath, ["registry.mjs", "--check"], {
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
});

test("the public release carries the pilot signature over this exact registry", () => {
  const result = spawnSync(process.execPath, ["sign-registry.mjs", "--check"], {
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
});

test("standalone requests work without a network fetch or an installed skill", () => {
  const registry = JSON.parse(readFileSync("registry.json", "utf8"));
  for (const task of registry.tasks) {
    assert.equal(
      task.prompt,
      `If ${task.skill} is installed, use it. Otherwise follow this request directly. ${task.request}`,
    );
    assert.doesNotMatch(task.prompt, /https?:\/\//);
  }
});
