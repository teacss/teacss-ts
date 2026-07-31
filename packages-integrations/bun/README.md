# @teacss/bun

**Bun build plugin for TeaCSS.**

## Purpose

The plugin emits `virtual:teacss.css`, resolves CSS-entry configuration, and
transforms TeaCSS CSS directives.

Use this package when an application or build tool runs through `Bun.build`,
including programmatic watch builds. It owns Bun's plugin and watcher
lifecycles; use `@teacss/cli` for standalone CSS output, or the matching
framework integration when another build system owns the module graph.

Install the owning Bun adapter beside the `teacss` runtime:

```sh
bun add teacss
bun add -d @teacss/bun
```

## Usage

```ts
import { pluginTeacss } from "@teacss/bun";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});
```

`pluginTeacss()` is the one-shot `Bun.build` integration. Bun 1.3 does not
expose watch-dependency registration or invalidation through its JavaScript
plugin API. For a programmatic watch build, use `watchTeacssBuild`; it watches
the Bun module graph together with the CSS entry, resolved config dependencies,
and positive `@source` roots:

```ts
import { watchTeacssBuild } from "@teacss/bun";

const session = await watchTeacssBuild(
  {
    entrypoints: ["./src/index.ts"],
    outdir: "./dist",
  },
  {
    configOrPath: "./index.css",
    onError: (error) => console.error(error),
  },
);

await session.dispose();
```

The session exposes the latest successful `result`, background `error`, and
successful-build `version`. An initial build or config failure still returns an
active session: `result` is `undefined`, `version` is `0`, and `error` contains
the failure until a watched change succeeds. With `throw: false`, an
unsuccessful Bun result likewise calls only `onError` and does not replace the
last successful result, version, or module inputs.

A successful config reload replaces stale watch roots; a failed reload keeps
the last successful configuration active while watching the failed attempt's
dependencies for recovery. Callback failures are logged without changing build
state. Known watch roots are installed before each build, newly discovered
module roots receive a stabilizing rebuild, and failed native watchers are
replaced on the next attempt. Writes outside the tracked config, source, module,
and entry inputs do not force stabilization. Concurrent `dispose()` calls share
one completion and wait for all in-flight builds and callbacks. A callback may
also `await session.dispose()` to stop its own session; that reentrant call
cannot wait for the invoking callback itself, while disposal started outside a
callback still waits for the callback to finish.

`Bun.build` added JavaScript metafile support in Bun 1.3.6. On older supported
Bun versions, the helper omits that option and continues watching entry,
TeaCSS config, and `@source` roots, but it cannot discover additional
module-graph inputs outside those roots.

```ts
import "virtual:teacss.css";
```

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Default source discovery skips dependency and common build-output directories.
Explicit `@source` globs remain authoritative and can include those directories.

## Status

Pre-1.0. `@teacss/bun` is the owning Bun adapter. Applications import it
directly from `@teacss/bun`. Source transformers such as `:css:` compile-class
are not run here.
