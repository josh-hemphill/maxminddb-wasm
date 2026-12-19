
# Release [v2.3.0](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.3.0)

### Features

- Added nullable GeoLite2 City, Country and ASN types and a generic projection type. Existing lookup signatures are unchanged.
- Added tested Cloudflare Workers and Bun examples with local setup instructions.

### Packaging and compatibility

- Fixed npm installs that tried to run the source build tooling. The CommonJS build now loads with `require('maxminddb-wasm/node/index.js')`.
- Retired Deno-specific tests and documentation. The JSR bundler entry remains available.
- Added checks for packed TypeScript declarations, fixture integrity and WASM size across all four builds.

[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v2.2.0...v2.3.0)

# Release [v2.2.0](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.2.0)

### &nbsp;&nbsp;&nbsp;🚀 Features

- Upgrade maxminddb to 0.31, add ISP/Country lookups, fix free()-after-miss &nbsp;-&nbsp; by **Jo** [<samp>(67a3c)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/67a3cd3)

### &nbsp;&nbsp;&nbsp;📚 Documentation

- Remove deno.land badge &nbsp;-&nbsp; by **j1.robofan** [<samp>(26805)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/26805c6)
- Another fix to the changelog gen &nbsp;-&nbsp; by **j1.robofan** [<samp>(c09bb)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/c09bbf4)
- Update test badges [skip ci] &nbsp;-&nbsp; by **Jo** [<samp>(17506)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/17506d2)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- Set up cloud dev environment (AGENTS.md) &nbsp;-&nbsp; by **Jo** and **Cursor Agent** in https://github.com/josh-hemphill/maxminddb-wasm/issues/19 [<samp>(dc67d)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/dc67d0c)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v2.1.8...v2.2.0)

# Release [v2.1.8](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.1.8)

### &nbsp;&nbsp;&nbsp;📚 Documentation

- 📝  fix JSR import example &nbsp;-&nbsp; by **josh-hemphill** [<samp>(a62cf)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/a62cf50)
- Update test badges [skip ci] &nbsp;-&nbsp; by **josh-hemphill** [<samp>(a73cb)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/a73cb15)
- Fix changelog gen &nbsp;-&nbsp; by **josh-hemphill** [<samp>(1ab3c)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/1ab3cd5)

### &nbsp;&nbsp;&nbsp;🔄 Build

- ⬆️  Update deps &nbsp;-&nbsp; by **josh-hemphill** [<samp>(2d92e)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/2d92ebc)
- ⬆️  Update Rust deps &nbsp;-&nbsp; by **josh-hemphill** [<samp>(01510)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/01510f4)
- ⬆️  update test deps &nbsp;-&nbsp; by **josh-hemphill** [<samp>(8ec80)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/8ec808e)
- Fix lockfile versions installed &nbsp;-&nbsp; by **josh-hemphill** [<samp>(7af11)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/7af117c)
- Fix release script &nbsp;-&nbsp; by **josh-hemphill** [<samp>(198b4)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/198b43f)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v2.1.1...v2.1.8)

# Release [v2.1.1](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.1.1)

### &nbsp;&nbsp;&nbsp;📚 Documentation

- 📝  JSDoc comments &nbsp;-&nbsp; by **josh-hemphill** [<samp>(6621d)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/6621d95)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- Release v2.1.1 &nbsp;-&nbsp; by **josh-hemphill** [<samp>(fe840)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/fe84035)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v2.1.0...v2.1.1)

# Release [v2.1.0](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.1.0)

### &nbsp;&nbsp;&nbsp;🚀 Features

- Add subdivisions support &nbsp;-&nbsp; by **josh-hemphill** [<samp>(edce3)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/edce377)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- Upgrade maxminddb to 0.26.0 &nbsp;-&nbsp; by **josh-hemphill** [<samp>(6bca5)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/6bca5e7)
- ⬆️  update serde & spin and fix text formatting &nbsp;-&nbsp; by **josh-hemphill** [<samp>(24fd8)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/24fd87c)
- Test dependency fix &nbsp;-&nbsp; by **josh-hemphill** [<samp>(879f8)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/879f8ad)
- Release v2.1.0 &nbsp;-&nbsp; by **josh-hemphill** [<samp>(89cf4)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/89cf469)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v2.0.3...v2.1.0)

