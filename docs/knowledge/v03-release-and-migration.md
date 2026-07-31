# TeaCSS 0.3.0 Release Notes and Migration

> This document records the published 0.3.0 contract, including its adapter
> facade subpaths. Current source and later releases use direct scoped adapter
> imports; see the
> [build integration import migration](build-integration-import-migration.md).
> Applications moving from this historical recipe contract to 0.3.1 must also
> follow the
> [recipe class-field migration](recipe-class-fields-migration.md).

TeaCSS 0.3.0 is a new engine, package layout, configuration model, and utility
language. It is not a drop-in update for applications using
`teacss@0.2.0-alpha.14` or `@teacss/postcss@0.1.0`.

Except for the existing `@teacss/postcss` line, the other public
`@teacss/*` packages are introduced to npm as part of the 0.3.0 release.

## Highlights

- CSS-like utilities use the explicit `property:value` form, such as `p:4` and
  `bg-color:red-500`.
- Every condition follows its utility on the same trailing axis:
  `p:4@md`, `bg-color:red-600@hover`, and
  `content:empty@::before`.
- A CSS entry now owns preset selection, source discovery, custom theme values,
  and the generated-CSS insertion point.
- Official Vite, Astro, Rsbuild, Bun Build, PostCSS, CLI, language-service, and
  editor integration packages share one engine.
- The application-facing `teacss` package provides `cn`, the new `recipe`
  runtime composition API, Standard preset constants, and official presets.
  Build-integration subpaths are stable re-exports backed by separately
  installed, opt-in `@teacss/*` peers.
- The release is ESM-only and requires Node.js 22.12.0 or newer. The Bun
  integration additionally requires Bun 1.1.0 or newer.

## Breaking changes

### Package entry points

The former `teacss/unocss`, `teacss/stitches`, and `teacss/colors` entry points
do not exist in 0.3.0:

- Select the matching official build integration instead of
  `teacss/unocss`.
- Use `cn` or `recipe` for runtime class composition instead of
  `teacss/stitches`.
- Import current Standard preset constant tables from `teacss` or
  `@teacss/preset-standard/constants`. Do not assume that names from the old
  `teacss/colors` entry have one-to-one replacements.

`teacss/postcss` remains a valid entry-point name, but it now exposes the
TeaCSS generation plugin described below rather than the old PostCSS helper
collection.

CommonJS `require()` entry points have been removed. Use ESM imports.

### CSS entry configuration

TeaCSS 0.3.0 has no `teacss.config.*` file and no implicit preset. Create
`index.css` or `src/index.css`, or set `package.json#teacss.entry` to an
explicit CSS entry:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

- `@preset` explicitly selects each vocabulary.
- `@source` paths are relative to the CSS entry.
- `@custom` blocks register supported theme values.
- `@teacss;` marks where generated CSS is inserted.

The [setup](../../skills/teacss/references/setup.md) and
[integration](../../skills/teacss/references/integrations.md) references
describe entry discovery and all supported directives in detail.

### Utility syntax

Review application classes against the current language instead of applying a
blind search-and-replace:

```txt
p:4
m:-2
bg-color:red-500!
p:4@md
bg-color:red-600@hover
{p:4;text-color:white}@hover
```

Use colon syntax, put negative values on the value side, place `!` after the
value, and append every condition after the utility. Property-side condition
forms such as `hover:p:4` are unsupported.

## Migration

### 1. Update the runtime

Use Node.js 22.12.0 or newer, convert TeaCSS imports to ESM, and install the new
application package:

```sh
bun add teacss@0.3.0
```

Applications should normally depend on `teacss`. Preset, integration, and
tooling authors should use the narrower package that owns the extension API.

### 2. Choose one build integration

Install the integration and host tooling that match the application, then use
the stable `teacss/*` subpath:

| Build system | Additional installation | Import |
| --- | --- | --- |
| Vite | `bun add -d @teacss/vite@0.3.0 vite` | `teacss/vite` |
| Astro | `bun add -d @teacss/astro@0.3.0 astro vite` | `teacss/astro` |
| Rsbuild | `bun add -d @teacss/rsbuild@0.3.0 @rsbuild/core` | `teacss/rsbuild` |
| Bun Build | `bun add -d @teacss/bun@0.3.0` | `teacss/bun` |
| PostCSS | `bun add -d @teacss/postcss@0.3.0 postcss` | `teacss/postcss` |

For example:

```ts
import { defineConfig } from "vite";
import { pluginTeacss } from "teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});
```

Import `virtual:teacss.css` once from a Vite or Bun application entry. Astro
injects it by default. Rsbuild and PostCSS process the CSS entry directly.
Installing `teacss` alone intentionally does not install any adapter or its
host framework.

If the application generates a standalone stylesheet without a build
integration, install the CLI explicitly:

```sh
bun add -d @teacss/cli@0.3.0
bun run teacss "src/**/*.{ts,tsx,html}" -o tea.css
```

### 3. Move configuration into CSS

Create the CSS entry, add every source extension the application uses, select
each required preset, and import or process the entry as required by the
chosen adapter. Add `@preset "icons";` or `@preset "articles";` only when the
application uses those vocabularies.

### 4. Migrate utility classes

Update classes in small, reviewable groups. After each group, build the
application and inspect representative generated selectors and declarations.
Pay particular attention to conditions, arbitrary values, CSS variables, and
important utilities because their punctuation is part of the language.

### 5. Migrate runtime composition where needed

Use `cn` to join and resolve conflicting classes. Use `recipe` when a component
needs typed variants or multiple named styles:

```ts
import { recipe } from "teacss";

const badge = recipe({
  styles: "d:inline-flex p:2",
  variants: {
    tone: {
      neutral: "bg-color:gray-100 text-color:gray-900",
      accent: "bg-color:blue-500 text-color:white",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});
```

`recipe` is introduced as part of the 0.3 API; there is no compatibility alias
to migrate from in the previously published npm packages.

### 6. Remove old integrations and verify

Remove obsolete UnoCSS, Stitches, and old TeaCSS PostCSS helpers only after no
source or build configuration imports them. Then verify:

- a clean dependency install succeeds;
- the development server and production build both generate TeaCSS;
- each CSS entry discovers all intended source files;
- responsive, state, and arbitrary-selector conditions emit as expected;
- no retired `teacss/*` entry points remain in source or generated
  declarations.

## Rollback

Keep the package update, build configuration, CSS entry, and migrated classes
in one reversible branch or commit series. If the application must return to
the previous npm line, restore those source and configuration changes together
and pin the previous package version. Downgrading only the package while
leaving 0.3 syntax or integration imports in place is not a valid rollback.
