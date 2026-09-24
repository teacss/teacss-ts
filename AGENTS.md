# AGENTS.md

TeaCSS is a Bun workspace. `CLAUDE.md` points here.

## Read by task

- Start with [README.md](README.md) and relevant code and tests. Use the
  [current contract](docs/proposals/v00-teacss.md) for behavior, the
  [TeaCSS Skill](skills/teacss/SKILL.md) for usage, package READMEs for APIs,
  and the [maintaining guide](docs/guides/maintaining.md) for procedures.

## Change rules

- Use colon syntax and suffix conditions (`p:4@hover`), never `p-4` or
  `hover:p:4`. Verify names and values before using them.
- Reserve bare names for shortcuts. Add no bare utility rules; existing
  exceptions await migration in [this checklist](docs/specs/bare-names-shortcuts-only.md).
- Standard owns no shortcuts. Define compositions via application `@shortcut`
  or Core configuration; Official owns its structural classes. A CSS layer does
  not determine shortcut ownership.
- Keep changes local to their package and the pipeline in the current contract.
  Do not invent public names or silently change syntax, CSS output, exports,
  CLI flags, configuration, dependencies, or release defaults.
- The current contract records only shipped behavior; put approved future
  behavior in `docs/specs/`. Keep published `skills/` self-contained.
- Use `bun:test`; write direct `assertRule`, `assertMerge`, or `assertMatched`
  assertions for Standard rule tests.

## Verify and submit

- Make the smallest correct change and update affected docs. Run focused
  checks (docs: links and indexes), then inspect the diff.
- Before submitting any change, run `bun run verify`. If it passes, commit the
  task changes, merge to `master` if needed, and push `master` to `origin`.
