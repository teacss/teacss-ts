# Astro Integration Export Rename

`@teacss/astro` renames its integration factory from `pluginTeacss` to
`teacss` in 0.4.1. Astro integrations are named after the tool they add —
`react()`, `sitemap()`, `tailwind()` — and the former name read as a Vite
plugin in the one place that is not a Vite plugin list.

Change the import and the call in the Astro configuration:

```ts
// before
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
```

```ts
// after
import { teacss } from "@teacss/astro";

export default defineConfig({
  integrations: [teacss()],
});
```

The old name is removed rather than aliased, so a stale import fails at build
time with an unresolved export instead of silently skipping the integration.

Nothing else about the integration changes. `AstroIntegrationConfig`, the
`injectEntry` and `injectExtra` options, the registered Vite plugin, page
injection, and the generated stylesheet all keep their previous behavior.

Only `@teacss/astro` is affected. The Vite, Rsbuild, Bun Build, and PostCSS
adapters keep exporting `pluginTeacss`, because each one is a plugin in a
plugin list and reads correctly there:

```sh
rg 'pluginTeacss' --glob '*astro*'
```

To roll back, restore the former import together with `@teacss/astro@0.4.0`.
Changing only the import while keeping 0.4.1 is not a valid rollback.
