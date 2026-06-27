# @teacss/vite

Vite plugin for TeaCSS (global mode).

```ts
// vite.config.ts
import { defineConfig } from "vite";
import teacss from "@teacss/vite";

export default defineConfig({
  plugins: [teacss()],
});
```

Then import the generated stylesheet once (e.g. in your entry):

```ts
import "virtual:teacss.css";
```

The plugin scans your source for TeaCSS utilities, generates the stylesheet, and
serves it through that virtual module — with HMR in dev and a single emitted CSS
asset in build. Configuration comes from the CSS entry (`index.css` with
`@preset`/`@source`/`@custom`/`@teacss`) or inline options — there is no
`teacss.config.ts`.

## `@apply` in `.css`

`@apply <tokens>;` (plus `@screen` / `theme()` / `icon()`) is inlined in every
`.css` the plugin sees — the tokens' declarations replace the directive, and
conditioned tokens (`@apply p:4@hover`) become host-scoped rules. The transformer
fast-bails on files without these, so it's always on (unlike `@teacss/rsbuild`,
which exposes an `apply` option to disable/scope it). An unresolved token throws.
