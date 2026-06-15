# @teacss/core

> The engine behind TeaCSS — a colon-syntax, `@`-condition atomic CSS generator.

`@teacss/core` is the framework-agnostic core of TeaCSS: it parses class tokens,
resolves variants and conditions, runs rules, and assembles layered CSS. It is a
UnoCSS-style engine, redesigned around two ideas:

- **Colon syntax** — utilities read as declarations: `p:4`, `bg:red-06`, `m:-2`
  (not `p-4`).
- **The `@` condition axis** — one unified operator for every selector/condition
  relative to the styled element: pseudo-classes, pseudo-elements, combinators,
  relations, media, container queries, and arbitrary selectors. `bg:red-06@hover`,
  `p:4@md`, `c:white-12@group-hover`.

The guiding principle is a strict split of responsibility:

> **Core owns the mechanism. Presets own the vocabulary.**

Core knows *how* a token is parsed, how an `@` segment becomes a selector, and how
layers cascade — but it ships **no utilities of its own**. Words like `p:`, `bg:`,
`@hover`, or `@md` are defined by a preset such as
[`@teacss/preset-standard`](https://www.npmjs.com/package/@teacss/preset-standard).

## Installation

```bash
npm i @teacss/core
# or
bun add @teacss/core
```

> Most applications should depend on a **preset** (which pulls in core), not on
> `@teacss/core` directly. Reach for core when you are building a preset, a custom
> rule set, or your own tooling on top of the engine.

## Quick start

`createGenerator` builds a generator from a config; `generate` turns a set of
tokens into CSS. Because core has no built-in vocabulary, you provide rules (or a
preset):

```ts
import { createGenerator } from "@teacss/core";

const gen = await createGenerator({
  rules: [
    [/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })],
    ["flex", { display: "flex" }],
  ],
});

const { css } = await gen.generate("p:4 flex", { preflights: false });
// .p\:4{padding:4px;}
// .flex{display:flex;}
```

With a preset, the full TeaCSS vocabulary becomes available:

```ts
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";

const gen = await createGenerator({ presets: [presetStandard()] });
const { css } = await gen.generate("p:4 bg:red-06@hover", { minify: true });
// .p\:4{padding:calc(var(--spacing) * 4);}
// .bg\:red-06\@hover:hover{background-color:var(--color-red-06);}
```

### The generate result

```ts
const result = await gen.generate("p:4 bg:red-06");

result.css;                    // full stylesheet (all layers, in cascade order)
result.layers;                 // active layer names, ordered
result.matched;                // the set of tokens that produced CSS
result.getLayer("default");    // CSS for a single layer
result.getLayers(["preflights", "default"]); // a subset, joined
```

## How it works

A token flows through a small, strictly separated pipeline:

```
source ──▶ extract ──▶ variants / @-axis ──▶ rules ──▶ layers ──▶ CSS
           (split)     (selector parts)      (decls)   (cascade)
```

1. **Extract** — scan source into candidate tokens (`extractorSplit`), expanding
   `{a;b}@cond` groups first.
2. **Parse** — `parseClassToken` splits a token into `property:value`, a trailing
   `!important`, and zero or more `@cond` segments.
3. **Resolve conditions** — the `@` axis classifies each segment (self / pseudo-element
   / combinator / arbitrary / named) and resolves it into selector parts: a prefix,
   suffix, combinator, pseudo-element, or at-rule parent. Named and arbitrary segments
   are handled by **resolver hooks** the preset registers — core stays vocabulary-free.
4. **Match rules** — the remaining declaration is matched against the config's rules
   to produce CSS entries.
5. **Layer & cascade** — output is placed into ordered layers (`imports`,
   `properties`, `preflights`, `shortcuts`, `recipes`, `dynamic`, `default`) and
   emitted in cascade order, optionally as native `@layer` blocks.

### Pure primitives

The parsing stages are exported as **pure, dependency-free functions** — useful for
building tooling, editor integrations, or your own preset:

| Area | Exports |
| --- | --- |
| Tokens | `parseClassToken` |
| `@` condition axis | `parseCondition`, `parseConditions`, `resolveConditions`, `buildConditionSelector` |
| Literal regions `()` `[]` | `isArbitrary`, `normalizeArbitraryValue`, `expandUnderscores`, `spaceCalcOperators` |
| Grouping `{…}@cond` | `expandGroups` |

```ts
import { parseClassToken } from "@teacss/core";

parseClassToken("bg:red-06!@hover");
// { body: "bg:red-06", property: "bg", value: "red-06",
//   important: true, conditions: ["hover"], keyword: false, ... }
```

### Engine & configuration

| Area | Exports |
| --- | --- |
| Generator | `createGenerator`, `symbols`, `toEscapedSelector` |
| Config & presets | `resolveConfig`, `mergeConfigs`, `definePreset` |
| Recipes | `defineRecipe`, `normalizeRecipe`, `expandRecipeBlocks`, `defaultRecipeSelector` |
| Layers | `DEFAULT_LAYERS`, `LAYER_DEFAULT`, `LAYER_PREFLIGHTS`, `LAYER_SHORTCUTS`, … |
| Extraction | `extractorSplit`, `splitCode` |

All public types (`UserConfig`, `ResolvedConfig`, `Rule`, `Variant`,
`ConditionResolver`, `RecipeDefinition`, …) are exported from the package root.

## Extending the engine

Core is configured the same way a preset configures it — through `rules`,
`variants`, `shortcuts`, `recipes`, `theme`, and `extractors`. A rule maps a token
to CSS, statically or via a matcher:

```ts
import { createGenerator } from "@teacss/core";

const gen = await createGenerator({
  rules: [
    // static: token → CSS
    ["sr-only", { position: "absolute", width: "1px", height: "1px", overflow: "hidden" }],
    // dynamic: matcher → CSS (with access to theme via the second arg)
    [/^size:(\d+)$/, ([, n]) => ({ width: `${n}px`, height: `${n}px` })],
  ],
});
```

For the condition vocabulary, theme, palette, and a complete rule set, compose a
**preset**. See [`@teacss/preset-standard`](https://www.npmjs.com/package/@teacss/preset-standard)
for a full reference implementation built entirely on this engine's public API.

## Compatibility

- **ESM only.** `@teacss/core` ships as an ES module with bundled TypeScript types.
- Authored and tested with [Bun](https://bun.sh); the published output is standard
  JavaScript and runs on any modern runtime or bundler.

## Status

TeaCSS is under active development (pre-1.0). The syntax and public API may still
change between minor versions until 1.0.

## Attribution

This package builds on ideas and source material from the
[UnoCSS](https://github.com/unocss/unocss) core, adapted and substantially
modified for TeaCSS's colon syntax, `@` condition axis, and generation pipeline.
Rights in any upstream-derived portions remain with their respective copyright
holders, and their use is subject to the applicable upstream license.

## License

[MIT](https://github.com/teacss/teacss/blob/master/LICENSE) © Billgo
