# Wax npm canary

`@uinaf/wax-canary-npm` is a public installation fixture for [Wax](https://github.com/uinaf/wax/issues/40). It contains no runtime dependencies.

```js
import { fixture, packageName } from "@uinaf/wax-canary-npm";

console.log(fixture, packageName);
```

`fixture` identifies the GitHub repository. `packageName` includes the npm scope prefix.

Run `npm test` with Node 26. The trial packs the module, checks its integrity, installs the tarball offline and imports it from an empty consumer. It rejects a changed tarball.

The [workflow](.github/workflows/verify.yml) has no publishing permissions. A local installation does not establish registry provenance.

The owner approved [0.1.0](https://www.npmjs.com/package/@uinaf/wax-canary-npm/v/0.1.0) through npm staged publishing. It has no OIDC provenance. Its GitHub tag must point to the [original source](https://github.com/uinaf/wax-canary-npm/commit/0ad01c9ebff0be4a8b317e99e851f520308d7ea3).
