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

The project needs a `teacss.config` file (`.ts`, `.js`, or `.mjs`) — an empty
`export default {}` is enough to activate the standard preset vocabulary. The
TeaCSS engine itself is bundled, so nothing needs to be installed in the project.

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

The extension ships the same palette as [css.master.co](https://css.master.co)
(dark by default, with a light-theme variant applied automatically to any
`*Light*` theme):

| Part | Dark | Light |
| --- | --- | --- |
| property (`bg`, `text`) | `#81acf3` | `#175fe9` |
| value / number / utility | `#a1a5ee` | `#5a5bd5` |
| `:` separator, breakpoint `@md` | `#f388c0` | `#ca1473` |
| selector / pseudo `@hover`, `@::before` | `#00bfb2` | `#00776f` |
| `!` important | `#e89a00` | `#c08000` |

Categories are preset-aware (color values, breakpoints, pseudo-classes, etc. are
recognized from your TeaCSS theme). Every TeaCSS token carries a `teacss`
modifier, so the colors are applied via `*.teacss` rules — they never change other
languages' colors. A `semanticTokenScopes` mapping is also provided as a
theme-following fallback.

Override any color via `editor.semanticTokenColorCustomizations`, e.g.:

```jsonc
"editor.semanticTokenColorCustomizations": {
  "rules": { "keyword.pseudoClass.teacss": "#ff00aa" }
}
```
