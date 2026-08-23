# @teacss/cli

**Command-line tools for TeaCSS.**

## Purpose

The CLI scans source files, generates CSS, and watches for changes.

Use this package from a shell, build script, or Node process when TeaCSS should
write a standalone CSS file without a bundler integration. It owns command-line
arguments, output files, and CLI watch sessions; Vite, Astro, Rsbuild, Bun, and
PostCSS projects should use their matching integrations for build-pipeline
lifecycle and invalidation.

## Usage

Install `@teacss/cli` as a development dependency:

| Package manager | Install | Run the local binary |
| --- | --- | --- |
| npm | `npm install --save-dev @teacss/cli` | `npx teacss` |
| pnpm | `pnpm add --save-dev @teacss/cli` | `pnpm exec teacss` |
| Yarn | `yarn add --dev @teacss/cli` | `yarn teacss` |
| Bun | `bun add --dev @teacss/cli` | `bun run teacss` |

Append the source glob and flags to that runner, for example:

```sh
npx teacss "src/**/*.{ts,tsx,html}" -o tea.css
npx teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
npx teacss --check
```

Programmatic watch calls return an independently owned session:

```ts
import { build } from "@teacss/cli";

const session = await build({
  patterns: ["src/**/*.{ts,tsx,html}"],
  outFile: "tea.css",
  watch: true,
});

await session.dispose();
```

Each session closes only its own watcher. `dispose()` cancels queued builds and
waits for active event/build work, so no output is written after it resolves.
When a CSS-entry configuration reloads, the CLI adds its new dependencies and
stops treating dependencies removed from the active graph as configuration
sources. Recoverable errors after a watch session starts are logged without
changing the embedding process's exit code; command startup failures still set
the CLI exit status.

Configuration is resolved from `index.css` or `src/index.css`:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

The CLI never selects a preset implicitly. A standalone command with no CSS
entry must pass `--preset standard`; otherwise it exits with a setup error.
`--check` resolves and prints the project root, entry, presets, source globs,
rule count, and shortcut count without requiring scan patterns or writing CSS.

## Status

Pre-1.0. Run the local `teacss --help` binary for the full option list. Class
sorting is intentionally editor-owned, not a CLI command.
