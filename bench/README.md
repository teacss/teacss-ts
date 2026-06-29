# TeaCSS Benchmarks

**Performance fixtures for TeaCSS and Tailwind v4.**

The benchmark compares generation time and output size over deterministic
utility corpora. The directory is isolated from the workspace so benchmark
dependencies do not affect package builds.

## Usage

```sh
bun run build
cd bench
bun install
bun run bench.mjs
```

To refresh the committed report:

```sh
bun run bench.mjs > RESULTS.md
```

Content scanning is not measured. Absolute timings are machine-specific, so
ratios are the useful signal.

## Status

Results are snapshots, not release claims. Re-run before citing numbers.
