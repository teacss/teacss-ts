# @teacss/core

**The framework-neutral TeaCSS engine.**

`@teacss/core` parses colon-syntax tokens, resolves the shared `@` condition
axis, matches rules, and emits layered CSS. It owns mechanism only; presets own
the vocabulary.

## Usage

```sh
bun add @teacss/core
```

```ts
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";

const generator = await createGenerator({
  presets: [presetStandard()],
});

const { css } = await generator.generate("p:4 bg-color:red-500@hover");
```

Most apps should install `teacss`. Use `@teacss/core` directly when building
presets, generators, or tooling.

Generic runtime class merging is intentionally separate from the generator:

```sh
bun add @teacss/merge
```

```ts
import { createMerger } from "@teacss/merge";
```

## Preflight context

Preset preflights receive the generator and theme through their `getCSS(context)`
callback. `context.generated` additionally exposes the utilities produced by the
current `generate()` call after postprocessing, including cache hits and excluding
preflights. Demand-driven preflights can inspect this read-only list without
sharing mutable state across generation calls.

## Status

Pre-1.0. Public engine APIs may change before the stable release.
