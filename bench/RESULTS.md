# Baseline results

## Correctness-gated application lifecycle — 2026-07-17

_Captured from clean commit
`5901be1bb55a2e6675f7ec17cf8481eb69379aaf` · Apple M2 Max, arm64,
64GB RAM · macOS (Darwin 24.6.0) · Bun 1.3.14 / Node 24.9.0 · Chrome
150.0.7871.125 · TeaCSS 0.3.0 · Tailwind CSS 4.3.2 · Vite 8.1.3 · React
19.2.7 · Lightning CSS 1.32.0. The existing Storybook development service
remained active throughout all three captures._

This snapshot reports the median of three independent batch medians. Each
batch used two warmups and twenty measured samples per side, alternating which
framework ran first. The fixture contains 100 TSX modules, 5,000 benchmark
elements, 50,000 static class occurrences, and 1,000 unique classes. Every
batch passed selector and declaration parity, fixed-corpus, Vite output-hash,
same-poll HMR DOM/CSS, and browser DOM/CSSOM/geometry gates before it was
accepted.

**Historical preset-loading label:** this snapshot predates the split
benchmark protocol. Its TeaCSS Vite, HMR, and production browser fixtures all
loaded the relative `benchmark-preset.mjs` (`local-preset`). These rows must not
be presented as `bare-package-preset` results or combined with either variant.
The historical TeaCSS fixture also imported its configuration entry into the
runtime bundle; the current fixture follows the documented virtual-stylesheet
usage and does not. Consequently, the historical TeaCSS CSS size and hash rows
are not directly comparable with the current fixture or attributable solely to
preset loading. Re-run the current suite to obtain the primary bare-package
reports and the separate local-preset diagnostics.

This capture also predates the explicit preset-transform disk-cache protocol.
It records neither an isolated empty cache nor a dedicated prime, so its local
preset rows have an unknown cache state. Do not relabel them `empty-cold`,
`warm-prime`, or `disabled`, and do not use them to quantify the current cache.
Current cache diagnostics keep those three states in separate raw reports and
never average or ratio them together.

All three aggregate reports were independently audited as citable under the
then-current contract. They predate the current exact runtime, raw-comparison,
and preset-transform telemetry gates and therefore must not be described as
passing the current citable schema. They record
one repository fingerprint (`7c8fe001...38f05`), one composite dependency hash
(`016678dd...f03e`), and one 84-file TeaCSS build hash
(`43cb04a5...5ae5`). The commit, worktree, both lockfiles, 1,086 installed
benchmark dependency artifacts, and all build outputs remained unchanged
throughout every batch.

Ratios below are TeaCSS divided by Tailwind; lower is faster or smaller.
`defaults` retains each integration's documented pipeline behavior, while
`normalized` removes preflights and gives both sides the same final Lightning
CSS transform. These modes answer different questions and are not averaged.
Every batch-spread value is
`(maximum batch median - minimum batch median) / median of the three batch medians`;
it is not a per-sample standard deviation.

### Production Vite build — historical `local-preset`

Wall time covers fresh-process framework loading, scanning, generation,
transforms, minification, bundling, and output writes. CPU is the summed child
CPU time. Peak RSS is the median of each batch's per-process maxima.

| Workload | Pipeline | Tailwind wall | TeaCSS wall | Wall ratio | CPU ratio | Peak RSS, TW / Tea | Wall spread, TW / Tea |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `native-literal` | defaults | 213.09ms | 957.92ms | 4.50× | 3.68× | 217.0 / 428.9MiB | 0.49% / 0.76% |
| `native-literal` | normalized | 203.83ms | 946.91ms | 4.65× | 3.80× | 218.0 / 435.1MiB | 0.81% / 0.08% |
| `semantic-direct` | defaults | 234.67ms | 997.32ms | 4.25× | 3.24× | 230.8 / 445.4MiB | 0.61% / 0.43% |
| `semantic-direct` | normalized | 211.18ms | 990.47ms | 4.69× | 3.61× | 228.8 / 445.8MiB | 1.20% / 0.76% |

Within each framework, workload, and pipeline combination, the CSS output was
byte-identical across all measured samples and batches.

