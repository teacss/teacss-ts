# TeaCSS v0 - Core Record

Status: Implemented core / accepted v0 direction; shorthand whitelist in progress.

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

#### Accepted Whitelist Item: `flex:`

`flex:` remains as a narrowly bounded aggregate shorthand because its common whole-state forms are frequent and have stable meanings. The accepted forms normalize to a complete declaration:

- `flex:none` -> `flex: 0 0 auto`
- `flex:initial` -> `flex: 0 1 auto`
- `flex:auto` -> `flex: 1 1 auto`
- `flex:<non-negative-number>` -> `flex: <number> 1 0%`
- `flex:[…]` -> the complete explicit CSS shorthand value
- `flex:$value` -> a variable that stores the complete CSS shorthand value
- Global keywords remain available when intentionally applying one cascade value to the complete flex state.

Complete bracket and variable values are accepted escape forms for cases where the flex state is intentionally authored as one unit. Custom combinations should still use `flex-grow:`, `flex-shrink:`, and `flex-basis:` when each independently addressable component needs visible cascade and override control.

#### Accepted Whitelist Items: `animation:` and `transition:`

`animation:` and `transition:` retain the complete CSS shorthand because each represents a deliberate, coherent motion definition whose components are normally authored and reviewed together. Their accepted surface includes complete bracket values, variables that stand for the complete shorthand, and global keywords; their focused longhands remain available for independent composition and overrides.

The existing `animation:` implementation already provides complete shorthand escape forms alongside named theme animations. The current `transition:` tokens are TeaCSS presets that emit selected transition longhands rather than the complete CSS shorthand, so complete `transition:` shorthand support is an accepted migration target. The exact relationship between those named presets and the complete shorthand grammar must remain unambiguous in the final vocabulary.

The broad TeaCSS transition preset is spelled `transition:full`. It emits the complete TeaCSS common-property list together with `ease` timing and a `150ms` duration; `full` does not mean `transition-property: all`, and it is not the complete CSS `transition` shorthand. The former bare `transition` spelling is removed without a compatibility alias because it hid the value boundary and looked like a standard shorthand while emitting three selected longhands. Focused presets such as `transition:colors`, `transition:opacity`, `transition:shadow`, and `transition:transform` remain preferable when the intended property family is known.

TeaCSS does not expose a `keyframes:<name>` utility. `@keyframes` is a top-level stylesheet resource rather than an element declaration, so presenting it as a class-like token creates the wrong ownership model. A named theme `animation:<name>` emits the matching top-level `@keyframes` block on demand. `animation-name:<name>` and its bracket, quoted, or variable forms only emit the `animation-name` declaration because they reference keyframes that are already defined; they never generate a keyframes resource. Authors provide raw external `@keyframes` at the stylesheet top level, or use a named `animation:<name>` when TeaCSS should emit matching theme keyframes. Complete `animation:[…]` values and runtime shorthand variables likewise only emit their requested animation declaration. The former `keyframes:*` spelling is removed without a compatibility alias.

#### Removed Bare Filter Pipeline Activators

The bare `filter` and `backdrop-filter` utilities are removed without compatibility aliases. They only replayed TeaCSS's internal custom-property composition pipelines, produced no filter component by themselves, and exposed implementation details that authors and models should not need to understand. Foreground component utilities such as `blur:2x`, `brightness:150`, and `drop-shadow:2x` emit the composed `filter` pipeline directly; backdrop component utilities do the same for `backdrop-filter`. Use `filter:none` or `backdrop-filter:none` for an explicit reset, and use bracket or variable forms such as `filter:[blur(4px)]`, `filter:$value`, `backdrop-filter:[blur(4px)]`, or `backdrop-filter:$value` when replacing the complete CSS property value.

#### Canonical SVG Marker Longhand Names

The SVG marker presentation utilities use the standard CSS property spellings: `marker-start:`, `marker-mid:`, and `marker-end:`. The former `svg-marker-start:`, `svg-marker-mid:`, and `svg-marker-end:` spellings are removed without compatibility aliases. The three exact property prefixes take precedence over the dash-separated `marker-` pseudo-element variant form, while the existing `marker:…` pseudo-element variant remains available.

#### Canonical Icon Utility Names

