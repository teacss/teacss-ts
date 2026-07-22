# TeaCSS Benchmarks

**Reproducible, correctness-gated TeaCSS and Tailwind CSS v4 comparisons.**

The benchmark directory is isolated from the workspace so its pinned Vite,
React, Tailwind, Lightning CSS, Playwright, and CSS parser dependencies do not
affect package builds. These suites answer separate lifecycle questions; no
single number is presented as universal framework performance.

The benchmark pins Lightning CSS to the exact version resolved by both the
Tailwind and Vite pipelines. Validation aborts before correctness checks or
timing if any of those three installed versions drift apart.

## Run from the repository root

Build the local packages and validate every frozen corpus and generated CSS
contract before collecting timings. This also proves that the byte-identical
bare-package and local TeaCSS presets emit identical validated Vite output and
runs one real fresh-process sample through each preset-transform disk-cache
state (`disabled`, `empty-cold`, and `warm-prime`):

```sh
bun run bench:validate
```

Run one lifecycle at a time:

```sh
bun run bench          # direct engine generation
bun run bench:native   # native source scanner vs current JS and pinned Oxide
bun run bench:vite     # fresh production Vite builds, both pipeline modes
bun run bench:hmr      # Vite development updates in Chrome
bun run bench:browser  # production-page and isolated class-application metrics
bun run bench:preset-cache # local-preset transform cache states; no Tailwind ratio
bun run bench:representative # observed authored-source frequency Vite workload
```

`bench:native` is a warm-process diagnostic over paired synthetic literal
corpora. It compares scanner wall time, but does not claim equivalent work:
TeaCSS maintains source replacement/removal references and deltas, while the
Oxide comparison is add-only.

Run the complete validation and measurement sequence:

```sh
bun run bench:all
```

`bench:all` first performs frozen installs for both the root workspace and the
isolated benchmark project. It records the workspace `bun.lockb` fingerprint and
attests every installed benchmark dependency file and executable symlink, then
rebuilds the local TeaCSS workspaces and attests every emitted `dist` file. It
then runs the
correctness suite, direct diagnostic, the primary bare-package Vite
`native-literal` and `semantic-direct` workloads, a supplemental local-preset
Vite `native-literal` workload, primary bare-package HMR in both pipeline
modes, supplemental local-preset configuration HMR in both modes, and the
bare-package browser suite. It writes one
aggregate JSON artifact under the operating-system temporary directory and
prints only that path to stdout. The artifact embeds every child report,
including all raw Vite, HMR, and browser samples; the legacy direct benchmark is
retained separately as a labelled text diagnostic.

Choose a durable artifact path explicitly when the run needs to be reviewed or
archived:

```sh
bun run bench:all --output /tmp/teacss-tailwind-suite.json
```

For an end-to-end smoke test, `--quick` applies the one-warmup, three-sample
protocol to each measurement child while retaining all correctness gates:

```sh
bun run bench:all --quick --output /tmp/teacss-tailwind-suite-quick.json
```

Quick artifacts remain non-citable diagnostics. Omitting `--output` never
writes benchmark results into a version-controlled directory.

The aggregate contract accepts only the declared formal `20 + 2` or quick
`3 + 1` protocol, recomputes every Vite, HMR, and browser summary and
comparison from raw samples, and checks the complete workload/mode matrix.
Only a clean formal artifact whose suite runner and all eight measurement
children report a self-consistent Node runtime can be marked citable.

The HMR and browser suites require local Google Chrome. Set an explicit binary
when the Chrome channel is not discoverable:

```sh
TEACSS_BENCH_CHROME="/path/to/Google Chrome" bun run bench:browser
```

## Workloads

The primary application shape is fixed at 100 TSX modules, 50,000 static class
occurrences, and 1,000 unique classes. Every generated fixture carries its
shape and source hashes.

### `native-literal`

This is the default application workload. Tailwind uses native utility
families with literal values, such as `p-[1px]` and `w-[2px]`; TeaCSS uses the
declaration-shaped equivalents, such as `p:[1px]` and `w:[2px]`. Each pair must
produce the same canonical declaration.

