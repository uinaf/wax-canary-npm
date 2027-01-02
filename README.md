# Wax npm canary

`@uinaf/wax-canary-npm` is a public installation fixture for [Wax](https://github.com/uinaf/wax/issues/40). It contains no runtime dependencies. [`@uinaf/wax-canary-npm-consumer`](consumer/README.md) depends on it. When Wax plans a release on `main`, the [workflow](.github/workflows/release.yml) automatically publishes both packages under one version.

```js
import { fixture, packageName, version } from "@uinaf/wax-canary-npm";

console.log(fixture, packageName, version);
```

`fixture` identifies the GitHub repository. `packageName` includes the npm scope prefix. `version` reads the installed package manifest so a consumer can check which release it loaded.

Run `npm test` with the Node version in [.node-version](.node-version). The trial packs both packages, checks their digests, installs the tarballs offline and imports them from an empty project.

The [workflow](.github/workflows/verify.yml) has no publishing permissions. A local installation does not establish registry provenance.

The owner approved [0.1.0](https://www.npmjs.com/package/@uinaf/wax-canary-npm/v/0.1.0) through npm staged publishing. It has no OIDC provenance. Its GitHub tag must point to the [original source](https://github.com/uinaf/wax-canary-npm/commit/0ad01c9ebff0be4a8b317e99e851f520308d7ea3).

## Check the trusted publisher

Run these commands in an empty directory with the Node version in [.node-version](.node-version):

```sh
npm init -y
npm install --ignore-scripts @uinaf/wax-canary-npm@latest @uinaf/wax-canary-npm-consumer@latest
npm audit signatures
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import * as base from "@uinaf/wax-canary-npm";
import * as consumer from "@uinaf/wax-canary-npm-consumer";

assert.equal(consumer.version, base.version);
assert.equal(consumer.dependency, base.version);
console.log(base.packageName, consumer.packageName, base.version);
JS
```

Expect two verified registry signatures and two verified provenance attestations. The script prints both package names and their shared version. Check that the [base](https://www.npmjs.com/package/@uinaf/wax-canary-npm) and [consumer](https://www.npmjs.com/package/@uinaf/wax-canary-npm-consumer) point to the same commit as the [GitHub release](https://github.com/uinaf/wax-canary-npm/releases).

Version 0.4.0 stopped halfway and was skipped. npm has it only for `@uinaf/wax-canary-npm`. Use a newer version.
