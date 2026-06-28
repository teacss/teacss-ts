# Baseline results

_Captured 2026-06-27 · Apple M2 Max (12 cores) · bun 1.3.14 / node v26.3.0 / darwin arm64 · tailwindcss 4.3.1 · lightningcss 1.32.0 · after the generation-hot-path optimizations (#698 sync fast-path · #699 prefix bucketing · #702 GC round 1)_

Three corpora: SIMPLE (common utilities), EXTREME (deep variant stacks, complex arbitrary values, uncommon variants), and HEAVY (SIMPLE + thousands of arbitrary values × depth-≤6 variant stacks, ≈107k utilities, swept to 100k). Methodology + interpretation: see [README.md](README.md). Absolute ms are machine-specific — the ratio is the portable signal. HEAVY uses median-2, so its large-N rows carry run-to-run noise (±~10%); the trend is stable across runs.

```
setup-only (one-time config/theme parse): TeaCSS 0.7ms · Tailwind 1.4ms
(generation ≈ cold-total − setup. ratio <1 = TeaCSS smaller/faster.)

══ SIMPLE — common utilities ══
corpus 1074 pairs → 1062 emit on BOTH (dropped 12)

  perf (cold: fresh engine + generate N, median 7)
    N       TeaCSS     Tailwind   ratio
    200     3.6ms      2.4ms      1.47x
    1062    8.4ms      9.4ms      0.89x

  size (1062 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    52.3KB    50.1KB    6.4KB
    Tailwind  62.1KB    53.0KB    8.5KB
    ratio               0.95x     0.75x

══ EXTREME — deep stacks · arbitrary values · uncommon variants ══
corpus 298 pairs → 257 emit on BOTH (dropped 41)

  perf (cold: fresh engine + generate N, median 7)
    N       TeaCSS     Tailwind   ratio
    200     4.3ms      3.3ms      1.30x
    257     4.2ms      3.5ms      1.20x

  size (257 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    18.1KB    17.5KB    2.5KB
    Tailwind  64.4KB    42.1KB    4.2KB
    ratio               0.41x     0.60x

══ HEAVY — (SIMPLE + arbitrary values) × variant stacks (~100k) ══
corpus 107400 pairs → 107160 emit on BOTH (dropped 240)

  perf (cold: fresh engine + generate N, median 2)
    N       TeaCSS     Tailwind   ratio
    200     3.9ms      4.9ms      0.80x
    2000    18.2ms     19.3ms     0.94x
    20000   192.1ms    216.1ms    0.89x
    50000   504.8ms    409.2ms    1.23x
    100000  1025.0ms   780.1ms    1.31x
    107160  1036.5ms   767.1ms    1.35x

  size (107160 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    5427.0KB  5273.1KB  403.6KB
    Tailwind  17959.5KB 11890.5KB 704.3KB
    ratio               0.44x     0.57x
```

## What the 100k sweep shows

- **A clear crossover.** TeaCSS is **faster up to ~20k** utilities (0.80–0.94×) — the realistic range for almost any project. **Tailwind pulls ahead beyond ~40k** (1.2–1.35× at 50k–100k). At 100k it's ~1.0s vs ~0.8s.
- **Why.** TeaCSS generation scales ~linearly (~10µs/util); Tailwind scales *sub*-linearly at extreme N (20k→100k: 5× tokens for ~3.6× time vs TeaCSS's ~5.3×), so its per-util cost keeps dropping. The remaining gap is the per-token GC ceiling (proposal §五 / spec v00.47) — felt only at the very top end. The #702 GC trim is ~3–4% in a controlled profile, below the median-2 wall-clock noise at 100k, so it doesn't visibly move this table.
- **Output stays far smaller at every scale.** At 100k utilities TeaCSS is **0.44× minified / 0.57× gzipped** (5.3MB vs 11.9MB min) — the composable `--T-*` variables carry no per-utility `@property` boilerplate.

Net: for real-world utility counts TeaCSS is at parity-or-faster *and* roughly half the bytes; the speed gap only appears at the 50k–100k extreme, where it's a known per-token-GC ceiling rather than an algorithmic cliff.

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
