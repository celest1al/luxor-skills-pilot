import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const check = process.argv.includes("--check");
for (const [file, assets] of [
  ["app.js", ["catalog.js"]],
  ["index.html", ["style.css", "app.js"]],
]) {
  const path = "docs/" + file;
  let source = readFileSync(path, "utf8");
  for (const asset of assets) {
    const hash = createHash("sha256")
      .update(readFileSync("docs/" + asset))
      .digest("hex")
      .slice(0, 12);
    const ref = asset + "?v=" + hash + '"';
    const pattern = new RegExp(
      asset.replace(".", "\\.") + '(?:\\?v=[a-f0-9]+)?"',
    );
    if (!pattern.test(source)) throw new Error("Missing reference to " + asset);
    if (check && !source.includes(ref))
      throw new Error("Run node version-assets.mjs to refresh " + asset);
    source = source.replace(pattern, ref);
  }
  if (!check) writeFileSync(path, source);
}
