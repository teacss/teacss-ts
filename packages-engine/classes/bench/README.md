# Fixed classes benchmark

`corpus.ts` and `measurement-manifest.json` define the frozen comparison workload
and the symmetric source accounting scope. The historical unified Standard + Icons
implementation is commit `39a1d8d2cc8fec9971051a3fd06924d72f29d1e6`.

From the workspace root:

```sh
bun run bench:classes --prepare-baseline
bun run bench:classes --self-baseline --json output/classes-self-baseline.json
bun run bench:classes --check-equivalence
bun run bench:classes --runtimes bun,node --json output/classes-benchmark.json
```

The first command archives and builds the baseline under the operating system's
temporary directory, using its frozen lockfile. It never loads the current source
aliases or current `dist`. Benchmark bundles and JSON reports go into ignored
`output/`. The baseline build and subsequent bundle hashes are checked on reuse.

The equivalence command verifies the historical pure pair graph against the tracked
fixture, then runs the manually reviewed merge fixtures, 4,096 sequence cases and
all input/recipe scenarios in separate Bun and Node processes for every cache mode.
The full graph/output and input-side-effect unit tests remain separate required gates.

For 0.6.1, the historical descriptor fixture and adapter retain their original
names and hashes. The pure-pair test projects the approved names onto the
current descriptors and verifies the original 2,624,400 pair verdicts. The full
`cn` pair check applies the same test-only prefix mapping to current inputs and
expected outputs, and records both historical and migrated output hashes.
`--self-baseline` performs no projection. New sizing and logical-divider
descriptors have separate current-policy and explicit behavior tests; they are
not used to rewrite the historical expectations.

Corpus version 4 uses `defaults` for recipe definition styles. Historical adapters
rename only that top-level field to `className` during scenario setup; compound
outputs and caller overrides retain `className`. Timed recipe calls execute the
original returned function, with no field translation in the measured path.

The corpus accepts two explicit merge changes: all `icon:value` declarations
merge by property without value validation, and bare `icon` uses normal keyword
merging; named language conditions compare without case differences.
A check-only oracle applies just the icon deletions to historical survivors.
Language changes use manually reviewed full-input fixtures with separate current
and historical results: merging old survivors would lose deleted contributors
that need to return when language buckets combine. Generated language workloads
retain their original inputs (`font-size@lang-zh-HK` / `font-weight@lang-zh-hk`);
these properties do not conflict, so their outputs still require historical equality.
Unrelated tokens and the complete canonical pair comparison remain unchanged. Reports
save the raw historical outputs and their hash, each accepted before/after delta,
and current output hashes. `--self-baseline` still requires exact historical
equality; current checks finish as `equivalent-with-approved-deltas`.
The oracle never runs inside timed paths. Inputs retain the original workload,
but icon-containing scenes can now return fewer tokens; earlier corpus measurements
must not be presented as measurements of this contract.

The full performance run uses five independent paired processes per scenario/runtime/mode,
5,000 warmup calls, and nine rounds with at least 20,000 calls and 50 ms per round.
Old and new share calibrated iteration counts; input generation is outside timers.
Each scenario starts its own process to isolate JIT feedback from other scenarios;
the old/new processes for each pair run next to one another in wall time.
Noisy or insufficient measurements retry that scenario's complete five-pair set
once and remain inconclusive if unresolved. Other scenarios keep their completed
results. Each summary identifies its latest complete attempt, and all prior sets
remain in the report; individual fastest samples are never selected. Run on an
otherwise idle machine; the minimum work
requirements make the complete matrix a substantial run.

`--quick` reduces work for development and **always exits nonzero as inconclusive**.
`--modes default,all-off` and `--runtimes bun` restrict diagnostics; they cannot pass
full acceptance. `--source-candidate packages-engine/classes/src/merge.ts` permits
early kernel diagnostics before publication builds; it also cannot pass acceptance.
`--skip-build` reuses current `dist` for repeated artifact diagnostics.

Long runs save a checkpoint after each calibrated scenario and adjacent old/new
measurement pair. Continue the same JSON file with `--resume`; completed work is
reused only when all public/private artifact hashes, the corpus and measurement
code, lockfiles, toolchain and machine identity match. Documentation-only edits do
not invalidate a checkpoint. Runtime and cache-mode stages may be added later:

```sh
bun run bench:classes --runtimes bun --modes default,all-off --json output/classes-benchmark.json
bun run bench:classes --resume --json output/classes-benchmark.json
```

The first stage remains inconclusive until both runtimes and all five cache modes
cover the complete matrix. `--retry-inconclusive --resume` retries an unresolved
noisy scenario as a whole, retaining previous attempts; it does not retry an unchanged
implementation merely because a speed gate failed. Interrupted half-pairs run both
children again so their timings remain adjacent.

Reports include individual rounds, paired ratios, every retained retry, artifact
hashes, gzip level 9 sizes, source line/byte counts, import/first-call measurements
and available GC heap samples, including short tokens sliced out of large inputs.
The harness runs input/cache budget unit tests and records their source hashes;
heap samples are diagnostic and do not represent a precise payload cap.
Diagnostic single-cache-off modes do not apply the default-baseline regression gate.

The runner imports explicit self-contained `.mjs` bundles. Public size measurements
use published exports; private cache-control adapters use the production kernel and
the same pure Core helpers that the package build inlines. Neither private controls
nor historical code are public exports or production dependencies.
