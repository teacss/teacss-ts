# Baseline results

_Captured 2026-06-28 · Apple M2 Max (12 cores) · bun 1.3.14 / node v26.3.0 / darwin arm64 · tailwindcss 4.3.1 · lightningcss 1.32.0 · after the generation-hot-path optimizations (#698 sync fast-path · #699 prefix bucketing · #702 GC round 1 · v00.49 condition descriptor cache)_

Three corpora: SIMPLE (common utilities), EXTREME (deep variant stacks, complex arbitrary values, uncommon variants), and HEAVY (SIMPLE + thousands of arbitrary values × depth-≤6 variant stacks, ≈107k utilities, swept to 100k). Methodology + interpretation: see [README.md](README.md). Absolute ms are machine-specific — the ratio is the portable signal. HEAVY uses median-2, so its large-N rows carry run-to-run noise (±~10%); the trend is stable across runs.

```
setup-only (one-time config/theme parse): TeaCSS 0.7ms · Tailwind 1.3ms
(generation ≈ cold-total − setup. ratio <1 = TeaCSS smaller/faster.)

══ SIMPLE — common utilities ══
corpus 1074 pairs → 1062 emit on BOTH (dropped 12)

  perf (cold: fresh engine + generate N, median 7)
    N       TeaCSS     Tailwind   ratio
    200     3.7ms      2.6ms      1.42x
    1062    8.7ms      9.6ms      0.90x

  size (1062 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    52.3KB    50.1KB    6.4KB
    Tailwind  62.1KB    53.0KB    8.5KB
    ratio               0.95x     0.75x

══ EXTREME — deep stacks · arbitrary values · uncommon variants ══
corpus 298 pairs → 257 emit on BOTH (dropped 41)

  perf (cold: fresh engine + generate N, median 7)
    N       TeaCSS     Tailwind   ratio
    200     3.4ms      3.4ms      1.01x
    257     3.8ms      4.9ms      0.78x

  size (257 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    18.1KB    17.5KB    2.5KB
    Tailwind  64.4KB    42.1KB    4.2KB
    ratio               0.41x     0.60x

══ HEAVY — (SIMPLE + arbitrary values) × variant stacks (~100k) ══
corpus 107400 pairs → 107160 emit on BOTH (dropped 240)

  perf (cold: fresh engine + generate N, median 2)
    N       TeaCSS     Tailwind   ratio
    200     3.2ms      5.8ms      0.54x
    2000    14.0ms     28.1ms     0.50x
    20000   142.8ms    212.3ms    0.67x
    50000   389.4ms    433.5ms    0.90x
    100000  760.1ms    850.5ms    0.89x
    107160  794.6ms    944.3ms    0.84x

  size (107160 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    5427.0KB  5273.1KB  403.6KB
    Tailwind  17959.5KB 11890.5KB 704.3KB
    ratio               0.44x     0.57x
```

## What the 100k sweep shows

- **The crossover disappeared in this run.** TeaCSS is faster across the HEAVY sweep (0.50–0.90× at 2k–100k). At 100k it's ~0.76s vs Tailwind's ~0.85s, while still emitting far fewer bytes.
- **Why.** The v00.49 condition descriptor cache reuses the compiled result of repeated `@` condition stacks (`@hover`, `@md`, `@group-hover@dark`, etc.) across different base utilities. The HEAVY corpus has many unique full tokens but only a small set of condition recipes, so this removes a large slice of repeated condition resolution and handler-allocation work without changing output bytes.
- **Output stays far smaller at every scale.** At 100k utilities TeaCSS is **0.44× minified / 0.57× gzipped** (5.3MB vs 11.9MB min) — the composable `--T-*` variables carry no per-utility `@property` boilerplate.

Net: on this baseline TeaCSS is faster across the measured range and still roughly half the bytes on the large corpus. Absolute times remain machine- and run-specific; the ratio and the size deltas are the portable signal.

---

## Class merge — `@teacss/automerge` `cn` (`merge-bench.mjs`)

Component base + caller override (where conflicts live), N=20k distinct overrides.
No tailwind-merge comparison (its conflict table is Tailwind's vocabulary, not
comparable on TeaCSS syntax); `clsx` is the concat-only floor.

```
  clsx (concat only)          ~30 M ops/s     ~32 ns/op   ← floor, does no merging
  cn cold (cache off)          ~0.2 M ops/s   ~5300 ns/op  ← full merge each call
  cn hot (repeat, cache on)    ~5 M ops/s     ~196 ns/op   ← call-site/LRU hit
```

- **Cache amortizes ~27×** (cold ~5.3µs → hot ~196ns). Real components call `cn`
  once per render with stable inputs → the hot path dominates.
- **0-mismatch** over 20k inputs: cached vs uncached and repeated calls agree
  (deterministic + cache-stable).
- The cold path is `Set`-allocation-bound (per-token footprint sets + pairwise
  containment); a faster cold path is possible (array/bitset footprints) but not
  needed for runtime use — left as future work.
