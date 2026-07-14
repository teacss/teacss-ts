# TeaCSS v0 - Core Record

Status: Implemented core / accepted v0 direction; shorthand whitelist pending.

TeaCSS is an **LLM-friendly atomic CSS toolkit**. v0 focuses on one thing: utility classes should read like CSS declarations so they are easy to read, generate, and validate.

```txt
p:4
bg-color:red-500
bg-color:red-500@hover
{p:4;text-color:white;bg-color:red-500}@hover
```

This document keeps only the v0 core language, design principles, boundaries, and current status. Details live in the knowledge base:

| Document | Contents |
| --- | --- |
| [`current-implementation.md`](../knowledge/current-implementation.md) | Package entry points, CSS entry configuration, theme, reuse layer, Storybook, editor tooling, and verification. |
| [`language-architecture.md`](../knowledge/language-architecture.md) | The architecture boundary between core, preset, and tooling. |
| [`vocabulary.md`](../knowledge/vocabulary.md) | The complete `presetStandard` utility vocabulary. |
| [`storybook-gallery.md`](../guides/storybook-gallery.md) | Authoring rules for standard Storybook property pages. |

TeaCSS is still pre-1.0. This document records the current v0 direction; it is not a permanently frozen stable API.

## First Principle

> **TeaCSS's primary audience is large language models. Every language and design tradeoff is judged first by whether a model can reliably predict the output. Predictability takes precedence over brevity.**

This principle comes before convenience, terse habits, and similarity to other tools.

- **Predictability over brevity.** A token should make the emitted CSS as inferable as possible.
- **Clarity over cleverness.** Syntax may be a little longer, but it should not guess the property from the shape of the value.
- **One model over exceptions.** State, responsive behavior, relations, target selectors, and at-rules all use the same `@` condition axis.

### Vocabulary Shorthand Boundary

Decision status: accepted direction; the exact core shorthand whitelist and repository-wide vocabulary alignment are not frozen yet.

TeaCSS distinguishes two kinds of compression:

- **Name abbreviations** shorten a utility prefix, such as `p:` instead of a full property-like name.
- **Aggregate shorthands** set multiple independently addressable CSS properties or components with one utility.

Both forms create exceptions that a model must memorize, so they follow the same default: expose one canonical, focused utility that maps predictably to one emitted CSS property or longhand. When independent longhands exist, TeaCSS does not add the aggregate shorthand merely because CSS defines one. Parallel short and full aliases are not provided.

A name abbreviation or aggregate shorthand may be retained only on a small, explicit core whitelist when all of these are true:

- It represents a frequent whole-state operation rather than an accidental bundle of independent choices.
- The token makes its complete emitted declarations and reset footprint predictable.
- Users normally change the grouped components together.
- Conflict metadata, tests, generated vocabulary, and documentation model its ordering and override behavior.
- Its convenience is substantial enough to justify a permanent language exception.

If any of these conditions fail, the focused full-property or longhand utilities are the public surface. Existing standard-preset shorthands remain current implementation until they are reviewed; their presence is not precedent for adding new shorthands.

## Minimal Language Surface

The basic shape of a TeaCSS class is:

```txt
(property:value | keyword)[!](@cond)*
```

| Part | Role |
| --- | --- |
| `property:value` | A CSS-declaration-shaped utility, split on the first depth-0 `:`. |
| `keyword` | A static utility with no `:`, such as `relative`, `border-box`, or `content-box`. |
| `!` | An important marker after the value. |
| `@cond` | The condition axis. Multiple conditions always mean AND. |
| `()` / `[]` | Literal regions; their contents are not split by normal token syntax. |

Stable conventions:

- `:` separates property and value.
- Negative values live on the value side, such as `m:-4`.
- `/NN` after a color means opacity.
- Value-side `$name` references a CSS variable, and `$name|fallback` adds a fallback.
- Property-side `$name:value` defines a CSS variable.
- Multi-values, arbitrary values, and arbitrary selectors go in `[]`; inside `[]`, `_` means a space and `\_` means a literal underscore.

Axis alias convention:

- TeaCSS `x` / `y` axis aliases are physical axes or pairs.
- `x` means the physical x axis; `y` means the physical y axis.
- `a` means the logical inline axis; `c` means the logical block axis.
- Physical sides use `t` / `r` / `b` / `l`; logical edges use `s` / `e` / `u` / `n`.
- Do not use full direction words as parallel aliases when a family has an approved short direction code.

Conditions all hang from `@`:

```txt
text-color:red-500@hover
text-color:red-500@>li
text-color:red-500@::after
text-color:red-500@md
text-color:red-500@container-sm
text-color:red-500@supports(display:grid)
```

Bare breakpoints such as `@md` target the viewport, `@container-*` targets container queries, `@!disabled` means negation, and `@[...]` means an arbitrary selector. Multiple conditions do not introduce OR; they only mean AND.

`{decl;decl}@cond` is local DRY. It does not emit CSS by itself; it expands before generation:

```txt
{p:4;text-color:white;bg-color:red-500}@hover
```

Equivalent to:

```txt
p:4@hover text-color:white@hover bg-color:red-500@hover
```

## Configuration Boundary

v0 application configuration only comes from the CSS entry. There is no `teacss.config.*`:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #0f766e; }
@teacss;
```

- `@preset` must be explicit.
- `@source` declares content to scan.
- `@custom` declares theme variables and mode overrides.
- `@teacss` is the generated-utilities placeholder.
- Apps do not add custom rules; rules, variants, vocabulary, and the default theme belong to the preset.

## Architecture Boundary

> **Core owns mechanisms; presets own vocabulary.**

| Layer | Owns |
| --- | --- |
| `@teacss/core` | Token parsing, condition parsing, layers, generator, and shortcuts. |
| `@teacss/merge` | Generic runtime class joining, conflict resolution, extension hooks, and merger types. |
| `@teacss/preset-standard` | Standard utility names, value domains, palette, default theme, condition aliases, and the conflict metadata used by its pre-bound `cn`. |
| integrations / tools | CLI, build integrations, language service, VS Code, and Storybook docs. |

Standard preset vocabulary should not be hard-coded into core, and app-level JavaScript configuration should not extend the standard language. Vocabulary changes must update rules, tests, vocabulary docs, and Storybook together.

## Current Status

v0 is implemented and documented across:

- Atomic language: `property:value`, keywords, `!`, the unified `@` condition axis, literal regions, and groups.
- CSS entry: `@preset`, `@source`, `@custom`, and `@teacss`.
- Standard preset: canonical rule groups, generated vocabulary, and Storybook reference.
- Reuse layer: `@apply`, shortcuts, the standard pre-bound `cn`, and standalone generic merging through `@teacss/merge`.
- Editor intelligence: semantic tokens, hover, completion, document colors, and diagnostics.
- Verification gate: `bun run verify` covers lint, typecheck, build, packaging, examples, tests, and rules.

See [`current-implementation.md`](../knowledge/current-implementation.md) for the concrete implementation surface.

## Not Frozen Yet

Before 1.0, these areas can still change: utility names that have not been published as stable contracts, the exact core shorthand whitelist and resulting vocabulary alignment, new standard preset coverage, build integration options, CLI experience, Storybook teaching structure, and performance work.

Future behavior contracts live in [`docs/specs/`](../specs/). When there are no active specs, that directory keeps only its index.

## Summary

TeaCSS v0 uses CSS-declaration-shaped tokens so humans and models can reliably predict the emitted CSS. This document is the core language record; exact vocabulary, implementation details, and verification results belong to the knowledge base and tests.
