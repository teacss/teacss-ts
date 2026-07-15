# @teacss/config

**CSS-entry configuration for TeaCSS.**

TeaCSS does not use `teacss.config.*`. Configuration is resolved from the CSS
entry: `package.json` `teacss.entry`, then `index.css`, then `src/index.css`.

## Usage

```css
@preset "@teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #58a6ff; }
@teacss;
```

```ts
import { createRecoveryConfigLoader } from "@teacss/config";

const loadConfig = createRecoveryConfigLoader();
const { config, sources } = await loadConfig(process.cwd());
```

The recovery loader keeps the last valid config while files are temporarily
invalid during watch mode. Recovery state is isolated by resolved config path
or inline-config object identity. Superseded concurrent requests cannot replace
that state or report stale failures.

`parseEntry`, `scanTopLevelAtRules`, `scanCustomBlocks`, and `diagnoseCustom`
expose the same structural CSS-entry parsing used by build and editor
integrations. The scanners ignore directive-like text in comments, strings, and
nested CSS.

## Status

Pre-1.0. Keep config behavior aligned across build tools, the CLI, and editor
tooling.