`preset-icons` uses one property-shaped utility: `icon:<collection>-<icon-name>`, such as `icon:carbon-sun`. The value includes its Iconify collection, and the longest known collection prefix fixes the collection/name split before loading. The former `i-<collection>-<icon>`, `i-<collection>:<icon>`, configurable-prefix, and second-colon forms are removed without compatibility aliases. CSS `icon()` helpers receive only the qualified value, such as `icon("carbon-sun")`.

#### Explicit Text Emphasis and Text Stroke Shorthands

The bare `text-emphasis` and `text-stroke` utilities are removed without compatibility aliases because their omitted value boundary made them less predictable than explicit complete shorthand forms. A direct emphasis style such as `text-emphasis:filled` emits `text-emphasis: filled var(--color-emphasis, #D9D9D9)`: its mark shape remains writing-mode aware, while its color is explicit and themeable through the default `emphasis` semantic color role, which points to `--color-gray-500`. Projects that require inherited text color can set `theme.semanticColors.emphasis` to `currentColor`.

Fully explicit emphasis values continue to use `text-emphasis:[…]` or `text-emphasis:$value`. Complete stroke values continue to use `text-stroke:[…]` or `text-stroke:$value`; direct stroke component values remain unavailable. Focused `text-emphasis-*:` and `text-stroke-*:` longhands remain unchanged.

#### Accepted Whitelist Items: `white-space:`, `vertical-align:`, and `text-wrap:`

`white-space:`, `vertical-align:`, and `text-wrap:` remain permanent shorthand surfaces rather than temporary compatibility exceptions. Each expresses a conventional whole text-layout intent, maps directly to the same-named CSS declaration, and has a complete value visible in the token. Complete bracket values, full-shorthand variables, and global keywords remain available, while the corresponding focused longhands remain available for independent composition and overrides.

#### Rejected Whitelist Item: `animation-range:`

`animation-range:` is not retained. Its start and end are independently addressable timeline state, so the public surface keeps `animation-range-start:` and `animation-range-end:` instead of allowing one shorthand token to reset both endpoints. The shorthand has been removed from the standard preset, generated vocabulary, and Storybook; existing complete ranges must be split into the two endpoint utilities.

#### Planned CSS Borders 4 Box-shadow Shorthand and Longhands

The standard CSS spelling `box-shadow:` is reserved as Planned together with `box-shadow-offset:`, `box-shadow-blur:`, `box-shadow-spread:`, `box-shadow-position:`, and `box-shadow-color:`. The shorthand is mature CSS, while the five longhands remain draft CSS Borders 4 features without mature browser support; keeping all six standard spellings in one Planned family lets TeaCSS review their eventual relationship as one predictable surface. They are absent from the standard preset, conflict metadata, generated vocabulary, and current Storybook property groups.

Current outer shadows use `shadow:`. Theme steps such as `shadow:2x`, complete values such as `shadow:[0_6px_18px_#0003]`, variables such as `shadow:$value`, and CSS-wide keywords emit the composed standard `box-shadow` declaration. A theme-step opacity modifier such as `shadow:2x/20` keeps that step's default color and applies TeaCSS's 20% opacity mix to it. `shadow-color:` remains available only for recoloring TeaCSS's generated or themed outer-shadow layer. The former `box-shadow:` TeaCSS spelling has no compatibility alias; migrate it directly to `shadow:`. Reconsider the six Planned standard-property spellings together only when their public grammar and longhand support are predictable enough for the v0 contract.

#### Accepted Names: `shadow-outline` and Explicit `inset-shadow`

The box-shadow-based outline component uses the explicit `shadow-outline` family because the name states both its composition layer and its visual purpose. Use `shadow-outline-width:` and `shadow-outline-color:` for the outside outline, plus `shadow-outline-offset:` and `shadow-outline-offset-color:` for its outside gap. Bare and value-bearing `shadow-outline` forms remain absent.

Inset shadow and inside shadow-outline families use the full `inset-shadow` spelling so their purpose is explicit without relying on an `i` mnemonic. Their canonical public spellings are `inset-shadow:`, `inset-shadow-color:`, `inset-shadow-outline-width:`, and `inset-shadow-outline-color:`. The implementation follows the same names through every exposed layer: composition variables use `--T-inset-shadow`, `--T-inset-shadow-color`, `--T-inset-shadow-outline-shadow`, and `--T-inset-shadow-outline-color`; the theme configuration key is `insetShadow`; and `@custom` theme steps use the `--inset-shadow-*` namespace.

