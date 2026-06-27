# Baseline results

_Captured 2026-06-27 · Apple M2 Max (12 cores) · bun 1.3.14 / node v26.3.0 / darwin arm64 · tailwindcss 4.3.1 · lightningcss 1.32.0_

Three corpora: SIMPLE (common utilities), EXTREME (deep variant stacks, complex arbitrary values, uncommon variants), and HEAVY (SIMPLE × variant stacks, ~20× scale). Methodology + interpretation: see [README.md](README.md). Absolute ms are machine-specific — the ratio is the portable signal.

```
setup-only (one-time config/theme parse): TeaCSS 0.8ms · Tailwind 1.6ms
(generation ≈ cold-total − setup. ratio <1 = TeaCSS smaller/faster.)

══ SIMPLE — common utilities ══
corpus 1074 pairs → 1062 emit on BOTH (dropped 12)

  perf (cold: fresh engine + generate N, median 7)
    N       TeaCSS     Tailwind   ratio
    200     2.9ms      2.9ms      0.98x
    1062    9.9ms      10.5ms     0.94x

  size (1062 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    52.3KB    50.1KB    6.4KB
    Tailwind  62.1KB    53.0KB    8.5KB
    ratio               0.95x     0.75x

══ EXTREME — deep stacks · arbitrary values · uncommon variants ══
corpus 298 pairs → 257 emit on BOTH (dropped 41)

  perf (cold: fresh engine + generate N, median 7)
    N       TeaCSS     Tailwind   ratio
    200     3.9ms      3.6ms      1.08x
    257     3.4ms      4.1ms      0.83x

  size (257 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    18.1KB    17.5KB    2.5KB
    Tailwind  64.4KB    42.1KB    4.2KB
    ratio               0.41x     0.60x

══ HEAVY — SIMPLE × variant stacks (~20× scale) ══
corpus 21480 pairs → 21240 emit on BOTH (dropped 240)

  perf (cold: fresh engine + generate N, median 3)
    N       TeaCSS     Tailwind   ratio
    200     2.9ms      2.9ms      1.00x
    2000    18.0ms     19.9ms     0.90x
    10000   113.4ms    104.6ms    1.08x
    21240   238.0ms    189.1ms    1.26x

  size (21240 utils, utilities-only, lightningcss-minified)
              raw       min       gzip
    TeaCSS    907.6KB   879.4KB   81.0KB
    Tailwind  2866.2KB  2083.9KB  152.7KB
    ratio               0.42x     0.53x
```

## Bottleneck (CPU profile of HEAVY, ~21k utilities)

`bun run profile` over the HEAVY corpus, self-time:

```
21.6%  garbage collector (native)
13.5%  match            generator.ts  — variant matching (per-pass scan of all variants)
 9.3%  parse            generator.ts  — rule dispatch (parseUtil inner)
 4.7%  parseToken       token.ts
 3.4%  parseUtil        generator.ts
 3.1%  matchVariants    generator.ts
 2.8%  handleVariantResult
 2.6%  parseClassToken  token.ts
```

The per-token pipeline (`parseToken → matchVariants → parseUtil → parse`) is async
all the way down, but the work is almost entirely synchronous — there are only 10
variants and all of them match synchronously. Each token still `await`s every
variant and wraps single results in `Promise.all`, so ~21k tokens spawn hundreds
of thousands of short-lived promises. That allocation churn is the **22% GC** and a
large share of the `match` / `parse` self-time. Scaling stays ~linear (10k→21k ≈
2.0× tokens for ≈2.1× time), so the gap is a constant per-token factor, not an
algorithmic blow-up.
