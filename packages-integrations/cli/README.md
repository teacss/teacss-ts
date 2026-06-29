# @teacss/cli

Command-line interface for scanning sources and generating TeaCSS output.

```sh
bun add -d @teacss/cli
```

## Generate CSS

```sh
teacss "src/**/*.{ts,tsx,html}" -o tea.css
teacss "src/**/*.{ts,tsx,html}" --stdout
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
```

Configuration is resolved from the CSS entry:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Use `--config <file>` to point at a specific entry or `--preset standard` for a
zero-entry standard preset build.

## Sort Classes

```sh
teacss sort "src/**/*.{ts,tsx,html}"
teacss sort "src/**/*.{ts,tsx,html}" --write
```

The sort command rewrites plain `class` and `className` string literals into
stylesheet order. Without `--write`, it runs in check mode and exits non-zero if
files would change.

## Options

| Option | Purpose |
| --- | --- |
| `-o, --out-file <file>` | Output file. |
| `--stdout` | Print CSS to stdout. |
| `-c, --config [file]` | Use a specific CSS entry. |
| `-w, --watch` | Rebuild on file changes. |
| `--rewrite` | Write transformed source files. |
| `--preflights` | Enable preflights. |
| `-m, --minify` | Minify output. |
| `--split-css [mode]` | Include matched CSS files as `true`, `false`, `single`, or `multi`. |
| `--preset [name]` | Load a built-in preset when no entry is present. |

Matched `.css` files also support `@apply`, `@screen`, `theme(...)`, and
`icon(...)` transforms.
