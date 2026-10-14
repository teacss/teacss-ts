# @teacss/cli

The implementation behind the `teacss` command. Install the `teacss`
development tool to run the command; this package does not register it.

```sh
npm install --save-dev teacss
npx teacss "src/**/*.{ts,tsx,html}" -o tea.css
npx teacss "src/**/*.{ts,tsx,html}" -o tea.css --watch
npx teacss --check
```

Use the equivalent local-binary command for pnpm, Yarn, or Bun. Run
`teacss --help` for all options. Import the programmatic API from
`teacss/cli`, which is the stable path. Imports from `@teacss/cli` itself are
tooling API and may change in a minor version.

Configuration comes from `index.css`, `src/index.css`, or
`package.json#teacss.entry`:

```css
@presets "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

The CLI never selects a preset implicitly. Without a CSS entry, pass
`--preset standard`. `--check` prints the resolved project, entry, presets,
sources, rules, and shortcuts without writing CSS.

Source transformers may produce an empty file; its original classes then emit
no utilities. `--rewrite` writes that empty result back to the source, while
normal generation leaves the source file intact.

## Programmatic watch

```ts
import { build } from "teacss/cli";

const session = await build({
  patterns: ["src/**/*.{ts,tsx,html}"],
  outFile: "tea.css",
  watch: true,
});

await session.dispose();
```

Each session owns its watcher. Disposal cancels queued builds and waits for
active work. Recoverable watch errors are reported without changing the host
process exit code; startup failures still set the CLI exit status.

Use a build adapter when another tool owns the module graph. Class sorting is
editor-owned, not a CLI command.

Pre-1.0.

Watch mode reloads source-scanned `@shortcut` and `@safelist` declarations when
matched CSS is added, changed, removed, or recreated, including external absolute
sources and initially missing source roots. CLI entry patterns still determine
which files contribute extracted utility tokens.
A bounded declaration check every 500 ms also recovers changes omitted by native
callbacks; unchanged declarations do not reload configuration or rebuild.

Glob-matched CSS file symlinks observe their physical file targets through
filtered shallow parent watches, including recovery after a failed member read.
Nested source directory symlinks observe physical target changes, including empty
targets and target deletion or recreation. Missing routes use shallow parent
observation. Failed reads retain the last accepted configuration.
