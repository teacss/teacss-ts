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
@preset "teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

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
cn("d:block", "reset:unset"); // "d:block reset:unset"
```

The default `cn` is one direct merger composed from `standardMergePlugin` and
`iconMergePlugin`; it does not chain preset-local mergers. Resolution is based
on parsed shape, conditions, importance, and declared footprints. It does not
validate values, so an unsupported winner may emit no CSS. `reset:*` emits CSS
`all`, conflicts only with another `reset:*`, and never deletes an unrelated
utility.

Generic class merging is a separate package for custom conflict metadata:

```sh
bun add @teacss/merge
```

```ts
import { createMerger } from "@teacss/merge";
```

## v02.01 Merge Migration

Generator-invalid and empty values no longer preserve an earlier valid class;
they merge by parsed shape. `reset:*` no longer performs cross-property cleanup.
Review component fallbacks that depended on either old behavior.

## Status

TeaCSS is currently pre-1.0 and under active development.

Syntax, configuration, package boundaries, and public APIs may change before the first stable release.

## License

MIT. See [LICENSE](LICENSE).
