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

Three corpora, same protocol:

- **SIMPLE** — common utilities (spacing, sizing, color, display, flex, radius, opacity, z) — the bulk of real usage.
- **EXTREME** — deep variant stacks (depth 2–6: `dark:lg:group-hover:focus-within:hover:before:…`), complex arbitrary values (`calc`, `clamp`, `repeat(…)`, `oklch`, multi-token shadows), and uncommon variants (arbitrary selectors `[&>li]:`, `supports-[…]`, `aria-*`, `data-[…]`, named group/peer `group-hover/card:`, `!important`, opacity modifiers, structural pseudo-classes).
- **HEAVY** — a large base (named SIMPLE utilities **+ thousands of arbitrary `[…]` values**: spacing/inset in px, sizing in %/px, a deterministic hex color grid) crossed with 20 variant recipes (plain → **depth-6** stacks), ≈107k utilities. Stress-tests scaling and the full per-token pipeline (variant resolution + arbitrary-value parsing); the N-sweep (200 → 100k) shows where TeaCSS and Tailwind cross over.

## Profiling (where the time goes)

```sh
bun run build         # at repo root
cd bench && bun run profile
```

`profile.mjs` runs TeaCSS generation over the HEAVY corpus under node's sampling
CPU profiler; `analyze-prof.mjs` summarizes the `.cpuprofile` by self-time, per
area and per function. For readable function names, do a one-off unminified build
first (`cd packages-engine/core && bunx tsdown --no-minify`, same for
`preset-standard` / `rule-helpers`), then `bun run build` to restore.

For each: **performance** — cold build (fresh engine + generate N utilities), median of 7, swept over N; and **output size** — raw / minified / gzipped bytes for the full validated set. Plus one-time setup (config/theme parse) so you can read setup vs generation.

## Fairness protocol

The hard part of a cross-tool benchmark is comparing like for like. The decisions here:

- **Built dist, not source.** TeaCSS is imported from `packages-*/*/dist` (run `bun run build` first), matching Tailwind's compiled `dist`. Source carries dev-only branches that would skew timing.
- **Utilities only, no preflight.** Tailwind input is `@import "tailwindcss/theme.css"` + `utilities.css` (utilities + only the theme vars actually referenced, no reset); TeaCSS runs with `preflights: false`. Neither reset is in the numbers.
- **Same candidate set, no scanning.** Both engines are handed the same logical utility list directly (`generate(tokens)` / `compiler.build(candidates)`). Tailwind's Rust content-scanner (`@tailwindcss/oxide`) is *not* in the path — this isolates generation, the part both do in JS.
- **One minifier for both.** Output size uses the same real minifier (`lightningcss`) on both raw outputs, then gzip via `node:zlib`. TeaCSS's own `minify` flag only strips whitespace, so it is *not* used for the size numbers.
- **Validated pairs only.** Every `(tailwind, teacss)` pair is checked to emit a rule on *both* engines; unmatched guesses are dropped and counted. We only compare utilities both tools actually support.
- **Cold, not warm.** Both engines cache within an instance, so repeating a build of the same set measures cache hits, not work. We report cold (fresh instance) builds.

## What the corpora reveal

- **The perf gap collapses under complexity.** On the SIMPLE corpus TeaCSS is near parity-or-faster (full set ~0.9×); the per-engine *setup* only looks costly at tiny N (200). On deep stacks / arbitrary values most of TeaCSS's relative cost is fixed per-utility overhead, not variant/selector parsing.
- **There's a crossover at scale (HEAVY, swept to 100k).** TeaCSS is **faster up to ~20k** utilities (0.72–0.92×) — the realistic range for any project — and **Tailwind pulls ahead beyond ~40k** (1.2–1.3× at 50k–100k). TeaCSS generation scales ~linearly while Tailwind scales *sub*-linearly at extreme N, so the gap is a per-token-GC ceiling at the very top end, not an algorithmic cliff. See [RESULTS.md](RESULTS.md).
- **TeaCSS's output is much smaller at every scale** (~0.4× minified on complex corpora, 0.44× even at 100k utilities). This is *not* a small-N artifact — Tailwind's fixed overhead is negligible (~66 bytes for zero utilities). It's real per-variant machinery: every pseudo-element variant pulls `content` + an `@property --tw-content` block (`before:flex` alone is ~390 minified bytes), and deep stacks wrap in nested at-rules. TeaCSS's composable `--T-*` vars carry no per-utility `@property` boilerplate.

## Caveats — read before quoting a number

- **Absolute ms are machine-specific.** The portable signal is the *ratio*. Re-run on your hardware.
- **EXTREME drops more pairs** (~14%): uncommon variant syntaxes that one engine spells differently or doesn't support are pruned and counted — an honest signal of where the vocabularies diverge.
- **Color values come from different ramps.** TeaCSS's `100…950` is a different curve than Tailwind's `50…950` (different oklch values, plus `150`/`850` half-steps). Color-utility bytes therefore reflect value strings, not only the engine.
- **Vocabulary differs.** Some pairs map a short Tailwind class (`justify-start`) to a longer TeaCSS form (`justify-content:start`); size partly reflects each tool's vocabulary, not just codegen.
- **Corpus is template-generated**, weighted toward spacing/sizing/color utilities (the bulk of real usage). It is not the full vocabulary of either tool.

## Class merge (`merge-bench.mjs`)

Benchmarks the runtime `cn` from `@teacss/automerge` (base + caller override) vs
`clsx` (concat-only floor) — cold (cache off) vs hot (cache on / call-site repeat),
with a 0-mismatch determinism check.

```sh
bun run build          # at repo root — bench imports automerge/preset from dist
cd bench && bun install
bun run merge-bench
```

Results snapshot lives in `RESULTS.md` (§ Class merge).
