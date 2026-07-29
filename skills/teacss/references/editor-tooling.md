# Editor Tooling

Use this reference when enabling TeaCSS language support, configuring the VS
Code extension, or diagnosing empty completion and hover results.

## What The Editor Uses

TeaCSS editor support reads the same CSS entry and preset configuration as the
build pipeline. Completion, hover CSS, color swatches, references,
diagnostics, and token highlighting therefore reflect the utilities the
project can actually generate.

The VS Code extension bundles the TeaCSS language server and engine. An
application does not need editor-only runtime dependencies.

The editor separates and colors the meaningful parts of a token:

```txt
bg-color:red-500!@hover
^^^^^^^^ ^^^^^^^^ ^^^^^
property value    priority and condition
```

Property, value, separators, `!`, `@` conditions, `$` variables, selector
combinators, and bracket regions receive distinct semantic-token roles.

## Keep The CSS Entry Discoverable

The conventional entries are:

```txt
./index.css
./src/index.css
```

A minimal entry is:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

If the entry lives elsewhere, declare the same path used by the build:

```json
{
  "teacss": {
    "entry": "./src/styles/tea.css"
  }
}
```

The language tooling resolves completion and diagnostics from that entry's
`@preset`, `@source`, and `@custom` data. The `@source` glob must include the
document being edited.

In a monorepo, use `teacss.root` when automatic workspace discovery cannot
identify the package that owns the entry. It accepts `null`, one directory
string, or an array of directory strings.

## Main VS Code Settings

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

| Setting | Behavior |
| --- | --- |
| `teacss.syntaxHighlight` | Enables semantic coloring for TeaCSS token parts. Default: `true`. |
| `teacss.strictAnnotationMatch` | Annotates utilities only inside recognized class attributes. Default: `false`. |
| `teacss.colorPreview` | Shows swatches for color utilities in documents and completion suggestions. Default: `false`. |
| `teacss.autocomplete.matchType` | Uses predictable `"prefix"` matching or exploratory `"fuzzy"` matching. Default: `"prefix"`. |
| `teacss.autocomplete.strict` | Offers completion only inside recognized class attributes. Default: `false`. |
| `teacss.autocomplete.maxItems` | Caps completion results at an integer from `0` through `10000`. Default: `1000`. |
| `teacss.root` | Selects one or more project roots for CSS-entry resolution. Default: `null`. |
| `teacss.remToPxPreview` | Shows px equivalents for rem output in hover and completion. Default: `true`. |
| `teacss.remToPxRatio` | Sets the positive root-font-size ratio used by rem-to-px previews. Default: `16`. |

Keep `teacss.colorPreview` disabled when swatches are not useful. Besides
reducing visual noise, this skips color resolution for completion candidates.

## Completion, Hover, And References

- **Completion** comes from configured presets and partial-token matching, not
  from a fixed Tailwind-style list.
- **Hover** shows the CSS emitted by a token such as `p:4` or
  `bg-color:red-500@hover`.
- **Color preview** shows the resolved color for supported color utilities.
- **References** locate matching utilities across the active source graph.
- **Diagnostics** report invalid syntax or values against the active
  configuration.
- **Semantic highlighting** colors the token grammar without changing source
  text.

The nearest nested CSS entry owns a document. Workspace folder changes and new
conventional or `package.json#teacss.entry` files are detected without making
application code depend on the language server.

## Reload And Restart

Use **TeaCSS: Reload** after moving the CSS entry or changing presets when you
want the running server to reload configuration.

Use **TeaCSS: Restart Language Server** to stop and start the language server,
including when automatic startup did not find a project entry.

These commands have different scopes: reload refreshes configuration in the
current server; restart recreates the server process.

## Troubleshoot Empty Completions

Check these items in order:

1. Confirm the project has a discoverable CSS entry.
2. Confirm the entry includes `@preset`, at least one matching `@source`, and
   `@teacss`.
3. Confirm the `@source` glob includes the file being edited.
4. In a monorepo, set `teacss.root` to the package directory that owns the
   entry.
5. Run **TeaCSS: Reload** after moving the entry or changing presets.
6. Run **TeaCSS: Restart Language Server** if the server did not start.
7. Type TeaCSS colon syntax such as `p:4`, not Tailwind-style `p-4`.

## Tooling Packages

Advanced tooling authors may use the individual packages:

- `@teacss/language-service` provides completion, hover, colors, diagnostics,
  semantic tokens, and references without owning a transport.
- `@teacss/language-server` adapts the service to LSP over stdio.
- `@teacss/autocomplete` provides partial-token completion support.

Install the TeaCSS extension from the VS Code Marketplace. Its repository
workspace is named `@teacss/vscode`, but that workspace is private and is not
published as an npm package. Normal application users should not add the
tooling packages as application dependencies.
