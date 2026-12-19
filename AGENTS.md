# Local verification

Use Node from .node-version and the pnpm version in package.json. Rustup reads
rust-toolchain.toml. Keep the wasm-bindgen CLI at the version in Cargo.lock.
Run pnpm install --frozen-lockfile, pnpm build, then pnpm test. The five
suites cover Node CJS and ESM, Bun, Chromium and Cloudflare workerd. Install
Chromium with pnpm --dir tests/browser exec playwright install chromium.
The test runner verifies pinned City, Country and ASN fixture hashes.

For CI parity run pnpm test-ci, cargo test --locked --lib, pnpm check:types, pnpm check:jsr
and pnpm check:starters, then pnpm check:size before pnpm check:talc. The allocator test rebuilds
node-module, so run pnpm build again afterwards. Keep the full Git history
available for size comparisons. This library has no long-running service.
