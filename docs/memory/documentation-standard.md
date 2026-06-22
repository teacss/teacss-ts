# Documentation Standard

- Keep `README.md` as the short workspace entry point.
- Put implemented syntax guidance in `docs/knowledge/usage.md`.
- Put standard preset utility details in `docs/knowledge/vocabulary.md`.
- Put standard preset coverage tracking in `docs/knowledge/vocabulary-coverage.md`.
- Put language direction, tradeoffs, and the implemented-feature record in `docs/proposals/`.
- Put executable behavior contracts and acceptance criteria for future behavior in `docs/specs/`.
- Put reusable project knowledge in `docs/knowledge/`.
- Put durable, concise rules in `docs/memory/`.
- Put detailed operational material (doc-editing conventions, verification workflow) in `docs/guides/`.
- Put dependency primers in `docs/knowledge/catalogs/`.
- Put agent-facing instructions in `skills/llms.md` and `skills/teacss/SKILL.md`.
- `AGENTS.md` is the single source of agent rules; `CLAUDE.md` stays a thin pointer to it.
- Use lowercase kebab-case (ASCII) filenames under `docs/**`; Chinese is fine in content, not in filenames.
- Prefer `index.md` for folder indexes under `docs/**`; update the matching `index.md` when adding or removing a file.
- Name proposals `v<NN>-<slug>.md` and specs `v<NN>.<seq>-<slug>.md` (spec traces to its source proposal); keep status/priority in content, not the filename.
