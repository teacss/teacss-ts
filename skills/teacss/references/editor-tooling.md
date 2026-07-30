# Editor Tooling

The VS Code extension bundles the TeaCSS language server and reads the same CSS
entry as the build. Completion, hover CSS, colors, diagnostics, references, and
semantic highlighting therefore follow the active presets, sources, and theme.

## Entry Discovery

Use `./index.css`, `./src/index.css`, or declare a custom path:

```json
{
  "teacss": {
    "entry": "./src/styles/tea.css"
  }
}
```

The entry needs an explicit preset, a source glob that includes the edited
file, and the output marker:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

In a monorepo, set `teacss.root` when automatic discovery cannot identify the
package owning the entry. It accepts `null`, one directory, or an array.

## Main Settings

```json
{
  "teacss.syntaxHighlight": true,
  "teacss.strictAnnotationMatch": false,
  "teacss.colorPreview": false,
  "teacss.remToPxPreview": true,
  "teacss.remToPxRatio": 16,
  "teacss.autocomplete.matchType": "prefix",
  "teacss.autocomplete.strict": false,
  "teacss.autocomplete.maxItems": 1000,
  "teacss.root": null
}
```

| Setting | Purpose |
| --- | --- |
| `syntaxHighlight` | color TeaCSS token roles |
| `strictAnnotationMatch` | annotate only recognized class attributes |
| `colorPreview` | show resolved color swatches |
| `remToPxPreview` / `remToPxRatio` | show px equivalents for rem output |
| `autocomplete.matchType` | choose `prefix` or `fuzzy` matching |
| `autocomplete.strict` | complete only recognized class attributes |
| `autocomplete.maxItems` | cap results from `0` through `10000` |
| `root` | select project roots for entry resolution |

All keys above use the `teacss.` prefix. Prefix matching is the predictable
default. Keep color previews off when they add noise.

## Commands

- **TeaCSS: Reload** refreshes configuration in the current server after entry
  or preset changes.
- **TeaCSS: Restart Language Server** recreates the server when startup or
  process state is the problem.

## Empty Completion Checklist

1. Confirm the CSS entry is discoverable.
2. Confirm it has `@preset`, matching `@source`, and `@teacss`.
3. Confirm the edited file matches a source glob.
4. Set `teacss.root` for ambiguous monorepos.
5. Reload after moving the entry or changing presets.
6. Restart if the server did not start.
7. Type colon syntax such as `p:4`, not `p-4`.

Advanced tooling authors may use `@teacss/language-service`,
`@teacss/language-server`, and `@teacss/autocomplete`. Applications should
install the VS Code extension rather than add these as runtime dependencies.
