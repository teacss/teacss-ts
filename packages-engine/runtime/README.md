# @teacss/runtime

Build-pipeline runtime for TeaCSS: context creation (config loading + generator),
content extraction, source transformers, and output layering. Used by the
integrations (`@teacss/cli`, `@teacss/vite`, `@teacss/postcss`,
`@teacss/language-service`).

Split out of `@teacss/shared` so the light value/string utilities there are not
weighed down by the heavier config-loading and file-watching dependencies.