| Workload | Pipeline | Raw bytes, TW / Tea | Raw ratio | Gzip bytes, TW / Tea | Gzip ratio |
| --- | --- | ---: | ---: | ---: | ---: |
| `native-literal` | defaults | 34,577 / 71,730 | 2.07× | 6,964 / 14,538 | 2.09× |
| `native-literal` | normalized | 30,643 / 34,609 | 1.13× | 5,504 / 5,026 | 0.91× |
| `semantic-direct` | defaults | 60,036 / 86,268 | 1.44× | 11,608 / 19,453 | 1.68× |
| `semantic-direct` | normalized | 55,732 / 49,147 | 0.88× | 10,326 / 9,987 | 0.97× |

### Vite HMR — historical `local-preset`

These are edit-to-browser-acknowledgement totals. Each sample starts a fresh
development server, loads the full fixture in Chrome, applies one edit, and
waits for scenario-specific DOM, computed-style, and stylesheet state.

| Pipeline / edit | Tailwind | TeaCSS | Tea / TW | Batch spread, TW / Tea |
| --- | ---: | ---: | ---: | ---: |
| defaults / no-op source edit | 97.55ms | 170.56ms | 1.75× | 16.57% / 6.45% |
| defaults / existing token | 87.32ms | 174.18ms | 1.99× | 21.37% / 0.68% |
| defaults / new token | 94.25ms | 200.83ms | 2.13× | 31.59% / 2.35% |
| defaults / delete token | 111.81ms | 200.41ms | not comparable | 22.60% / 1.87% |
| defaults / config | 72.57ms | 609.99ms | 8.41× | 25.75% / 7.21% |
| normalized / no-op source edit | 82.04ms | 169.68ms | 2.07× | 8.05% / 3.11% |
| normalized / existing token | 92.40ms | 156.35ms | 1.69× | 15.78% / 10.71% |
| normalized / new token | 86.41ms | 186.93ms | 2.16× | 44.76% / 9.08% |
| normalized / delete token | 80.03ms | 194.89ms | not comparable | 10.06% / 4.75% |
| normalized / config | 75.94ms | 573.34ms | 7.55× | 92.36% / 8.11% |

Deletion remains a policy-inclusive diagnostic: TeaCSS removes the obsolete
selector while Tailwind retains it, so both reports set the ratio to `null`.
The Tailwind batch medians for normalized new-token and config updates varied
by 44.76% and 92.36%, respectively. The direction was consistent in these
three batches, but the exact HMR ratios should not be treated as stable point
estimates.

### Browser class application — historical `local-preset` fixture build

Only normalized mode passed cross-framework baseline and terminal geometry
equivalence. These metrics isolate restoring all 50,000 class occurrences on
5,000 already-rendered elements after removing and stabilizing them.

| Metric | Tailwind | TeaCSS | Tea / TW | Batch spread, TW / Tea |
| --- | ---: | ---: | ---: | ---: |
| Wall | 10.800ms | 10.700ms | 0.991× | 1.39% / 1.87% |
| Recalculate style | 5.463ms | 5.546ms | 1.015× | 1.13% / 3.34% |
| Layout | 2.616ms | 2.589ms | 0.990× | 1.30% / 3.48% |
| Task | 12.979ms | 12.950ms | 0.998× | 0.60% / 1.31% |

All four central ratios fall between 0.990× and 1.015×, within the observed
batch spread; this capture supports runtime class-application parity, not a
browser-speed advantage for either framework. Browser `defaults` is retained
only as a diagnostic because the class-free and restored geometry differed
between frameworks in all three batches, so its comparison metrics are `null`.

### Interpretation and limits

- Fresh TeaCSS Vite builds are consistently slower in this fixture and use
  roughly twice Tailwind's peak RSS. The fresh-build path and configuration HMR
  are the clearest optimization targets; attributing fresh-build cost to an
  individual stage requires separate profiling.
- With a shared normalized transform, generated CSS is close in size: TeaCSS
  is 0.91× gzip for `native-literal` and 0.88× raw / 0.97× gzip for
  `semantic-direct`. The default pipelines emit materially different
  scaffolding and must be evaluated separately.
- Normalized browser class application is effectively tied at this scale.
- `native-literal` is a controlled application-shaped workload, not a trace of
  a production site. `semantic-direct` is a broad parser/coverage stress case,
  not idiomatic Tailwind. These results establish reproducible behavior for the
  frozen fixture; they do not establish universal framework performance.

