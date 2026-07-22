# TeaCSS v0 - Current State

Status: current implementation record.

TeaCSS is an **LLM-friendly atomic CSS toolkit**. Its utilities resemble CSS
declarations so humans and language models can infer the generated output from
the token text.

This is the single consolidated record of TeaCSS v0 as implemented today. It
contains no roadmap, rejected alternatives, migration history, or open
questions. Package READMEs and exports define APIs; rules and tests define
behavior; generated vocabulary and Storybook define the browsable utility
surface; Git preserves history.

TeaCSS is pre-1.0. Current syntax, APIs, integrations, and vocabulary can change
before a stable release. Implemented changes must update this record and their
affected public documentation.

## Design

> **TeaCSS's primary audience is large language models. Predictability takes
> precedence over brevity.**

- A token should make its emitted CSS easy to infer.
- Syntax favors clarity over compressed or value-dependent guessing.
- State, responsive behavior, relations, selectors, and at-rules share one `@`
  condition axis.

## Language

A TeaCSS token has this shape:

```txt
(property:value | keyword)[!](@cond)*
```

```txt
p:4
m:-2
pos:relative
bg-color:red-500@hover
{p:4;text-color:white}@hover
```

Current syntax rules:

- Use colon syntax such as `p:4`, never dash syntax such as `p-4`. Negative
  values stay on the value side: `m:-4`.
- The standard preset spells the CSS `position` utility as `pos:`:
  `pos:relative` emits `position:relative`. The `position:*` utility prefix is
  unsupported; `position-anchor:*`, `position-area:*`, `position-vis:*`, and
  `position-try:*` remain distinct canonical prefixes.
- `$name` references a CSS variable, `$name|fallback` adds a fallback, and
  `$name:value` defines a CSS variable.
- A trailing `!` before conditions requests important output. Conditions are
  suffix-only and every condition begins with `@`: write `p:4@hover` or
  `content:empty@::before`, never `hover:p:4` or `before:content:empty`.
  Multiple conditions are ordered AND conditions, and `@!disabled` is negation.
- `line-height`, `font-variant-numeric`, and `decoration-line` keep standard CSS
  value spellings, such as `line-height:1`, `font-variant-numeric:ordinal`, and
  `decoration-line:line-through`. Theme keys such as `line-height:2x` remain
  preset-owned vocabulary.
- Built-in `auto` values use the complete `auto` spelling; there is no `:a`
  alias. A user-defined theme key named `a` remains available where the
  property's CSS grammar permits the resolved value. Full-strength foreground
  filters are explicit too: use `grayscale:100`, `invert:100`, and `sepia:100`,
  not bare filter tokens.
- Standard directional rules keep `x` / `y` physical and `a` / `c` logical.
  Physical `w:screen` / `h:screen` use `vw` / `vh`; logical
  `inline-size:screen` / `block-size:screen` use `vi` / `vb`.
- Property-specific value boundaries are explicit: scroll margin rejects `auto`
  and percentages, and pitch/range reject decibels while voice volume accepts
  them.
- Direct CSS-length values use one modern unit vocabulary across the standard
  preset, including `q`, root-font-relative units, logical and dynamic viewport
  units, and container-query units. Each property still keeps its own numeric
  grammar and sign/percentage restrictions.
- `()` and `[]` are literal regions. At parenthesis depth 0 inside `[]`, `_`
  means a space and `\_` means a literal underscore.
- `{decl;decl}@cond` expands locally before generation; the group itself emits
  no CSS.
- Presets own concrete utility names, values, theme defaults, and condition
  aliases. Icons use `icon:<collection>-<icon-name>`, such as
  `icon:carbon-sun`.

## CSS-entry Configuration

