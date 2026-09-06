# TeaCSS LLM Contract

TeaCSS is an LLM-friendly atomic CSS toolkit with one suffix-only condition
axis. It is pre-1.0: use this bundled Skill as the usage contract and do not
invent aliases, values, exports, or configuration fields.

## Syntax

```text
(property:value | keyword)[!](@condition)*
```

```text
p:4
m:-2
bg-color:red-500!@hover@md
{p:4;text-color:white}@hover
```

Rules:

- Use colon syntax, never framework spellings such as `p-4`.
- Put negatives after the colon and `!` before conditions.
- Append every condition: `p:4@hover`, not `hover:p:4`. Multiple conditions
  are ordered AND operations.
- Use `$name`, `$name|fallback`, or nested fallbacks such as
  `$a|$b|1rem`.
- Use `[CSS_value]` for arbitrary CSS and `_` for spaces.
- Groups expand locally and emit only their atomic members.
- Icons use `icon:<collection>-<icon-name>[?mask|?bg|?auto]`.
- Keep complete tokens statically visible or add them to `@safelist`.

Accepted values are prefix-specific. TeaCSS silently emits nothing for unknown
tokens by default, so confirm unfamiliar forms in the property reference and
enable unmatched diagnostics during development or CI.

Do not translate other frameworks literally. Common corrections include
`d:flex`, `z-index:10`, `i-t:0`, `vis:hidden`, and
`border-width:0`. Numeric meaning also depends on the prefix.

## Configuration

The CSS entry is the application configuration:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@custom {
  --color-brand-500: #0f766e;
}
@shortcut hstack "d:flex flex-direction:row align-items:center";
@teacss;
```

TeaCSS has no `teacss.config.*`, implicit preset, or `@theme` directive.
`@custom` registers supported theme values; it is not a general variable
container.

Standard owns utilities and preflight, but no shortcuts. Use application
`@shortcut` declarations for product vocabulary, or explicitly add
`@preset "shortcuts"` for the optional structural catalogue. Shortcuts does
not enable Standard.

Choose colors by semantic role and keep one neutral family for surfaces,
borders, and text. Standard palette steps reverse through theme variables in
dark mode; do not hand-author opposite `@dark` steps.

## Packages and runtime

| Surface                               | Package                                                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Application runtime and preset facade | `teacss`                                                                                                 |
| Parser and generator mechanisms       | `@teacss/core`                                                                                           |
| Class merger and recipe mechanisms    | `@teacss/classes`                                                                                        |
| Rule-author helpers                   | `@teacss/rule-helpers`                                                                                   |
| Official vocabularies                 | `@teacss/preset-standard`, `@teacss/preset-shortcuts`, `@teacss/preset-icons` |
| Build and CLI adapters                | `@teacss/vite`, `@teacss/astro`, `@teacss/rsbuild`, `@teacss/bun`, `@teacss/postcss`, `@teacss/cli`      |

Applications install `teacss`, then separately install and import the scoped
adapter and its host tool. Standard vocabulary never belongs in Core.

The application entry exports `cn`, `recipe`, `omitAttributes`,
`ClassProp`, `RecipeIntrospection`, `VariantProps`, and Standard
constants. There is no `teacss/constants` subpath.

`cn` merges conflicts by token shape but does not validate values. An invalid
later token can replace an earlier valid one. Use preset-local merge functions
for one vocabulary or compose `pluginStandard` and `pluginIcon` through
`createMerger()`.

`recipe` creates runtime class recipes. A string top-level `className`
defines a single element; a non-empty object defines ordinary named classes.
Multi-element variants target those names, and compound broadcasts use
`classKeys`. `root` is not special. Caller `className` belongs on a
single-element call or one named resolver, never the multi-element call.

Recipe extension requires the exact reciper function that created the parent.
Normal recipe libraries peer-depend on and externalize `teacss`; custom
integrations export their bound `createReciper({ merge })` result.
Responsive behavior stays in static suffix conditions, not recipe objects.

Shortcuts provides standalone `prose`, `prose-hans`, and `prose-hant` classes
for semantic long-form content and Chinese horizontal/vertical typography.
Compose layout and color with ordinary utilities; prose does not own colors. The Icons preset bundles `lucide`, `carbon`, `flagpack`, and
`crypto`; unbundled collections require programmatic configuration.

## Bundled Reference Map

Load only the reference needed for the task:

- [Agent entry point](teacss/SKILL.md)
- [Setup and CSS entry](teacss/references/setup.md)
- [Syntax and scanning](teacss/references/syntax.md)
- [Conditions and responsive behavior](teacss/references/conditions.md)
- [Standard values and colors](teacss/references/standard.md)
- [Exact property forms](teacss/references/properties/index.md)
- [Runtime classes](teacss/references/classes.md)
- [Advanced composition](teacss/references/composition.md)
- [Optional presets](teacss/references/presets.md)
- [Build integrations](teacss/references/integrations.md)
- [Tooling and diagnostics](teacss/references/tooling.md)
- [Low-level integration APIs](teacss/references/integration-authors.md)
- [Design implementation](teacss/references/design.md)
- [Component blueprints](teacss/references/patterns.md)