Re-run `bun run bench:all` on a clean commit when the engines, integrations,
fixture, dependencies, or machine change.

## Strict literal-only generation — 2026-07-16

_Captured on engine commit `b5ac9ee4` · Apple M2 Max, arm64 · macOS 15.7.5
(24G624) · Bun 1.3.14 / Node 24.9.0 · Tailwind CSS 4.3.2 · Lightning CSS
1.32.0 · Storybook development service remained active during capture._

The table reports the median of three independent runner medians. Each runner
used ten measured samples after two warmups, with an equal 5/5 split of which
engine ran first. Setup was measured separately at TeaCSS 1.05ms and Tailwind
0.64ms. All 31,000 candidate pairs passed raw coverage and exact declaration
validation before timing.

| Utilities | TeaCSS | Tailwind | TeaCSS / Tailwind |
| ---: | ---: | ---: | ---: |
| 200 | 5.84ms | 0.66ms | 8.85× |
| 2,000 | 18.63ms | 6.97ms | 2.67× |
| 10,000 | 74.48ms | 36.55ms | 2.04× |
| 31,000 | 339.77ms | 129.27ms | 2.63× |

| 31,000 utilities | TeaCSS | Tailwind | TeaCSS / Tailwind |
| --- | ---: | ---: | ---: |
| Minified | 1050.9KB | 994.3KB | 1.06× |
| Gzip | 148.0KB | 159.0KB | 0.93× |

This result covers complete CSS generation for literal utilities only. It does
not measure theme aliases, variants, incremental rebuilds, file scanning, or
browser runtime behavior. Re-run `bun run bench` before citing it on another
machine.

---

> Historical TeaCSS-versus-Tailwind snapshot: the SIMPLE, EXTREME, and HEAVY
> corpora below came from the retired permissive harness, which permissively
> filtered and reported non-emitting pairs rather than treating them as failures.
> Do not compare these rows with the current strict literal-only benchmark. From
> the repository root, run `bun run bench` to capture a current result.