It exercises common spacing, sizing, positioning, grid, and typography utility
paths without requiring either framework's theme. It remains a controlled
synthetic workload: its frequency is deterministic and it is not a trace of a
production application.

### `representative-app`

This supplemental production-build workload keeps the same 100 modules,
50,000 class occurrences, and 1,000 unique single-declaration utilities, but
replaces the uniform repetition with a frozen authored-source frequency prior.
It scans 125 non-test, non-generated Storybook source files and 16 source files
from the three TeaCSS examples (`astro-basic`, `react-rsbuild`, and
`react-vite`). Tests, generated vocabulary files, built output, fixtures,
dependency directories, and the Tailwind mirror examples are excluded.

The calibration uses TeaCSS's real source splitter. Exact catalog tokens count
directly; conditions and `!important` are parsed structurally and attributed to
their declaration body. Non-catalog splitter outputs are recorded but are not
guessed to be valid utilities. The frozen evidence currently contains 9,200
exact Storybook occurrences plus 165 parsed modifier forms, and 80 exact
example occurrences. Of those, 7,190 Storybook and 73 example occurrences map
to the 8,815 stable, single-declaration, non-recipe, non-composer candidates
used by this workload. There are 1,921 observed candidate tokens.

Candidate selection and frequency allocation contain no hand-authored family
weights or class hotlist:

- The most-observed eligible token from each of 345 vocabulary pages forms a
  breadth floor. Equal counts use a versioned SHA-256 rank, not source order.
- Remaining candidates are ranked globally by observed count and the same
  stable tie-break until the pair source contains exactly 1,000 unique TeaCSS
  tokens, Tailwind arbitrary-property tokens, and CSS declarations. Of those,
  996 were observed in authored source; four are breadth-only fillers.
- Every selected token receives one occurrence. A capped Hamilton allocation
  distributes the remaining 49,000 occurrences in proportion to its raw
  observed count. The per-token cap is 5,000, so a 10-token element never needs
  a duplicate class.
- A fixed seed distributes and shuffles the result into 5,000 unique-token
  bundles across 100 files.

The resulting family shares below are outputs of that process, not inputs:

| Family | Occurrences | Share |
| --- | ---: | ---: |
| Typography | 8,721 | 17.44% |
| Layout | 7,929 | 15.86% |
| Borders | 4,336 | 8.67% |
| Sizing | 3,263 | 6.53% |
| Alignment | 3,092 | 6.18% |
| Gutters | 2,630 | 5.26% |
| Flexbox | 2,319 | 4.64% |
| Backgrounds | 1,886 | 3.77% |
| Spacing | 1,758 | 3.52% |
| Grid | 1,598 | 3.20% |
| Remaining long tail | 12,468 | 24.94% |

This is a transparent, versioned synthetic model informed by this repository;
it is not production-user telemetry, rendered-DOM telemetry, or a trace of an
external application. Modifier occurrences influence the direct declaration
body's frequency, but the generated benchmark classes remain unconditioned, so
this workload does not measure condition parsing. Tailwind uses equivalent
arbitrary-property syntax rather than idiomatic aliases. Keep `native-literal`
for native-literal diagnostics and `semantic-direct` for breadth; do not
average the three workloads.

### `semantic-direct`

This breadth workload freezes 1,000 unique stable, direct, single-declaration
pairs selected round-robin from 333 TeaCSS vocabulary pages in 34 categories.
The Tailwind side uses its arbitrary-property form, `[property:value]`, so both
sides can represent exactly the same W3C declaration.

This workload is useful for broad semantic coverage and parser stress. It is
not representative of idiomatic Tailwind source, theme aliases, variants, or a
real application's long-tail class frequency. Results must be labelled
`semantic-direct`; do not call them real-app results.

Additional `unique-*` and `files-*` scenarios isolate unique-candidate and
module-count scaling. They are stress diagnostics, not application models.

## Correctness gates

Timing starts only after the applicable correctness checks pass:

- The committed semantic corpus must regenerate byte-for-byte from the current
  Storybook vocabulary sources.
- The representative calibration and pair-source manifests must regenerate
  byte-for-byte from their declared authored files, TeaCSS extractor/parser
  sources, vocabulary, selection seed, and observed token counts.
