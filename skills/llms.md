# TeaCSS LLM Contract

TeaCSS is an LLM-friendly atomic CSS toolkit with a unified `@` condition axis.

## Current Status

TeaCSS is pre-1.0 and under active development. Syntax, package APIs, CLI behavior, and preset vocabulary may change before a stable release.

Treat this independently published Skill and its bundled references as the
current usage contract. Do not infer undocumented aliases, values, exports,
configuration fields, or future behavior.

## Core Syntax Contract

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
{p:4;text-color:red-500}@hover
```

Generation rules:

- Use colon syntax, not dash syntax: `p:4`, not `p-4`.
- Put negative values on the value side: `m:-4`, not `-m:4`.
- Use `$name` for value-side CSS variables and `$name|fallback` for CSS var fallback: `m:$gap|1rem`. A fallback that is itself `$name` nests recursively: `m:$a|$b|1rem`. Do not use `$name,fallback`.
- Use `!` after the value for important output: `bg-color:red-500!`.
- Put conditions after the utility: `p:4@hover` and
  `content:empty@::before`; property-side forms such as `hover:p:4` and
  `before:content:empty` are unsupported.
- Use `@!disabled` for representable condition negation; `@!print` emits
  `@media not print`. Negated prefixes, targets, pseudo-elements, and at-rules
  without a negatable prelude such as `@starting-style` are unmatched.
- Treat multiple `@cond` segments as AND conditions.
- Treat `{…}` grouping as local expansion only; it does not emit CSS itself.
- Preserve `()` and `[]` literal-region parsing rules.
- Use `icon:<collection>-<icon-name>` for preset-icons utilities, such as
  `icon:lucide-sun`; do not invent `i-*`, custom-prefix, or second-colon forms.
- Treat unmatched tokens as silent: they emit no CSS and no error. Confirm
  every unfamiliar prefix and value in the bundled property reference before
  writing it, and enable unmatched-token diagnostics (`unmatched: "warn"` /
  `"error"` in config, `--unmatched error` on the CLI) during development and
  CI.
- Do not port spellings from other frameworks. Frequent mismatches: `d:flex`
  not `flex`, `z-index:10` not `z:10`, `i-t:0` not `top:0`, `vis:hidden` not
  `visibility:hidden`, `border-width:0` not `border:none`, gradient stop
  colors are numbered (`g-1-color:red-500`), and `g-to:`/`g-from:` take a
  direction/angle, never a color. Numeric meaning is prefix-specific:
  `scale:105` is a percentage (`scale:1.05` means `1.05%`) and
  `line-height:6` is the unitless multiplier `6`.
- Select palette colors by role, not appearance: one neutral family per
  application for surfaces/borders/text, steps `100–150` backgrounds,
  `200–400` UI backgrounds, `500–700` borders, `800–850` solids, `900–950`
  text. Palette variables flip in dark mode automatically — never hand-write
  `@dark` step swaps. Register custom families with `@custom` before use: color
  prefixes take colors only, so an unregistered family-step, a bare semantic
  role name such as `bg-color:background`, and a non-color value such as
  `bg-color:10px` all emit nothing.
- Declare repeated utility fragments once as an application `@shortcut` and
  write the bare name, instead of duplicating the class string across
  elements.

## Package Boundary Contract

| Package | Role |
| --- | --- |
| `@teacss/core` | Mechanism: token parsing, condition resolution, generator, layers, config, and shortcuts. |
| `@teacss/classes` | Generic runtime class joining, typed recipe composition, conflict resolution, extension hooks, and merger types. |
| `@teacss/rule-helpers` | Reusable preset-author rule builders, with dedicated subpaths for TeaCSS value resolvers, CSS grammar, and constants. |
| `@teacss/preset-standard` | Vocabulary: utilities, values, palette, theme defaults, condition aliases, and preset-specific behavior. |
| `@teacss/preset-articles` | Fixed semantic-descendant utilities `article:base`, `article:hans`, and `article:hant` for readable long-form HTML. |
| `@teacss/preset-icons` | Bundled `lucide`, `carbon`, `flagpack`, and `crypto` utility vocabulary with the canonical `icon:<collection>-<icon>` property. |
| `@teacss/cli` | Source scanning, CSS output, watch mode, and command-line UX. |
| `@teacss/postcss` | PostCSS integration and placeholder injection. |

Do not hard-code standard preset vocabulary into `@teacss/core` parsing behavior.
Reserve the term recipe for typed runtime composition created by an
integration-owned `recipe`, including `teacss#recipe`.
`createReciper` constructs that integration-owned `recipe`; it does not
introduce another recipe concept. Core and preset rules remain utilities;
multi-declaration rule-layer tokens are composite utilities. The retired Core
structured recipe model is not current TeaCSS behavior.
Use `teacss#recipe` in normal applications; the integration creates it
once from the official `cn`. `@teacss/classes` exports
`createReciper({ merge })` and no pre-bound reciper; custom integrations
create and export their own reciper. `createReciper` is not exported from
`teacss`.

Every recipe definition without `extend` owns a top-level `className`. A
primitive string selects single-element mode: variant choices and compound
`className` values are primitive strings, the recipe call returns the merged
string directly, and caller `className` belongs to that call. A non-empty
object selects multi-element mode: all keys are ordinary named classes (`root`
is not required or special), variant choices are always class-target maps, and
the recipe call returns lazy named resolvers. A multi-element compound either
uses a non-empty `className` target map or broadcasts one primitive-string
`className` through a non-empty, dense, unique `classKeys` array of declared or
inherited effective class names. The forms are mutually exclusive and matching
compounds contribute in declaration order. An extending child may omit
`className` to inherit the parent mode, base fragments, and existing named
classes. If declared, child `className` must keep the same mode; an object child
may add names. A named resolver accepts all selections plus `ClassProp`; its
local selections and `className` affect only that invocation, and compounds
are re-evaluated without mutating siblings.

