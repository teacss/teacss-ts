# AGENTS.md

Agent operating rules for TeaCSS, a Bun workspace for a colon-syntax atomic CSS toolkit. `CLAUDE.md` is a thin pointer here; keep shared rules in this file. See [README.md](README.md) for the package map and commands.

## Gotchas (read first)

- **Colon, not dash.** `presetStandard` generates `p:4`, `pt:2`, `m:2` — not `p-4`. Matchers look like `/^p(...)?:([^-].*)$/`.
- **Tests run on `bun:test`, not vitest.** Import from `"bun:test"`; use `expect().toEqual()` (no `.eql`); `toMatchSnapshot` / `toMatchInlineSnapshot` work.
- Anything ported from another atomic-CSS engine must be adapted to TeaCSS's colon syntax and CLI first.

## Working rules

- Inspect relevant files first; make the smallest correct change. No unrelated refactors, broad renames, or speculative redesign.
- Don't silently change public syntax, emitted CSS, package exports, CLI flags, or config shape.
- Don't add dependencies unless the platform or existing code genuinely can't handle the task.
- Document only real behavior, approved proposals, or clearly marked pending decisions; never invent aliases, utilities, flags, exports, or config fields.
- When editing `skills/teacss`, treat it as a published external-user skill. Keep installation, configuration, usage, integration, and troubleshooting guidance; keep repository internals, maintenance workflow, build/test/release, and contribution instructions out of the published skill.
- **First principle — LLM-friendliness:** TeaCSS's primary audience is large models, so every language/design tradeoff favors predictability (clarity) over brevity. When convenience or terseness conflicts with "a model can predict the output with zero guessing," predictability wins. Every design decision is judged against this first. See [`docs/proposals/v00-teacss.md`](docs/proposals/v00-teacss.md) §第一准则.
- Then, in order: correctness, syntax consistency, predictable behavior, low mental overhead, maintainable boundaries. Prefer explicit rules over clever shortcuts.

## Architecture

Keep concerns separated along the pipeline: parse → condition resolution → normalization → rule matching → generation → tooling. Don't push output-specific assumptions into parsing. Keep package-local work local unless a cross-package change is required.

## Orientation

- Start from [README.md](README.md), then [docs/knowledge/index.md](docs/knowledge/index.md) and [docs/memory/index.md](docs/memory/index.md); [skills/llms.md](skills/llms.md) is the compact contract.
- Read [vocabulary.md](docs/knowledge/vocabulary.md) before changing preset rules; [docs/proposals/v00-teacss.md](docs/proposals/v00-teacss.md) (the implemented-feature record) before changing syntax or behavior; [skills/teacss/SKILL.md](skills/teacss/SKILL.md) before changing agent-facing usage.
- When syntax, package API, CLI, config, or docs entry points change, check whether README / `docs/**` / `skills/**` / package READMEs need updating too. Doc conventions: [docs/guides/maintaining.md](docs/guides/maintaining.md).

## Submitting & verifying

- Submit: inspect the diff, update affected docs, run verification, then open a PR (commit directly only if asked). Commit messages: concise imperative subject with a type/scope. Report blockers.
- Verify: `bun run verify` for release-style coverage. For targeted work, use the relevant subset: `bun test` (runs `scripts/check-tests.mjs` first — fails if any package lacks a `*.test.ts`), `bun run test:rules`, `bun run build`, `bun run typecheck`. For behavior changes add targeted tests with real expected output; for docs-only changes check links. Say so if you can't verify.
- Before every push, run `bun run test` and `bun run verify`; do not push while either command can produce `error: script "test" exited with code 1` or `error: script "verify" exited with code 1`. If either fails, fix the root cause first, then rerun the failing command before pushing.
- Don't change release defaults (`nx.json`) unless the task is about release.