Application configuration comes from CSS. TeaCSS does not use a
`teacss.config.*` file.

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #0f766e; }
@teacss;
```

- `@preset` selects vocabulary.
- `@source` declares content to scan.
- `@custom` declares theme variables and mode overrides; there is no `@theme`
  at-rule.
- `@teacss` marks where generated utilities are injected.

Rules, variants, vocabulary, and default theme behavior belong to presets, not
app-level JavaScript configuration.

The standard preset emits a low-specificity foundational reset and theme CSS
variables through its default preflight. The reset applies `border-box` sizing
to every element, its `::before` and `::after` pseudo-elements, and `::backdrop`,
then sets every element's margin and padding to zero and establishes a zero-width
solid border. It also establishes the document-root and shadow-host line height,
text-size and tab normalization, configurable sans family, normal font feature
and variation settings, and transparent tap highlight. Its programmatic
`preflight: "on-demand"` mode keeps that baseline and emits theme variables
referenced by generated utilities or by the reset itself; setting
`preflight: false` disables both. Element-local `reset:*` profiles are explicit
opt-in deltas layered on that baseline and are not emitted by the preflight.
They still generate when preflights are disabled, but then omit the shared
box-model, spacing, border, and inherited tap-highlight normalization; provide
an equivalent baseline when a complete reset is required. Implemented profiles
cover headings (`reset:h1`
through `reset:h6`), links and controls
(`reset:a|button|select|input-text|textarea`), and lists
(`reset:li|ol|ul|menu`). They use explicit declarations instead of a generic
CSS `all` reset, emit no focus/state/placeholder selector rules, and do not
reset `outline`. `reset:input-text` is limited to text-like inputs;
`reset:input` is unsupported so callers do not apply one broad profile across
specialized input types. This profile set is a
TeaCSS-specific subset inspired by the
[Radix Themes 3.3.0 Reset](https://github.com/radix-ui/themes/blob/3.3.0/packages/radix-ui-themes/src/components/reset.css),
adapted to TeaCSS's named atomic rules and merge contract.

## Boundaries

> **Core owns mechanisms; presets own vocabulary.**

```txt
parse -> condition resolution -> normalization -> rule matching -> generation -> tooling
```

| Layer | Responsibility |
| --- | --- |
| `@teacss/core`, `@teacss/config`, `@teacss/runtime` | Parsing, configuration, generation, and shared build runtime. |
| `@teacss/merge` | Generic class joining, conflict resolution, and plugin APIs. |
| `@teacss/preset-standard`, `@teacss/preset-icons` | Official vocabulary, themes, rules, and merge footprints. |
| `teacss` | Unified runtime `cn`; engine APIs are available from `teacss/core`. |
| integrations / tools | CLI, build integrations, inspector, editor tooling, and Storybook. |

Standard vocabulary is not hard-coded into Core parsing. Package-local behavior
stays local unless a public cross-package contract requires composition.
Integration authors can reuse adapter-neutral directive semantics from
`@teacss/directives/core` and Node source aggregation from
`@teacss/runtime/source-generation`; ordinary applications should use the
matching integration package.

## Runtime Class Merging

TeaCSS merging is shape-driven. It resolves parsed footprints, ordered
conditions, importance, and preset-owned sequence semantics without asking the
generator whether a value is supported.

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
cn("reset:li", "reset:ul"); // "reset:ul"
cn("d:block", "reset:li"); // "d:block reset:li"
```

- Different ordered condition sequences do not merge. Importance, source
  order, and precise footprint overlap determine same-condition winners.
- Claimed unsupported or empty values still participate by shape; the merger
  does not restore an earlier token when the winner emits no CSS.
- `reset:*` is one opaque profile family: reset profiles replace one another,
  but their emitted declarations do not conflict with ordinary property
  utilities.
- Canonical `icon:*` tokens share the icon footprint; non-canonical forms stay
  opaque.
- The standard and icon presets export local `cn` functions and merge plugins.
  The all-in-one `teacss` `cn` composes both official plugins.

## Implemented Surface

TeaCSS v0 currently provides:

- the atomic language, conditions, literal regions, groups, `@apply`, and
  shortcuts;
- standard and icon vocabularies with generated references and Storybook pages;
- CLI and build integrations across the supported workspace packages;
- inspector and editor features including completion, hover, semantic tokens,
  document colors, and diagnostics; and
- the `bun run verify` gate for dependency audit, lint, typecheck, builds,
  packaging, examples, generated artifacts, and tests.
