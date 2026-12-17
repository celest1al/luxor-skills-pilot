import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";
import binary from "@sparticuz/chromium";
import { tasks } from "../docs/catalog.js";

const cli = (...args) =>
  execFileSync("./installed/node_modules/.bin/luxor-skills", args, {
    encoding: "utf8",
  }).trim();
const list = cli("list");
for (const t of tasks) assert.ok(list.includes(t.title));
console.log("PASS cli/list");
const browser = await chromium.launch({
  executablePath: await binary.executablePath(),
  args: binary.args,
});
const explicit = process.argv.includes("--close-context");
const started = performance.now();
let page;
try {
  page = await browser.newPage({
    viewport: { width: 1280, height: 840 },
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto("http://127.0.0.1:8765/");
  assert.equal(await page.locator("#tasks a").count(), tasks.length);
  for (const task of tasks) {
    await page.locator('#tasks a[href="#' + task.id + '"]').click();
    await page.waitForFunction(
      (title) => document.querySelector("#title").textContent === title,
      task.title,
    );
    await page.click("#once");
    assert.equal(await page.textContent("#prompt"), cli("prompt", task.id));
    await page.click("#install");
    await page.selectOption("#agent", "claude-code");
    assert.equal(
      await page.textContent("#command"),
      cli("command", task.id, "claude-code"),
    );
    console.log("PASS desktop/" + task.id);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.click("#choose");
  await page.locator('#drawer a[href="#migrate"]').click();
  await page.waitForFunction(
    () =>
      location.hash === "#migrate" && !document.querySelector("#drawer").open,
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.deepEqual(errors, []);
  console.log("PASS mobile/navigation");
} finally {
  const end = performance.now();
  if (explicit && page) await page.context().close();
  const closed = performance.now();
  await browser.close();
  console.log(
    "PHASE browser",
    JSON.stringify({
      explicit,
      checks_ms: Math.round(end - started),
      context_ms: Math.round(closed - end),
      close_ms: Math.round(performance.now() - closed),
    }),
  );
}
