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

Install TeaCSS, Vite, and the Vite adapter:

```sh
npm install teacss
npm install --save-dev vite @teacss/vite
```

Create a CSS entry:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Register the adapter and import the generated stylesheet:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

export default defineConfig({ plugins: [pluginTeacss()] });

// src/main.ts
import "virtual:teacss.css";
```

Use the equivalent install command for pnpm, Yarn, or Bun. For other build
systems, see [Setup](skills/teacss/references/setup.md) and
[Build integrations](skills/teacss/references/integrations.md).

## Syntax

- Use `property:value`: `p:4`, not `p-4`.
- Put conditions last: `p:4@hover`, not `hover:p:4`.
- Put `!` after the value: `p:4!`.
- Use `$name` for CSS variables: `gap:$space`.
- Treat values as prefix-specific; unsupported tokens emit no CSS.

See the [syntax](skills/teacss/references/syntax.md),
[conditions](skills/teacss/references/conditions.md), and
[Standard preset](skills/teacss/references/standard.md) references for the full
language contract.

## Optional presets

| Preset      | Purpose                                                     |
| ----------- | ----------------------------------------------------------- |
| `standard`  | Core utility vocabulary, theme, conditions, and preflight.  |
| `official`  | Official structural components such as `card` and `hstack`. |
| `icons`     | Icon utilities backed by bundled or configured collections. |

Enable only what the project uses:

```css
@preset "standard";
@preset "official";
```

Official does not enable Standard automatically.
Design color, size, focus and motion tokens are enabled with Official; Standard
supplies their base palette/scales. Applications can override the defaults.
See [Presets](skills/teacss/references/presets.md) for package imports and options.
It also provides native focus rings, standalone disclosure fragments and
opt-in four-edge input shells, nested trees and customizable native selects;
applications retain colors and interaction. Avatar has explicit image parts and
an optional outer-ring group mode without changing its default border groups.
Repeated-component collections use `avatar-group`, `stat-group`, `kbd-group`,
`tab-group` and `step-group`.
Toolbar provides horizontal/vertical grouping and owned separators, without a
JavaScript keyboard model.
`sheet-motion` also works independently of Sheet layout; `sheet--safe-area`
opts into four-edge device-safe padding.
Dropdown panels support opt-in native Popover and runtime `[hidden]` modes.
`icon-crossfade` supplies independent motion-safe icon transitions.
`reset-fieldset` removes native group box spacing without changing form semantics.
Its `prose`, `prose-hans`, and `prose-hant` classes cover long-form semantic
content and Chinese typography. The separate Articles preset has been retired;
see [Articles to Prose](docs/knowledge/articles-to-prose-migration.md).

Standard includes a default element reset for headings, links, lists, media,
tables, and control typography. See [Preflight](skills/teacss/references/standard.md#preflight)
for its coverage and how to author presentation on top of it.

## Runtime classes

The `teacss` package exports `cn` for conflict-aware class merging and `recipe`
for typed component variants:

```ts
import { cn, recipe } from "teacss";

cn("p:2 d:flex", "p:4"); // "d:flex p:4"

const badge = recipe({
  className: "d:inline-flex p:2",
  variants: { tone: { accent: "bg-color:blue-500 text-color:white" } },
});
```

See [Runtime classes](skills/teacss/references/classes.md) for recipes,
multi-element components, extension, and custom mergers.

## Documentation

- [TeaCSS Skill](skills/teacss/SKILL.md): agent entry point and reference map.
- [Current v0 contract](docs/proposals/v00-teacss.md): implemented architecture
  and behavior.
- [Guides](docs/guides/index.md): repository and release workflows.
- [Knowledge](docs/knowledge/index.md): release notes and migrations.
- Package READMEs: package-specific APIs, exports, and examples.

## Workspace

| Directory                | Responsibility                                                    |
| ------------------------ | ----------------------------------------------------------------- |
| `packages-engine/`       | Parser, generator, configuration, runtime, and class composition. |
| `packages-presets/`      | Standard, Official, and Icons vocabularies.                        |
| `packages-integrations/` | Build adapters, CLI, editor tooling, and the application package. |
| `examples/`              | Runnable integration examples.                                    |
| `stories/`               | Storybook learning and reference pages.                           |
| `skills/`                | Self-contained guidance published for AI agents.                  |

Contributors should read [AGENTS.md](AGENTS.md). Run `bun install` to install the
workspace and `bun run verify` before submitting changes.

TeaCSS is pre-1.0 and may change before its first stable release.

## License

[MIT](LICENSE)
