# TeaCSS

**An LLM-friendly atomic CSS framework.**

Readable utilities for humans. Predictable syntax for AI agents.

TeaCSS is an atomic CSS framework designed around a simple idea: utility classes should read like CSS declarations. Instead of compressing meaning into short aliases, TeaCSS uses an explicit `property:value` syntax that is easy for developers to read and easy for AI agents to generate, validate, and reason about.

## Philosophy

TeaCSS is LLM-friendly by design.

The primary design principle is:

**Predictability over brevity. Clarity over cleverness.**

When compact syntax conflicts with predictable output, TeaCSS chooses predictable output.

This means:

* A utility should follow a readable `property:value` shape.
* A prefix should map to one CSS property.
* A CSS property should have one canonical prefix.
* State, responsive behavior, relations, and arbitrary selectors should share one condition model.
* Output should be inferable from the source token without relying on hidden exceptions.

## Usage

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

## Status

TeaCSS is currently pre-1.0 and under active development.

Syntax, configuration, package boundaries, and public APIs may change before the first stable release.

## License

MIT. See [LICENSE](./LICENSE).
