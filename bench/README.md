# TeaCSS Benchmarks

**Reproducible, correctness-gated TeaCSS and Tailwind CSS v4 comparisons.**

The benchmark directory is isolated from the workspace so its pinned Vite,
React, Tailwind, Lightning CSS, Playwright, and CSS parser dependencies do not
affect package builds. These suites answer separate lifecycle questions; no
single number is presented as universal framework performance.

## Run from the repository root

Build the local packages and validate every frozen corpus and generated CSS
contract before collecting timings:

```sh
bun run bench:validate
```

Run one lifecycle at a time:

```sh
bun run bench          # direct engine generation
bun run bench:vite     # fresh production Vite builds, both pipeline modes
bun run bench:hmr      # Vite development updates in Chrome
bun run bench:browser  # production-page and isolated class-application metrics
```

Run the complete validation and measurement sequence:

```sh
bun run bench:all
```

`bench:all` first performs frozen installs for both the root workspace and the
isolated benchmark project. It records the workspace `bun.lockb` fingerprint and
attests every installed benchmark dependency file and executable symlink, then
rebuilds the local TeaCSS workspaces and attests every emitted `dist` file. It
then runs the
correctness suite, direct diagnostic, Vite
`native-literal`, Vite `semantic-direct`, HMR in both pipeline modes, and the
browser suite. It writes one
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

## Measurement protocols

### Direct engine generation

The legacy strict literal suite compares 31,000 exact one-declaration pairs.
It passes candidates directly to already-configured engines, so scanning,
framework startup, Vite, browser work, correctness parsing, minification, and
compression are outside its timed generation section. Keep its claim limited
to direct utility generation.

### Production Vite build

Every sample launches a fresh Node process with a fresh Vite cache and output
directory. Internal build wall time includes Vite and framework module loading,
source scanning, generation, transforms, minification, bundling, and writes.
Parent process launch and post-build correctness/size analysis are recorded or
performed outside that timer.

The standard protocol uses two warmups and twenty measured samples, alternating
which framework runs first. Reports retain raw samples and summarize median,
nearest-rank p95, minimum, maximum, and spread. `--quick` uses one warmup and
three samples only for smoke testing; never cite quick numbers.

Capture full JSON from inside `bench` when reviewing a run:

```sh
node vite-bench.mjs --mode both --scenario native-literal --output /tmp/vite-native.json
node vite-bench.mjs --mode both --scenario semantic-direct --output /tmp/vite-semantic.json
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
runtime variable unchanged. Initially the target theme key is absent and the
element is transparent; the edit adds the key through `@theme` or `@custom`.
Acknowledgement requires both the generated selector and the new computed
color, so plain CSS mutation cannot satisfy the check.

The delete scenario intentionally verifies each engine's current cache policy:
TeaCSS removes the obsolete selector while Tailwind retains it. Raw timings are
kept as a policy-inclusive diagnostic, but the report sets its cross-framework
ratio to `null` because the terminal work is not equivalent.

```sh
node hmr-bench.mjs --mode defaults --scenario all --output /tmp/hmr-defaults.json
node hmr-bench.mjs --mode normalized --scenario all --output /tmp/hmr-normalized.json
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
node browser-bench.mjs --mode both --scenario native-literal --output /tmp/browser.json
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
