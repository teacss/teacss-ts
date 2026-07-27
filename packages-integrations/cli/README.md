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
sources.

Configuration is resolved from `index.css` or `src/index.css`:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

## Status

Pre-1.0. Run `teacss --help` for the full option list. Class sorting is intentionally editor-owned, not a CLI command.