The former abbreviated `i-shadow*` spellings are removed without compatibility aliases; migrate them directly to the corresponding `inset-shadow*` form. The earlier `inset-ring*`, `ring-*`, `i-ring-*`, `boxrim-*`, and `i-boxrim-*` spellings also remain removed: migrate outside width, color, offset, and offset-color forms to the corresponding `shadow-outline-*` form, and inside width and color forms to `inset-shadow-outline-*`. `Theme.iShadow` and `--i-shadow-*` are removed in favor of `Theme.insetShadow` and `--inset-shadow-*`.

#### Accepted Explicit-value and Canonical-spelling Contract

The standard preset exposes one predictable spelling for each value. CSS keywords stay complete: use `box-sizing:border-box`, `float:inline-start`, `justify-content:space-between`, `transform-box:fill-box`, and `transform-style:preserve-3d`. Hidden or convenience spellings such as `box-sizing:border`, `float:start`, `justify-content:between`, `transform-box:fill`, bare `border-box`, `grid-template-columns:*`, mask edge `from/to`, and plural position-visibility components are removed without compatibility aliases.

Multi-keyword CSS values also remain explicit. Use `scrollbar-gutter:[stable_both-edges]`; the former `scrollbar-gutter:both-edges` convenience spelling is removed without a compatibility alias because `both-edges` is not a complete standalone CSS value.

Complete shorthands must carry a value. Bare `border`, directional `border-*`, `outline`, `rule`, and `block-step` utilities are absent; compose their longhands or use `[…]`, `$value`, or a CSS-wide keyword on the shorthand prefix. `line-clamp:none` is also absent because the clamp utility is a multi-declaration recipe and cannot safely restore an element's earlier display and overflow state. Remove the active clamp token instead.

## Minimal Language Surface

The basic shape of a TeaCSS class is:

```txt
(property:value | keyword)[!](@cond)*
```

| Part | Role |
| --- | --- |
| `property:value` | A CSS-declaration-shaped utility, split on the first depth-0 `:`. |
| `keyword` | A static utility with no `:`, such as the generated-mask activator `mask-g-linear`. |
| `!` | An important marker after the value. |
| `@cond` | The condition axis. Multiple conditions always mean AND. |
| `()` / `[]` | Literal regions; their contents are not split by normal token syntax. |

Stable conventions:

- `:` separates property and value.
- Negative values live on the value side, such as `m:-4`.
- `/NN` after a color means an integer opacity from `0` through `100`; other modifiers emit no CSS.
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

### Canonical Typography Values

The standard typography vocabulary follows the current property grammar while keeping explicit compatibility spellings visible:

- `line-padding:` accepts direct `<length>` values; bracket syntax remains the arbitrary-value escape hatch.
- `text-combine-upright:digits` is the canonical one-keyword form, while counts use bracket syntax such as `text-combine-upright:[digits_2]`.
- `ruby-overhang:spaces` is canonical. `ruby-overhang:none` remains as a documented legacy alias.
- `text-orientation:sideways-right` remains as a compatibility alias for `sideways`; the obsolete direct `use-glyph-orientation` value is not part of the standard vocabulary.
- `hyphenate-limit-chars:` and `hyphenate-limit-lines:` accept zero as well as positive integer values.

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
- Verification gate: `bun run verify` covers lint, typecheck, build, packaging, examples, and the full root test suite, including standard-preset rules.

See [`current-implementation.md`](../knowledge/current-implementation.md) for the concrete implementation surface.

## Not Frozen Yet

Before 1.0, these areas can still change: utility names that have not been published as stable contracts, the exact core shorthand whitelist and resulting vocabulary alignment, new standard preset coverage, build integration options, CLI experience, Storybook teaching structure, and performance work.

Future behavior contracts live in [`docs/specs/`](../specs/). When there are no active specs, that directory keeps only its index.

## Summary

TeaCSS v0 uses CSS-declaration-shaped tokens so humans and models can reliably predict the emitted CSS. This document is the core language record; exact vocabulary, implementation details, and verification results belong to the knowledge base and tests.
