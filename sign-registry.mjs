import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";

const registry = readFileSync("registry.json", "utf8");
const releaseFile = "release.json";
const check = process.argv.includes("--check");
const namespace = "luxor-skills";
const previous = JSON.parse(registry);
if (!Number.isSafeInteger(previous.release) || previous.release < 1)
  throw Error("Missing release number");
const signed = check
  ? JSON.parse(readFileSync(releaseFile, "utf8"))
  : {
      registry,
      signature: execFileSync(
        "ssh-keygen",
        [
          "-Y",
          "sign",
          "-n",
          namespace,
          "-f",
          execFileSync("git", ["config", "user.signingkey"], {
            encoding: "utf8",
          }).trim(),
        ],
        { input: registry, encoding: "utf8" },
      ),
    };
if (signed.registry !== registry)
  throw Error("Release differs from registry.json");
const tmp = mkdtempSync(join(tmpdir(), "luxor-release-"));
try {
  const signature = join(tmp, "signature");
  writeFileSync(signature, signed.signature);
  execFileSync(
    "ssh-keygen",
    [
      "-Y",
      "verify",
      "-f",
      "release-signers",
      "-I",
      "pilot",
      "-n",
      namespace,
      "-s",
      signature,
    ],
    { input: registry },
  );
  if (!check)
    writeFileSync(releaseFile, JSON.stringify(signed, null, 2) + "\n");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
