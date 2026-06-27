# @teacss/bun

Bun plugin for TeaCSS. Generate utilities and inline `@apply` through `Bun.build`
(or a `bunfig.toml` preload) — no PostCSS, no separate bundler.

```bash
bun add -d @teacss/bun
```

## Usage

```ts
// build.ts
import { pluginTeacss } from "@teacss/bun";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});
```

Then import the virtual stylesheet from your entry:

```ts
import "virtual:teacss.css"; // (or "teacss.css")
```

## What it does

- **`virtual:teacss.css`** → the generated utilities. The plugin scans your
  project's content (the CSS entry's `@source`, else the default globs) and emits
  the CSS for every TeaCSS class it finds, bundled as a normal CSS asset.
- **`.css` files** → `@apply` / `@screen` / `theme()` / `icon()` are inlined at
  build time (the directive transformer fast-bails on files without them).

## Configuration

Configuration comes from the **CSS entry** (`index.css` with `@preset` /
`@source` / `@custom` / `@teacss`), resolved via `@teacss/config` — there is no
`teacss.config.*` file. You can also pass an inline `UserConfig`:

```ts
import { presetStandard } from "@teacss/preset-standard";
pluginTeacss({ presets: [presetStandard()] });
```

The content scan roots at `Bun.build`'s `root` option (default: the working
directory).

> Like [`@teacss/rsbuild`](../rsbuild), this path does not run source
> transformers, so the `:css:` compile-class transform is not applied here.

## License

MIT © Billgo.
