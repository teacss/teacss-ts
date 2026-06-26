# Baseline results

_Captured 2026-06-26 · Apple M2 Max (12 cores) · bun 1.3.14 / node v26.3.0 / darwin arm64 · tailwindcss 4.3.1 · lightningcss 1.32.0_

Methodology + fairness protocol: see [README.md](README.md). Absolute ms are machine-specific — the ratio is the portable signal.

```
corpus: 1080 candidate pairs
validated: 1066 pairs emit on BOTH tools (dropped 14 unmatched)

PERFORMANCE — cold build (fresh engine + generate N utils), median of 7

  N      TeaCSS      Tailwind    ratio
  200    3.9ms       2.7ms       1.43x
  1000   16.9ms      8.7ms       1.94x
  1066   16.2ms      8.7ms       1.86x

  setup-only (one-time config/theme parse): TeaCSS 0.4ms  ·  Tailwind 1.0ms
  → generation ≈ cold-total − setup. (Both engines cache within an instance, so repeated warm builds of the same set measure cache hits, not work — omitted.)

OUTPUT SIZE — 1066 utilities, utilities-only, lightningcss-minified

            raw        min        gzip       
  TeaCSS    52.4KB     50.2KB     6.4KB      
  Tailwind  62.3KB     53.1KB     8.5KB      
  ratio                0.95x      0.75x      

(ratio <1 = TeaCSS smaller. Color values come from different ramps, so color-utility bytes reflect value strings too, not only the engine.)
```
