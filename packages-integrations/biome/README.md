# @teacss/biome

A class-name **sorter** for TeaCSS — the idea behind
[`prettier-plugin-tailwindcss`](https://github.com/tailwindlabs/prettier-plugin-tailwindcss),
adapted to TeaCSS. It reorders the classes in a `class` / `className` list into
a deterministic, cascade-driven order so diffs stay stable and the visual
outcome is predictable.

Classes the engine recognizes are sorted the way they appear in the generated
stylesheet; anything it doesn't recognize is left at the front in its original
order.

```
flex p:4 m:2 bg-color:red-500@hover  →  p:4 m:2 flex bg-color:red-500@hover
my-widget flex p:4                   →  my-widget p:4 flex   (unknown stays first)
```

## A note on the name

Biome (as of 2.x) only exposes **GritQL** plugins — declarative lint rules. It
has **no JavaScript formatter/transform plugin API** like Prettier's, so the
sort can't run *inside* Biome the way `prettier-plugin-tailwindcss` runs inside
Prettier. This package is therefore a standalone sorter meant to run **alongside**
Biome — call it programmatically, from a small script, or a pre-commit hook,
after Biome has formatted.

## Usage

```ts
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { sortClasses, sortClassesInSource } from "@teacss/biome";

const generator = await createGenerator({ presets: [presetStandard()] });

// sort a single class string
await sortClasses("flex p:4 m:2", generator);
// → "p:4 m:2 flex"

// sort every class / className literal in a source file
await sortClassesInSource('<div class="flex p:4"></div>', generator);
// → '<div class="p:4 flex"></div>'
```

`sortClasses` / `sortClassesInSource` take any object with a `generate()`
method — a `createGenerator()` result, or your build's generator. Use the same
preset/config your project builds with so the order matches your output.

## API

### `sortClasses(classList, generator): Promise<string>`

Sort one whitespace-separated class list. Recognized classes are ordered by
their offset in the generated CSS; unrecognized classes keep their original
order at the front. Leading / trailing whitespace is preserved; inter-class runs
collapse to single spaces.

### `sortClassesInSource(code, generator): Promise<string>`

Sort the classes in every `class` / `className` **string literal** in `code`.
Expressions, template strings, and other dynamic values are left untouched.
