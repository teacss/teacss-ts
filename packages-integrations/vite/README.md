# @teacss/vite

Vite plugin for TeaCSS.

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

```ts
import "virtual:teacss.css";
```

```css
@presets "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

The plugin scans Vite modules, transforms TeaCSS directives, provides stylesheet
HMR, and emits final CSS assets. Production waits for transformed modules,
passes generated rules through Vite's CSS transform and minifier, and includes
the final CSS digest in dependent chunk hashes. Fixed asset names stay fixed.
Generated utility CSS has no build sourcemap.

Astro projects should use `@teacss/astro`. Add `@teacss/inspector` only for
development inspection.

Pre-1.0. Install this adapter and `teacss` as development dependencies.

Development and production watch builds track source-scanned CSS declarations,
including new files, deleted files, recreated files, and initially missing external
absolute `@source` roots. This updates shortcuts and safelists; utility extraction
still follows Vite's loaded module graph and pipeline filters.
A bounded declaration check every 500 ms also recovers changes omitted by native
callbacks; unchanged declarations do not reload configuration or rebuild.

Glob-matched CSS file symlinks observe their physical file targets through
filtered shallow parent watches, including recovery after a failed member read.
Nested source directory symlinks observe physical target changes, including empty
targets and target deletion or recreation. Missing routes use shallow parent
observation. Failed reads retain the last accepted configuration.
