# @teacss/inspector

The inspector UI for TeaCSS — a dev-server panel to browse your project's
generated CSS, per-module matched utilities, and a live REPL.

It mounts onto the Vite dev server alongside [`@teacss/vite`](../vite): the
inspector discovers the live generator context through that plugin and serves a
React SPA at `/__teacss` backed by a small JSON API at `/__teacss_api`. Dev-only.

## Usage

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";
import teacssInspector from "@teacss/inspector";

export default defineConfig({
  plugins: [pluginTeacss(), teacssInspector()],
});
```

Run the dev server and open `http://localhost:5173/__teacss/`.

### Vite DevTools

The plugin also registers a **TeaCSS** tab in [Vite DevTools](https://github.com/vitejs/devtools) (via `@vitejs/devtools-kit`), embedding the inspector as an iframe dock. If you have the Vite DevTools surface enabled, the inspector shows up there automatically — no extra setup. The integration is type-only at runtime, so the kit is a devDependency and nothing is required when DevTools isn't present.

## Views

- **Overview** — total CSS / gzip size, layer breakdown, and the matched
  utilities across the whole project (with counts and which modules use each).
- **Module** — a single scanned file's source, the utilities it matched, and the
  CSS it produced.
- **REPL** — type tokens and see the generated CSS live (with a `safelist`
  toggle).

The inspector reflects what the dev server has **scanned so far** — open your app
(so its modules load) and the Overview/Modules fill in. If they stay empty, your
classes are probably in files the dev server doesn't scan: plain `.ts`/`.js` are
skipped by default (see [@teacss/vite — Which files are scanned](../vite#which-files-are-scanned)).

## API

The middleware (`createInspectorApi(ctx, store)`) serves, under `/__teacss_api`:

| Route | Returns |
| --- | --- |
| `GET /` | `ProjectInfo` — version, root, module list, config summary |
| `GET /overview` | `OverviewInfo` — full CSS, layers, matched utilities, gzip size |
| `GET /module?id=` | `ModuleInfo` — that module's source, matched utilities, CSS |
| `GET /repl?token=&safelist=` | `ReplResult` — CSS generated from arbitrary input |

## How it's built

Two independent builds: the node middleware/plugin via `tsdown` → `dist/index.js`,
and the React client via `vite build` → `dist/client` (served statically by the
middleware). No engine changes — it reads `generator.generate(..., { extendedInfo })`,
`ctx.modules`, and `applyExtractors` from the existing context.
