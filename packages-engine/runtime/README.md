# @teacss/runtime

Build-pipeline runtime for TeaCSS: context creation (config loading + generator),
content extraction, source transformers, and output layering. Used by the
integrations (`@teacss/cli`, `@teacss/vite`, `@teacss/postcss`,
`@teacss/language-service`).

Holds the heavier build-pipeline concerns (config loading, file watching) so
they stay out of the lighter engine and preset packages.
