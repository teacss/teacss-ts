# @teacss/runtime

**Shared runtime for TeaCSS build integrations.**

## Purpose

This package creates generator contexts, loads CSS-entry configuration, tracks
source modules, and runs source transformers. It keeps build-pipeline concerns
out of `@teacss/core` and preset packages.

CLI, build-tool, and editor integrations use it as the shared stateful
orchestration layer around `@teacss/config` and `@teacss/core`. It does not
define utility vocabulary or provide application-facing class composition, and
applications should normally use a concrete TeaCSS integration instead.

Use `applyTransformerPipeline` for the standard `pre` → `default` → `post`
sequence; `applyTransformers` remains available when an integration needs one
phase explicitly. Stateful transformers can implement `onModuleRemoved(id, ctx)`
to release module-owned registrations when a build integration deletes a source
module.

Configuration reloads are transactional. The runtime resolves a candidate
configuration, replays tracked sources through its transformers and extractors,
and settles staged tasks before switching the live configuration, modules, and
tokens together. A failed candidate leaves the last successful runtime state
active. The configuration source list still follows the latest resolved attempt
so build integrations can watch candidate dependencies and recover from a later
file change, including when the initial attempt rejects because a dependency is
missing. For an explicit CSS entry, `content.pipeline` globs resolve from the
entry's directory. Module ids are matched after their complete query or hash
suffix is removed. Once the new snapshot commits, lifecycle observers and
cleanup hooks are isolated and reported as diagnostics rather than turning the
successful reload into a rollback-style rejection. `ctx.modules` contains only
currently included modules; the runtime
can retain an original source or last extracted content internally so a later
filter expansion can reactivate them without replaying transformed content as
source.
The read-only `getModuleOutput(ctx, id)` helper is a build-integration API.
Unlike active-only `ctx.modules`, it can expose the latest successful
full-pipeline output from an `idFilter` transformer even when global content
filtering excludes that module. Failed transforms and failed configuration
replays retain the last successful output; deleting the module clears it.

Transforms for the same module may overlap. Full pipelines, and explicit calls
within the same phase, reconcile to the latest source and transformer context,
so a superseded call resolves with the latest transformed output instead of
publishing stale state. Stateful transformers should therefore key state by the
passed `ctx` (or its `ctx.generator`) rather than a global module-ID-only store:
staging and completed configuration generations use isolated contexts.
`onModuleRemoved` must be idempotent because deletion, reload, and late transform
reconciliation can call cleanup more than once before replaying the current
source.

`onReload` and `onInvalidate` subscriptions return a disposer. Integrations that
own shorter-lived contexts should call it when that context is released.

It is used by the CLI, Vite, PostCSS, language-service, and related tooling.

## Source generation

Node-based integrations can use the public source-generation subpath to share
TeaCSS's file reading, extraction, and token aggregation behavior:

```ts
import {
  DEFAULT_SOURCE_IGNORE,
  generateSources,
  readSourceFile,
} from "@teacss/runtime/source-generation";
```

`readSourceFile` treats a missing file as empty content, while other file-system
errors are preserved. `generateSources` applies configured extractors when file
paths are present and otherwise generates directly from the provided source
content.

## Status

Pre-1.0 public API for build integration authors. Prefer a TeaCSS integration
unless you are extending the pipeline.