- Every application corpus manifest binds the complete pair set and exact
  occurrence/file topology with separate SHA-256 hashes. Changing only a
  frequency, order, or file assignment therefore changes workload identity.
- Generated TSX modules are read back before timing and must retain the exact
  per-target class sequence, frequency map, file count, and source hash.
- Direct engine output must contain all 1,000 semantic pairs. Each declaration
  is normalized through the same Lightning CSS version and compared pair by
  pair. Explicit `@property` resources are audited separately.
- Production Vite CSS must contain every expected selector. Normalized mode
  rejects unexpected utility selectors; default-mode framework scaffolding is
  retained and reported.
- The declarations in the actual built CSS are normalized again and compared
  with the expected declaration for every class. Selector-only success is not
  sufficient. Benchmark targets nested in conditional at-rules are rejected;
  unconditional organizational wrappers such as `@layer` remain valid.
- Every warmup and measured Vite output hash must equal the already validated
  correctness build, and measured hashes must remain identical to one another.
  Stable but incorrect timing output therefore cannot pass.
- Bare-package and local-preset variants must report byte-identical preset
  source hashes. For every Vite mode, complete output hashes, generated CSS
  hashes, selector coverage, and declaration validation must match before the
  variants can be reported. HMR configuration variants must likewise match
  preset hashes, retain exactly the declared measured sample count, prove the
  generated configuration target rule, and match every sample's pre/post
  live-corpus validation. Missing evidence fails closed rather than comparing
  absent values.
- Local-preset fixtures own an initially empty `node_modules` directory, so a
  cache observation cannot inherit `bench/node_modules/.cache`. Vite validation
  must prove the transition from zero entries to a populated cache before any
  measured build may be labelled `warm-prime`. `bench:validate` also executes
  one real fresh-process sample in every standalone cache state; transform
  misses/hits, cache entries, and per-state summaries all fail closed.
- Browser samples must match the fixture hash, DOM count, class-application
  target count, all 50,000 class occurrences, the exact 1,000-token frequency
  map, exact ordered target-id/class-name sequence, viewport, device scale,
  restored geometry fingerprint, and React-rendered LCP marker. The geometry
  fingerprint covers every target rectangle plus the body rectangle at 1/64-px
  precision, rather than relying on total page height alone. After timing is
  sealed, the live same-origin CSSOM must contain the correct declaration for
  all 1,000 tokens, and the exact target sequence is audited again inside the
  page without serializing the 50,000-class map into the measured process.
  Removing the classes must change the geometry fingerprint; restoring them
  must recover the initial class sequence, geometry, layout height, and target
  count. CDP
  setup, metric reads, console, page, request, navigation, or HTTP failures
  abort the run; negative CDP counter deltas are rejected rather than clamped.
- Before and after every HMR edit, the development page must match the 100-file,
  5,000 target, 50,000 occurrence, exact ordered target sequence, and exact
  1,000-token corpus contract. The live development CSS must also contain the
  correct declaration for every token in the same browser poll; DOM and CSS
  validity from different snapshots cannot be combined. The sequence is
  compared inside the page so the large class map is not copied into timing
  reports. The post-edit audit runs after edit-to-acknowledgement timing is
  sealed.
- HMR acknowledgement occurs only after the browser observes the expected DOM,
  computed style, and scenario-specific stylesheet state. Configuration updates
  additionally require the newly generated target selector.

## Pipeline modes

`defaults` retains each integration's documented production defaults,
including its normal preflight and optimization behavior. The source boundary
is still fixed to the same generated TSX and HMR files on both sides, so
dependency source cannot leak into one scanner.

`normalized` isolates utility processing: preflights and safelists are removed,
TeaCSS class compilation and its internal Lightning CSS pass are disabled,
Tailwind Vite optimization is disabled, and Vite applies one shared Lightning
CSS transform/minification pipeline. The aggregate suite reports both modes for
Vite build, HMR, and browser runtime; they answer different questions and
should not be averaged together.

## TeaCSS preset loading

Application benchmarks separate two ways of loading the exact same generated
TeaCSS preset source:

