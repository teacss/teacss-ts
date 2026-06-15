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
asset in build. Configuration comes from `teacss.config.ts` or inline options.
