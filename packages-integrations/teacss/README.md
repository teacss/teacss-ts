# TeaCSS

**An LLM-friendly atomic CSS toolkit.**

Readable utilities for humans. Predictable syntax for AI agents.

TeaCSS is an atomic CSS toolkit designed around a simple idea: utility classes should read like CSS declarations. Its primary audience is large language models, so every language and design tradeoff is judged first by whether a model can reliably predict the output. Instead of compressing meaning into short aliases, TeaCSS uses an explicit `property:value` syntax that remains easy for developers to read and easy for AI agents to generate, validate, and reason about. Predictability takes precedence over brevity.

## Philosophy

TeaCSS keeps three principles in view:

* **Predictability over brevity.** A model should be able to infer the emitted CSS from the source token.
* **Clarity over cleverness.** Classes should be readable first, compact only when that does not hide intent.
* **One model over exceptions.** State, responsive behavior, relations, and arbitrary selectors all use the same trailing `@` condition axis. Write `p:4@hover`, never `hover:p:4`.

## Usage

Install or update the optional TeaCSS skill:

```sh
skills add teacss/skills --skill teacss
skills update teacss
```

Restart Codex after installing the skill.

Install the all-in-one package:

```sh
bun add teacss
```

Use the Vite integration:

```ts
import { pluginTeacss } from "teacss/vite";

export default {
  plugins: [pluginTeacss()],
};
```

Create a TeaCSS entry at `index.css` or `src/index.css`:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Add `@preset "icons";` when the app uses the official icon vocabulary.
Add `@preset "articles";` for the fixed `article:base` semantic-descendant
recipe:

```html
<article
  class="article:base max-inline-size:65ch m-a:auto font-size:3x text-color:$color-foreground"
>
  <h1>Title</h1>
  <p>Readable long-form content.</p>
</article>
```

The recipe defaults to TeaCSS's shared `shortcuts` layer
(`LAYER_SHORTCUTS`). Under the default layer order, ordinary utilities in the
`utilities` layer emit later. The preset does not create an article-specific
layer.

The articles factory is available only from its explicit subpath:

```ts
import presetArticles, { presetArticles as namedPresetArticles } from "teacss/preset-articles";
```

The root `teacss` entry does not re-export it.

Import the generated stylesheet once from your app entry:

```ts
import "virtual:teacss.css";
```

Then write TeaCSS utilities in your markup:

```html
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
  Submit
</button>
```

Grouped utilities can share the same condition:

```html
<button class="{p:4;text-color:white;bg-color:red-500}@hover">
  Submit
</button>
```

Use the all-in-one runtime merger for component class names. It understands the
standard vocabulary and canonical `icon:<collection>-<icon-name>` utilities:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
cn("reset:li", "reset:ul"); // "reset:ul"
cn("d:block", "reset:li"); // "d:block reset:li"
```

The same entry exports typed variant composition:

```ts
import { defineVariants, type ClassProp, type VariantProps } from "teacss";

const button = defineVariants({
  defaults: "d:inline-flex",
  variants: {
    size: {
      small: "p:2",
      large: "p:4",
    },
  },
});

type ButtonProps = VariantProps<typeof button> & ClassProp;
```

`ClassProp` adds only optional `className`. It is the only field that adds output
classes from either caller overrides or `compoundVariants` entries. `class` is
not an output alias, and both `class` and `className` are reserved variant names.

The default `cn` is one direct merger composed from `pluginStandard` and
`pluginIcon`; it does not chain preset-local mergers. Resolution is based
on parsed shape, conditions, importance, and declared footprints. It does not
validate values, so an unsupported winner may emit no CSS. The supported
`reset:*` profiles apply to the current element: headings (`reset:h1` through
`reset:h6`), links and controls
(`reset:a|button|select|input-text|textarea`), and lists
(`reset:li|ol|ul|menu`). `reset:input-text` is only for text-like inputs; there
is no generic `reset:input`. Profiles replace one another as a single opaque
family and never delete an unrelated utility. Document-root and shadow-host
defaults come from the standard preset's automatic preflight.

Generic class merging is a separate package for custom conflict metadata:

```sh
bun add @teacss/classes
```

```ts
import { createMerger } from "@teacss/classes";
```

## Status

TeaCSS is currently pre-1.0 and under active development.

Syntax, configuration, package boundaries, and public APIs may change before the first stable release.

## License

MIT. See [LICENSE](LICENSE).