- `bare-package-preset` resolves `@teacss-bench/preset` from a synthetic
  fixture-local package. This is the primary Vite, HMR, and browser workload;
  it avoids charging TeaCSS for an editable relative configuration module when
  Tailwind has no equivalent local module in the mirrored fixture.
- `local-preset` resolves the byte-identical `benchmark-preset.mjs` file by a
  relative specifier. It is a supplemental diagnostic for the cost of an
  editable local preset graph.

TeaCSS configuration CSS is a discovery/watch input and is not imported into
the application at runtime. Generated TeaCSS utility output enters through
`virtual:teacss.css`, matching the documented Vite integration; the mirrored
fixtures also import their shared base and runtime stylesheets. HMR's stable
runtime custom property lives in that shared `runtime.css`, so changing the
configuration entry still measures regeneration without leaking its control
directives into production CSS.

The local preset transform cache is reported independently from preset-loading
parity. The aggregate suite explicitly enables it for supplemental
`local-preset` Vite and HMR children, and each generated local fixture starts
with an isolated empty cache. The Vite correctness build is the dedicated
prime, so measured fresh build processes are labelled `warm-prime`; they are
never described as fresh-cold builds. HMR normally uses its first scenario
warmup as the prime, but all fresh development servers run inside one benchmark
runner process (Node under the canonical scripts), so a later transform may be
satisfied by either the populated
disk cache or the process-local transform cache. Reports preserve that
distinction. A zero-warmup HMR smoke run records a dedicated untimed prime
instead of silently mixing cache states. Bare-package primary workloads report
the disk cache as `not-applicable`; browser cache activity, if a local preset is
requested directly, belongs only to the untimed production-build setup.

The variants are never averaged. Existing aggregate paths remain the primary
bare-package reports: `measurements.vite.nativeLiteral`,
`measurements.vite.semanticDirect`, `measurements.hmr.defaults`,
`measurements.hmr.normalized`, and `measurements.browser`. Supplemental reports
live at `measurements.vite.localPreset.nativeLiteral` and
`measurements.hmr.localPreset.{defaults,normalized}`. Every child records its
preset-loading label and source SHA-256; the aggregate report records the
successful parity gate, and its repository contract recomputes that gate from
the embedded child reports, pins each workload's scenario identity, and binds
the semantic and browser bare-package metadata to the primary native workload
before the artifact can be marked citable.
The same aggregate contract recomputes the cache state from every embedded
child report and rejects inherited, unprimed, or unlocked local-cache metadata.
It also binds every child to the exact frozen `native-literal` or
`semantic-direct` manifest, including source hashes, and locks each raw sample's
index, side, mode, and HMR scenario. Vite outputs must equal their correctness
build, every HMR sample must retain before/after live-corpus and update-policy
evidence, and every browser sample must retain the complete metric, page,
layout, CSSOM, validation, and fresh-context evidence.

## Measurement protocols

### Direct engine generation

The legacy strict literal suite compares 31,000 exact one-declaration pairs.
It passes candidates directly to already-configured engines, so scanning,
framework startup, Vite, browser work, correctness parsing, minification, and
compression are outside its timed generation section. Keep its claim limited
to direct utility generation.

### Local preset transform disk cache

`preset-cache-bench.mjs` is a TeaCSS-only diagnostic for the transform cache;
it does not calculate a Tailwind ratio and must not be presented as a real-app
or `preset-standard` comparison. Its fixture is one synthetic editable local
`.mjs` preset exporting a minimal object. That one file currently produces one
transform-cache identity. Each state independently locks its own observed entry
count
rather than assuming cache entries equal source files or equal another root.

Every raw sample launches a fresh process using the runtime recorded in the
report; the canonical scripts use Node. Importing `@teacss/config` is
outside `resolveMs`; `processWallMs` includes process launch and module import.
The three state paths use byte-identical source but separate fixture roots and
are summarized separately:

- `disabled` sets `TEACSS_PRESET_TRANSFORM_CACHE=false`, clears its cache before
  every sample, requires a transform miss, and requires zero cache entries.
