import { agents, handoff, repo, tasks } from "./catalog.js?v=2bf3ecaf823e";
const el = (id) => document.getElementById(id);
const paths = {
  migrate:
    "M3 5h9m-4-4 4 4-4 4M21 19h-9m4-4-4 4 4 4M3 9v7a3 3 0 0 0 3 3h1m14-4V8a3 3 0 0 0-3-3h-1",
  compare: "M4 20V9h5v11zM15 20V4h5v16z",
  optimize: "M3 18a10 10 0 1 1 18 0M12 15l5-6M3 18h18",
  fork: "M12 21v-5a4 4 0 0 0-4-4 3 3 0 0 1-3-3V3m7 13a4 4 0 0 1 4-4 3 3 0 0 0 3-3V3M2 6l3-3 3 3m8 0 3-3 3 3",
};
for (const [value, label] of Object.entries(agents))
  el("agent").add(new Option(label, value));
for (const t of [...tasks].sort(
  (a, b) =>
    a.skill.startsWith("luxor-sandbox-") - b.skill.startsWith("luxor-sandbox-"),
)) {
  const link = document.createElement("a");
  link.href = "#" + t.id;
  link.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[t.id] ?? (t.skill.startsWith("luxor-sandbox-") ? paths.fork : paths.compare)}"/></svg><span>${t.title}</span>`;
  el("tasks").append(link);
}
const drawer = el("drawer");
const narrow = matchMedia("(max-width: 900px)");
function placeNav() {
  drawer.close();
  (narrow.matches ? drawer : el("sidebar")).append(el("tasks"));
}
placeNav();
narrow.addEventListener("change", placeNav);
el("menu").onclick = el("choose").onclick = (event) => {
  drawer.classList.toggle("pointer", event.detail > 0);
  drawer.showModal();
};
el("close").onclick = () => drawer.close();
el("tasks").onclick = (event) => {
  if (event.target.closest("a")) drawer.close();
};
drawer.onclick = (event) => {
  if (event.clientX > drawer.getBoundingClientRect().right) drawer.close();
};
let mode = "once";
let timer;
function render() {
  const task = tasks.find((t) => location.hash === "#" + t.id) ?? tasks[0];
  const once = mode === "once";
  el("title").textContent = task.title;
  document.title = task.title + " | Luxor Skills";
  el("category").textContent = task.skill.startsWith("luxor-sandbox-")
    ? "Sandboxes"
    : "Luxor CI";
  el("hint").textContent = task.hint;
  for (const a of el("tasks").querySelectorAll("a"))
    a.setAttribute("aria-current", a.hash === "#" + task.id ? "true" : "false");
  for (const id of ["once", "install"])
    el(id).setAttribute("aria-pressed", String(mode === id));
  el("options").hidden = el("setup").hidden = once;
  el("heading").textContent = once
    ? "Paste into your coding agent"
    : "2. Ask your agent";
  const { command, prompt } = handoff(
    task,
    mode,
    el("agent").value,
    el("tool").value,
  );
  el("command").textContent = command;
  const code = document.createElement("code");
  code.textContent = command;
  if (once) {
    const [before, after] = prompt.split(command);
    el("prompt").replaceChildren(before, code, after);
  } else {
    el("prompt").textContent = prompt;
  }
  el("note").textContent = once
    ? "Requires Node.js and npx. Your agent downloads the skill to a temporary folder."
    : "Start a new agent session if the skill is not visible.";
  el("installNote").textContent =
    el("tool").value === "gh"
      ? "Requires a GitHub CLI with gh skill support. Review the files before use."
      : "Requires Node.js and npx. Review the project files before committing.";
  el("result").textContent = task.outcome;
  el("source").href =
    `https://github.com/${repo}/tree/main/skills/${task.skill}`;
  el("evidence").href =
    `https://github.com/${repo}/blob/main/bench/${task.skill.startsWith("luxor-sandbox-") ? "" : "large/"}RESULTS.md`;
  el("status").textContent = "";
  el("fallback")?.remove();
}
for (const id of ["once", "install"])
  el(id).onclick = () => {
    mode = id;
    render();
  };
for (const id of ["agent", "tool"]) el(id).onchange = render;
window.addEventListener("hashchange", render);
async function copy(value, label) {
  clearTimeout(timer);
  el("fallback")?.remove();
  try {
    await navigator.clipboard.writeText(value);
    el("status").textContent = label + " copied";
    timer = setTimeout(() => (el("status").textContent = ""), 2400);
  } catch {
    const box = document.createElement("textarea");
    box.id = "fallback";
    box.readOnly = true;
    box.value = value;
    box.setAttribute("aria-label", label);
    el("status").textContent = "Select and copy the text below.";
    el("status").after(box);
    box.focus();
    box.select();
  }
}
el("copyCommand").onclick = () => copy(el("command").textContent, "Command");
el("copyPrompt").onclick = () => copy(el("prompt").textContent, "Prompt");
el("share").onclick = () =>
  copy(el("tasks").querySelector("[aria-current=true]").href, "Task link");
render();
