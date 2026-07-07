# @teacss/directives

**CSS directive transforms for TeaCSS.**

This package expands authoring helpers such as `@apply`, `@screen`,
`theme(...)`, and `icon(...)` before CSS is emitted by integrations.

## Usage

```css
.button {
  @apply p-x:4 p-y:2 radius:2;
  color: theme("paletteColors.red.500");
}

@screen md {
  .button {
    @apply p-x:6;
  }
}
```

Used automatically by the Vite, PostCSS, Rsbuild, Bun, and CLI pipelines.

## Status

Pre-1.0. This package is mainly for integration authors.
