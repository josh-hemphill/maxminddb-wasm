# WASM decoder trade-offs

Keep UTF-8 validation enabled and the default decoder unchanged. [PR #25](https://github.com/josh-hemphill/maxminddb-wasm/pull/25) proposed two opt-in Cargo aliases. Neither would change the prebuilt JavaScript packages.

The [comparison script at 8bcab05](https://github.com/josh-hemphill/maxminddb-wasm/blob/8bcab057c3fdec42c58f2c936a37d4ea130b1ff1/scripts/compare-maxminddb-features.ts) timed one warmed IPv6 City hit, 8,000 times per sample. These are the PR author's reported medians of five samples on Node 22 and Bun 1.4, with release optimization for size. Positive speed values mean higher throughput.

| Decoder | Node module WASM | Gzip level 9 | Node | Bun |
|---|---:|---:|---:|---:|
| Default | 514,416 bytes | 87,817 bytes | baseline | baseline |
| simdutf8 | +0.03% | +0.13% | +0.9% | +3.0% |
| simdutf8 with simd128 | −1.8% | +0.5% | +1.0% | +3.7% |
| unsafe-str-decode | −1.2% | −0.7% | +3.0% | +4.2% |

Unchecked decoding assumes valid UTF-8 in caller-supplied bytes. That assumption is unsafe for arbitrary databases. The two features are mutually exclusive. A safe SIMD alias could help downstream Rust users who need a forwarding feature. The build CLI can pass a dependency feature directly, but enabling SIMD on the original dev revision requires updating the lockfile.

The script validates selected Node fields only. It lacks a simd128-only control, writes to an environment-specific absolute path, and probes an undeclared mmap feature. The mmap result cannot establish support. The reader takes in-memory bytes anyway.

Revisit safe SIMD if source builders need it or mixed-IP measurements show a repeatable edge benefit. Randomize at least 30 paired fresh-isolate runs including multilingual hits and misses, with a simd128-only control. Require equivalent results on each runtime, a positive lower 95% confidence bound for CPU savings, no cold-start regression and passing size budgets. These historical numbers do not establish edge latency or a CI baseline.
