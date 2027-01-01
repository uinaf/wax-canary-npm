import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Installs both packed archives offline and imports them from an empty project.
const input = resolve(process.argv[2]);
const sums = readFileSync(join(input, "SHA512SUMS"), "utf8").trimEnd().split("\n").map(line => line.split("  "));
assert.equal(sums.length, 2);
assert.deepEqual(readdirSync(input).sort(), ["SHA512SUMS", ...sums.map(([, file]) => file)].sort());
const archives = sums.map(([digest, file]) => {
  const archive = join(input, file);
  assert.equal(createHash("sha512").update(readFileSync(archive)).digest("hex"), digest);
  const files = execFileSync("tar", ["-tzf", archive], { encoding: "utf8" }).trim().split("\n").sort();
  assert.deepEqual(files, ["package/README.md", "package/index.js", "package/package.json"]);
  return archive;
});
const project = mkdtempSync(join(tmpdir(), "wax-consumer-"));
try {
  writeFileSync(join(project, "package.json"), '{"private":true}');
  execFileSync("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", ...archives], { cwd: project });
  const code = `import * as base from "@uinaf/wax-canary-npm"; import * as consumer from "@uinaf/wax-canary-npm-consumer"; console.log(JSON.stringify([base, consumer]))`;
  const [base, consumer] = JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", code], { cwd: project, env: {}, encoding: "utf8" }));
  const version = process.env.VERSION ?? JSON.parse(readFileSync("package.json")).version;
  assert.deepEqual(base, { fixture: "uinaf/wax-canary-npm", packageName: "@uinaf/wax-canary-npm", version });
  assert.deepEqual(consumer, { dependency: version, packageName: "@uinaf/wax-canary-npm-consumer", version });
  const manifest = JSON.parse(readFileSync(join(project, "node_modules/@uinaf/wax-canary-npm-consumer/package.json")));
  assert.deepEqual(manifest.dependencies, { "@uinaf/wax-canary-npm": version });
  console.log(`Both packages install offline as ${version}`);
} finally {
  rmSync(project, { recursive: true, force: true });
}