- `empty-cold` enables the cache and clears it before every warmup and measured
  sample. Every sample must transform and repopulate a stable state-local entry
  count.
- `warm-prime` clears once, performs one dedicated unmeasured prime in a fresh
  process, then requires every warmup and measured fresh process to perform no
  transform. Its entry count must remain equal to the dedicated prime.

Reports retain the dedicated prime, all warmup samples, all measured samples,
and per-state `resolveMs` / `processWallMs` summaries. Exact top-level and
per-state result schemas reject cross-state summaries, comparisons, ratios, or
renamed extension fields. The one-sample JSON printed
by `bench:validate` is only a live protocol gate; its timings are not a
performance result and must never be cited. Run a full diagnostic or a
non-citable quick smoke from the repository root:

```sh
bun run bench:preset-cache
cd bench && node preset-cache-bench.mjs --quick --output /tmp/teacss-preset-cache-quick.json
```

### Production Vite build

Every sample launches a fresh child of the runtime recorded in the report (Node
under the canonical scripts), with a fresh Vite cache and output directory.
Internal build wall time includes Vite and framework module loading,
source scanning, generation, transforms, minification, bundling, and writes.
Parent process launch and post-build correctness/size analysis are recorded or
performed outside that timer.

For a supplemental `local-preset` run, “fresh process” does not mean “empty
preset-transform disk cache”: the fixture-local correctness validation starts
empty and is the explicit unmeasured prime. Measured child processes therefore
report `warm-prime`. The validation child must record a transform miss that
populates the isolated cache; every fresh TeaCSS warmup and measured child must
then record zero transform-hook writes while the cache entry count remains
unchanged. Observer setup and teardown are outside internal build timing, and
the raw samples retain the evidence. Set `TEACSS_PRESET_TRANSFORM_CACHE=false`
only for an independent disabled diagnostic; the aggregate suite fixes it to
`true`.

The standard protocol uses two warmups and twenty measured samples, alternating
which framework runs first. Reports retain raw samples and summarize median,
nearest-rank p95, minimum, maximum, and spread. `--quick` uses one warmup and
three samples only for smoke testing; never cite quick numbers.

Capture full JSON from inside `bench` when reviewing a run:

```sh
node vite-bench.mjs --mode both --scenario native-literal --preset-loading bare-package-preset --output /tmp/vite-native.json
node vite-bench.mjs --mode both --scenario representative-app --preset-loading bare-package-preset --output /tmp/vite-representative.json
node vite-bench.mjs --mode both --scenario semantic-direct --preset-loading bare-package-preset --output /tmp/vite-semantic.json
node vite-bench.mjs --mode both --scenario native-literal --preset-loading local-preset --output /tmp/vite-native-local-preset.json
```

### Vite HMR

Each sample starts a fresh development server on a dynamically allocated
`127.0.0.1` port, loads and warms the complete fixture in Chrome, performs one
edit, and measures file-write start through browser acknowledgement. Scenarios
cover source-only no-op edits, switching to an already-generated class,
introducing a class, deleting a class, and changing CSS configuration. Server
startup and initial page warmup are reported diagnostics, not part of the
edit-to-applied total.

The `noop` and `existing-token` scenarios acknowledge the first user-visible
DOM revision and already-generated computed style; they do not claim that an
unneeded stylesheet replay has quiesced. `new-token`, `delete-token`, and
configuration updates also wait for their required stylesheet state, so any
TeaCSS 20ms virtual-stylesheet coalescing on those paths remains inside the
edit-to-applied result.

The configuration scenario keeps the DOM, target class, and explicit `:root`
runtime variable in the shared runtime stylesheet unchanged. Initially the
target theme key is absent and the element is transparent; the edit adds the
key through `@theme` or `@custom`. Acknowledgement requires both the generated
selector and the new computed color, so plain CSS mutation cannot satisfy the
check.

The delete scenario intentionally verifies each engine's current cache policy:
TeaCSS removes the obsolete selector while Tailwind retains it. Raw timings are
kept as a policy-inclusive diagnostic, but the report sets its cross-framework
ratio to `null` because the terminal work is not equivalent.

