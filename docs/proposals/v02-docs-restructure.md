# v02 · Documentation Restructure

- **Status**: Implemented
- **Source**: builds on `docs/knowledge/ai-assisted-project-structure.md`, `docs/memory/documentation-standard.md`, `docs/memory/ai-collaboration-principles.md`, and the billgo-skills documentation standard (`docs-structure`, `file-naming`, `agent-rules-location`).

## Problem (why now)

The TeaCSS docs tree has grown organically and now diverges from the billgo-skills documentation standard that the project's own knowledge/memory already endorses. Concretely:

- **Two folders sit outside the standard taxonomy.** `docs/features/` (29 numbered acceptance docs) and `docs/catalogs/` (14 dependency primers) have no place in the billgo classification (`knowledge / memory / proposals / operations / specs / plans`). `docs/catalogs/` additionally has **no `index.md`**, violating the "every indexed subdir has an index" rule.
- **Four reference docs sit loose at `docs/` root** — `usage.md`, `vocabulary.md`, `vocabulary-coverage.md`, `tailwind-to-teacss.md` — uncategorized and unindexed, while the standard requires everything to be classified into a subdirectory.
- **Naming doesn't follow the versioned scheme.** Proposals are `proposal-v0.md` / `proposal-v1.md` instead of `v<NN>-<slug>.md`; the lone spec `token-syntax.md` carries no `v<NN>.<seq>-` trace back to its source proposal; `docs/features/` uses an `NN-slug` scheme found nowhere in the standard.
- **`features/` uses `README.md`** as its index where the standard prefers `index.md`.
- **Agent rules are duplicated.** `CLAUDE.md` carries the full rule set (Gotchas, Priorities, Working rules, Architecture…) instead of being a thin pointer to `AGENTS.md` as the single source of agent operation rules.
- **`docs/.DS_Store` is tracked.**

The cost is drift: contributors and agents can't rely on "where does X live" being answerable from the standard, indexes go stale, and the same rules live in two entry files that can disagree.

## Proposed direction (what / how-far)

Align the entire `docs/` tree — and the two agent entry files — with the billgo-skills documentation standard, **without rewriting doc content**. This is a classification, naming, indexing, and link-integrity pass, not a content rewrite.

### 1. `docs/features/` → `docs/specs/`

The 29 feature docs are executable, acceptance-criteria-bearing behavior contracts derived from the v0/v1 proposals — which is exactly what `docs/specs/` is for. Migrate them in, renaming to the versioned spec scheme that traces each back to its source proposal:

- Files sourced from proposal v0 → `v00.<seq>-<slug>.md`.
- Files sourced from proposal v1 → `v01.<seq>-<slug>.md`.
- `<seq>` is a zero-padded sequence within that proposal; assign in the current `01…28` order, partitioned by source proposal.
- The existing `token-syntax.md` spec is folded into the same scheme (`v00.<seq>-token-syntax.md`).
- Fold `features/README.md` (priority/dependency/sequencing narrative) into `docs/specs/index.md`, with the per-spec table updated to the new filenames. Mutable attributes (priority, status) move to each spec's frontmatter + the index, not the filename.

### 2. Loose reference docs → `docs/knowledge/`

Move `usage.md`, `vocabulary.md`, `vocabulary-coverage.md`, and `tailwind-to-teacss.md` under `docs/knowledge/` and register them in `docs/knowledge/index.md`. Update every inbound link (README, AGENTS, cross-doc) in the same change.

### 3. `docs/catalogs/` → `docs/knowledge/catalogs/`

The dependency primers are reusable background material. Nest them under `docs/knowledge/` (keeping the `catalogs/` grouping) and give the group an `index.md`, listed from `docs/knowledge/index.md`.

### 4. Versioned naming for proposals + specs

- `proposal-v0.md` → `v00-<slug>.md`, `proposal-v1.md` → `v01-<slug>.md` (identity is preserved: v0→00, v1→01; this very proposal is identity 02). Status stays in-file, never in the filename.
- Specs adopt `v<NN>.<seq>-<slug>.md` as in step 1.
- Update `docs/proposals/index.md` and `docs/specs/index.md` accordingly.

