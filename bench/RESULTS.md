# Baseline results

_Captured 2026-06-26 · Apple M2 Max (12 cores) · bun 1.3.14 / node v26.3.0 / darwin arm64 · tailwindcss 4.3.1 · lightningcss 1.32.0_

Two corpora: SIMPLE (common utilities) and EXTREME (deep variant stacks, complex arbitrary values, uncommon variants). Methodology + interpretation: see [README.md](README.md). Absolute ms are machine-specific — the ratio is the portable signal.

```
setup-only (one-time config/theme parse): TeaCSS 0.7ms · Tailwind 1.4ms
(generation ≈ cold-total − setup. ratio <1 = TeaCSS smaller/faster.)

══ SIMPLE — common utilities ══
corpus 1074 pairs → 1062 emit on BOTH (dropped 12)

  perf (cold: fresh engine + generate N, median 7)
    N      TeaCSS     Tailwind   ratio
    200    3.8ms      2.6ms      1.45x
    1062   16.9ms     8.1ms      2.09x

  size (1062 utils, utilities-only, lightningcss-minified)
              raw       min       gzip      
    TeaCSS    52.3KB    50.1KB    6.4KB     
    Tailwind  62.1KB    53.0KB    8.5KB     
    ratio               0.95x     0.75x     

══ EXTREME — deep stacks · arbitrary values · uncommon variants ══
corpus 298 pairs → 257 emit on BOTH (dropped 41)

  perf (cold: fresh engine + generate N, median 7)
    N      TeaCSS     Tailwind   ratio
    200    3.2ms      3.1ms      1.03x
    257    4.0ms      3.5ms      1.13x

  size (257 utils, utilities-only, lightningcss-minified)
              raw       min       gzip      
    TeaCSS    18.1KB    17.5KB    2.5KB     
    Tailwind  64.4KB    42.1KB    4.2KB     
    ratio               0.41x     0.60x     
```