# Release [v2.0.3](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.0.3)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- Another release fix &nbsp;-&nbsp; by **josh-hemphill** [<samp>(3899e)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/3899eed)
- Release v2.0.3 &nbsp;-&nbsp; by **josh-hemphill** [<samp>(2f24f)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/2f24f96)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v2.0.2...v2.0.3)

# Release [v2.0.2](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.0.2)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- 🚀  fix release automation &nbsp;-&nbsp; by **josh-hemphill** [<samp>(f4fd3)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/f4fd370)
- Release v2.0.2 &nbsp;-&nbsp; by **josh-hemphill** [<samp>(3c9b8)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/3c9b87a)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v2.0.1...v2.0.2)

# Release [v2.0.1](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.0.1)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- Fix release files &nbsp;-&nbsp; by **josh-hemphill** [<samp>(feb90)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/feb9059)
- Release v2.0.1 &nbsp;-&nbsp; by **josh-hemphill** [<samp>(034b8)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/034b8be)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v2.0.0...v2.0.1)

# Release [v2.0.0](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v2.0.0)

### &nbsp;&nbsp;&nbsp;🚨 Breaking Changes

- ✨  rework build and ci &nbsp;-&nbsp; by **josh-hemphill** [<samp>(d7028)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/d7028df)

### &nbsp;&nbsp;&nbsp;🚀 Features

- ✨  major rework &nbsp;-&nbsp; by **josh-hemphill** [<samp>(a7bdc)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/a7bdcfc)

### &nbsp;&nbsp;&nbsp;🔄 Refactor

- 🏷️  clean up unused types and fix ci &nbsp;-&nbsp; by **josh-hemphill** [<samp>(d998d)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/d998dc6)

### &nbsp;&nbsp;&nbsp;🔄 Build

- 🐛  lockfile should be committed &nbsp;-&nbsp; by **josh-hemphill** [<samp>(56f3a)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/56f3a35)
- JSR type annotation &nbsp;-&nbsp; by **josh-hemphill** [<samp>(71087)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/71087b5)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- Release v2.0.0 &nbsp;-&nbsp; by **josh-hemphill** [<samp>(ec8f2)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/ec8f2e5)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v1.2.0...v2.0.0)

# Release [v1.2.0](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v1.2.0)

### &nbsp;&nbsp;&nbsp;🚀 Features

- ♻️  Changing to JSON serialization &nbsp;-&nbsp; by **josh-hemphill** [<samp>(7b154)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/7b1543a)

### &nbsp;&nbsp;&nbsp;📚 Documentation

- 📝  fix readme link &nbsp;-&nbsp; by **josh-hemphill** [<samp>(bcc47)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/bcc47e1)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- **release**: 1.2.0 [skip ci] &nbsp;-&nbsp; by **semantic-release-bot** [<samp>(31902)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/319021a)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v1.1.0...v1.2.0)

# Release [v1.1.0](https://github.com/josh-hemphill/maxminddb-wasm/releases/tag/v1.1.0)

### &nbsp;&nbsp;&nbsp;🚀 Features

- ✨  Get Metadata from database &nbsp;-&nbsp; by **josh-hemphill** [<samp>(ef3df)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/ef3dfe8)

### &nbsp;&nbsp;&nbsp;🧰 Miscellaneous

- Minor ci and readme changes &nbsp;-&nbsp; by **josh-hemphill** [<samp>(781d7)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/781d788)
- **release**: 1.1.0 [skip ci] &nbsp;-&nbsp; by **semantic-release-bot** [<samp>(ed2f2)</samp>](https://github.com/josh-hemphill/maxminddb-wasm/commit/ed2f290)

##### &nbsp;&nbsp;&nbsp;&nbsp;[View changes on GitHub](https://github.com/josh-hemphill/maxminddb-wasm/compare/v1.0.0...v1.1.0)
