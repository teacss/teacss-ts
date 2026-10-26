# @teacss/bun

Bun Build integration for TeaCSS.

```sh
bun add --dev @teacss/bun@ts @teacss/preset-standard@ts
```

```ts
import { pluginTeacss } from "@teacss/bun";

await Bun.build({
  entrypoints: ["./src/index.ts"],
  outdir: "./dist",
  plugins: [pluginTeacss()],
});
```

Import `virtual:teacss.css` from the application. `pluginTeacss()` is for a
one-shot build because Bun's plugin API does not expose watch invalidation.

For programmatic watch builds, use `watchTeacssBuild`:

```ts
import { watchTeacssBuild } from "@teacss/bun";

const session = await watchTeacssBuild(
  { entrypoints: ["./src/index.ts"], outdir: "./dist" },
  {
    configOrPath: "./index.css",
    onError: (error) => console.error(error),
  },
);

await session.dispose();
```

The session exposes the latest successful `result`, current `error`, and
successful-build `version`. Failed rebuilds preserve the last valid result and
continue watching configuration, module, entry, and positive `@source` roots.
`dispose()` waits for active work and is safe to call more than once.

Bun versions before 1.3.6 cannot expose extra module-graph inputs through a
metafile, so watch coverage is limited to entries, TeaCSS configuration, and
`@source` roots.

Pre-1.0. Source compile-class transformers are not run by this adapter.

Watch sessions update source-scanned shortcuts and safelists through file and
source-root creation, removal, and recreation, including external absolute
sources. Changes during configuration loading or a build cause another build
before the session settles.

Glob-matched CSS file symlinks observe their physical file targets through
filtered shallow parent watches, including recovery after a failed member read.
A bounded declaration check every 500 ms also recovers changes omitted by native
callbacks; unchanged declarations do not reload configuration or rebuild.
Nested source directory symlinks observe physical target changes, including empty
targets and target deletion or recreation. Missing routes use shallow parent
observation. Failed reads retain the last accepted configuration. An initial
failed declaration read also keeps its source routes watched, so repairing the
source can produce the first build without touching the entry. If native watch
creation fails with `EACCES`, successful desired watches remain active, including
shallow recovery sentinels. The original error is reported; repeated failure
alone does not keep retrying.
