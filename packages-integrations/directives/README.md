# @teacss/directives

**CSS directive transforms for TeaCSS.**

This package expands authoring helpers such as `@apply`, `@screen`,
`theme(...)`, and `icon(...)` before CSS is emitted by integrations.

## Usage

```css
.button {
  @apply p-x:4 p-y:2 radius:2;
  color: theme("colors.red.500");
  background-image: icon("carbon-sun");
}

@screen md {
  .button {
    @apply p-x:6;
  }
}
```

`icon()` receives `<collection>-<icon-name>` without the class utility's
`icon:` property prefix.

Used automatically by the Vite, PostCSS, Rsbuild, Bun, and CLI pipelines.

## Status

Pre-1.0. This package is mainly for integration authors.
