# TeaCSS v0 Current State

Status: implemented, workspace version 0.5.2, pre-1.0.

TeaCSS is an LLM-friendly atomic CSS toolkit. Its tokens resemble CSS
declarations so people and language models can predict the generated output.

This is the single current-state design record. Package READMEs define public
APIs, code and tests define exact behavior, the published Skill and Storybook
define vocabulary, and Git preserves history.

## Design principles

1. Predictability over brevity.
2. Explicit CSS-like names over framework-specific shorthand.
3. One suffix condition model for state, responsive behavior, relations,
   selectors, and at-rules.
4. Core owns mechanisms; presets own vocabulary.
5. Unsupported input stays unmatched instead of producing guessed CSS.

## Language contract

A token has this shape:

```text
(property:value | keyword)[!](@condition)*
```

Examples:

```text
p:4
m:-2
bg-color:red-500@hover@md
{p:4;text-color:white}@hover
```

### Utilities and values

- Use colon syntax such as `p:4`, never `p-4`. Negative values stay
  after the colon: `m:-2`.
- `!` follows the value and precedes conditions.
- `$name` emits `var(--name)`; `$name|fallback` supplies a fallback;
  `$name:value` defines a variable.
- Brackets carry arbitrary CSS values. Inside them, `_` represents a space
  and `\\_` preserves a literal underscore where the position is ambiguous.
  Values must be structurally valid and respect each property's component limit.
- Presets own accepted names and value grammars. An unsupported value emits
  no CSS; bracketed values remain raw where the property reference allows them.

Bare names are reserved for shortcuts. An atomic rule requires a
`property:value` form even when it activates or toggles behavior. `keyword`
in the grammar is a lexical category, not proof of shortcut ownership.

The current implementation still has non-shortcut exceptions in Standard:
generated-mask activators, `divide-x` / `divide-y`, `space-*-reverse`, and
declared `theme-<name>` variants. They remain supported pending the
[migration checklist](../specs/bare-names-shortcuts-only.md).
Standard owns no shortcuts. Application `@shortcut`, Core `shortcuts`, and
Official's shortcut catalogue provide bare composition names.

### Conditions

Conditions follow the complete utility:

```text
p:4@hover
content:empty@::before
d:none@[li.active&]
```

They are ordered AND operations. `@!disabled` negates a condition only
when CSS can represent the negative form. Core handles subject selectors
such as `@.class` and target selectors such as `@>li`; presets add named
and arbitrary conditions. An unresolved or malformed condition leaves the
whole token unmatched.

Selector roles assemble in canonical order while conditions in the same role
retain authored order. Inside `@[…]`, a type selector precedes the implicit
subject: use `@[li&]`, not `@[li]` or `@[&li]`.
Structural selectors follow CSS identifier, escape, comment, whitespace, and
pseudo-element rules. Invalid compounds, incomplete delimiters, and invalid
pseudo-element chains remain unmatched rather than emitting invalid CSS.

### Groups and extraction

`{a;b}@condition` expands to atomic tokens with the outer condition
appended. Groups may nest up to five levels and work in scanned classes,
explicit token lists, safelists, shortcuts, `@apply`, and compile-class.
Each enclosing condition applies to every nested member.

Generated selectors name the expanded atoms, not the original group. A literal
group left in a DOM class attribute cannot match them. Expand groups with
`cn` / `recipe` before rendering, or use a supported transformer such as `:css:`
to rewrite markup to generated classes. `@apply` and safelists also accept
groups, but do not rewrite unrelated markup.

Extraction keeps escapes and attached literal regions intact while splitting
tokens. Unquoted HTML class attributes are supported; JSX and TSX braces
remain host expressions. JavaScript, TypeScript, JSX, TSX, and MDX use
file-aware parsing.

## Engine and generation

```text
CSS entry -> config -> extraction -> token set
token -> parse -> conditions -> normalize -> match -> generate -> tooling
```

`@teacss/core` is vocabulary-neutral. It owns parsing, extraction, custom
rules and shortcuts, preflights, layers, and generation. Presets supply
vocabulary. Unsupported tokens remain unmatched. Rules may run concurrently,
but generated CSS is deterministic.

`createGenerator()` is the preferred entrypoint. Configuration resolution
runs `configResolved` hooks in preset order, then the user hook, awaiting each
before rule indexes are rebuilt. A failed configuration candidate leaves the
last valid generator active. Reloads also refresh extraction when source,
extractor, transformer, or configuration inputs change. Retained parse contexts
remain bound to the configuration that created them.

