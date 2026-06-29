# @teacss/cli

**Command-line tools for TeaCSS.**

The CLI scans source files, generates CSS, watches for changes, and can sort
class strings into stylesheet order.

## Usage

```sh
bun add -d @teacss/cli
```

```sh
teacss "src/**/*.{ts,tsx,html}" -o tea.css
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
teacss sort "src/**/*.{ts,tsx,html}" --write
```

Configuration is resolved from `index.css` or `src/index.css`:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

## Status

Pre-1.0. Run `teacss --help` for the full option list.
