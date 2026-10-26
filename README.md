# TeaCSS

TeaCSS is an atomic CSS toolkit built for predictable code generation. Utilities
read like CSS declarations, so developers and AI agents can infer their output:

```txt
p:4
bg-color:red-500@hover
d:flex@md
```

TeaCSS favors explicit syntax over short aliases. Conditions always follow the
utility, and the same model covers states, responsive rules, selectors, and
at-rules.

## Quick start

This repository publishes the TypeScript build of TeaCSS: the libraries, the
`@teacss/vite-ts` Vite integration and `@teacss/cli` (`teacss-cli`). The Rust build, with the plain integration names, the `teacss` command and
the VS Code extension, comes from [teacss-rs](https://github.com/teacss/teacss-rs).
Install the Vite integration with the preset packages the CSS entry below names:

```sh
npm install --save-dev vite @teacss/vite-ts @teacss/preset-standard @teacss/preset-icons @teacss/preset-official
```

Create a CSS entry:

```css
@presets "standard,icons,official";
@source "./src/**/*.{js,jsx,ts,tsx,html}";
@teacss;
```

Register the adapter and import the generated stylesheet:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite-ts";

export default defineConfig({ plugins: [pluginTeacss()] });

// src/main.ts
// @teacss-include
import "virtual:teacss.css";
```

Use the equivalent install command for pnpm, Yarn, or Bun. For other build
systems, see [Setup](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/setup.md) and
[Build integrations](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/integrations.md).

In Vite, mark each plain `.js` or `.ts` module containing utility strings with
`// @teacss-include`; source globs do not override the pipeline filter.

## Syntax

- Use `property:value`: `p:4`, not `p-4`.
- Put conditions last: `p:4@hover`, not `hover:p:4`.
- Put `!` after the value: `p:4!`.
- Use `$name` for CSS variables: `gap:$space`.
- Treat values as prefix-specific; unsupported tokens emit no CSS.

See the [syntax](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/syntax.md),
[conditions](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/conditions.md), and
[Standard preset](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/standard.md) references for the full
language contract.

## Presets

| Preset      | Purpose                                                     |
| ----------- | ----------------------------------------------------------- |
| `standard`  | Core utility vocabulary, theme, conditions, and preflight.  |
| `official`  | Structural components and decorative background patterns. |
| `icons`     | Icon utilities backed by bundled or configured collections. |

The recommended starting set includes all three. Remove any the project does not use:

```css
@presets "standard,icons,official";
```

Official does not enable Standard automatically.
Official adds structural components, materials, typography roles and button variants.
Materials and variants use role steps; Standard supplies the seven role palettes
and non-color scales. See [Presets](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/presets.md)
for components, imports, and options.

Version 0.6.7 adds twelve opt-in `bg-pattern-*` classes, such as
`bg-pattern-graph-paper` and `bg-pattern-dot-grid`. They paint transparent images;
applications supply the surface and the optional primary/neutral ink colors.
See [background patterns](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/presets.md#background-patterns)
for geometry and overrides.

Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.

Standard provides seven roles on Radix's 12-step layout: primary (ink), neutral (gray), focused
(follows neutral), success (jade), warning (amber), failure (red), and general (blue). Declare selectable
palettes with `@primary "red,blue";`, then select `data-css-primary="red"` on html.
The six lists enable choices; focus is bound once by the site with
`@custom focused "primary";` (default: neutral). `@focused` lists are removed.
The built-in `ink` palette combines gray surfaces with near-black light-mode
and near-white dark-mode emphasis; default roles need no candidate lists.
`data-css-appearance="dark"` also belongs on html; descendants inherit global colors.
Override `--spacing` (default `0.25rem`) on html, such as `$spacing:0.125rem@sm`, to change default distances; browser zoom and the root font size scale everything.
Use numbered roles directly, such as `bg-color:primary-800 text-color:primary-000`;
`000` is the text on `800`/`850` solids for every palette and mode.
Data categories, measurements and directions use a site dictionary such as
`@custom office "indigo";` and `bg-color:office-900`. State colors require an
action or judgement and visible words. Share meanings, numbers and series order
across workbench, analysis and report; report follows the same mode/font and
uses direct chart labels without primary controls or compact density.
See [report patterns](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/patterns.md#report) and [role configuration](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/setup.md#global-role-palettes-and-color-scheme).

Standard bundles Geist Sans and Geist Mono with Latin and Latin Extended subsets.
Official uses `label-Nx`, `prose-Nx` and `heading-Nx`, including `-mono` variants.
Select `data-css-surface="hairline"` or `"layered"` on html for the global panel
style. See [materials and buttons](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/presets.md#materials).

Standard includes a default element reset for headings, links, lists, media,
tables, and control typography. See [Preflight](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/references/standard.md#preflight)
for its coverage and how to author presentation on top of it.

## Runtime classes

`@teacss/classes` (`cn`, `recipe`) is maintained in
[teacss-rs](https://github.com/teacss/teacss-rs/tree/master/packages/classes); install it as an application dependency when components need
conflict-aware class merging or typed variants. Its usage reference lives there.

## Documentation

- [TeaCSS Skill](https://github.com/teacss/teacss-rs/blob/master/skills/teacss/SKILL.md): agent entry point and reference map.
- [Current v0 contract](https://github.com/teacss/teacss-rs/blob/master/notes/proposals/v12-teacss.md): implemented architecture
  and behavior.
- [Upgrade from 0.5.2 to 0.6.9](https://github.com/teacss/teacss-rs/blob/master/notes/guides/upgrading-to-0-6.md): dependencies, Classes, configuration, colors, and verification.
- [Upgrade from 0.6.9 to 0.7.2](https://github.com/teacss/teacss-rs/blob/master/notes/guides/upgrading-to-0-7.md): alignment shorthands, `logo` icons, the Yiplex `lime`, the data-dense color and layout profiles, and the removal of `--scaling`.
- [Upgrade to 0.10.x](https://github.com/teacss/teacss-rs/blob/master/notes/guides/upgrading-to-0-10.md): `@teacss/vite-ts`, `teacss-cli`, the removed packages and `engine` option.
- [Upgrade to 0.8.x](https://github.com/teacss/teacss-rs/blob/master/notes/guides/upgrading-to-0-8.md): state looks, density context, dense tables, radius rules, `@custom` color aliases and the site-bound focus color in 0.8.0; the Astro `pluginTeacss` rename and the removed exports in 0.8.2; Geist fonts, typography roles, materials and buttons in 0.8.5.
- [Guides](notes/guides/index.md): repository and release workflows.
- [Design knowledge](https://github.com/teacss/teacss-rs/blob/master/notes/knowledge/index.md): reusable findings for future design.
- Package READMEs: package-specific APIs, exports, and examples.

## Workspace

| Directory                | Responsibility                                                    |
| ------------------------ | ----------------------------------------------------------------- |
| `packages-engine/`       | Parser, generator, configuration, runtime, and class composition. |
| `packages-presets/`      | Standard, Official, and Icons vocabularies.                        |
| `packages-integrations/` | Build adapters, CLI, editor tooling, and the development tool package. |
| `examples/`              | Runnable integration examples.                                    |
| `stories/`               | Storybook learning and reference pages.                           |

Contributors should read [AGENTS.md](AGENTS.md). Run `bun install` to install the
workspace and `bun run verify` before submitting changes.

TeaCSS is pre-1.0 and may change before its first stable release.

## License

[MIT](LICENSE)