Matched tokens retain input order. CSS sorts by layer, at-rule parent, rule,
and configured order. Width media queries follow other at-rule parents for the
mobile-first cascade. The default internal layer order is:

```text
imports -> properties -> preflights -> shortcuts -> primitives -> utilities
```

Native CSS layer output can declare configured and used layers together.
Identical declarations may share a rule, except vendor-prefixed pseudo
selectors that must stay separate. The experimental generation `scope`
applies each selector-list arm to each generated selector arm; an empty string
disables it, while an empty arm is an error. Rule metadata `noScope` bypasses
scoping.

Unmatched output is silent by default. `unmatched: "warn" | "error"` reports
near misses for known prefixes; error mode reports the full set before failing.
`cn` is not a validator, so generation is the authority for whether a token
emits CSS. Diagnostics are published only for the current successful result.
`GenerateOptions.isInputCurrent` lets an adapter reject generation when its
external input changes. It must return a synchronous boolean; false rejects
that call, and the adapter must refresh its input before retrying.

Core copies externally supplied rule declarations before variant and
postprocessor callbacks can mutate them. Configuration updates and generation
use snapshots so an obsolete asynchronous result cannot publish CSS or
diagnostics for a newer configuration. Package READMEs cover the public APIs;
tests cover the detailed edge cases.

## CSS entry

Applications configure TeaCSS in CSS:

```css
@preset "standard";
@preset "official";
@source "./src/**/*.{ts,tsx}";
@safelist "bg-color:red-500 {p:4;m:2}@hover";
@custom {
  --color-brand-500: #0f766e;
}
@custom theme ocean {
  --color-brand-500: #0e7490;
}
@shortcut popup-surface "p:1 rd:2x bg-color:gray-200@hover";
@teacss;
```

No preset is implicit. Entry discovery uses an existing
`package.json#teacss.entry`, then conventional `index.css` or
`src/index.css` files containing a top-level empty `@teacss;`.

- `@preset` selects a vocabulary by short name, package, or local module.
- `@source` adds or excludes globs relative to the declaring file.
- `@safelist` always generates its tokens; directives accumulate and
  duplicates collapse.
- `@custom` defines supported theme values.
- `@custom theme <name>` declares a kebab-case subtree theme variant.
- `@shortcut` defines a syntax-neutral application composition; later
  declarations win.
- `@teacss` marks the generated CSS insertion point.

`@custom` maps scalar theme namespaces supplied by enabled presets; it is not
a container for arbitrary CSS variables or structured theme records. Named
theme variants override values already declared by a preset or base `@custom`.
Standard emits mode-specific overrides only for palette and semantic colors.

Unconditional local `@import` files join the configuration graph with cycle
and duplicate protection. Relative paths rebase from the imported file.
Sourced CSS files contribute only `@shortcut` and `@safelist`; entry-only
directives are stripped from non-entry output.
Source-scanned shortcuts resolve first, so entry/import declarations win name
conflicts; safelists accumulate across both sources.

`@teacss/config` resolves entries and local presets. `@teacss/runtime`
owns shared module, token, transformer, watch, and task state. Failed reloads
preserve the last valid state and watched dependencies for recovery.
`@teacss/directives` implements `@apply`, `@screen`, `theme()`, and
`icon()`. Applied utilities carry their needed on-demand theme dependencies
into the stylesheet that uses them. In CSS Modules, those dependency
preflights remain global while authored component selectors stay local.

## Official presets

### Standard

`@teacss/preset-standard` provides utilities, theme scales, conditions,
preflight, completion data, and merge footprints.

Standard deliberately owns no shortcuts. Reusable product compositions belong
in application `@shortcut` declarations, custom Core configuration, or the
optional Official preset.

The default preflight emits a low-specificity element reset and theme
variables. It normalizes headings, links, lists, media, tables, horizontal
rules, and control typography while preserving native control appearance,
focus, disabled state, and disclosure behavior. Hidden elements stay hidden
without blocking native `hidden="until-found"` discovery. Marker-free
semantic lists may need `role="list"` for Safari/VoiceOver. Palette and global
motion remain application concerns. `preflight: "on-demand"` keeps the reset
and emits referenced variable dependencies; `preflight: false` disables both.

