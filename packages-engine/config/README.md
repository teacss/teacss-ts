# @teacss/config

CSS-entry based configuration loading for TeaCSS.

TeaCSS does not use `teacss.config.*`. Configuration is resolved from a CSS entry:
the `package.json` `teacss.entry` override, then `index.css`, then
`src/index.css`.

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

The recovery loader keeps the last valid config when a file temporarily fails to
resolve during watch mode.
