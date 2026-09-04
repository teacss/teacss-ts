# @teacss/config

**CSS-entry configuration for TeaCSS.**

## Purpose

TeaCSS does not use `teacss.config.*`. Configuration is resolved from the CSS
entry: `package.json` `teacss.entry`, then `index.css`, then `src/index.css`.
Only existing regular files qualify as entry candidates.

`@teacss/config` provides that discovery, directive parsing, preset resolution,
and recovery behavior to build and editor integrations. It does not scan
application modules, generate CSS, or own a build tool's watch lifecycle; those
consumers use its resolved config and source-dependency list.

## Usage

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #58a6ff; }
@teacss;
```

The official preset roots have short names: `@preset "standard";`,
`@preset "articles";`, `@preset "icons";`, and `@preset "shortcuts";`. They
resolve from either the application-facing `teacss` package or the matching
scoped preset package. The shortcuts short name maps to
`@teacss/preset-shortcuts`; it does not enable Standard implicitly. Explicit
package and local-file specifiers remain supported.

```ts
import { createRecoveryConfigLoader } from "@teacss/config";

const loadConfig = createRecoveryConfigLoader();
const { config, sources } = await loadConfig(process.cwd());
```

Integrations that watch discovery roots can import the frozen
`entryDiscoveryFiles` list. Its relative paths are ordered like entry
resolution, including `package.json` because its `teacss.entry` field can
change the selected CSS entry.

`sources` contains the CSS entry and the static same-package module graph behind
local relative or absolute `@preset` declarations, including ESM, TypeScript,
CommonJS, and JSON dependencies. Bare and external package dependency trees are
intentionally excluded. When no `package.json` exists, the local graph is
conservatively bounded to the preset entry directory. Integrations use this list
for watch invalidation and dependency messages. Local modules are evaluated
through Jiti with persistent filesystem and module caching disabled, so edits to
the preset entry or its tracked dependencies take effect on the next load in
Node and Bun. The lower-level `resolveEntryConfig` API exposes the same graph in
its `sources` result field.

To avoid repeating the same Jiti transform in fresh CLI or build processes,
local presets use a content-addressed transform cache under the nearest
`node_modules/.cache/teacss/preset-transform` directory. The cache stores only
transformed code and syntax-policy facts; preset modules and their dependencies
are still evaluated on every config load. Source bytes, transform mode, TeaCSS
and transformer implementation bytes, and the relevant runtime version all
participate in cache identity. Missing, untrusted, corrupt, or inaccessible
cache data is ignored without changing config behavior. The 256 final slots are
limited to 512 KiB each, for a steady-state maximum of 128 MiB. During one
config resolution, cache hits and successful writes are protected from
replacement so a full cache converges to the current preset graph without
rewriting warm hits. If one resolution needs more than 256 identities, excess
entries simply remain uncached. Set
`TEACSS_PRESET_TRANSFORM_CACHE=false` to disable this optimization, including
when measuring uncached transform performance.

Local preset entries may use top-level `await`. Transitive modules must remain
synchronous, and every local dependency must use static `import` / `export` or a
top-level literal CommonJS `require`. A literal `require` inside a function, a
non-literal `require`, and `require` combined with top-level `await` are rejected,
as is dynamic `import()`, because those forms cannot be represented as a
complete, concurrency-safe watch graph.

The recovery loader keeps the last valid config while files are temporarily
invalid during watch mode. Recovery state is isolated by resolved config path
or inline-config object identity. Superseded concurrent requests cannot replace
that state or report stale failures. If a local preset or static transitive
dependency is temporarily missing, its intended path remains in `sources` so
creating the file can trigger recovery. For an extensionless static dependency
specifier, the supported exact, extension, and directory-index candidates are
retained, so creating a file such as `missing.ts` also triggers recovery.
Consumers that resolve current in-memory CSS through `resolveEntryConfig` can
use `getConfigSourcesFromError(error)` to retain the same bounded missing-file
candidates while keeping their own last-valid config snapshot. When that CSS
has a filesystem identity, pass its filename as the third argument so an
imported file that points back to the root entry is deduplicated as part of the
same cycle.

`parseEntry`, `scanTopLevelAtRules`, `scanCustomBlocks`, and `diagnoseCustom`
expose the same structural CSS-entry parsing used by build and editor
integrations. The scanners ignore directive-like text in comments, strings, and
nested CSS.

## Status

Pre-1.0. Keep config behavior aligned across build tools, the CLI, and editor
tooling.