```sh
node hmr-bench.mjs --mode defaults --scenario all --preset-loading bare-package-preset --output /tmp/hmr-defaults.json
node hmr-bench.mjs --mode normalized --scenario all --preset-loading bare-package-preset --output /tmp/hmr-normalized.json
node hmr-bench.mjs --mode defaults --scenario config --preset-loading local-preset --output /tmp/hmr-defaults-local-preset.json
node hmr-bench.mjs --mode normalized --scenario config --preset-loading local-preset --output /tmp/hmr-normalized-local-preset.json
```

### Browser runtime

Production builds complete before browser measurement. Every sample uses a new
deterministic BrowserContext. Navigation, DOMContentLoaded, FCP, LCP, CLS, total
style/layout/task counters, heap, and nodes remain whole-page diagnostics. The
runner captures those navigation/CDP values before traversing the 50,000-class
corpus for its correctness audit. It likewise captures the class-application
final CDP counters before that audit, then verifies the restored class sequence,
full target geometry fingerprint, layout-height diagnostic, and live CSSOM
declarations. Exact class comparison occurs inside the page and only a boolean
plus the first mismatch summary crosses the process boundary. The
Vite preview transport is local and uncompressed, and class-name payload sizes
can differ, so the runner deliberately does **not** calculate framework ratios
for those whole-page values.

The potentially comparable browser metrics are `classApply*`. CDP availability
and every required counter are mandatory. After the page and resources settle,
the runner removes classes from all 5,000 benchmark elements, requires an
observable layout change, stabilizes the document, takes a CDP baseline,
restores every class, forces style/layout, and reports only the added wall,
style recalculation, layout, and task work. This separates CSS application from
network transfer and React startup.

The runner publishes those ratios only when both the class-free baseline and
the restored terminal geometry fingerprints are equal between TeaCSS and
Tailwind. Each fingerprint must also remain stable across samples. Default
preflights can legitimately create different starting or terminal geometry;
that mode remains a diagnostic with `comparison.comparable: false` and no
ratio. Normalized mode requires both endpoints to be equivalent and aborts on
divergence.

```sh
node browser-bench.mjs --mode both --scenario native-literal --preset-loading bare-package-preset --output /tmp/browser.json
```

## Interpreting results

- Ratios are TeaCSS divided by Tailwind. Below `1` is lower/faster/smaller for
  TeaCSS; above `1` is higher/slower/larger.
- Absolute timing is machine- and load-specific. Compare clean runs on the same
  machine and pinned versions.
- Run at least three independent standard batches and use the median of batch
  medians before citing a result. Keep raw JSON and report observed spread.
- Capture only from a clean commit. Reports with `gitDirty: true` are diagnostic
  and must not be published.
- Every long runner fingerprints the commit, tracked diff, and untracked file
  contents before and after measurement. A change aborts the run. Reports expose
  cleanliness (`gitClean`) separately from stability
  (`gitUnchangedThroughout`). The aggregate suite also requires all child
  fingerprints to match and marks only a non-quick artifact from an unchanged,
  clean state as `citable: true`.
- The aggregate suite performs its own dependency-ordered TeaCSS build before
  validation or measurement. It records a per-file SHA-256 manifest for all
  workspace `dist` artifacts, passes the aggregate hash into every child report,
  and aborts if any artifact changes before the suite ends. This binds a citable
  result to the local build produced from the recorded clean commit.
- Before that build, the suite runs `bun install --frozen-lockfile` in both the
  repository root and the isolated benchmark project. The root install is bound
  to the recorded `bun.lockb` fingerprint; the benchmark install records its own
  lock plus every ordinary file and the resolved path/content of every
  executable symlink under `bench/node_modules`. Their composite dependency
  hash is passed into every child report. Both lockfiles and the installed
  benchmark tree are re-attested after all measurements; any missing, changed,
  or mismatched dependency provenance aborts the suite.
- A controlled corpus cannot establish universal performance. A release claim
  about a particular application requires running equivalent fixtures derived
  from that application's actual components, variants, theme, and class
  frequency, followed by the same correctness gates.

Committed snapshots live in [RESULTS.md](RESULTS.md). They are historical
measurements, not evergreen release claims.
