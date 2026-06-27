# Plan — fix review findings (inspector + v00.44 @apply)

Fixes the prioritized findings from the four-agent review of this session's work
(PRs #676 inspector, #677 v00.44 @apply, #678 simplify). No spec — these are
corrections to shipped code. Decisions taken autonomously per the requester's
"use your recommended approach" instruction; noted inline.

## Decisions (where the review left a choice)

- **rsbuild generator staleness + ordering fragility** → collapse the two
  `api.transform` registrations into **one** that branches entry-vs-non-entry, and
  **reset the memoized `@apply` generator when the entry is (re)processed** (config
  may have changed). Fixes staleness AND the undocumented-ordering fragility AND
  the `@teacss`-substring false-bail (entry detection now gates on the `test`
  regex + a directive-boundary match, not a substring).
- **Unknown `@apply` tokens** → honor `throwOnMissing` (default `true`, matching
  `theme()`/`icon()` in functions.ts): throw a clear error naming the unresolved
  token(s) + file. When `false`, strip the directive (never ship raw `@apply`).
- **vite/cli `apply` parity** → **document the asymmetry** rather than contort the
  vite/cli API: vite/cli always inline `@apply` (fast-bailed); only rsbuild exposes
  a disable/scope knob. (Adding an option to `teacss(configOrPath, defaults)` would
  be awkward API churn for an edge case.)
- **`/overview` cache** → memoize the response keyed on a cheap signature
  (`ctx.tokens.size` + a `moduleTokens` version counter bumped in `transform`);
  invalidate via `ctx.onInvalidate`.
- **moduleTokens staleness** → normalize the id (strip `?v=` HMR query) before
  storing, evict on `watcher.on("unlink")`, and `set` even when empty (so an
  emptied module reflects reality).
- **Virtualization (large match tables)** → out of scope (a feature, not a fix);
  noted as future.

## Phases (vertical slices → one PR each)

### PR A — @apply build-path correctness
- rsbuild: single transform registration, entry detection via `test` + directive
  boundary, reset memoized generator on entry, keep the `apply` option.
- directives `apply.ts`: honor `throwOnMissing` (throw on unresolved, naming
  tokens + file); strip the directive when `throwOnMissing: false`.
- Tests: stale-config (watch sim), `@teacss`-substring non-entry file, unknown
  token throws / strips.

### PR B — inspector correctness + perf + security
- Extract alignment: strip `SKIP_COMMENT_RE` before `applyExtractors` (match
  `context.extract`); normalize the module id (strip `?v=`); evict on unlink;
  `set` even when empty.
- Remove the dead `@teacss/runtime` dependency.
- `/overview` response cache keyed on a version signature.
- Security (dev-only hardening): loopback `Host` check; `/repl?token=` length cap
  (413 over 50k).
- Tests: extract-alignment (skip-comment), id-normalize, overview-cache hit, host
  rejection, oversized-token 413.

### PR C — docs + minor polish
- READMEs: rsbuild (`transformCss` + `apply` option), vite/cli (`@apply`-in-`.css`
  behavior + always-on note + the documented asymmetry).
- Client polish: case-insensitive category filter; `prettyBytes`/size in real
  bytes (TextEncoder) not UTF-16 length; rename the two divergent `shorten`
  helpers to distinct names.

## Dependency graph

PR A (engine/build) ⟂ PR B (inspector) are independent. PR C (docs) follows both.

## Checkpoints

After each PR: `bun run typecheck && bun test && bun run build && bun run lint`
green + css-tree absent from the LSP/language-server bundles (library import, not
the doc comment). Squash-merge, then next PR.

## Verification commands

- `bun test packages-integrations/{rsbuild,directives,vite,cli,inspector}`
- Full: `bun run typecheck`, `bun test`, `bun run build`, `bun run lint`
- Boundary: `grep -rE "require\(.css-tree|from.css-tree" <lsp dist>` → empty.

## Out of scope (documented, not fixed)
- CSS-in-JS `@apply`. Full HMR re-apply of every `.css` on config change (needs
  build-dependency registration; the generator reset covers the common flow).
  Match-table virtualization.
