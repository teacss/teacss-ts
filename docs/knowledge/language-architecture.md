# Language Architecture

This note captures reusable TeaCSS architecture knowledge for future agents.

## Core Idea

TeaCSS is a colon-syntax atomic CSS toolkit built around one unified `@` condition axis.

The main design boundary is:

> Core owns the mechanism. Presets own the vocabulary.

`@teacss/core` should understand how tokens are parsed, how conditions become selectors or at-rules, how rules are evaluated, and how CSS is layered. It should not hard-code the standard utility vocabulary.

`@teacss/preset-standard` should own utility names, value scales, palette rules, condition aliases, theme defaults, and vocabulary-specific behavior.

## Token Shape

```txt
(property:value | keyword)[!](@cond)*
```

- `property:value` uses the first depth-0 `:` as the property/value separator.
- `keyword` is a bare token matched by a static rule.
- `!` directly after the value marks generated declarations as `!important`.
- `@cond` segments attach selectors, relations, media queries, container queries, or arbitrary conditions.
- `()` and `[]` are literal regions and should not be parsed as normal token syntax inside their boundaries.

## Condition Axis

The `@` axis unifies all conditions relative to the styled element.

Common forms include:

- `@hover`, `@focus`, `@disabled`: pseudo-class or named state.
- `@::before`, `@::after`: pseudo-element.
- `@>li`, `@_svg`, `@+span`, `@~span`: target selectors and combinators.
- `@group-hover`, `@peer-checked`: relation conditions.
- `@md`, `@max-lg`: viewport breakpoints.
- `@container-sm`: container queries.
- `@media(...)`, `@supports(...)`: explicit at-rules.
- `@[…]`: arbitrary selector.

Multiple `@` segments are AND conditions. Do not add OR syntax unless a proposal explicitly changes this rule.

## Pipeline

A token flows through this conceptual pipeline:

```txt
source → extract → parse token → resolve conditions → match rules → assign layers → emit CSS
```

Keep these responsibilities separate. Do not push preset vocabulary into parsing. Do not push output-specific assumptions into low-level parsing unless the feature truly requires it.

## Layers

TeaCSS emits CSS in ordered layers:

```txt
imports(-200) properties(-150) preflights(-100) shortcuts(-10) recipes(-5) dynamic(-1) default(0)
```

Higher numbers emit later in normal source order. Utilities in `default` should override recipe defaults. Recipe selectors use `:where()` to keep specificity at zero.

## Package Boundaries

| Package | Boundary |
| --- | --- |
| `@teacss/core` | Mechanism: parsing, condition resolution, generator, layers, config, shortcuts, recipes. |
| `@teacss/preset-standard` | Vocabulary: utilities, values, palette, theme, condition aliases, default modes. |
| `@teacss/cli` | Source scanning, CSS file output, watch mode, and command-line UX. |
| `@teacss/postcss` | PostCSS plugin integration and CSS placeholder injection. |
| Tooling packages | Editor, autocomplete, transformers, and shared helper behavior. |

## Documentation Rule

When changing syntax or behavior, update nearby tests and the relevant docs:

- `docs/knowledge/usage.md` for practical implemented syntax.
- `docs/knowledge/vocabulary.md` for standard preset utilities.
- `docs/proposals/` for language direction and tradeoffs.
- `docs/specs/` for executable behavior contracts.
- `skills/llms.md` and `skills/teacss/SKILL.md` for agent-facing constraints.
