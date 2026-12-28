import { createRequire } from "node:module";

export const fixture = "uinaf/wax-canary-npm";
export const packageName = `@${fixture}`;
export const version = createRequire(import.meta.url)("./package.json").version;
