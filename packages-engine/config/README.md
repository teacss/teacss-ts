# @teacss/config

Config loading for TeaCSS. Discovers the CSS entry (`package.json` `"teacss":
{ "entry": "…" }` override → `index.css` → `src/index.css` →
`src/styles/index.css`) and resolves its directives (`@preset` / `@source` /
`@custom`) into a `UserConfig` — there is no `teacss.config.*` file. A recovery
loader falls back to the last good config (or defaults) when resolution fails.
Used by the build pipeline in [`@teacss/runtime`](../runtime) and the integrations.

```ts
import { createRecoveryConfigLoader } from "@teacss/config";

const loadConfig = createRecoveryConfigLoader();
const { config, sources } = await loadConfig(cwd);
```