### 5. Consolidate agent rules into `AGENTS.md`; slim `CLAUDE.md`

Move the rule content currently in `CLAUDE.md` (Gotchas, Priorities, Working rules, Architecture, Testing, Release, Done) into `AGENTS.md` (merging, not duplicating, with what's already there). Reduce `CLAUDE.md` to a thin pointer to `AGENTS.md` plus any genuinely Claude-Code-specific settings. Detailed operational material (editing rules, verification commands) may additionally be split into a new `docs/operations/` with its own `index.md` if it would otherwise bloat `AGENTS.md`.

### 6. Housekeeping

- Remove `docs/.DS_Store` from tracking and add `.DS_Store` to `.gitignore`.
- After all moves, verify every relative `.md` link resolves and every indexed subdir's `index.md` lists exactly its files.

## Scope

**In scope**

- Relocating `docs/features/`, `docs/catalogs/`, and the four loose root docs into the standard taxonomy.
- Renaming proposals and specs to the versioned scheme.
- Rebuilding `index.md` for every affected subdir (and converting `features/README.md` → `specs/index.md`).
- Fixing all internal links and the README / AGENTS docs map broken by the moves.
- Consolidating agent rules into `AGENTS.md` and slimming `CLAUDE.md`.
- `.DS_Store` cleanup.

**Out of scope**

- Rewriting or correcting the *content* of any doc (only headers/links change where a move requires it).
- Any change to `packages/**` code, tests, or public TeaCSS syntax.
- Restructuring `skills/` (`llms.md`, `teacss/SKILL.md`) beyond fixing links that point at moved docs.
- Release/versioning flow (`nx.json`).
- Translating content; the ASCII-filename rule is already satisfied, and Chinese content stays as-is.

## Rationale

The project's own `docs/knowledge/ai-assisted-project-structure.md` and `docs/memory/documentation-standard.md` already commit to the layered `knowledge / memory / proposals / specs` model and kebab-case naming; this proposal closes the gap between that stated standard and the actual tree, and adopts the billgo refinements (versioned proposal/spec naming, `operations/`, single-source `AGENTS.md`) the project has chosen to follow. Treating `features/` as specs honors the existing knowledge rule that executable requirements and acceptance criteria belong in `docs/specs/`. Keeping it a pure classification/naming pass (no content rewrite) bounds risk: the change is mechanically verifiable via link resolution and index/file parity.

## Decisions (resolved at implementation)

1. **Spec seq = original global ordinal** (`v00.01…`, `v01.18…`), so existing numeric "depends on NN" references stay valid without editing.
2. **Slugs**: `v00-atomic-language`, `v01-shortcuts-recipes`.
3. **`docs/operations/` introduced** with `maintaining.md` (doc-editing conventions + verification workflow); `AGENTS.md` points to it.
4. **Landed as one change.** Renaming the proposals also required updating their textual name in 22 `.ts` comment references (comment/label-only, no logic touched) — a necessary consequence of the rename, slightly beyond the original "docs-only" scope.

## Open questions

1. **Spec sequence numbering across two proposals.** Partition `01…28` strictly by source proposal (v0 vs v1) and re-sequence each from `.1`, or preserve the original global ordinal inside the `<seq>`? Re-sequencing is cleaner; preserving ordinals keeps continuity with existing cross-references in `features/README.md`.
2. **Slugs for the renamed proposals.** Suggested `v00-atomic-language` and `v01-shortcuts-recipes` — confirm wording.
3. **`docs/operations/` now or later.** Introduce it in this pass (extracting verification/editing detail from `CLAUDE.md`), or keep everything in `AGENTS.md` for now and split only if it grows?
4. **Single large change vs staged.** This touches ~50 files and many links. Land as one reviewed change, or stage (1: reference docs + catalogs, 2: features→specs, 3: agent-file consolidation)?

## Handoff

Once accepted, `/spec` writes the migration's behavior/acceptance contract to `docs/specs/` referencing this proposal (`v02`) as its source, after which `/plan` can break the file moves and link fixes into ordered, verifiable steps.
