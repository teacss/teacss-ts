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

## Configuration

The CLI reads TeaCSS config from the current working directory unless `--config` points to a specific file.

```bash
teacss "src/**/*.{ts,tsx}" --config teacss.config.ts
```

A typical config composes `@teacss/preset-standard`:

```ts
import { defineConfig, presetStandard } from "@teacss/preset-standard";

export default defineConfig({
  presets: [presetStandard()],
  content: { filesystem: ["./src/**/*.{ts,tsx}"] },
});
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

The public command is:

```txt
teacss [...patterns]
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
