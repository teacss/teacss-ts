# TeaCSS

**An LLM-friendly atomic CSS toolkit.**

Readable utilities for humans. Predictable syntax for AI agents.

TeaCSS is an atomic CSS toolkit designed around a simple idea: utility classes should read like CSS declarations. Its primary audience is large language models, so every language and design tradeoff is judged first by whether a model can reliably predict the output. Instead of compressing meaning into short aliases, TeaCSS uses an explicit `property:value` syntax that remains easy for developers to read and easy for AI agents to generate, validate, and reason about. Predictability takes precedence over brevity.

## Philosophy

TeaCSS keeps three principles in view:

* **Predictability over brevity.** A model should be able to infer the emitted CSS from the source token.
* **Clarity over cleverness.** Classes should be readable first, compact only when that does not hide intent.
* **One model over exceptions.** State, responsive behavior, relations, and arbitrary selectors all use the same trailing `@` condition axis. Write `p:4@hover`, never `hover:p:4`.

## Quick Start

Install the application package plus the adapter and host tool used by the
project. For Vite, use the commands for your package manager:

| Package manager | Install command |
| --- | --- |
| npm | `npm install teacss && npm install --save-dev @teacss/vite vite` |
| pnpm | `pnpm add teacss && pnpm add --save-dev @teacss/vite vite` |
| Yarn | `yarn add teacss && yarn add --dev @teacss/vite vite` |
| Bun | `bun add teacss && bun add --dev @teacss/vite vite` |

Create a CSS entry:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Register the adapter and import the generated stylesheet once:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { pluginTeacss } from "@teacss/vite";

export default defineConfig({
  plugins: [pluginTeacss()],
});

