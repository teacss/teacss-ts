# @teacss/runtime

Shared build-pipeline runtime for TeaCSS integrations. It creates generator
contexts, loads configuration through `@teacss/config`, tracks source modules,
and runs source transformers.

This package keeps heavier build concerns out of `@teacss/core` and preset
packages. It is used by the CLI, Vite, PostCSS, language-service, and related
tooling.
