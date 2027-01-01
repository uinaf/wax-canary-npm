import { createRequire } from "node:module";
import { version as dependency } from "@uinaf/wax-canary-npm";

export const packageName = "@uinaf/wax-canary-npm-consumer";
export const version = createRequire(import.meta.url)("./package.json").version;
export { dependency };
