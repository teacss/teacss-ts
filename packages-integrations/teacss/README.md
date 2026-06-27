# teacss

The all-in-one entry for [TeaCSS](https://github.com/teacss/teacss). Install one
package and reach the engine, the standard preset, every build integration
(through subpath imports), and the `teacss` CLI — no need to add `@teacss/core`,
`@teacss/preset-standard`, `@teacss/vite`, `@teacss/cli`, … separately.

```bash
npm i -D teacss
# or
bun add -d teacss
```

## Entry points

| Import | Re-exports |
| --- | --- |
| `teacss` | `createGenerator` + core types (the engine essentials) |
| `teacss/vite` | the [Vite](../vite) plugin (`pluginTeacss`) |
| `teacss/postcss` | the [PostCSS](../postcss) plugin (`pluginTeacss`) |
| `teacss/astro` | the [Astro](../astro) integration (`pluginTeacss`) |
| `teacss/rsbuild` | the [Rsbuild](../rsbuild) integration (`pluginTeacss`) |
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
import { createGenerator } from "teacss";
import { presetStandard } from "teacss/preset-standard";

const generator = await createGenerator({ presets: [presetStandard()] });
const { css } = await generator.generate('p:4 bg-color:red-500@hover');
```

Configuration still lives in the **CSS entry** (`index.css` with `@preset` /
`@source` / `@custom` / `@teacss`) — there is no `teacss.config.*` file. See the
[design overview](../../docs/proposals/v00-teacss.md) and the
[usage guide](../../docs/knowledge/usage.md).

## CLI

The `teacss` binary ships with this package (via [`@teacss/cli`](../cli)) — no
separate install:

```bash
npx teacss "src/**/*.{ts,tsx}" -o tea.css --watch
```

## License

MIT © Billgo.