_Captured 2026-06-28 · Apple M2 Max (12 cores) · bun 1.3.14 / node v26.3.0 / darwin arm64 · tailwindcss 4.3.1 · lightningcss 1.32.0 · after the generation-hot-path optimizations (#698 sync fast-path · #699 prefix bucketing · #702 GC round 1 · v00.49 condition descriptor cache)_

Three corpora: SIMPLE (common utilities), EXTREME (deep variant stacks, complex arbitrary values, uncommon variants), and HEAVY (SIMPLE + thousands of arbitrary values × depth-≤6 variant stacks, ≈107k utilities, swept to 100k). The retired protocol is summarized in this section; the current README documents only its strict replacement. Absolute ms are machine-specific — the ratio is the portable signal. HEAVY uses median-2, so its large-N rows carry run-to-run noise (±~10%); the trend is stable across runs.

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

## Class merge — v02.01 pre-implementation baseline

This is the fixed pre-runtime-change baseline for the v02.01 shape-driven merge
work. It was captured from commit
`703a9f40d227d60af79664fd179d99287ec27e8b` after a clean production build.
The three execution capture timestamps were `2026-07-15T17:24:36.456Z`,
`2026-07-15T17:27:56.945Z`, and `2026-07-15T17:31:33.603Z`.

Environment:

- Bun `1.3.14`.
- Apple M2 Max, arm64.
- macOS `15.7.5`, build `24G624`.
- Runtime worktree clean for `packages-engine/merge`, both preset packages, and
  the `teacss` integration at capture time.

Capture command:

```sh
bun run build
bun bench/merge-bench.mjs --baseline --json
```

### Protocol

- The deterministic semantic corpus contains exactly 20,000 inputs. Its SHA-256
  is `9439bea4afd57aa5cf7ab326b096b932d182e17438badeb84d9a6e6eb17aaee2`.
- Each throughput scenario uses 2,000 warm-up calls followed by 300,000 measured
  calls per round for seven rounds. Each execution value below is the median of
  those seven rounds.
- Each all-overlap size uses 500 warm-up calls followed by 5,000 measured calls
  per round for seven rounds.
- Module evaluation, merger construction/static snapshot, and each first-call
  scenario use 30 fresh Bun child processes. The first five internally timed
  samples are discarded; each execution value is the median of the remaining
  25, so process launch time is excluded.
- The complete protocol ran three times. The reported central result is the
  median of the three execution medians.
- The icon package did not yet export its v02.01 local `cn`, so the icon-local
  first-call baseline uses the harness's equivalent lazy single-plugin wrapper.
  It is explicitly tagged `baseline-proxy`; post-implementation measurement must
  use the public export.

The noise formula is
`(maximum execution median - minimum execution median) / median of the three execution medians`.
The measured maximum relative spread was `19.7491607721%`, which is larger than
the 3% floor and therefore becomes the baseline noise threshold. The limiting
metric was `allOverlap.8.medianOpsPerSecond`.

### Fresh-process timings

All values are nanoseconds; lower is better.

| Scenario | Execution 1 | Execution 2 | Execution 3 | Median of medians | Relative spread |
| --- | ---: | ---: | ---: | ---: | ---: |
| Module evaluation (`teacss`) | 8,784,792 | 9,050,500 | 9,105,833 | 9,050,500 | 3.5472% |
| `createMerger()` construction/static snapshot | 21,291 | 22,000 | 21,334 | 21,334 | 3.3233% |
| Standard-local first call | 1,635,333 | 1,659,583 | 1,718,166 | 1,659,583 | 4.9912% |
| Icon-local first call (`baseline-proxy`) | 549,083 | 578,000 | 574,666 | 574,666 | 5.0320% |
| Unified first call | 1,840,375 | 1,889,833 | 1,938,792 | 1,889,833 | 5.2077% |

### Throughput

All values are operations per second; higher is better. The first six scenarios
run with the merger cache disabled. `Cache hit` repeatedly invokes one stable
input through the normal unified cached entry.

| Scenario | Execution 1 | Execution 2 | Execution 3 | Median of medians | Relative spread |
| --- | ---: | ---: | ---: | ---: | ---: |
| Short, cache off | 557,826.417 | 545,100.808 | 503,515.447 | 545,100.808 | 9.9635% |
| Long, cache off | 32,429.353 | 31,698.429 | 28,275.802 | 31,698.429 | 13.1033% |
| Multi-plugin, cache off | 34,838.014 | 36,362.296 | 32,917.760 | 34,838.014 | 9.8873% |
| Structural discriminator, cache off | 199,334.792 | 208,484.207 | 202,491.535 | 202,491.535 | 4.5184% |
| Sequence reset, cache off | 261,156.004 | 276,337.443 | 266,000.405 | 266,000.405 | 5.7073% |
| Aggregate semantic corpus, cache off | 69,943.091 | 66,516.934 | 64,647.392 | 66,516.934 | 7.9614% |
| Cache hit | 496,697.000 | 490,671.785 | 493,812.834 | 493,812.834 | 1.2201% |

### All-overlap diagnostic

All values are operations per second; higher is better.

| Tokens | Execution 1 | Execution 2 | Execution 3 | Median of medians | Relative spread |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 291,603.289 | 234,739.944 | 287,927.908 | 287,927.908 | 19.7491607721% |
| 32 | 36,616.803 | 32,507.727 | 36,436.333 | 36,436.333 | 11.2774% |
| 128 | 3,107.146 | 3,227.287 | 3,016.748 | 3,107.146 | 6.7759% |

### Correctness

Each complete execution checked the same 20,000 inputs across three comparisons:
cached versus uncached, repeated cached calls, and unified versus explicit
composition. That is 60,000 comparisons per execution and 180,000 across all
three executions.

| Execution | Cached/uncached mismatches | Repeated-call mismatches | Unified/explicit mismatches | Total mismatches | Output-length checksum |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | 0 | 0 | 0 | 1,944,361 |
| 2 | 0 | 0 | 0 | 0 | 1,944,361 |
| 3 | 0 | 0 | 0 | 0 | 1,944,361 |

### Minified production runtime size

These bytes come from the clean production `dist` files, which are already
minified by the package builds. Direct size measures the named entry file.
Reachable size follows its TeaCSS runtime imports and relative chunks, dedupes
files within that graph, sums raw bytes, and gzips the concatenated graph once.

| Public entry | Direct raw | Direct gzip | Reachable raw | Reachable gzip |
| --- | ---: | ---: | ---: | ---: |
| `@teacss/merge` | 4,501 | 1,820 | 4,501 | 1,823 |
| `@teacss/preset-standard/merge` | 76,378 | 22,040 | 125,167 | 37,557 |
| `@teacss/preset-icons/merge` | 190 | 175 | 375 | 282 |
| `teacss` | 171 | 136 | 125,713 | 37,791 |

The `teacss` reachable row is the deduplicated default runtime aggregate. The
post-implementation aggregate must not exceed `125,713` raw bytes or `37,791`
gzip bytes. Against this baseline, cache-disabled aggregate throughput must
improve by more than `19.7491607721%`, cache-hit throughput may regress by at
most 5%, each all-overlap size may not regress beyond the same noise threshold
without explicit change review, and all correctness comparisons must remain at
zero mismatches.

---

## Class merge — v02.01 post-implementation

This is the three-execution post-implementation report for the v02.01
shape-driven merge work. It was captured from the implementation working tree
based on commit `703a9f40d227d60af79664fd179d99287ec27e8b`, after a clean
production build. The capture timestamps were `2026-07-15T18:45:16.099Z`,
`2026-07-15T18:47:32.508Z`, and `2026-07-15T18:49:51.323Z`.

The environment and fixed protocol match the pre-implementation baseline:
Bun 1.3.14, Apple M2 Max, macOS 15.7.5 (24G624), arm64, the same 20,000-input
corpus and SHA-256
`9439bea4afd57aa5cf7ab326b096b932d182e17438badeb84d9a6e6eb17aaee2`,
and the same warm-up, measured-round, and fresh-process counts. Unlike the
baseline proxy, icon-local first-call measurement now uses the public export.

Capture command:

```sh
bun run build
bun bench/merge-bench.mjs --json
```

The fixed pass/fail noise budget remains the pre-implementation value,
`19.7491607721%`. The post runs themselves had a maximum relative spread of
`11.6834075293%`, again at the 8-token all-overlap diagnostic; that observation
does not redefine the release gate.

### Fresh-process timings

All values are nanoseconds; lower is better. Relative change compares the post
median of execution medians with the pre-implementation median.

| Scenario | Execution 1 | Execution 2 | Execution 3 | Post median of medians | Pre median | Relative change |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Module evaluation (`teacss`) | 6,955,042 | 7,012,625 | 7,118,625 | 7,012,625 | 9,050,500 | -22.5167% |
| `createMerger()` construction/static snapshot | 493,208 | 501,625 | 514,542 | 501,625 | 21,334 | +2,251.2937% |
| Standard-local first call | 1,406,042 | 1,549,791 | 1,541,167 | 1,541,167 | 1,659,583 | -7.1353% |
| Icon-local first call (`public-export`) | 668,000 | 693,791 | 695,542 | 693,791 | 574,666 | +20.7294% |
| Unified first call | 1,255,250 | 1,303,833 | 1,299,916 | 1,299,916 | 1,889,833 | -31.2153% |

Construction/static snapshot rose from 21,334ns to 501,625ns, or about
23.5129×. This is the cost of the new creation-time plugin composition,
metadata validation, and snapshot contract. Fresh construction has no release
gate, but the increase is reported explicitly rather than folded into the
first-call improvements. The icon-local comparison also crosses from the
baseline proxy to the new public `cn`, so it is not a like-for-like entrypoint
comparison.

### Throughput

All values are operations per second; higher is better. The first six rows use
cache-disabled mergers; cache hit repeatedly invokes one stable input through
the normal unified cached entry.

| Scenario | Execution 1 | Execution 2 | Execution 3 | Post median of medians | Pre median | Relative change |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Short, cache off | 674,306.749 | 652,664.416 | 634,938.944 | 652,664.416 | 545,100.808 | +19.7328% |
| Long, cache off | 49,591.849 | 48,661.141 | 47,882.394 | 48,661.141 | 31,698.429 | +53.5128% |
| Multi-plugin, cache off | 57,875.271 | 57,422.577 | 56,189.876 | 57,422.577 | 34,838.014 | +64.8274% |
| Structural discriminator, cache off | 353,632.303 | 347,438.400 | 335,923.615 | 347,438.400 | 202,491.535 | +71.5817% |
| Sequence reset, cache off | 367,015.613 | 364,122.854 | 347,714.751 | 364,122.854 | 266,000.405 | +36.8881% |
| Aggregate, cache off | 101,109.761 | 107,901.778 | 104,614.821 | 104,614.821 | 66,516.934 | +57.2755% |
| Cache hit | 494,473.469 | 490,336.590 | 481,245.399 | 490,336.590 | 493,812.834 | -0.7040% |

The required cache-disabled throughput gate applies to the aggregate row, not
to every diagnostic scenario. Aggregate improved by 57.2755%, comfortably
above the fixed 19.7491607721% baseline threshold. Cache-hit throughput
regressed by 0.7040%, within its separate 5% allowance.

### All-overlap diagnostic

All values are operations per second; higher is better.

| Tokens | Execution 1 | Execution 2 | Execution 3 | Post median of medians | Pre median | Relative change |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 261,799.527 | 260,371.468 | 231,379.268 | 260,371.468 | 287,927.908 | -9.5706% |
| 32 | 36,620.859 | 36,343.978 | 33,545.518 | 36,343.978 | 36,436.333 | -0.2535% |
| 128 | 3,117.310 | 3,081.911 | 3,252.149 | 3,117.310 | 3,107.146 | +0.3271% |

The 8- and 32-token regressions remain inside the fixed 19.7491607721%
baseline-noise allowance; the 128-token diagnostic improved by 0.3271%.

### Correctness

Each execution checked 20,000 inputs across cached/uncached, repeated-call, and
unified/explicit comparisons. Across the three executions this is 60,000
corpus inputs, each subjected to all three comparisons (180,000 comparison
results). Every mismatch count remained zero and every execution produced the
same output-length checksum.

| Execution | Inputs | Cached/uncached mismatches | Repeated-call mismatches | Unified/explicit mismatches | Total mismatches | Output-length checksum |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 20,000 | 0 | 0 | 0 | 0 | 1,944,361 |
| 2 | 20,000 | 0 | 0 | 0 | 0 | 1,944,361 |
| 3 | 20,000 | 0 | 0 | 0 | 0 | 1,944,361 |

### Minified production runtime size

The following clean-build values were identical in all three executions.

| Public entry | Direct raw, pre → post | Direct gzip, pre → post | Reachable raw, pre → post | Reachable gzip, pre → post |
| --- | ---: | ---: | ---: | ---: |
| `@teacss/merge` | 4,501 → 8,173 | 1,820 → 3,056 | 4,501 → 8,173 | 1,823 → 3,059 |
| `@teacss/preset-standard/merge` | 76,378 → 24,470 | 22,040 → 6,802 | 125,167 → 35,309 | 37,557 → 10,329 |
| `@teacss/preset-icons/merge` | 190 → 376 | 175 → 275 | 375 → 8,734 | 282 → 3,308 |
| `teacss` | 171 → 217 | 136 → 140 | 125,713 → 36,087 | 37,791 → 10,567 |

The `@teacss/merge` entry grows because it now exposes the public plugin
protocol, classification/finalization contracts, and creation-time validation.
The icon entry grows because its new public local `cn` reaches the merge
runtime. Those increases are more than offset by the standard entry shrinking
after removal of runtime value validators and the obsolete all-reset path.

The deduplicated default-runtime aggregate is the `teacss` reachable graph:
36,087 raw bytes and 10,567 gzip bytes, down 89,626 raw bytes (-71.2941%) and
27,224 gzip bytes (-72.0383%) from baseline.

### Release gates

All fixed gates pass. The 19.7491607721% figure below is always the pre-change
baseline noise threshold.

| Gate | Requirement | Observed | Result |
| --- | --- | ---: | --- |
| Cache-disabled aggregate throughput | Improvement > 19.7491607721% | +57.2755% | PASS |
| Cache-hit throughput | Regression ≤ 5% | 0.7040% regression | PASS |
| 8-token all-overlap | Regression ≤ 19.7491607721% | 9.5706% regression | PASS |
| 32-token all-overlap | Regression ≤ 19.7491607721% | 0.2535% regression | PASS |
| 128-token all-overlap | Regression ≤ 19.7491607721% | 0.3271% improvement | PASS |
| Default-runtime aggregate raw size | ≤ 125,713 bytes | 36,087 | PASS |
| Default-runtime aggregate gzip size | ≤ 37,791 bytes | 10,567 | PASS |
| Correctness | Zero mismatches in all comparisons | 0 | PASS |
