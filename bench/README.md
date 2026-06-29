# TeaCSS Benchmarks

Benchmark fixtures for comparing TeaCSS and Tailwind v4 on generation time and
output size. The directory is intentionally isolated from the workspace so
benchmark dependencies do not affect package builds.

## Run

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

Add the environment header manually before committing.

## Scope

The benchmark uses three deterministic corpora:

- `SIMPLE`: common utilities such as spacing, sizing, color, display, flex, and radius.
- `EXTREME`: deep variants, arbitrary values, pseudo-elements, selectors, and uncommon conditions.
- `HEAVY`: a large generated corpus that stresses scaling up to roughly 100k utilities.

Both engines receive the same validated candidate list. Content scanning is not
measured. CSS size uses the same minifier (`lightningcss`) and gzip path for both
outputs.

## Profiling

```sh
bun run build
cd bench
bun run profile
```

`profile.mjs` records TeaCSS generation over the heavy corpus. `analyze-prof.mjs`
summarizes the CPU profile by area and function.

## Notes

- Absolute timings are machine-specific; ratios are the useful signal.
- The tools have different vocabularies and color scales, so size numbers are not
  a pure engine comparison.
- Results are snapshots, not release claims. Re-run on the target machine before
  citing numbers.
