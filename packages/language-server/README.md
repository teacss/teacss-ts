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
`tea.config.ts` (or `teacss.config.ts`). Framework config files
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
token shape `(property:value | keyword)[!](@cond)*`. The semantic-token legend:

| Type | Applies to |
| --- | --- |
| `property` | property side of `property:value` (e.g. `bg`, `text`, `p`) |
| `operator` | the `:` separator and the trailing `!` important flag |
| `keyword` | a bare keyword token (e.g. `flex`, `truncate`) |
| `number` | a numeric value (e.g. `4`, `-2`) |
| `string` | a non-numeric or arbitrary value (e.g. `red-06`, `[10px]`) |
| `decorator` | an `@cond` segment, including its leading `@` (e.g. `@hover`, `@md`) |

Modifiers: the `important` modifier is applied to the `!` flag, and **every**
TeaCSS token carries a `teacss` marker modifier. The marker lets a client color
TeaCSS tokens via `*.teacss` rules without affecting the standard `property` /
`keyword` / … colors of other languages. Colors otherwise come from the editor
theme's mapping of these standard semantic-token types.

## Settings

Configuration is read from the `teacss` namespace (the `unocss` namespace is
accepted as a fallback for clients written against the UnoCSS protocol). Notable
keys include `colorPreview`, `remToPxPreview`, `strictAnnotationMatch`,
`syntaxHighlight` (toggles semantic-token highlighting), and the `autocomplete`
group (`matchType`, `strict`, `maxItems`).

Custom requests are exposed under `teacss/*` (`teacss/reloadConfig`,
`teacss/getMatchedCount`, `teacss/getMatchedPositions`), with `unocss/*` aliases.
