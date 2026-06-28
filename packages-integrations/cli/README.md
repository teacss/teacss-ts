# @teacss/cli

CLI package for TeaCSS source scanning and CSS generation.

`@teacss/cli` provides the `teacss` command. It scans source files, extracts TeaCSS tokens, runs the configured generator, and writes generated CSS to a file or STDOUT.

## Installation

```bash
npm i -D @teacss/cli
# or
bun add -d @teacss/cli
```

## Basic Usage

```bash
teacss "src/**/*.{ts,tsx,html}" -o tea.css
```

Use `--stdout` to print generated CSS instead of writing a file:

```bash
teacss "src/**/*.{ts,tsx,html}" --stdout
```

Use `--watch` during development:

```bash
teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
```

## Sorting class names

`teacss sort` reorders the classes in every `class` / `className` literal into stylesheet (cascade) order — recognized classes by where they emit in the generated CSS, unknown/custom classes kept at the front. It uses the project's own generator, so the order matches your build.

```bash
# check only — lists files that would change, exits non-zero if any do
teacss sort "src/**/*.{ts,tsx,html}"

# rewrite in place
teacss sort "src/**/*.{ts,tsx,html}" --write
```

Only plain string literals are touched; expressions and template strings are left alone. The default (no `--write`) is check mode, suitable for a pre-commit hook or CI gate. `.css` files in the glob are skipped.

## Configuration

By default the CLI resolves config from the project's **CSS entry** (`index.css` with `@preset` / `@source` / `@custom`) via `@teacss/config` — there is no `teacss.config.*` file. Point `--config <file>` at a specific entry, or use `--preset standard` to apply the standard preset without an entry:

```bash
# config from the discovered CSS entry
teacss "src/**/*.{ts,tsx}" -o tea.css

# or apply the standard preset directly, no entry needed
teacss "src/**/*.{ts,tsx}" --preset standard -o tea.css
```

A CSS entry composes presets and scan globs:

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

## Options

| Option | Purpose |
| --- | --- |
| `-o, --out-file <file>` | Output CSS file. Defaults to `tea.css`. |
| `--stdout` | Output CSS to STDOUT instead of writing a file. |
| `-c, --config [file]` | Use a specific config file. |
| `-w, --watch` | Watch files and rebuild on change. |
| `--rewrite` | Update source files with transformed utilities. |
| `--write-transformed` | Deprecated alias for `--rewrite`. |
| `--preflights` | Enable preflights. |
| `-m, --minify` | Minify generated CSS. |
| `--debug` | Enable debug output. |
| `--split-css [mode]` | Control how scanned CSS files are included. Supported values: `true`, `false`, `multi`, `single`. |
| `--preset [default-preset]` | Load a built-in preset when no config is found. Current source supports `standard`. |
| `sort … --write` | `sort` subcommand: rewrite matched files in place. Omit `--write` for check mode (exits non-zero if any file would change). |

## CSS Input Handling

When a matched file ends with `.css`, the CLI can include that CSS in the output. `--split-css` controls how these CSS files are handled:

| Value | Behavior |
| --- | --- |
| `true` | Include scanned CSS files with the configured output file. |
| `false` | Ignore scanned CSS files. |
| `single` | Merge scanned CSS into a single `*-merged.css` output. |
| `multi` | Write separate hashed CSS outputs when multiple CSS files are matched. |

`@apply <tokens>;` (plus `@screen` / `theme()` / `icon()`) in any scanned `.css` is inlined — the tokens' declarations replace the directive, conditioned tokens (`@apply p:4@hover`) become host-scoped rules. Always on (unlike `@teacss/rsbuild`, which exposes an `apply` option); an unresolved token throws.

## Current Public Surface

The public commands are:

```txt
teacss [...patterns]
teacss sort [...patterns]
```

The CLI is pre-1.0. Keep this README, root `README.md`, `docs/knowledge/usage.md`, `skills/llms.md`, and `skills/teacss/SKILL.md` aligned when CLI behavior changes.

## Development

From the workspace root:

```bash
bun run build
bun test
bun run typecheck
```

From this package:

```bash
bun run build
bun test
bun run dev
```

## License

MIT © Billgo.
