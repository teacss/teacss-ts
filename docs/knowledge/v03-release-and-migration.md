# TeaCSS 0.3.0 Release and Migration

> This records the historical 0.3.0 contract. Current adapters use direct
> scoped imports; see [Build Integration Import Migration](build-integration-import-migration.md).
> Applications moving beyond the original recipe API also need
> [Recipe Class-Field Migration](recipe-class-fields-migration.md).

TeaCSS 0.3.0 replaced the 0.2 alpha engine, package layout, configuration, and
utility language. It is not a drop-in update. The release is ESM-only, requires
Node.js 22.12 or newer, and requires Bun 1.1 or newer for Bun Build.

## Main changes

- Utilities use explicit CSS-like forms: `p:4`, `m:-2`, and
  `bg-color:red-500!`.
- Conditions follow the utility: `p:4@md`, `bg-color:red-600@hover`, and
  `content:empty@::before`.
- A CSS entry owns presets, sources, theme values, and CSS insertion.
- Official build, CLI, language-service, and editor packages share one engine.
- The application package exports `cn`, `recipe`, Standard constants, and
  preset subpaths.

Removed entries are `teacss/unocss`, `teacss/stitches`, and
`teacss/colors`. CommonJS `require()` entries are also removed. Use a build
adapter, `cn` or `recipe`, and current Standard constants instead.
`teacss/postcss` changed from the old helper collection to the new generator
plugin.

## CSS entry

There is no `teacss.config.*` file or implicit preset:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

`@source` paths are relative to this file. `@custom` registers supported
theme values. See [Setup](../../skills/teacss/references/setup.md) and
[Integrations](../../skills/teacss/references/integrations.md).

## Migration

1. Move to ESM and update the runtime requirement.
2. Install `teacss@0.3.0` and one matching adapter:

   | Build system | Additional package                 | Historical 0.3.0 import |
   | ------------ | ---------------------------------- | ----------------------- |
   | Vite         | `@teacss/vite`, `vite`             | `teacss/vite`           |
   | Astro        | `@teacss/astro`, `astro`, `vite`   | `teacss/astro`          |
   | Rsbuild      | `@teacss/rsbuild`, `@rsbuild/core` | `teacss/rsbuild`        |
   | Bun Build    | `@teacss/bun`                      | `teacss/bun`            |
   | PostCSS      | `@teacss/postcss`, `postcss`       | `teacss/postcss`        |

   These facade imports were later retired; new code imports the scoped
   package directly.

3. Create the CSS entry, declare every source extension, and select each
   required preset. Vite and Bun applications import `virtual:teacss.css`;
   Astro injects it; Rsbuild and PostCSS process the CSS entry.
4. Convert utilities in small groups. Put negatives and `!` on the value side
   and all conditions after the utility. Do not use `hover:p:4`.
5. Use `cn` for conflict-aware joining and `recipe` for variants. The
   original 0.3.0 recipe fields changed in the next patch; follow the linked
   migration when upgrading.
6. Remove old UnoCSS, Stitches, and TeaCSS helpers only after no source imports
   them.

For standalone generation:

```sh
bun add -d @teacss/cli@0.3.0
bun run teacss "src/**/*.{ts,tsx,html}" -o tea.css
```

## Verify and roll back

Confirm a clean install, development server, and production build. Check source
coverage, generated CSS, suffix conditions, arbitrary selectors, and retired
imports.

Keep package, configuration, and class changes in one reversible branch.
Rolling back requires restoring them together and pinning the previous package
line.
