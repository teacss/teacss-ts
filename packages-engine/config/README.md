# @teacss/config

Config loading for TeaCSS. Discovers and loads a `teacss.config.*` file (via
`unconfig`) with a recovery loader that falls back to defaults when a config is
missing or fails to evaluate. Used by the build pipeline in
[`@teacss/runtime`](../runtime) and the integrations.

```ts
import { createRecoveryConfigLoader } from "@teacss/config";

const loadConfig = createRecoveryConfigLoader();
const { config, sources } = await loadConfig(cwd);
```