// src/main.ts
import "virtual:teacss.css";
```

See the [setup](skills/teacss/references/setup.md) and
[integration](skills/teacss/references/integrations.md) references for the
complete workflow and other supported build systems.

## Release Information

- [Preset shortcuts migration](docs/knowledge/preset-shortcuts-migration.md)
  upgrades the structural catalogue from the CSS-import package
  `@teacss/shortcuts` to the explicit `@teacss/preset-shortcuts` preset.
- [Standard shortcut removal](docs/knowledge/preset-standard-shortcut-removal.md)
  moves all reusable compositions out of `@teacss/preset-standard` and into
  application-owned `@shortcut` declarations or programmatic configuration.
- [CLI explicit preset migration](docs/knowledge/cli-explicit-preset-migration.md)
  removes the CLI-only Standard fallback and documents `--preset standard` for
  standalone commands without a CSS entry.
- [Recipe class-field migration](docs/knowledge/recipe-class-fields-migration.md)
  moves top-level recipe bases from `styles` to `className`, moves compound
  broadcast selectors from `parts` to `classKeys`, and updates the reserved
  variant names.
- [Radius utility prefix migration](docs/knowledge/radius-prefix-migration.md)
  maps the former long-form class family to the canonical `rd*` prefixes while
  preserving theme and native CSS radius names.
- [Build integration import migration](docs/knowledge/build-integration-import-migration.md)
  maps the retired `teacss/*` adapter facades to their direct `@teacss/*`
  package imports.
- [TeaCSS 0.3.0 release notes and migration](docs/knowledge/v03-release-and-migration.md)
  describe the new runtime, package, configuration, integration, and utility
  contracts for users of the previous npm lines.
- Maintainers recovering an interrupted multi-package publish should follow
  the [partial npm release runbook](docs/guides/npm-release-recovery.md).

## Repository Map

```txt
.
├── AGENTS.md
├── README.md
├── docs/
│   ├── knowledge/
│   │   └── index.md
│   ├── memory/
│   │   └── index.md
│   ├── proposals/             # single v0 current-state record
│   │   ├── index.md
│   │   └── v00-teacss.md
│   ├── specs/
│   │   └── index.md
│   └── guides/
│       └── index.md
├── skills/
│   ├── llms.md
│   └── teacss/
│       └── SKILL.md
├── packages-engine/
│   ├── core/                 # @teacss/core
│   ├── config/               # @teacss/config
│   ├── runtime/              # @teacss/runtime
│   ├── classes/              # @teacss/classes
│   ├── autocomplete/         # @teacss/autocomplete
│   └── rule-helpers/         # @teacss/rule-helpers
├── packages-presets/
│   ├── preset-standard/      # @teacss/preset-standard
│   ├── preset-articles/      # @teacss/preset-articles
│   ├── preset-icons/         # @teacss/preset-icons
│   └── preset-shortcuts/     # @teacss/preset-shortcuts
├── packages-integrations/
│   ├── teacss/               # teacss
│   ├── bun/                  # @teacss/bun
│   ├── cli/                  # @teacss/cli
│   ├── postcss/              # @teacss/postcss
│   ├── vite/                 # @teacss/vite
│   ├── astro/                # @teacss/astro
│   ├── rsbuild/              # @teacss/rsbuild
│   ├── storybooks/           # @teacss/storybooks (private)
│   ├── directives/           # @teacss/directives
│   ├── inspector/            # @teacss/inspector
│   ├── language-service/     # @teacss/language-service
│   ├── language-server/      # @teacss/language-server
│   └── vscode/               # @teacss/vscode
├── examples/
│   ├── astro-basic/
│   ├── astro-tailwind/
│   ├── bun-build/
│   ├── cli-standalone/
│   ├── react-rsbuild/
│   ├── react-tailwind/
│   └── react-vite/
├── stories/
│   ├── articles/
│   ├── concepts/
│   ├── icons/
│   ├── shortcuts/
│   └── standard/
└── scripts/
```

Advanced integration authors can reuse adapter-neutral directive behavior from
`@teacss/directives/core` and Node source aggregation from
`@teacss/runtime/source-generation`. Applications import the matching
`@teacss/*` build adapter directly after installing it with its host tool.

The root `teacss` entry also re-exports Standard preset constant tables such as
`breakpointKeywords` and `primaryColors`. They mirror
`@teacss/preset-standard/constants`; there is no separate `teacss/constants`
subpath.

## Runtime Recipes

In TeaCSS, a recipe means the typed runtime class composition created by
`recipe`. Core rules, preset rules, and multi-declaration utilities are
not recipes.

The application entry exports `recipe`, pre-bound to its exact official `cn`:

```ts
import { recipe, type ClassProp, type VariantProps } from "teacss";

const badge = recipe({
  className: "d:inline-flex align-items:center p:2",
  variants: {
    tone: {
      neutral: "bg-color:gray-100 text-color:gray-900",
      accent: "bg-color:blue-500 text-color:white",
    },
    disabled: {
      true: "opacity:50 pointer-events:none",
    },
  },
  defaultVariants: {
    tone: "neutral",
    disabled: false,
  },
  compoundVariants: [
    {
      tone: "accent",
      disabled: true,
      className: "font-weight:700",
    },
  ],
});

badge({
  tone: "accent",
  className: "p:4",
}); // string

type BadgeProps = VariantProps<typeof badge> & ClassProp;
```

A primitive-string top-level `className` defines a single-element recipe that
returns the merged string. An object defines named elements whose call returns
one resolver per class, and `extend` derives a child from a parent created by
the same reciper. The complete contract — multi-element form, compound
`classKeys` broadcasting, reserved names, boolean variants, and extension
identity — lives in the
[`@teacss/classes` README](packages-engine/classes/README.md#recipe-composition)
and the published skill's runtime-classes reference.

## Runtime Class Merging

The application package exports a merger composed from the standard and icon
vocabularies:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p-x:8!"); // "p:4 p-x:8!"
```

Merging is shape-driven: parsed token footprints, conditions, and importance
decide the winner. An important token removes a partially overlapping
non-important token only when its footprint fully covers it, so unrelated
declarations survive. Merge does not validate utility values or fall back to an
earlier token when the winner emits no CSS:

```ts
cn("p:4", "p:invalid"); // "p:invalid"
```

Use `@teacss/preset-standard/merge` or `@teacss/preset-icons/merge` for a
preset-local `cn`, and `@teacss/classes` when only low-level class factories or
custom plugin metadata are needed.

## Named Theme Variants

Declare alternate skins in the CSS entry and toggle one class to re-skin a
subtree — no regeneration, zero JavaScript:

```css
@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
@custom theme ocean { --color-brand-500: #0e7490; }
@custom theme ocean dark { --color-brand-500: #22d3ee; }
```

```html
<section class="theme-ocean">
  <button class="bg-color:brand-500">Ocean brand</button>
</section>
```

A variant emits a zero-specificity `:where(.theme-<name>)` variable-override
block after the base and dark-mode variables, so nesting and same-element
combinations resolve predictably. The contract is enforced: a variant may only
override values the base theme declares — an undeclared override registers
nothing and is reported in the build and the editor. Declared names
autocomplete, and in `cn` the `theme-*` classes form one opaque merge family.
See the
[`@teacss/preset-standard` README](packages-presets/preset-standard/README.md#theme-variants)
for the emission contract.

## Application Shortcuts

The standard preset does not own shortcuts. Put reusable product or design-
system compositions in the consuming project so their names and behavior stay
local:

```css
@preset "standard";
@shortcut hstack "d:flex flex-direction:row align-items:center";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Core also accepts programmatic custom shortcuts. See the
[`@teacss/preset-standard` README](packages-presets/preset-standard/README.md#application-shortcuts)
for the ownership boundary.

## Structural Shortcuts

Select the optional structural catalogue explicitly when an application wants
shared semantic classes such as `hstack`, `card`, and `card-header`:

```css
@preset "standard";
@preset "shortcuts";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Shortcuts does not enable Standard implicitly, and unused catalogue classes
emit no CSS. Programmatic consumers import `presetShortcuts` from
`@teacss/preset-shortcuts` or `teacss/preset-shortcuts`; see the
[`@teacss/preset-shortcuts` README](packages-presets/preset-shortcuts/README.md).

## Readable Articles

Select the optional articles preset explicitly and compose the article scope
with normal utilities:

```css
@preset "standard";
@preset "articles";

@teacss;
```

```html
<article
  class="article:base max-inline-size:65ch m-a:auto font-size:3x text-color:$color-foreground"
>
  <h1>Title</h1>
  <p>Readable long-form content.</p>
</article>
```

`article:base` is a fixed semantic-descendant utility: zero-specificity
defaults for supported semantic descendants, no declarations on the article
element itself, and ordinary utilities override it. Use
`data-teacss-article-exclude` to keep an embedded application-UI subtree out of
it. Import the zero-option factory from `@teacss/preset-articles` or
`teacss/preset-articles`; the root `teacss` entry does not re-export it. The
[`@teacss/preset-articles` README](packages-presets/preset-articles/README.md)
documents the covered element set and the Han-script variants.

## Working in This Repository

- Read `AGENTS.md` before making changes; it defines repository rules and the submission workflow.
- `packages-engine/` owns mechanisms, `packages-presets/` owns vocabulary, and `packages-integrations/` owns public tooling surfaces.
- Use `docs/proposals/v00-teacss.md` for the consolidated current state, `docs/specs/` for executable behavior contracts, and `docs/guides/` for operational instructions.
- Keep tests package-local or next to the narrow behavior they verify.
- Keep current behavior in v00 and public docs; keep approved future behavior in an active spec until it is implemented.
- Follow `docs/guides/maintaining.md` for the npm release command and authentication setup.

## Status

TeaCSS is currently pre-1.0 and under active development.

Syntax, configuration, package boundaries, and public APIs may change before the first stable release.

## License

MIT. See [LICENSE](./LICENSE).
