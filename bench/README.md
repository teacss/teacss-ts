# bench — TeaCSS vs Tailwind v4

A measurement-first baseline for two axes: **generation performance** and **output size**.
Standalone (not a workspace member); its Tailwind/minifier deps stay isolated here.

## Run

```sh
bun run build          # at repo root — bench imports TeaCSS from dist, not src
cd bench && bun install
bun run bench.mjs
```

Re-capture the committed baseline with `bun run bench.mjs > RESULTS.md` (then add the env header).

## What it measures

- **Performance** — cold build (fresh engine instance + generate N utilities), median of 7, swept over N. Plus the one-time setup (config/theme parse) so you can read setup vs generation.
- **Output size** — raw, minified, and gzipped bytes for the full validated utility set.

## Fairness protocol

The hard part of a cross-tool benchmark is comparing like for like. The decisions here:

- **Built dist, not source.** TeaCSS is imported from `packages-*/*/dist` (run `bun run build` first), matching Tailwind's compiled `dist`. Source carries dev-only branches that would skew timing.
- **Utilities only, no preflight.** Tailwind input is `@import "tailwindcss/theme.css"` + `utilities.css` (utilities + only the theme vars actually referenced, no reset); TeaCSS runs with `preflights: false`. Neither reset is in the numbers.
- **Same candidate set, no scanning.** Both engines are handed the same logical utility list directly (`generate(tokens)` / `compiler.build(candidates)`). Tailwind's Rust content-scanner (`@tailwindcss/oxide`) is *not* in the path — this isolates generation, the part both do in JS.
- **One minifier for both.** Output size uses the same real minifier (`lightningcss`) on both raw outputs, then gzip via `node:zlib`. TeaCSS's own `minify` flag only strips whitespace, so it is *not* used for the size numbers.
- **Validated pairs only.** Every `(tailwind, teacss)` pair is checked to emit a rule on *both* engines; unmatched guesses are dropped and counted. We only compare utilities both tools actually support.
- **Cold, not warm.** Both engines cache within an instance, so repeating a build of the same set measures cache hits, not work. We report cold (fresh instance) builds.

## Caveats — read before quoting a number

- **Absolute ms are machine-specific.** The portable signal is the *ratio*. Re-run on your hardware.
- **Color values come from different ramps.** TeaCSS's `100…950` is a different curve than Tailwind's `50…950` (different oklch values, plus `150`/`850` half-steps). Color-utility bytes therefore reflect value strings, not only the engine.
- **Vocabulary differs.** Some pairs map a short Tailwind class (`justify-start`) to a longer TeaCSS form (`justify-content:start`); size partly reflects each tool's vocabulary, not just codegen.
- **Corpus is template-generated**, weighted toward spacing/sizing/color utilities (the bulk of real usage). It is not the full vocabulary of either tool.
