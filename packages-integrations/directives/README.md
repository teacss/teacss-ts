# @teacss/directives

CSS directive transformer for TeaCSS. It expands authoring directives before CSS
is emitted by integrations.

Supported forms:

- `@apply`: inline TeaCSS utility declarations.
- `@screen`: expand a configured breakpoint.
- `theme(...)`: resolve a theme value.
- `icon(...)`: inline an icon value.

```css
.button {
  @apply px:4 py:2 border-radius:2;
  color: theme(colors.red-500);
}

@screen md {
  .button {
    @apply px:6;
  }
}
```

Used automatically by the Vite, PostCSS, Rsbuild, Bun, and CLI pipelines.
