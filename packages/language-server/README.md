# @teacss/language-server

Language server for TeaCSS. It gives editors two families of features over TeaCSS
atomic classes:

1. **Editor intelligence** (UnoCSS-style): completion, hover with emitted CSS,
   color swatches, rem→px preview, references, and matched-token annotations.
2. **Token syntax highlighting** (Master-CSS-style): each TeaCSS token is broken
   into its grammatical parts — property, value, the `:` separator, the `!`
   important flag, and each `@condition` — and surfaced as LSP semantic tokens so
   an atomic class reads as structured code instead of one opaque identifier.

Both are driven by `@teacss/core` + `@teacss/preset-standard` and your TeaCSS
config, so what the editor shows always matches what the generator produces.

## Run

The package ships a standalone server binary that speaks LSP over stdio:

```bash
teacss-language-server --stdio
```

Point your editor's LSP client at it for files in a workspace that has a
`teacss.config.ts`. Framework config files
(`vite`, `svelte`, `astro`, …) are also discovered.

## Capabilities

| Capability | What it does |
| --- | --- |
| Completion | Suggests utilities; color utilities show a swatch and emitted CSS. |
| Hover | Shows the generated CSS for the token under the cursor. |
| Document colors | Renders color swatches for color utilities. |
| References | Finds other occurrences of the same (or alias-equivalent) utility. |
| Semantic tokens | Token-level syntax highlighting (see below). |

### Semantic token legend

Each token is decomposed via the core parser (`parseClassToken`) following the
token shape `(property:value | keyword)[!](@cond)*`, then categories are refined
from the **resolved preset** (theme colors and breakpoints) — so meaning comes
from the user's config, the way UnoCSS resolves utilities from the generator.

| Type | Applies to |
| --- | --- |
| `property` | property side of `property:value` (e.g. `bg`, `text`, `p`) |
| `class` | a bare keyword utility (e.g. `flex`, `truncate`) |
| `keyword` | a named value (e.g. `center`, `bold`) or a `@cond` (see modifiers) |
| `number` | a numeric value (e.g. `4`, `-2`, `16px`) |
| `enumMember` | a value that resolves to a color (theme palette or literal) |
| `string` | an arbitrary value (e.g. `[10px]`) |
| `operator` | the `:` separator and the trailing `!` important flag |
| `type` | a selector/combinator or pseudo-element `@cond` (e.g. `@>li`, `@::before`) |

Modifiers refine conditions and flags: `important` (the `!`), `pseudoClass`
(`@hover`), `query` (breakpoint `@md`), `pseudoElement` (`@::before`), `selector`
(`@>li`). In addition, **every** TeaCSS token carries a `teacss` marker modifier,
so a client can color TeaCSS tokens via `*.teacss` rules without affecting the
standard `property` / `keyword` / … colors of other languages.

## Settings

Configuration is read from the `teacss` namespace (the `unocss` namespace is
accepted as a fallback for clients written against the UnoCSS protocol). Notable
keys include `colorPreview`, `remToPxPreview`, `strictAnnotationMatch`,
`syntaxHighlight` (toggles semantic-token highlighting), and the `autocomplete`
group (`matchType`, `strict`, `maxItems`).

Custom requests are exposed under `teacss/*` (`teacss/reloadConfig`,
`teacss/getMatchedCount`, `teacss/getMatchedPositions`), with `unocss/*` aliases.
