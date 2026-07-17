# TeaCSS v0 - Current State

Status: current implementation record.

TeaCSS is an **LLM-friendly atomic CSS toolkit**. Its utility classes read like
CSS declarations so humans and language models can infer the generated output
from the token text.

This is the single consolidated record of TeaCSS v0 as implemented today. It
does not keep a roadmap, rejected alternatives, migration history, or open
questions. Exact package APIs live in package READMEs, exact vocabulary lives in
the preset rules and generated Storybook reference, and executable behavior is
locked by tests and implemented specs. Historical direction remains available
in Git history.

TeaCSS is pre-1.0. Current syntax, package APIs, integrations, and vocabulary
can still change before a stable release; when an implemented change lands,
this record and the affected public documentation must change with it.

## First Principle

> **TeaCSS's primary audience is large language models. Every language and
> design tradeoff is judged first by whether a model can reliably predict the
> output. Predictability takes precedence over brevity.**

- **Predictability over brevity.** A token should make its emitted CSS easy to
  infer.
- **Clarity over cleverness.** Syntax may be longer when that avoids guessing
  a property or value.
- **One model over exceptions.** State, responsive behavior, relations, target
  selectors, and at-rules all use the same `@` condition axis.

## Language Contract

A TeaCSS token has this shape:

```txt
(property:value | keyword)[!](@cond)*
```

Examples:

```txt
p:4
bg-color:red-500
m:-2
bg-color:red-500@hover
p:4@md
{p:4;text-color:white;bg-color:red-500}@hover
```

The current syntax rules are:

- `:` splits a declaration at the first depth-0 separator. TeaCSS uses colon
  syntax such as `p:4`, never dash syntax such as `p-4`.
- Negative values stay on the value side: `m:-4`.
- `$name` on the value side references a CSS variable, and
  `$name|fallback` adds a fallback. `$name:value` on the property side defines
  a CSS variable.
- A trailing `!` before conditions requests important output for a declaration
  or keyword.
- Every condition starts with `@`. Multiple conditions are ordered AND
  conditions; `@!disabled` is condition negation.
- `()` and `[]` are literal regions. At parenthesis depth 0 inside `[]`, `_`
  represents a space and `\_` represents a literal underscore; underscores
  inside nested parentheses stay literal.
- `{decl;decl}@cond` expands locally before generation. The group itself emits
  no CSS.

The standard preset owns concrete condition aliases such as viewport and
container breakpoints. Core owns the common condition mechanism, not those
preset names.

## Standard Vocabulary Boundary

`@teacss/preset-standard` owns utility names, value domains, theme defaults,
condition aliases, generated vocabulary, and conflict footprints. It prefers a
canonical public spelling and does not add parallel aliases by default; any
retained compatibility spelling is explicit in current rules and tests.
Aggregate recipes and CSS shorthands exist only when the current rules and
conflict metadata explicitly implement them.

The exact vocabulary is intentionally not duplicated in this record. The
current preset rules, generated vocabulary, package README, and Storybook
property pages are the sources of truth.

`@teacss/preset-icons` uses the canonical
`icon:<collection>-<icon-name>` grammar, for example `icon:carbon-sun`.

## CSS-entry Configuration

Application configuration comes from the CSS entry. TeaCSS does not use a
`teacss.config.*` file.

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #0f766e; }
@teacss;
```

- `@preset` selects preset vocabulary explicitly.
- `@source` declares content to scan.
- `@custom` declares theme variables and mode overrides. TeaCSS does not
  provide an `@theme` at-rule.
- `@teacss` marks where generated utilities are injected.

Rules, variants, vocabulary, and default theme behavior belong to presets, not
to app-level JavaScript configuration.

## Architecture Boundary

> **Core owns mechanisms; presets own vocabulary.**

The runtime and tooling follow the same pipeline boundary:

```txt
parse -> condition resolution -> normalization -> rule matching -> generation -> tooling
```

| Layer | Current responsibility |
| --- | --- |
| `@teacss/core` | Token and condition parsing, layers, generation, and shortcuts. |
| `@teacss/config` | CSS-entry discovery, directive parsing, preset module loading, and the local preset transform cache. |
| `@teacss/runtime` | Shared source extraction and generation runtime for integrations. |
| `@teacss/merge` | Generic runtime class joining, conflict resolution, plugin hooks, and merger types. |
| `@teacss/preset-standard` | Standard utilities, values, palette, theme defaults, condition aliases, and merge footprints. |
| `@teacss/preset-icons` | Canonical Iconify utility vocabulary and its merge plugin. |
| `teacss` | Unified runtime `cn`; the engine API is available from `teacss/core`. |
| integrations / tools | CLI, Bun, PostCSS, Vite, Astro, Rsbuild, directives, inspector, language service, language server, VS Code, and Storybook. |

Standard vocabulary is not hard-coded into Core parsing. Package-local behavior
stays package-local unless a public cross-package contract requires composition.

## Runtime Class Merging

TeaCSS merging is shape-driven. It resolves conflicts from parsed token shape,
declared footprints, ordered conditions, importance, and preset-owned sequence
semantics. It does not ask the generator whether a value is supported and does
not restore an earlier token when the winning token emits no CSS.

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
cn("d:block", "all:unset"); // "d:block all:unset"
```

Current merge boundaries are:

- Same-condition conflicts follow footprint overlap, source order, and
  important precedence. Different ordered condition sequences do not merge.
- With equal importance, a later narrow footprint can override part of an
  earlier broad footprint; independent earlier atoms remain.
- For vocabulary shapes claimed by a preset, unsupported and empty values
  participate according to parsed shape. Explicitly unclaimed forms remain
  opaque.
- `all:*` conflicts only with another `all:*`; it never removes an unrelated
  utility.
- Canonical `icon:*` tokens share the icon footprint even when a resource does
  not exist. Non-canonical icon-like tokens remain opaque.

`@teacss/merge` exports `createMerger`, the plugin API, and merger types. The
standard and icon presets each export a self-contained merge plugin and a lazy
preset-local `cn` from their `/merge` subpath. The all-in-one `teacss` `cn`
directly composes `standardMergePlugin` and `iconMergePlugin`.

The complete plugin protocol and failure semantics are documented by the merge
package README and the implemented
[`v02.01` behavior contract](../specs/v02.01-shape-driven-merge.md).

## Implemented Surface

TeaCSS v0 currently includes:

- the atomic language, literal regions, groups, important marker, and unified
  condition axis;
- CSS-entry preset, source, theme-variable, and generation directives;
- standard and icon preset vocabulary with generated references;
- `@apply`, shortcuts, generic merging, preset-local mergers, and the unified
  `teacss` `cn`;
- CLI and build integrations for the supported workspace packages;
- inspector and editor intelligence including semantic tokens, hover,
  completion, document colors, and diagnostics;
- Storybook reference and teaching pages; and
- the `bun run verify` gate covering dependency audit, lint, typecheck, build,
  packaging, examples, generated artifacts, and tests.

## Sources of Truth

- Package READMEs and public exports define package APIs.
- Rule implementations and direct tests define generated CSS behavior.
- Generated vocabulary and Storybook define the browsable standard surface.
- Implemented specs retain detailed executable contracts where that detail is
  useful.
- [`skills/llms.md`](../../skills/llms.md) and
  [`skills/teacss/SKILL.md`](../../skills/teacss/SKILL.md) provide compact
  agent-facing usage guidance derived from the current implementation.
