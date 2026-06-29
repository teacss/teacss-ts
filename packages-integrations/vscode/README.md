# TeaCSS for VS Code

VS Code extension for [TeaCSS](https://github.com/teacss/teacss). Install it and
TeaCSS support just works — the language server and the TeaCSS engine are bundled
in, so nothing needs to be installed in your project.

Features:

- Completion (with color swatches and emitted CSS)
- Hover showing the generated CSS
- Color preview / picker
- References
- **Token syntax highlighting** — each TeaCSS class is colored by its parts
  (property, value, `:` separator, `!` important, `@conditions`) via editor
  decorations backed by the same semantic-token data as the LSP server.

The project needs a TeaCSS **CSS entry** (`index.css` with `@preset
"@teacss/preset-standard";`) to activate the vocabulary. The TeaCSS engine itself
is bundled, so nothing needs to be installed in the project.

## Architecture

```
VS Code ──CJS──▶ dist/extension.js   (thin language client)
                   └─ forks ─▶ dist/server.mjs   (bundled @teacss/language-server
                                                   + core + preset-standard + …)
```

`src/extension.ts` is a thin client: it starts the language client and forks the
**bundled** server that sits next to it in `dist/`. `src/server.ts` is just
`import "@teacss/language-server/server"` — tsdown inlines the entire server stack
into `dist/server.mjs`. All the intelligence lives in the server; the extension
only wires it into the editor.

## Develop

```bash
# from the repo root
bun install
bun run --filter teacss build   # builds dist/extension.js + dist/server.mjs
```

Then press <kbd>F5</kbd> (the "Run TeaCSS Extension" launch config) to open an
Extension Development Host with the extension loaded.

## Package

```bash
bun run --filter teacss package   # produces a self-contained teacss.vsix
```

The `.vsix` contains only `dist/` (plus the manifest, README, and icon) — no
`node_modules`.

## Settings

All settings live under the `teacss.*` namespace. Notable ones:
`teacss.syntaxHighlight`, `teacss.colorPreview`, `teacss.remToPxPreview`, and the
`teacss.autocomplete.*` group.

## Commands

- **TeaCSS: Reload** (`teacss.reload`) — reload the TeaCSS config without
  restarting the editor.
- **TeaCSS: Restart Language Server** (`teacss.restart`).

## Highlight colors

The extension ships TeaCSS's current semantic-token palette. The default dark
palette follows the syntax story's role colors and is tuned to sit naturally in
Monokai-style themes, with a light-theme variant applied automatically to any
`*Light*` theme:

| Part | Dark | Light |
| --- | --- | --- |
| property (`bg-color`, `text-color`) | `#AFCEF6` | `#146de0` |
| value (`red-500`, `4`, `center`, `#fff`, arbitrary text) | `#D2A3FF` | `#835bce` |
| bare utility (`flex`, `hidden`) | `#BFA3E6` | `#a24eb1` |
| condition body (`hover`, `md`, `::before`, `>li`) | `#67C7C9` | `#2a7d7f` |
| `:` separator | `#F390B3` | `#de135a` |
| `@` condition marker | `#F390B3` | `#de135a` |
| `$` variable marker | `#9A93B8` | `#746a9d` |
| combinator / group | `#BDBDC2` / `#A1A1A7` | `#71717b` / `#6f6f77` |
| brackets | `#C5B698` | `#836f47` |
| `!` important | `#DFAE5E` | `#96671a` |

Categories are preset-aware (color values, breakpoints, pseudo-classes, etc. are
recognized from your TeaCSS theme). The extension applies these colors as editor
decorations only on ranges confirmed by the TeaCSS language server, so they never
change ordinary CSS tokens or other languages' colors. A `semanticTokenScopes`
mapping is also provided as a theme-following fallback.
`@custom` declarations use the same palette for the `--` variable marker,
variable name, separator, and value.

Turn the built-in TeaCSS token coloring off with:

```jsonc
"teacss.syntaxHighlight": false
```
