import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const consumer = mkdtempSync(join(tmpdir(), "wax-consumer-"));
try {
  mkdirSync("dist", { recursive: true });
  const [packed] = JSON.parse(execFileSync("npm", ["pack", "--json", "--silent", "--pack-destination", "dist"]));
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
  const result = execFileSync(process.execPath, ["--input-type=module", "-e", 'import { fixture } from "@uinaf/wax-canary-npm"; console.log(fixture)'], { cwd: consumer, env: {}, encoding: "utf8" });
  assert.equal(result.trim(), "uinaf/wax-canary-npm");
  const evidence = JSON.stringify({ name: packed.name, version: packed.version, integrity: packed.integrity, install: "offline" });
  writeFileSync("dist/trial.json", `${evidence}\n`);
  console.log(evidence);
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