Interpret `className` at its structural boundary: `definition.className`
supplies base classes and selects the recipe mode;
`compoundVariants[].className` supplies a compound output; and caller
`className` belongs to a single-element recipe call or one named resolver.
Nested `compoundVariants[].classKeys` is the only broadcast target selector.
The retired top-level `styles` field and former nested `parts` selector are not
aliases. `ClassProp` exposes optional `className` only, `class` is never an
alias, and `class`, `className`, plus `classKeys` are reserved variant names.
`parts`, `styles`, and `styleKeys` remain available as ordinary variant names.

A one-sided boolean variant remains boolean-capable: the declared side is
branch-backed, while the opposite boolean is a branchless state that emits no
fragment but can drive defaults, recipe or resolver-local selections, and
compounds. The undeclared opposite string remains invalid. Keep responsive
behavior in static
suffix conditions such as `p:4@md`; do not invent responsive recipe props.
Use `VariantProps<typeof recipe> & ClassProp` for component props, destructure
`className`, and pass it to the single-element recipe call or the selected
multi-element named resolver.

Extension accepts one parent created by the exact same reciper, and every child
inherits or explicitly keeps the parent's primitive-string or object mode.
Normal recipe libraries peer-depend on and externalize `teacss`; custom
integrations peer-depend on `@teacss/classes` and
export the exact custom reciper alongside extendable parents. Consumers
deduplicate the integration that owns the reciper. A recreated reciper,
duplicate or different-version runtime, or parent and reciper loaded from
different provider-package instances fails extension identity even when types
and mergers match. Deduplicating only `@teacss/classes` is insufficient when a
custom-reciper provider is duplicated. `VariantProps` extraction needs no
runtime identity; only `extend` does.

Import custom merger and plugin APIs only from `@teacss/classes`. It also
exports the attribute helper `omitAttributes(attributes, ownedNames)` —
a non-mutating, case-insensitive omit for stripping component-owned
attributes before spreading.
`@teacss/core` has no merger export, `generator.merge`, `conflicts` config, or
`mergePlugins` config. The default `teacss` entry exports `cn`,
`recipe`, `omitAttributes`, `ClassProp`, `RecipeIntrospection`,
`VariantProps`, and the
Standard preset constant tables; there is no `teacss/constants` subpath. Use its `cn` for the standard
vocabulary plus the canonical icon grammar. Use the preset-local `cn` exports
for one vocabulary, or compose `pluginStandard` and `pluginIcon` directly with
`createMerger()`. Runtime merge is shape-driven: unsupported values can win,
while the eight bare-name reset profiles (`reset-heading`, `reset-list`,
`reset-button`, `reset-select`, `reset-textarea`, `reset-input`,
`reset-checkbox`, `reset-radio`) form one opaque family that conflicts only
with another profile, and the eight bare-name directional marks (`chevron-up`,
`chevron-down`, `chevron-left`, `chevron-right`, `triangle-up`,
`triangle-down`, `triangle-left`, `triangle-right`) likewise form one, since
they all own the host's `::after`. `reset` is not a CSS property, so these are never
written `reset:<profile>`. Links use `text-color:inherit decoration-line:none`
and list items use `d:block text-align:unset` — no profile. Use `reset-input`
only for text-like inputs; button-like types use `reset-button`. Generic input
profiles and CSS `all:*` resets are unsupported. Document-root and shadow-host
defaults belong to the standard preset's preflight.

Select a fixed semantic-descendant utility — `article:base`, `article:hans`,
or `article:hant` — with
`@preset "articles"`. `article:base` sets no declarations on the article scope,
and the Chinese variants set only the face, glyph set, and reading measure;
`writing-mode:vertical-rl` composes with either script for vertical Chinese. Compose
width, centering, root size, inherited color, breakpoints, and descendant
overrides with normal utilities. Preset-owned descendant selectors default to
the built-in `shortcuts` layer (`LAYER_SHORTCUTS`). Under the default layer
order, they emit before normal utilities in the `utilities` layer. They have
zero specificity and derive muted values from `currentColor`. Add the
presence attribute
`data-teacss-article-exclude` to keep an embedded UI subtree out of direct
article selectors. Conditions resolve on the article scope; pseudo-element
article conditions emit no CSS. The factory is available from
`@teacss/preset-articles` and `teacss/preset-articles`, not the root `teacss`
entry. Do not invent article size/color modifiers, an invert utility,
compatibility prose vocabulary, options, or a merge plugin.

## Bundled Reference Map

Use only documentation distributed with this Skill:

- Start with [the Agent entry point](teacss/SKILL.md).
- Configure an application with [setup](teacss/references/setup.md).
- Resolve language questions with
  [syntax](teacss/references/syntax.md) and
  [conditions](teacss/references/conditions.md).
- Choose Standard values from
  [the Standard guide](teacss/references/standard.md) and
  [the property index](teacss/references/properties/index.md).
- Compose components with
  [runtime classes](teacss/references/classes.md).
- Use advanced utility families through
  [composition](teacss/references/composition.md).
- Select optional vocabularies from
  [presets](teacss/references/presets.md).
- Configure non-Vite tools with
  [build integrations](teacss/references/integrations.md).
- Diagnose editor or generation behavior with
  [tooling](teacss/references/tooling.md).
- Translate approved interface decisions into TeaCSS — palette roles, type
  scales, elevation, layout rhythm, motion, and accessible interaction — with
  [design](teacss/references/design.md) and its
  [component blueprints](teacss/references/patterns.md).
