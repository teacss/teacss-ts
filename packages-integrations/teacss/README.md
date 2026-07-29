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
Add `@preset "articles";` for the fixed semantic-descendant utility
`article:base`:

```html
<article
  class="article:base max-inline-size:65ch m-a:auto font-size:3x text-color:$color-foreground"
>
  <h1>Title</h1>
  <p>Readable long-form content.</p>
</article>
```

The utility defaults to TeaCSS's shared `shortcuts` layer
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

## Runtime Recipes

The all-in-one entry exports the normal `defineRecipe`, bound once to its exact
official `cn`:

```ts
import { defineRecipe, type ClassProp, type VariantProps } from "teacss";

const button = defineRecipe({
  parts: {
    root: "d:inline-flex align-items:center p:2 p:4@md",
    icon: "inline-size:4x",
  },
  variants: {
    size: {
      small: {
        root: "p:2",
        icon: "inline-size:3x",
      },
      large: {
        root: "p:4",
        icon: "inline-size:5x",
      },
    },
    disabled: {
      true: {
        root: "opacity:50 pointer-events:none",
      },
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
        root: "font-weight:700",
        icon: "opacity:80",
      },
    },
  ],
});

const styles = button({
  size: "large",
});

styles.root({
  disabled: true,
  className: "p:6",
});
styles.icon();

type ButtonProps = VariantProps<typeof button> & ClassProp;

function buttonClassName({ className, ...variants }: ButtonProps) {
  return button(variants).root({ className });
}
```

Every definition explicitly owns `parts.root`; additional named parts form a
readonly resolver result. Recipe-level selections are captured once. A
part-resolver selection is local to that invocation, compounds are re-evaluated
for it, and `className` appends only to that part. The one-sided `"true"`
choice makes `disabled` boolean-capable: boolean `false` is a branchless state
that contributes no fragment but can still drive defaults and compounds.
Responsive behavior remains suffix-only inside static values, such as
`p:4@md`; recipe props do not accept breakpoint objects.

An extending definition still declares its own root:

```ts
const primaryButton = defineRecipe({
  extend: button,
  parts: {
    root: "bg-color:blue-500 text-color:white",
  },
});
```

The standalone `@teacss/classes#defineRecipe` uses the same contract but only
joins class values, so conflicting tokens remain. Advanced authors bind a
custom merger once:

```ts
import { createDefiner, createMerger, defineRecipe as defineStandaloneRecipe } from "@teacss/classes";

const card = defineStandaloneRecipe({
  parts: {
    root: "p:2 p:4",
  },
});

const merge = createMerger({ conflicts, plugins });
export const defineLibraryRecipe = createDefiner({ merge });
```

`createDefiner` and its type-only `RecipeDefiner` return type are intentionally
available only from `@teacss/classes`; the named return type keeps declarations
for exported custom definers compact.
Normal recipe libraries peer-depend on and externalize `teacss`; standalone
recipe libraries peer-depend on and externalize `@teacss/classes`. Consumers
deduplicate the owning runtime. Libraries exporting custom parents for
downstream extension also export the exact custom definer that created them.
Recreating a definer, loading another runtime copy or version, or resolving the
parent and definer from different provider-package instances breaks extension
identity even if the declarations and merger are compatible. Deduplicating
only `@teacss/classes` is insufficient for a duplicated custom-definer
provider. `VariantProps` extraction does not need runtime identity; `extend`
does.

## Runtime Class Merging

Use the all-in-one runtime merger for component class names. It understands the
standard vocabulary and canonical `icon:<collection>-<icon-name>` utilities:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
cn("reset:li", "reset:ul"); // "reset:ul"
cn("d:block", "reset:li"); // "d:block reset:li"
```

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
