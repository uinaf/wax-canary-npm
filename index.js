import manifest from "./package.json" with { type: "json" };

export const fixture = "uinaf/wax-canary-npm";
export const packageName = `@${fixture}`;
export const version = manifest.version;
