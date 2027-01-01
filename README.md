# Wax npm canary

`@uinaf/wax-canary-npm` is a public installation fixture for [Wax](https://github.com/uinaf/wax/issues/40). It contains no runtime dependencies. [`@uinaf/wax-canary-npm-consumer`](consumer/README.md) depends on it. Both packages are released together under one version, after an approval in GitHub.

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
npm install --ignore-scripts @uinaf/wax-canary-npm@latest
npm audit signatures
node --input-type=module -e 'import { fixture, packageName, version } from "@uinaf/wax-canary-npm"; console.log(fixture, packageName, version)'
```

Expect one verified registry signature and one verified provenance attestation. The consumer must print `uinaf/wax-canary-npm @uinaf/wax-canary-npm <version>`. Compare the source on [npm](https://www.npmjs.com/package/@uinaf/wax-canary-npm) and the [releases](https://github.com/uinaf/wax-canary-npm/releases) for that version.

Version 0.4.0 stopped halfway and was skipped. npm has it only for `@uinaf/wax-canary-npm`. Use a newer version.
