# Plan — v00.44 `@apply` in `.css` files

Implements [`docs/specs/v00.44-apply-in-css.md`](../specs/v00.44-apply-in-css.md).

## Resolved decisions (from the requester)

1. **Cross-file dependency** → convention: the **entry generates first** (its theme
   preflight/`@property`/`:root` vars exist before any `@apply` inlines references
   to them). Documented; no runtime enforcement.
2. **Scope** → **all `.css` + fast-bail**, configurable. Default: every `.css`
   the bundler hands us; the transformer's existing early-return (no
   `@apply`/`@screen`/`theme(`/`icon(` → untouched) keeps it cheap.
3. **`@apply` with conditions** → **must work** (`@apply p:4@hover`,
   `@apply ...@md` → host-scoped `.btn:hover{}` / `@media{ .btn{} }`).
4. **CSS Modules / `?inline` / SFC blocks** → per recommendation: no special
   casing. `cssIdRE` (`/\.(css|postcss|sass|scss|less|stylus|styl)($|\?)/`) already
   matches `.module.css`, `x.css?inline`, etc., so whatever the bundler treats as
   a CSS module flows through. Documented.

## Current state (what already exists)

- `@teacss/directives` `transformDirectives(code, generator, options, id)` — full,
  tested css-tree transformer for `@apply` / `--at-apply` / `@screen` / `theme()` /
  `icon()`. **Fast-bail built in** (transform.ts:21–28). `apply.ts:66–118` already
  emits host-scoped nested rules for tokens carrying a `parent` (media) or
  `selector` (pseudo) — i.e. conditions. Exposed as `transformerDirectives():
  SourceCodeTransformer` (`idFilter: cssIdRE`).
- `applyTransformers(ctx, code, id, enforce)` (runtime) runs `config.transformers`
  over a MagicString → `{ code, map }`. The ctx-native way.
- **rsbuild**: only transforms the entry (`test: /index\.css$/`, `@teacss` splice).
  Never runs `transformDirectives` → `@apply` in arbitrary `.css` is untouched.
- **vite**: `createContext`-based, transform hook only `ctx.extract`s. No directives
  dep, no `applyTransformers`.
- **cli**: registers `transformerDirectives()` **only** in the no-config fallback
  (index.ts:66); runs `applyTransformers` (index.ts:223). Needs it always-on.
- **postcss**: a separate, parallel `@apply` impl (`postcss/src/apply.ts`).
- **css-tree boundary**: language-service filters out `@teacss/directives`
  (`match-positions.ts` `ignoreTransformers`). Must NOT register the transformer in
  any LSP path, and must NOT add it to the engine default config.

## Dependency graph

```
verify @apply conditions (directives, no code change expected)
        │
        ▼
P1 rsbuild wiring ──────────────┐
        │ (shared generator,    │
        │  all-.css transform,  │
        │  scope option)        │
        ▼                       │
P2 vite + cli + astro ──────────┤  (each: register transformerDirectives + run it)
        │                       │
        ▼                       │
P3 postcss conformance test ────┘
        │
        ▼
P4 docs (usage.md) + proposal sync + archive spec
```

P1 is the headline vertical slice (end-to-end `@apply` in a `.css` through a
build). P2 replicates per-integration. P3/P4 are consolidation + docs.

## Phases (vertical slices)

### Phase 0 — verify conditions (gate)
Add directives tests for conditioned `@apply` (`@apply p:4@hover`, `@apply m:2@md`).
If they pass, conditions are already supported (expected). If not, fix `apply.ts`.
**Gate:** conditioned `@apply` produces host-scoped `.x:hover{}` / `@media{.x{}}`.

### Phase 1 — rsbuild (headline)
Wire `transformDirectives` into the rsbuild plugin over **all `.css`** with a
shared generator, ordered before the entry splice/lightningcss; add the scope
option. One complete path: a `.css` with `@apply` (incl. conditions) → inlined CSS.

### Phase 2 — vite + cli + astro
- vite: add `@teacss/directives` dep; register `transformerDirectives()` (default
  on, `apply` option to disable); run `applyTransformers` in the transform hook.
- cli: register `transformerDirectives()` on the normal path, not just fallback.
- astro: verify it inherits via vite (likely no change); add a test.

### Phase 3 — postcss conformance
A test asserting `@teacss/directives` and `@teacss/postcss` produce equivalent
output for the same `@apply` / `@screen` / `theme()` inputs (incl. one condition).
No merge of the two impls.

### Phase 4 — docs + proposal + spec
- `docs/knowledge/usage.md`: new "`@apply` in any `.css`" section (vs `@recipe`),
  the entry-first convention, the scope option, CSS-Modules note.
- `docs/proposals/v00-teacss.md`: move `@apply` out of "未实现" into the implemented
  record (a short section under the config/recipe area).
- Archive the spec: remove `docs/specs/v00.44-apply-in-css.md`, move its entry to
  the archived list in `docs/specs/index.md` (per the specs workflow).

## Checkpoints (between phases)

After **each** phase: `bun run typecheck && bun test && bun run build && bun run lint`
all green, then open + squash-merge a PR. Phases are independent PRs so each is
revertable. The css-tree-free LSP bundle is re-verified after P1/P2
(`grep css-tree` in language-service/dist stays empty).

## Verification commands

- Unit: `bun test packages-integrations/directives` (conditions), `…/rsbuild`,
  `…/vite`, `…/cli`, `…/postcss`.
- Full: `bun run typecheck`, `bun test`, `bun run build`, `bun run lint`.
- Boundary: `grep -r css-tree packages-integrations/language-service/dist` → empty.

## Out of scope (explicit non-goals, documented)

- CSS-in-JS extraction (no integration feeds it to the transformer).
- Merging the directives + postcss implementations (kept parallel + conformance).
