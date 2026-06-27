# teacss

The all-in-one entry for [TeaCSS](https://github.com/teacss/teacss). Install one
package and reach the engine, the standard preset, and every build integration
through subpath imports — no need to add `@teacss/core`, `@teacss/preset-standard`,
`@teacss/vite`, … separately.

```bash
npm i -D teacss
# or
bun add -d teacss
```

## Entry points

| Import | Re-exports |
| --- | --- |
| `teacss` | `presetStandard`, `defineConfig`, `transformerCompileClass`, `createGenerator`, core types |
| `teacss/vite` | the [Vite](../vite) plugin (default export) |
| `teacss/postcss` | the [PostCSS](../postcss) plugin (default export) |
| `teacss/astro` | the [Astro](../astro) integration (default export) |
| `teacss/rsbuild` | the [Rsbuild](../rsbuild) integration |
| `teacss/bun` | the [Bun](../bun) plugin (`pluginTeacss`) |
| `teacss/preset-standard` | the [standard preset](../../packages-presets/preset-standard) |
| `teacss/preset-icons` | the [icons preset](../../packages-presets/preset-icons) |

## Usage

Vite:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

Programmatic generation:

```ts
import { createGenerator, presetStandard } from "teacss";

const generator = await createGenerator({ presets: [presetStandard()] });
const { css } = await generator.generate('p:4 bg-color:red-500@hover');
```

Configuration still lives in the **CSS entry** (`index.css` with `@preset` /
`@source` / `@custom` / `@teacss`) — there is no `teacss.config.*` file. See the
[design overview](../../docs/proposals/v00-teacss.md) and the
[usage guide](../../docs/knowledge/usage.md).

> Need the `teacss` command-line tool? Install [`@teacss/cli`](../cli), which
> ships the `teacss` binary.

## License

MIT © Billgo.
