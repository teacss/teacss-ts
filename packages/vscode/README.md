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
  (property, value, `:` separator, `!` important, `@conditions`) via LSP semantic
  tokens.

Even a project with no `tea.config` gets the standard preset vocabulary, so the
extension is useful out of the box.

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

## Notes

Semantic-token colors come from your editor theme's mapping of the standard token
types (`property`, `keyword`, `number`, `string`, `operator`, `decorator`), which
mainstream themes (Dark+/Light+) already color. The extension enables semantic
highlighting by default. To guarantee a specific palette regardless of theme, add
a `semanticTokenColors` contribution or bundle a theme.
