# @teacss/cli

**Command-line tools for TeaCSS.**

The CLI scans source files, generates CSS, and watches for changes.

## Usage

```sh
bun add -d @teacss/cli
```

```sh
teacss "src/**/*.{ts,tsx,html}" -o tea.css
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
```

Configuration is resolved from `index.css` or `src/index.css`:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

## Status

Pre-1.0. Run `teacss --help` for the full option list. Class sorting is intentionally editor-owned, not a CLI command.
