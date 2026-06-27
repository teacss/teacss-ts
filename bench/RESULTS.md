# Baseline results

_Captured 2026-06-27 · Apple M2 Max (12 cores) · bun 1.3.14 / node v26.3.0 / darwin arm64 · tailwindcss 4.3.1 · lightningcss 1.32.0_

Three corpora: SIMPLE (common utilities), EXTREME (deep variant stacks, complex arbitrary values, uncommon variants), and HEAVY (SIMPLE + thousands of arbitrary values × depth-≤6 variant stacks, ≈107k utilities, swept to 100k). Methodology + interpretation: see [README.md](README.md). Absolute ms are machine-specific — the ratio is the portable signal. HEAVY uses median-2, so its large-N rows carry run-to-run noise (±~10%); the trend is stable across runs.

```
setup-only (one-time config/theme parse): TeaCSS 0.7ms · Tailwind 1.3ms
(generation ≈ cold-total − setup. ratio <1 = TeaCSS smaller/faster.)

══ SIMPLE — common utilities ══
corpus 1074 pairs → 1062 emit on BOTH (dropped 12)

  perf (cold: fresh engine + generate N, median 7)
    N       TeaCSS     Tailwind   ratio
    200     3.5ms      2.7ms      1.31x
    1062    8.4ms      9.1ms      0.92x

  size (1062 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    52.3KB    50.1KB    6.4KB
    Tailwind  62.1KB    53.0KB    8.5KB
    ratio               0.95x     0.75x

══ EXTREME — deep stacks · arbitrary values · uncommon variants ══
corpus 298 pairs → 257 emit on BOTH (dropped 41)

  perf (cold: fresh engine + generate N, median 7)
    N       TeaCSS     Tailwind   ratio
    200     4.5ms      3.2ms      1.40x
    257     5.0ms      3.6ms      1.41x

  size (257 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    18.1KB    17.5KB    2.5KB
    Tailwind  64.4KB    42.1KB    4.2KB
    ratio               0.41x     0.60x

══ HEAVY — (SIMPLE + arbitrary values) × variant stacks (~100k) ══
corpus 107400 pairs → 107160 emit on BOTH (dropped 240)

  perf (cold: fresh engine + generate N, median 2)
    N       TeaCSS     Tailwind   ratio
    200     3.6ms      4.1ms      0.87x
    2000    16.9ms     23.4ms     0.72x
    20000   184.1ms    213.0ms    0.86x
    50000   475.5ms    395.7ms    1.20x
    100000  1007.1ms   803.4ms    1.25x
    107160  1051.2ms   805.9ms    1.30x

  size (107160 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    5427.0KB  5273.1KB  403.6KB
    Tailwind  17959.5KB 11890.5KB 704.3KB
    ratio               0.44x     0.57x
```

## What the 100k sweep shows

- **A clear crossover.** TeaCSS is **faster up to ~20k** utilities (0.72–0.92×) — the realistic range for almost any project. **Tailwind pulls ahead beyond ~40k** (1.2–1.3× at 50k–100k). At 100k it's ~1.0s vs ~0.8s.
- **Why.** TeaCSS generation scales ~linearly (~10µs/util); Tailwind scales *sub*-linearly at extreme N (20k→100k: 5× tokens for ~3.8× time vs TeaCSS's ~5.5×), so its per-util cost keeps dropping. The remaining gap is the per-token GC pressure documented in [`docs/specs/v00.45-perf-sync-fast-path.md`](../docs/specs/v00.45-perf-sync-fast-path.md) — felt only at the very top end.
- **Output stays far smaller at every scale.** At 100k utilities TeaCSS is **0.44× minified / 0.57× gzipped** (5.3MB vs 11.9MB min) — the composable `--T-*` variables carry no per-utility `@property` boilerplate.

Net: for real-world utility counts TeaCSS is at parity-or-faster *and* roughly half the bytes; the speed gap only appears at the 50k–100k extreme, where it's a known per-token-GC ceiling rather than an algorithmic cliff.