Declared theme variants use literal `theme-<name>` classes and
zero-specificity variable scopes. Only declared variants match. Overrides
rebind dependent semantic aliases even with nested variants or mode scopes;
on-demand output retains the referenced closure.

Subject conditions on `space-*` and `divide-*` apply to the container while
their declarations style its children. For example, `space-x:2@hover` responds
to hovering the container.

The radius utility family is `rd:*`. Theme radius values, native CSS
properties, and the separate `corner:*` family keep their own names.
The [Standard package reference](../../packages-presets/preset-standard/README.md)
and [property index](../../skills/teacss/references/properties/index.md)
list accepted utilities and values.

### Official

`@teacss/preset-official` is an optional catalogue of bare structural
classes, such as `hstack`, `card`, and `card-header`. It does not enable
Standard; applications select both presets explicitly when they use both
vocabularies. It supplies reusable CSS structure, not JavaScript interaction,
application content, or a complete palette for each component.

Official installs semantic color defaults through its theme. Standard supplies
the base palette, theme preflight, and existing spacing, radius, shadow, and
type scales. Official adds no global metric scale or responsive density
preflight. Applications use variable-valued utilities and can override colors
through the existing theme and `@custom` mechanism. The auxiliary
`neutral` role defaults to gray; mauve, slate, sage, olive, and sand are
supported alternatives. Suppressing preflights suppresses the variable
defaults.

Component modifiers use complete descriptive words after `--`, such as
`carousel--vertical` and `sheet--block-start`. Repeated-item
compositions use `avatar-group`, `stat-group`, `kbd-group`,
`tab-group`, and `step-group`; individual components and owned parts
keep singular names. Direct-owner selectors prevent nested components from
inheriting an outer component's state or layout. Directional geometry follows
the subject's resolved direction, including nested overrides.

The catalogue includes native control and disclosure fragments, overlays,
forms, lists, tables, navigation, site frames, code mockups, and prose.
`focus-ring` retains native keyboard focus, while `input-shell--grid`
provides opt-in four-edge field affixes. `tree` uses nested lists and
native `details`; it does not implement an ARIA tree controller.
`select--customizable` is an opt-in, capability-gated native select
enhancement with the ordinary select as fallback. Calendar classes supply
month geometry; date logic and selection remain with the application.

Floating surfaces share viewport bounds and contained scrolling. Tooltip
placement names use `--inline-start` and `--inline-end` for the
logical inline axis. `sheet-motion` can be composed independently;
`sheet--safe-area` adds device-inset padding. Components preserve native
focus, disabled, form, and disclosure behavior where applicable; callers own
accessible names, state, palette, and JavaScript behavior.

`site` supplies a vertical page shell and bounded content tracks.
`mockup-code` supports a wrapping metadata header, an independently scrollable
code body, and direct `pre` children.
`prose`, `prose-hans`, and `prose-hant` style semantic long-form content.
The Chinese roots also apply script-specific typography and a narrower
measure. Descendant styles use low specificity so ordinary utilities override
them. `data-teacss-article-exclude` exempts embedded application subtrees.

See the [Official package reference](../../packages-presets/preset-official/README.md)
for the full class catalogue, markup contracts, and accessibility notes.

### Icons

`@teacss/preset-icons` generates CSS masks or backgrounds with no runtime
script. `lucide`, `carbon`, `flagpack`, and `crypto` are bundled and
loaded on demand. Other collections require programmatic `collections`
configuration. Tokens use
`icon:<collection>-<icon-name>[?mask|?bg|?auto]`; canonical kebab-case names
and their camelCase spelling resolve.

## Package boundaries

| Layer    | Packages                                                                                                                  | Responsibility                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Engine   | `@teacss/core`, `@teacss/config`, `@teacss/runtime`, `@teacss/autocomplete`, `@teacss/rule-helpers`                       | Parsing, generation, configuration, integration state, completion, and shared rule helpers. |
| Classes  | `@teacss/classes`                                                                                                         | Class joining, recipes, conflict resolution, and merge plugins.                             |
| Presets  | `@teacss/preset-*`                                                                                                        | Official vocabularies.                                                                      |
| Adapters | `@teacss/directives`, `@teacss/vite`, `@teacss/postcss`, `@teacss/rsbuild`, `@teacss/astro`, `@teacss/bun`, `@teacss/cli` | CSS transformation and build integration.                                                   |
| Tools    | `@teacss/inspector`, `@teacss/language-service`, `@teacss/language-server`, `@teacss/vscode`                              | Inspection and editor intelligence.                                                         |
| Facade   | `teacss`                                                                                                                  | Application `cn`, `recipe`, `omitAttributes`, constants, Core, and preset subpaths.         |

