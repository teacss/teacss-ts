# @teacss/directives

Source transformer for TeaCSS CSS directives. Expands authoring directives in
your stylesheets at build time:

- `@apply` — inline the declarations of TeaCSS utilities into a rule
- `theme(...)` — resolve a value from the theme
- `icon(...)` — inline an icon
- `@screen <bp>` — expand to the configured breakpoint media query

```css
.btn {
  @apply px:4 py:2 rounded:2;
  color: theme(colors.red-500);
}
@screen md {
  .btn { padding: theme(spacing.6); }
}
```

Wired automatically by the integrations (`@teacss/postcss`, `@teacss/vite`); use
directly when building a custom transform pipeline.
