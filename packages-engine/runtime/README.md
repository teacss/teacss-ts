# @teacss/runtime

**Shared runtime for TeaCSS build integrations.**

This package creates generator contexts, loads CSS-entry configuration, tracks
source modules, and runs source transformers. It keeps build-pipeline concerns
out of `@teacss/core` and preset packages.

Use `applyTransformerPipeline` for the standard `pre` → `default` → `post`
sequence; `applyTransformers` remains available when an integration needs one
phase explicitly. Stateful transformers can implement `onModuleRemoved(id, ctx)`
to release module-owned registrations when a build integration deletes a source
module.

`onReload` and `onInvalidate` subscriptions return a disposer. Integrations that
own shorter-lived contexts should call it when that context is released.

It is used by the CLI, Vite, PostCSS, language-service, and related tooling.

## Status

Internal pre-1.0 package. Prefer public integrations unless you are extending the
TeaCSS pipeline.