Applications install and import their scoped build adapter directly. The
`teacss` facade does not pull in unused hosts or export adapter subpaths. The
CLI remains a separate package. Standard vocabulary is never hard-coded into
Core.

## Runtime classes

### `cn`

`cn` joins class values and resolves conflicts by token shape, not by asking
the generator whether values are valid:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
```

The [merge engine](../../packages-engine/classes/src/merge.ts) normalizes nested
class values, expands groups, transforms tokens through plugins, classifies
each occurrence, runs sequence finalizers, then resolves intersecting pairs.
Survivors retain transformed occurrence order, which is authored order with
the built-in plugins. Pair resolution neither splits partially surviving tokens
into smaller utilities nor generates replacement tokens.

Only the same ordered condition sequence participates in a pair. Generic
`createMerger()` merges matching prefixes, with separate keyword/declaration
identities. Static or plugin-provided footprints add cross-prefix relations:

| Situation | Default `precise` result |
| --- | --- |
| Equal importance, later footprint covers the earlier one | Drop the earlier token. |
| Equal importance, partial overlap | Keep both tokens. |
| Different importance | Drop the ordinary token only if the important one fully covers it. |
| Disjoint footprints or different ordered conditions | Keep both tokens. |

For example, `cn("p-x:2", "p:4")` returns `"p:4"`, but reversing the inputs
retains both. `cn("p:2", "p-x:4!")` retains the broad token for its remaining
vertical padding. The optional `symmetric` mode drops an earlier intersecting
token at equal importance, even when coverage is partial. Coverage is pairwise:
several narrow tokens are not combined into a proof that a broad token is dead.
These are merge policies; Core orders emitted CSS independently of input order.

Standard and Icons expose independent plugins; the facade `cn` composes both.
[Standard's policy](../../packages-presets/preset-standard/src/merge.ts) adds
directional footprints, value-shaped classification, composite slots, and
whole-property replacement rules. Physical `x/y` and logical `a/c` axes are
distinct; the merger has no element direction or writing-mode context.
Filter components, shadow layers, gradient fields, and generated mask sources
cannot be reduced to one conflict group per native CSS property.

Standard finalizes filter, backdrop-filter, scrollbar-color, and shadow
sequences before pair resolution, within each ordered condition sequence.
An important component removes ordinary whole-property tokens in its family.
If a later important component replaces an important whole-property barrier,
the finalizer removes family occurrences through the latest superseded barrier
while retaining components after it.
Other composite families use their own pair rules; there is no universal
sequence finalizer for all of them.

Theme variants form one isolated conflict family, regardless of whether the
theme is declared. Canonical icon shapes share one icon footprint, without
checking icon existence. Noncanonical icon shapes use `MERGE_OPAQUE`: only
identical raw occurrences are deduplicated. Unknown tokens otherwise fall
back to generic prefix/keyword identity. Invalid winning values are not
replaced by earlier valid ones.

Plugin order is observable: token transforms and finalizers run in order;
the first non-null `group` result classifies a token and the first non-null
`resolve` verdict decides a pair. Finalizer-deleted occurrences leave the pair
pass, but pair-deleted occurrences still participate in later pair decisions.
Custom finalizers receive the whole sequence and may delete across conditions;
the pair pass's condition isolation is not a global plugin guarantee.
`resolveFamily` scopes resolver calls to already intersecting candidates; it
does not create new overlap. Static metadata is snapshotted and conflicting
definitions fail with `MergerProtocolError`. The input LRU defaults to 1,500
entries; hooks that depend on mutable external state require `cache: false`.

Flattened and nested merging are not equivalent in general:

```ts
cn("filter:none!", "brightness:50", "blur:2!");
// "brightness:50 blur:2!"
cn(cn("filter:none!", "brightness:50"), "blur:2!");
// "blur:2!"
```

The intermediate string loses a component that the later token would make
relevant again. Pass original fragments to one final merge; the string output
is not a lossless summary for arbitrary future composition.

### `recipe`

The facade `recipe` is created from the exact official `cn`. A string
`className` defines a single-element recipe:

```ts
const badge = recipe({
  className: "d:inline-flex p:2",
  variants: {
    tone: {
      neutral: "bg-color:gray-100",
      accent: "bg-color:blue-500 text-color:white",
    },
  },
  defaultVariants: { tone: "neutral" },
});
```

A non-empty `className` object defines named classes. Multi-element variants
target those names, and a compound either supplies a target map or broadcasts
one string through `classKeys`. `root` has no special meaning.

Recipe calls select shared variants. A single-element call may append caller
`className`; a multi-element call returns named resolvers, and caller classes
belong on the selected resolver. Resolver-local selections do not mutate
siblings or future calls.

Definitions may extend a parent created by the same reciper. Children inherit
mode, variants, compounds, defaults, and named classes; they cannot switch
between single- and multi-element modes. Extension identity depends on the
exact loaded reciper provider, so recipe libraries peer-depend on and
externalize it.

Recipes preserve original base, variant, and compound fragments through
extension. Each element collects its selected fragments and caller classes,
then invokes the bound merger once; extending a recipe does not reuse its
previously merged output.

Boolean-capable variants accept declared `"true"` or `"false"` choices.
`null` disables a selection; omission uses the applicable default or captured
selection. Responsive behavior remains in static suffix conditions, not recipe
objects.

Each recipe exposes a frozen `config` snapshot with anatomy, choices,
defaults, and compound count. `VariantProps` extracts selections;
`ClassProp` adds caller classes. `omitAttributes` removes owned HTML
attributes case-insensitively without mutating the input.

`@teacss/classes` exports `createReciper({ merge })`, not a pre-bound recipe.
Integrations own and export their bound reciper.

## Integrations and tooling

All adapters share the same CSS entry, runtime, generator, and directive
semantics. Explicit `@source` is authoritative; implicit discovery skips
dependencies and common build output.

Standard enables the `:css:` compile-class transformer by default. It rewrites
supported source markup to a generated `css-*` class in Vite and Astro. CLI
can transform scanned input, but persists the rewrite only with `--rewrite`.
Rsbuild, Bun Build, and PostCSS do not support this source-rewriting path.

Rsbuild scans and watches the resolved source graph, including rebased
directives from unconditional local CSS imports. Import-only configuration
also supplies its `@apply` generator. Its `contents` option replaces scanning
on both programmatic and CSS-entry paths, including an explicit empty array.
Its optimizer and default host CSS processing preserve native `:dir()` rather
than approximating direction with language. Directional styles therefore require
native `:dir()` support; custom host CSS options must preserve that exclusion.

Vite, Rsbuild, and Astro use host build/watch lifecycles; PostCSS relies on its
runner to rebuild. Bun's `pluginTeacss()` is a single-build plugin; programmatic
watching uses `watchTeacssBuild()`. CLI owns its watch session. Watch sessions
retain the last valid state and clean up removed dependencies.

Editor intelligence flows through autocomplete, the language service, the
stdio language server, and VS Code. It includes completion, hover, semantic
tokens, color previews, references, class normalization, unmatched-token fixes,
and project status. Features use the nearest active entry and its `@source`
graph. The extension activates only in trusted workspaces because configuration
may execute local code.
The VSIX bundles Jiti's static transformer entry so local JavaScript and
TypeScript presets work without a workspace-installed transformer asset.
Reference aliases compare complete selector atoms: longer class names and
class-shaped attribute text are not treated as occurrences of the subject token.

The CLI requires `--preset standard` when no CSS entry selects a vocabulary.
An empty source-transform result remains empty during extraction and is written
back only when rewriting is enabled.
`--check` reports the resolved entry, presets, sources, rules, and shortcuts
without generating CSS.

## Quality gate

`bun run verify` is the local and release gate. It covers dependency policy,
lint, TypeScript, dependency-ordered builds, recipe declarations, release
preparation, package tarballs, examples, and tests.

The test gate also checks generated vocabulary, syntax segments, Skill indexes,
and demo classes. `bun run check:generated` is the focused generated-content
entrypoint. Public packages must build a `dist`, and packed manifests must
contain resolved workspace ranges and correct executable modes.

`bun run docs:build` and the browser fixtures in the
[maintaining guide](../guides/maintaining.md#verification) are separate checks;
passing the local gate does not establish rendered CSS or interaction behavior.
