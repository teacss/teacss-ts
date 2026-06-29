# @teacss/inspector

Development inspector for TeaCSS projects using Vite. It mounts a small UI at
`/__teacss` and exposes project, module, and REPL data from the live TeaCSS
generator context.

## Usage

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";
import teacssInspector from "@teacss/inspector";

export default defineConfig({
  plugins: [pluginTeacss(), teacssInspector()],
});
```

Start Vite and open:

```txt
http://localhost:5173/__teacss/
```

## Views

- Overview: total CSS size, layer breakdown, and matched utilities.
- Module: source, matched tokens, and generated CSS for one module.
- REPL: type utilities and inspect generated CSS.

The inspector reflects modules the dev server has loaded. Open the app route you
want to inspect before reading the Overview.

## API

Routes are served under `/__teacss_api`:

| Route | Returns |
| --- | --- |
| `GET /` | Project metadata and module list. |
| `GET /overview` | Full CSS, layers, matches, and gzip size. |
| `GET /module?id=` | Source and generated CSS for one module. |
| `GET /repl?token=&safelist=` | Generated CSS for ad hoc input. |
