# TODO — v00.44 `@apply` in `.css`

Legend: `[ ]` pending · `[x]` done. Each phase ends with verify + PR.

## Phase 0 — verify conditions (gate)
- [ ] Task: directives tests for conditioned `@apply`
  - Acceptance: `@apply p:4@hover` → `.btn:hover{padding:…}`; `@apply m:2@md` →
    `@media (min-width:1024px){.btn{margin:…}}`; original `@apply` removed.
  - Verify: `bun test packages-integrations/directives`
  - Files: `directives/src/transform.test.ts` (+ `apply.ts` only if a test fails)

## Phase 1 — rsbuild (headline)
- [ ] Task: shared generator + all-`.css` `@apply` transform in rsbuild
  - Acceptance: building a `.css` containing `@apply p:4 bg-color:red-500@hover`
    inlines the declarations + emits `.x:hover{…}`, `@apply` gone; entry `@teacss`
    generation unchanged (utility count stable); non-CSS untouched; fast-bail
    leaves `@apply`-free `.css` byte-identical.
  - Acceptance: `apply: false` disables it; `apply: { test }` narrows scope.
  - Verify: `bun test packages-integrations/rsbuild`; `bun run build`
  - Files: `rsbuild/src/index.ts` (+ `rsbuild/src/*.test.ts`)
- [ ] Checkpoint: typecheck + test + build + lint green; css-tree absent from LSP dist
- [ ] PR: rsbuild `@apply`

## Phase 2 — vite + cli + astro
- [ ] Task: vite registers + runs the directives transformer
  - Acceptance: vite transform inlines `@apply` (incl. conditions) in any `.css`;
    `apply` option disables; `@teacss/directives` is a dep; existing vite tests pass.
  - Verify: `bun test packages-integrations/vite`
  - Files: `vite/src/index.ts`, `vite/package.json` (+ test)
- [ ] Task: cli always-registers the directives transformer
  - Acceptance: the normal (config-driven) cli path inlines `@apply` in `.css`,
    not only the no-config fallback.
  - Verify: `bun test packages-integrations/cli`
  - Files: `cli/src/index.ts` (+ test)
- [ ] Task: astro inheritance check
  - Acceptance: astro (vite-based) inlines `@apply`; a test locks it (or a note if
    a thin wiring line is needed).
  - Verify: `bun test packages-integrations/astro`
  - Files: `astro/src/*` (likely none) + test
- [ ] Checkpoint: full verify green; css-tree absent from LSP dist
- [ ] PR: vite + cli + astro `@apply`

## Phase 3 — postcss conformance
- [ ] Task: directives↔postcss conformance test
  - Acceptance: same `@apply`/`@screen`/`theme()` inputs (incl. one condition)
    yield equivalent declarations from both packages.
  - Verify: `bun test packages-integrations/postcss`
  - Files: `postcss/src/*.test.ts`
- [ ] Checkpoint + PR: postcss conformance

## Phase 4 — docs + proposal + spec
- [ ] Task: `usage.md` `@apply`-in-`.css` section (vs `@recipe`, entry-first
  convention, scope option, CSS-Modules note)
- [ ] Task: `proposals/v00-teacss.md` — move `@apply` from 未实现 → implemented record
- [ ] Task: archive spec — delete `specs/v00.44-apply-in-css.md`, move to archived
  list in `specs/index.md`
- [ ] Verify: links resolve; `bun run lint`
- [ ] PR: docs + proposal + archive

## Cleanup
- [ ] Remove `docs/plans/` once all phases merged (or leave as record).
