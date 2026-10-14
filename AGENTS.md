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
- Logical edge suffixes are fixed pairs: `s = inline-start`,
  `e = inline-end`, `u = block-start`, `n = block-end`. Never reinterpret
  them by axis or as physical directions, or replace them with `is/ie/bs/be`.
  Apply this mapping consistently wherever an existing property supports
  logical edges; do not invent unsupported suffixes. Prefer logical properties
  for text-flow layout and physical properties for fixed geometry.
- Reserve bare names for registered shortcuts; ordinary rules require a
  top-level `property:value` declaration.
- Standard owns no shortcuts. Define compositions via application `@shortcut`
  or Core configuration; Official owns its structural classes. A CSS layer does
  not determine shortcut ownership.
- Keep changes local to their package and the pipeline in the current contract.
  Do not invent public names or silently change syntax, CSS output, exports,
  CLI flags, configuration, dependencies, or release defaults.
- The approved [0.6.1 naming migration](docs/proposals/v0.6.1-standard-logical-axes.md)
  replaces old names outright: no legacy aliases, deprecation window, fallback
  branches, or old-name normalization. Migrate all affected TeaCSS and Astrosim
  call sites, internal names, generated data, tests, docs, and Skills together.
  Old spellings belong only in concise migration mappings and rejection tests;
  do not declare completion before both repositories are migrated and verified.
- The current contract records only shipped behavior; put approved future
  behavior in `docs/specs/`. Keep published `skills/` self-contained.
- Write `skills/teacss` to the
  [Skill writing standard](docs/guides/maintaining.md#teacss-skill-writing).
- Remove deprecated APIs and their compatibility paths; migrate callers and
  document replacements in the published Skill's upgrade guide.
- Use `bun:test`; write direct `assertRule`, `assertMerge`, or `assertMatched`
  assertions for Standard rule tests.

## Verify and submit

- Make the smallest correct change and update affected docs. Run focused
  checks (docs: links and indexes), then inspect the diff.
- Before submitting any change, run `bun run verify`. If it passes, commit the
  task changes, merge to `master` if needed, and push `master` to `origin`.
