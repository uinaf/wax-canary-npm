# Wax npm canary

`@uinaf/wax-canary-npm` is a public installation fixture for [Wax](https://github.com/uinaf/wax/issues/40). It contains no runtime dependencies.

Run `npm test` with Node 26. The trial packs the module, checks its integrity, installs the tarball offline and imports it from an empty consumer. It rejects a changed tarball.

The [workflow](.github/workflows/verify.yml) has no publishing permissions. A local installation does not establish registry provenance.
