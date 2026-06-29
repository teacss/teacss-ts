# @teacss/inspector

**Development inspector for TeaCSS Vite projects.**

The inspector mounts a small UI at `/__teacss` and exposes project, module, and
REPL data from the live TeaCSS generator context.

## Usage

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";
import teacssInspector from "@teacss/inspector";

export default defineConfig({
  plugins: [pluginTeacss(), teacssInspector()],
});
```

Start Vite and open `http://localhost:5173/__teacss/`.

## Status

Pre-1.0. The inspector reflects modules loaded by the current dev server.
