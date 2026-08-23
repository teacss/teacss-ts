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
│   └── preset-icons/         # @teacss/preset-icons
├── packages-integrations/
│   ├── teacss/               # teacss
│   ├── bun/                  # @teacss/bun
│   ├── cli/                  # @teacss/cli
│   ├── postcss/              # @teacss/postcss
│   ├── vite/                 # @teacss/vite
│   ├── astro/                # @teacss/astro
│   ├── rsbuild/              # @teacss/rsbuild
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

function badgeClassName({ className, ...variants }: BadgeProps) {
  return badge({ ...variants, className });
}
```

A primitive-string top-level `className` value defines a single-element recipe.
Its variant choices and compound `className` values are also primitive strings.
Calling it returns the merged string directly and accepts caller `className`.

A non-empty object defines a multi-element recipe:

```ts
const button = recipe({
  className: {
    control: "d:inline-flex align-items:center p:2 p:4@md",
    icon: "inline-size:4x",
  },
  variants: {
    size: {
      small: { control: "p:2", icon: "inline-size:3x" },
      large: { control: "p:4", icon: "inline-size:5x" },
    },
    disabled: {
      true: { control: "opacity:50 pointer-events:none" },
    },
  },
  defaultVariants: {
    size: "small",
    disabled: false,
  },
  compoundVariants: [
    {
      size: "large",
      disabled: true,
      className: {
        control: "font-weight:700",
        icon: "inline-size:6x",
      },
    },
    {
      disabled: true,
      classKeys: ["control", "icon"],
      className: "opacity:80",
    },
  ],
});

const classes = button({ size: "large" });
classes.control({ disabled: true, className: "p:6" });
classes.icon();

type ButtonProps = VariantProps<typeof button> & ClassProp;

function buttonClassName({ className, ...variants }: ButtonProps) {
  return button(variants).control({ className });
}
```

Every key in the object form is an ordinary named class. `root` has no special
meaning and is not required. Variant choices are always class-target maps. A
multi-element compound either uses a non-empty `className` target map, or pairs
a primitive-string `className` with a non-empty `classKeys` array to broadcast
that class to several effective named classes. The array may name declared or
inherited classes and must be dense and duplicate-free. Matching compounds
contribute to each selected class in compound declaration order. These two
compound forms are mutually exclusive.

A recipe call captures shared selections and returns one resolver per named
class; a resolver call may locally replace selections and append `className`
without changing sibling resolvers. `classKeys` is reserved as a variant name;
`parts`, `styles`, and `styleKeys` are available as ordinary variant names.
Nested `compoundVariants[].classKeys` is supported; the retired top-level
definition field `styles` and former nested `parts` selector are not aliases.

The repeated `className` spelling has a boundary-specific meaning:
`definition.className` selects the recipe mode and supplies base classes,
`compoundVariants[].className` supplies a matching compound output, and caller
`className` is accepted by a single-element recipe call or one named resolver.
A multi-element recipe call itself accepts shared selections only.

In either mode, a single `"true"` choice makes `disabled` boolean-capable:
`false` is a valid branchless state that contributes no variant fragment but
can still match a compound. Responsive behavior remains in suffix-form class
values such as `p:4@md`.

Definitions without `extend` must declare `className`. A child may omit
`className` to inherit the parent's string or object mode, base fragments, and
existing named classes. If the child declares `className`, it must keep the
same mode; an object child may add new class names. Children extend only
recipes created by the exact same reciper:

```ts
const primaryBadge = recipe({
  extend: badge,
  variants: {
    emphasis: {
      strong: "font-weight:700",
    },
  },
});
```

`@teacss/classes` deliberately exports `createReciper` instead of any
pre-bound reciper. Integration authors bind their merger once through
`createReciper({ merge })` and export the resulting integration-owned reciper.
Its type-only `Reciper` return contract keeps that exported reciper
nameable in generated declarations.

Typed recipe definitions use one finite, concrete key set. Narrow optional or
union-valued schemas and avoid open index signatures before passing named-class
maps, variants, choices, or parent recipes to `recipe()` so the exposed API
always matches the runtime branch.

## Runtime Class Merging

The application package exports a merger composed from the standard and icon
vocabularies:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p-x:8!"); // "p:4 p-x:8!"
cn("reset-list", "reset-heading"); // "reset-heading"
cn("d:block", "reset-list"); // "d:block reset-list"
```

Merging is shape-driven: parsed token footprints, conditions, and importance
decide the winner. An important token removes a partially overlapping
non-important token only when its footprint fully covers it, so unrelated
declarations survive. Merge does not validate utility values or fall back to an
earlier token when the winner emits no CSS:

```ts
cn("p:4", "p:invalid"); // "p:invalid"
```

Reset profiles are bare class names, never `property:value` utilities — `reset`
is not a CSS property. Eight exist: `reset-heading`, `reset-list`,
`reset-button`, `reset-select`, `reset-textarea`, `reset-input`,
`reset-checkbox`, and `reset-radio`. Use `reset-input` only for text-like
inputs; button-like input types use `reset-button`. Element deltas that
ordinary utilities already express carry no profile — write
`text-color:inherit decoration-line:none` for a link and
`d:block text-align:unset` for a list item. The merger treats the profiles as
one opaque family: they replace one another without conflicting with ordinary
property utilities. Document-root and shadow-host defaults come from the
standard preset's automatic preflight instead of a reset utility.

Use `@teacss/preset-standard/merge` or `@teacss/preset-icons/merge` for a
preset-local `cn`, and `@teacss/classes` when only low-level class factories or
custom plugin metadata are needed.

## Standard Shortcuts

The standard preset includes a finite set of bare Shortcuts. Layout shortcuts
use `hstack`, `vstack`, `centered`, and `inline-centered`; `truncate` supplies
single-line text truncation; and `skeleton` supplies a visual loading
placeholder:

```html
<div aria-busy="true">
  <span class="skeleton" aria-hidden="true"></span>
</div>
```

An empty `skeleton` becomes a block with a `3x` height. Its visual reset and
standard skeleton animation hide placeholder content without synthesizing
loading or accessibility semantics. Components remain responsible for
attributes such as `aria-busy` and `aria-hidden`. See the
[`@teacss/preset-standard` README](packages-presets/preset-standard/README.md#skeleton-shortcut)
for the exact TeaCSS expansion and inline-placeholder behavior.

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

`article:base` is a fixed semantic-descendant utility that styles only supported
semantic descendants with zero-specificity defaults. Its rules default to the
built-in `shortcuts` layer. Under the default layer order, they are emitted
before ordinary utilities in the `utilities` layer. It does not set declarations
on the article element. Use
`data-teacss-article-exclude` to keep an embedded application-UI subtree out of
the utility. Autocomplete enumerates and prefix-suggests `article:base` when the
preset is configured. Import the zero-option factory from
`@teacss/preset-articles` or `teacss/preset-articles`; the root `teacss` entry
does not re-export it.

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
