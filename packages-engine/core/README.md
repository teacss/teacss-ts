# @teacss/core

Framework-agnostic TeaCSS engine. It parses colon-syntax tokens, resolves the
`@` condition axis, matches rules, and emits layered CSS.

Core provides mechanism only. It does not ship a utility vocabulary; presets such
as `@teacss/preset-standard` define names like `p:4`, `bg-color:red-500`, and
`@hover`.

## Install

```sh
bun add @teacss/core
```

Most applications should install `teacss` or a preset integration instead. Use
`@teacss/core` directly when building presets, generators, or tooling.

## Generate CSS

```ts
import { createGenerator } from "@teacss/core";

const generator = await createGenerator({
  rules: [
    [/^p:(\d+)$/, ([, n]) => ({ padding: `${n}px` })],
    ["flex", { display: "flex" }],
  ],
});

const { css } = await generator.generate("p:4 flex", { preflights: false });
```

With a preset:

```ts
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";

const generator = await createGenerator({ presets: [presetStandard()] });
const result = await generator.generate("p:4 bg-color:red-500@hover");

result.css;
result.matched;
result.getLayer("default");
```

## Public Surface

| Area | Exports |
| --- | --- |
| Generator | `createGenerator`, `symbols`, `toEscapedSelector` |
| Config | `resolveConfig`, `mergeConfigs`, `definePreset` |
| Tokens | `parseClassToken`, `parseCondition`, `resolveConditions` |
| Extraction | `extractorSplit`, `splitCode` |
| Grouping | `expandGroups` |
| Class merging | `createMerger`, `Merger`, `ClassValue` |

Core is ESM-only and ships TypeScript declarations.
