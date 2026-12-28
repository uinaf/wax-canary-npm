import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const consumer = mkdtempSync(join(tmpdir(), "wax-consumer-"));
try {
  mkdirSync("dist", { recursive: true });
  const report = JSON.parse(execFileSync("npm", ["pack", "--json", "--silent", "--pack-destination", "dist"]));
  const packages = Object.values(report);
  assert.equal(packages.length, 1);
  const [packed] = packages;
  assert.equal(packed.name, "@uinaf/wax-canary-npm");
  assert.deepEqual(packed.files.map(file => file.path).sort(), ["README.md", "index.js", "package.json"]);
  const archive = resolve("dist", packed.filename);
  const bytes = readFileSync(archive);
  const integrity = data => `sha512-${createHash("sha512").update(data).digest("base64")}`;
  assert.equal(integrity(bytes), packed.integrity);
  assert.notEqual(integrity(Buffer.concat([bytes, Buffer.of(1)])), packed.integrity);
  writeFileSync(join(consumer, "package.json"), '{"private":true}');
  execFileSync("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", archive], { cwd: consumer });
  const manifest = JSON.parse(readFileSync(join(consumer, "node_modules/@uinaf/wax-canary-npm/package.json")));
  assert.equal(manifest.version, packed.version);
  const result = execFileSync(process.execPath, ["--input-type=module", "-e", 'import { fixture, packageName, version } from "@uinaf/wax-canary-npm"; console.log(JSON.stringify([fixture, packageName, version]))'], { cwd: consumer, env: {}, encoding: "utf8" });
  assert.deepEqual(JSON.parse(result), ["uinaf/wax-canary-npm", manifest.name, packed.version]);
  const evidence = JSON.stringify({ name: packed.name, version: packed.version, integrity: packed.integrity, install: "offline" });
  writeFileSync("dist/trial.json", `${evidence}\n`);
  console.log(evidence);
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
