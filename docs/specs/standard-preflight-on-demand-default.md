---
status: done
---

# Standard on-demand preflight default

Status: done; published in TeaCSS 0.6.8 to npm and the VS Code Marketplace.
Requested and released on 2026-10-07; the [v0 contract](../proposals/v00-teacss.md)
records the shipped behavior.

## Contract

`presetStandard()` defaults to `preflight: "on-demand"`. The reset is unchanged.
Theme variables are emitted only when generated utilities, `@apply` output or the
reset reference them; sans and mono font families stay included. Role candidate
mappings follow the same consumed dependencies through every candidate and mode.

`preflight: true` keeps the 0.6.7 output: every theme and `@custom` variable.
`preflight: false` is unchanged. Explicit option values are not reinterpreted.

CSS entries instantiate presets without options. Applications that need the full
table list a local module in `@presets` that returns
`presetStandard({ preflight: true })`.

## Compatibility

- Hand-written CSS, inline styles and runtime code that read `var(--…)` directly,
  without a utility using the same variable, no longer receive that variable.
- `@custom` variables used only outside utilities are omitted.
- Each CSS file transformed by `@apply` appends its own variable dependencies,
  so several files can repeat a small `:where(html)` block.

Storybook uses the default on-demand table. Its code highlighter and theme
preview swatches use complete static utilities instead of inline `var()` reads,
so their palette steps are emitted. The release contrast page
(`theme-browser-contrast.ts`) measures every role and step through inline
`var()` styles, so it pins `preflight: true`; the other release and manual
browser fixtures read no unreferenced theme variables.

## Verification

- Tests that assert full-table output pin `preflight: true`; entry-based tests
  consume the variables they assert.
- `bun run verify` passes. The published Skill documents the default, the
  `preflight: true` module and an upgrade note.
- Release: `bun run release` from merge commit `196d3ffd` reran verify and the
  three-engine browser matrices, then published 20 npm packages and the
  Marketplace extension. Each npm package resolves 0.6.8 as `latest` with the
  recorded SHA-512, and `yiqilaitech.teacss` lists 0.6.8.
