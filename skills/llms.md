# TeaCSS LLM Contract

TeaCSS is an atomic CSS toolkit with suffix-only conditions. This is the compact
usage contract; load only the relevant reference below. Do not invent aliases,
values, exports or configuration fields.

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
- Reserve bare names for registered shortcuts; Standard utilities all use
  `property:value`.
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
`@preset "official"` for the optional structural catalogue. Official does
not enable Standard.

Set page context on `<html data-css-theme="ocean" data-css-mode="dark">`. A local
`data-css-theme` or `data-css-mode` starts a region: own values win, omitted values
come directly from `<html>`. Relationship markers use `data-css-group` and
`data-css-peer`; their values are whitespace-separated names, and presence also
enables anonymous relations. See [conditions](teacss/references/conditions.md).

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
| Official vocabularies                 | `@teacss/preset-standard`, `@teacss/preset-official`, `@teacss/preset-icons` |
| Build and CLI adapters                | `@teacss/vite`, `@teacss/astro`, `@teacss/rsbuild`, `@teacss/bun`, `@teacss/postcss`, `@teacss/cli`      |

Install `teacss` separately from the adapter and its host tool. There is no
`teacss/constants` subpath; Standard constants are exported from `teacss`.

`cn` merges conflicts but does not validate values: an invalid winning token
can replace a valid earlier one. `recipe` creates runtime class recipes; string
`defaults` means one element, a non-empty object means named elements. `defaults`
supplies base styles, `variants` conditional styles, and `defaultVariants` initial
selections. `root` is not special. For caller classes and extension, read
[runtime classes](teacss/references/classes.md) before constructing the API.

Official supplies structural components, `site` page frames, numbered code
mockups and standalone `prose` / `prose-hans` / `prose-hant`. It supplies no
JavaScript behavior. Official adds semantic colors, not metric tokens, over Standard;
use variable-valued utilities to apply them. The Icons preset bundles `lucide`,
`carbon`, `flagpack` and `crypto`. See [optional presets](teacss/references/presets.md)
for composition and interaction boundaries.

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
- [Components, site frames, icons and prose](teacss/references/presets.md)
- [Build integrations](teacss/references/integrations.md)
- [Tooling and diagnostics](teacss/references/tooling.md)
- [Low-level integration APIs](teacss/references/integration-authors.md)
- [Design implementation](teacss/references/design.md)
- [Component blueprints](teacss/references/patterns.md)
