# TeaCSS LLM Contract

TeaCSS is an LLM-friendly atomic CSS toolkit with a unified `@` condition axis.

## Current Status

TeaCSS is pre-1.0 and under active development. Syntax, package APIs, CLI behavior, and preset vocabulary may change before a stable release.

Present behavior as current only when it is implemented, and update the current docs in the same change. Approved future behavior belongs in an active spec and must not be presented as implemented.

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
- Use `$name` for value-side CSS variables and `$name|fallback` for CSS var fallback: `m:$gap|1rem`. Do not use `$name,fallback`.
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
  `icon:carbon-sun`; do not invent `i-*`, custom-prefix, or second-colon forms.

## Package Boundary Contract

| Package | Role |
| --- | --- |
| `@teacss/core` | Mechanism: token parsing, condition resolution, generator, layers, config, and shortcuts. |
| `@teacss/classes` | Generic runtime class joining, typed recipe composition, conflict resolution, extension hooks, and merger types. |
| `@teacss/rule-helpers` | Reusable preset-author rule builders, with dedicated subpaths for TeaCSS value resolvers, CSS grammar, and constants. |
| `@teacss/preset-standard` | Vocabulary: utilities, values, palette, theme defaults, condition aliases, and preset-specific behavior. |
| `@teacss/preset-articles` | Fixed semantic-descendant utility `article:base` for readable long-form HTML. |
| `@teacss/preset-icons` | Iconify utility vocabulary with the canonical `icon:<collection>-<icon>` property. |
| `@teacss/cli` | Source scanning, CSS output, watch mode, and command-line UX. |
| `@teacss/postcss` | PostCSS integration and placeholder injection. |

Do not hard-code standard preset vocabulary into `@teacss/core` parsing behavior.
Reserve the term recipe for typed runtime composition created by an
integration-owned `dr`, including `teacss#dr`. `createDefiner` constructs that
integration-owned `dr`; it does not introduce another recipe concept. The name
`dr` is short for `defineRecipe`; integrations export that concise name rather
than a separate `defineRecipe` symbol. Core and preset rules remain utilities;
multi-declaration rule-layer tokens are composite utilities. The retired Core
structured recipe model is not current TeaCSS behavior.
Use normal `teacss#dr` first; the integration creates it once from
the official `cn`. `@teacss/classes` exports
`createDefiner({ merge })` and no pre-bound definer; custom integrations
create and export their own definer. `createDefiner` is not exported from
`teacss`.

Every recipe definition without `extend` owns `styles`. A primitive string
selects single-element mode: variant choices and compound `className` values
are primitive strings, the recipe call returns the merged string directly, and
caller `className` belongs to that call. A non-empty object selects
multi-element mode: all keys are ordinary named styles (`root` is not required
or special), variant choices are always style-target maps, and the recipe call
returns lazy style resolvers. A multi-element compound either uses a non-empty
`className` target map or broadcasts one primitive-string `className` through a
non-empty, dense, unique `parts` array of declared or inherited effective style
names. The forms are mutually exclusive and matching compounds contribute in
declaration order. An extending child may omit `styles` to inherit the parent
mode, base fragments, and existing named styles. If declared, child `styles`
must keep the same mode; an object child may add names. A style resolver accepts
all selections plus `ClassProp`; its local selections and `className` affect
only that invocation, and compounds are re-evaluated without mutating siblings.
Nested `compoundVariants[].parts` is supported, but the retired top-level
definition field `parts` is not an alias. `ClassProp` exposes optional
`className` only, `class` is never an alias, and `class`, `className`, plus
`parts` are reserved variant names.

A one-sided boolean variant remains boolean-capable: the declared side is
branch-backed, while the opposite boolean is a branchless state that emits no
fragment but can drive defaults, recipe or style-local selections, and
compounds. The undeclared opposite string remains invalid. Keep responsive
behavior in static
suffix conditions such as `p:4@md`; do not invent responsive recipe props.
Use `VariantProps<typeof recipe> & ClassProp` for component props, destructure
`className`, and pass it to the single-element recipe call or the selected
multi-element style resolver.

Extension accepts one parent created by the exact same definer, and every child
inherits or explicitly keeps the parent's primitive-string or object mode.
Normal recipe libraries peer-depend on and externalize `teacss`; custom
integrations peer-depend on `@teacss/classes` and
export the exact custom definer alongside extendable parents. Consumers
deduplicate the integration that owns the definer. A recreated definer,
duplicate or different-version runtime, or parent and definer loaded from
different provider-package instances fails extension identity even when types
and mergers match. Deduplicating only `@teacss/classes` is insufficient when a
custom-definer provider is duplicated. `VariantProps` extraction needs no
runtime identity; only `extend` does.

Import custom merger and plugin APIs only from `@teacss/classes`.
`@teacss/core` has no merger export, `generator.merge`, `conflicts` config, or
`mergePlugins` config. The default `teacss` entry exports `cn`,
`dr`, `ClassProp`, and `VariantProps`; use its `cn` for the standard
vocabulary plus the canonical icon grammar. Use the preset-local `cn` exports
for one vocabulary, or compose `pluginStandard` and `pluginIcon` directly with
`createMerger()`. Runtime merge is shape-driven: unsupported values can win,
while current-element heading (`reset:h1` through `reset:h6`), link/control
(`reset:a|button|select|input-text|textarea`), and list
(`reset:li|ol|ul|menu`) profiles form one opaque family that conflicts only
with another `reset:*`. Use `reset:input-text` only for text-like inputs;
generic `reset:input` and CSS `all:*` resets are unsupported. Document-root
and shadow-host defaults belong to the standard preset's preflight.

Select the fixed semantic-descendant utility `article:base` with
`@preset "articles"`. It sets no declarations on the article scope; compose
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

## Documentation Contract

- Read `AGENTS.md` before modifying the repository.
- Read `docs/proposals/v00-teacss.md` for the consolidated current syntax, design, package boundaries, and runtime behavior.
- Read the relevant rule and test files plus `stories/_vocab/categories.ts` before changing `@teacss/preset-standard` rules.
- Treat `skills/teacss/references/standard/**`, `palette.md`, and `coverage.md` as generated external-user guidance; do not hand-edit them. After changing Storybook vocabulary, run `bun run gen:vocab`, which also refreshes the skill. Use `bun run gen:skill` alone only when the generated vocabulary is already current and the change affects learning text, palette, or coverage.
- Read `docs/proposals/v00-teacss.md` before changing language direction or locked behavior; define approved future behavior in a spec and update v00 only after implementation.
- Read `skills/teacss/SKILL.md` before changing agent-facing instructions.
- When syntax, package APIs, CLI behavior, config shape, or agent-facing usage changes, update nearby tests and relevant docs.

## Verification Contract

Use the repository commands when relevant:

```bash
bun run verify
bun test
bun run test:rules
bun run build
bun run typecheck
```

For documentation-only changes, inspect affected links, file paths, command names, and package names.
