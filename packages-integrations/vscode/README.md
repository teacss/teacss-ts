# TeaCSS for VS Code

VS Code extension for TeaCSS. The extension bundles the language server and
TeaCSS engine, so projects do not need local editor dependencies.

## Features

- Completion with emitted CSS previews.
- Hover with generated CSS.
- Color preview and color picker support.
- References.
- Token-level syntax highlighting for TeaCSS class parts.
- Config reload and language-server restart commands.

Projects need a TeaCSS CSS entry, usually `index.css` or `src/index.css`, with at
least a preset directive:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

## Develop

```sh
bun install
bun run --filter @teacss/vscode build
```

Open the extension development host from VS Code, or run:

```sh
code --extensionDevelopmentPath=packages-integrations/vscode packages-integrations/vscode/demo
```

## Package

```sh
bun run --filter @teacss/vscode package
```

The package contains the compiled extension, bundled server, manifest, README,
icon, and assets required by VS Code.

## Settings

Common settings:

- `teacss.syntaxHighlight`
- `teacss.colorPreview`
- `teacss.remToPxPreview`
- `teacss.autocomplete.matchType`
- `teacss.autocomplete.maxItems`

Commands:

- `TeaCSS: Reload`
- `TeaCSS: Restart Language Server`

## Highlight Palette

The extension applies TeaCSS-specific decorations only to ranges confirmed by the
language server. Ordinary CSS, TSX identifiers, and host-language tokens keep the
current theme colors.

| Part | Dark |
| --- | --- |
| Property | `#AFCEF6` |
| Value | `#D2A3FF` |
| Bare utility | `#BFA3E6` |
| Condition body | `#67C7C9` |
| `:` and `@` markers | `#F390B3` |
| `$` variable marker | `#9A93B8` |
| Combinator | `#BDBDC2` |
| Brackets | `#C5B698` |
| Group delimiters | `#A1A1A7` |
| `!` important | `#DFAE5E` |

Disable built-in token coloring with:

```jsonc
"teacss.syntaxHighlight": false
```
