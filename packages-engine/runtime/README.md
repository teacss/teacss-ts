# @teacss/runtime

Build-pipeline runtime for TeaCSS: context creation (config loading + generator)
and source transformers. Used by the integrations (`@teacss/cli`, `@teacss/vite`,
`@teacss/postcss`, `@teacss/language-service`).

Holds the heavier build-pipeline concerns (config loading via `@teacss/config`)
so they stay out of the lighter engine and preset packages.
