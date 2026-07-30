# AGENTS.md

TeaCSS is a Bun workspace for an LLM-friendly atomic CSS toolkit. `CLAUDE.md` points here.

## Core Rules

- Use colon syntax: `p:4`, `p-t:2`, `m:2`, never `p-4`. Adapt ported utilities to TeaCSS syntax, runtime, and CLI.
- Name every official preset-owned shortcut as a bare class without `:`, such
  as `hstack`; never give it a `property:value` shape. Keep the Core custom
  shortcut mechanism syntax-neutral, and do not infer shortcut identity from
  layer placement alone.
- Put every condition after the utility: `p:4@hover` and `content:empty@::before`, never property-side forms such as `hover:p:4` or `before:content:empty`.
- Tests use `bun:test`. Import from `"bun:test"` and use `expect().toEqual()`.
- Keep rule tests explicit and direct. Prefer individual `assertRule` / `assertMerge` / `assertMatched` assertions over `for`, `forEach`, or `map` loops; when coverage can be simplified, choose representative direct assertions instead of generated matrices inside the test file.
- Inspect relevant files first and make the smallest correct change. Avoid unrelated refactors and broad renames.
- Do not silently change public syntax, emitted CSS, exports, CLI flags, config shape, dependencies, or release defaults.
- Keep `docs/proposals/v00-teacss.md` as the single current-state record. Put approved future behavior in `docs/specs/`, and update v00 only when that behavior is implemented. Do not invent aliases, utilities, flags, exports, or config fields.
- Keep pipeline boundaries clear: parse -> condition resolution -> normalization -> rule matching -> generation -> tooling. Keep package-local work local unless cross-package behavior requires otherwise.
- TeaCSS optimizes for LLM predictability over brevity. When convenience conflicts with predictable output, predictability wins; then prioritize correctness, syntax consistency, low mental overhead, and maintainable boundaries.
- The whole `skills/` tree is published as a self-contained external-user
  guide. Keep repository maintenance and contribution internals out, never
  link outside that tree, and summarize required usage knowledge inside it.

## Read First

- Start with [README.md](README.md), [docs/knowledge/index.md](docs/knowledge/index.md), [docs/memory/index.md](docs/memory/index.md), and [skills/llms.md](skills/llms.md).
- Agent-facing usage: [skills/teacss/SKILL.md](skills/teacss/SKILL.md).
- If syntax, API, CLI, config, or docs entry points change, update relevant README, `docs/**`, `skills/**`, and package READMEs. Follow [docs/guides/maintaining.md](docs/guides/maintaining.md).

## Verify & Submit

- During development, run the smallest relevant check for the changed surface.
- For docs-only changes, use link or search checks instead of test commands.
- Before submitting, inspect the diff, update affected docs, and run `bun run verify`.
- If `bun run verify` passes, commit the current changes, merge to `master` if needed, and push `master` to `origin`.
