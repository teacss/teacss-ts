# TeaCSS Benchmarks

**Performance fixtures for TeaCSS and Tailwind v4.**

The primary benchmark compares generation time and output size over a
deterministic, literal-only utility corpus. The directory is isolated from the
workspace so benchmark dependencies do not affect package builds.

## Usage

```sh
bun run bench
```

To run the coverage and semantic checks without collecting timings:

```sh
bun run bench:validate
```

To capture output for review before updating the relevant section of the
committed report:

```sh
bun run bench > /tmp/teacss-vs-tailwind-results.txt
```

To diagnose TeaCSS cold-cache and repeat generation around the 10,000-entry
cache boundary, without mixing those lifecycle measurements into the Tailwind
comparison:

```sh
bun run bench:teacss
```

That runner measures 9,000, 10,000, 10,001, 12,000, and 31,000 strict literal
tokens. Generation and first CSS materialization are reported separately, every
cold and repeat result must match the full input, and a checksum consumes the
materialized output.

The CPU profiler uses the same strict corpus and applies the same matched/output
checks:

```sh
bun run profile
```

## TeaCSS versus Tailwind protocol

- The corpus contains 31,000 unique candidate pairs using current TeaCSS syntax.
- Each pair uses a literal value and must produce exactly one identical CSS
  declaration. A missing rule, extra rule, duplicate selector, or declaration
  difference fails the run instead of silently reducing the corpus.
- Neither side emits theme CSS or preflight/reset CSS. Safelists are disabled.
- Candidates are passed directly to both engines. Content scanning is not
  measured.
- The timing table is generation-only. Each sample receives fresh,
  already-configured engine instances, so setup, scanning, correctness checks,
  Lightning CSS minification, and gzip are outside the timed section.
- Setup is reported separately as a diagnostic and is not subtracted from other
  measurements.
- Each row uses ten measured samples after two warmups. The runner alternates
  which engine executes first, giving both engines five first-position samples.
  Results report the conventional even-sample median plus the full-sample
  relative spread, `(max - min) / median`.
- Size uses the fully validated outputs after removing comments and passing both
  through the same Lightning CSS minifier.

This suite intentionally supports claims about literal utility generation only.
Theme aliases, variants, incremental rebuilds, file scanning, and browser runtime
performance need separate, equally strict suites before they are compared.

Absolute timings are machine-specific, so ratios and repeated-process trends are
the useful signal.

## Status

Results are snapshots, not release claims. Re-run before citing numbers.
