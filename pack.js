import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Packs both packages with one version into a new directory, with SHA512SUMS for Wax.
const output = resolve(process.argv[2]);
const version = process.env.VERSION ?? JSON.parse(readFileSync("package.json")).version;
mkdirSync(output);
const scratch = mkdtempSync(join(tmpdir(), "wax-pack-"));
try {
  const sums = [".", "consumer"].map((source, index) => {
    const target = join(scratch, String(index));
    for (const file of ["README.md", "index.js"]) cpSync(join(source, file), join(target, file));
    const manifest = JSON.parse(readFileSync(join(source, "package.json")));
    manifest.version = version;
    for (const name of Object.keys(manifest.dependencies ?? {})) manifest.dependencies[name] = version;
    writeFileSync(join(target, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
    const report = JSON.parse(execFileSync("npm", ["pack", "--json", "--silent", "--pack-destination", output], { cwd: target }));
    const { filename } = Object.values(report)[0];
    return `${createHash("sha512").update(readFileSync(join(output, filename))).digest("hex")}  ${filename}\n`;
  });
  writeFileSync(join(output, "SHA512SUMS"), sums.join(""));
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
