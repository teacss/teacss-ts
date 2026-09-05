# TeaCSS 0.4.0 Release and Migration

> Directional shortcuts introduced here were later removed from Standard. See
> [Standard Shortcut Removal](preset-standard-shortcut-removal.md).

TeaCSS 0.4.0 keeps the 0.3 package layout, CSS entry, and token language. Its
breaking changes are narrow and mostly replace output browsers already
discarded.

## Highlights

- Groups now resolve inside both forms of `@apply`, up to five nesting levels.
- `theme("key", fallback)` resolves its fallback inside `@apply`.
- Icons bundle `lucide`, `carbon`, `flagpack`, and `crypto` offline,
  with camelCase aliases.
- Articles add `article:hans` and `article:hant`.
- CSS order no longer depends on scanned class order. Width media queries emit
  last for the intended mobile-first cascade.

## Breaking changes

### Arbitrary condition subjects

`@[tag]`, `@[&tag]`, and `@[tag.active]` no longer match because the
textual `&` substitution produced an invalid selector. Put the type before
the subject marker:

```html
<!-- before -->
<span class="d:none@[li.active]"></span>
<!-- after -->
<span class="d:none@[li.active&]"></span>
```

Other `@[…]` shapes are unchanged.

### Hyphen-prefixed targets

A target condition such as `@>x`, `@_x`, `@+x`, or `@~x` no longer
matches when its first identifier is bare `-` or `-<digit>`. Valid names
such as `--custom`, `-webkit-any`, and `_private` are unchanged.

### Grouped apply

`@apply {a;b}@cond` and `--at-apply: {a;b}@cond` now resolve. Confirm the
new declarations if a stylesheet relied on the former failure.

Other migrations in this release line:

- [Bundled icon collections](preset-icons-bundled-collections-migration.md)
- [Composite merge alignment](composite-family-merge-alignment.md)
- [Astro factory rename](astro-integration-export-rename.md)
- [XL breakpoint width](xl-breakpoint-width-migration.md)
- [Conditioned space and divide selectors](conditioned-space-divide-selector-migration.md)

## Checklist

1. Update all `teacss` and `@teacss/*` packages to `0.4.0` together.
2. Fix bracket conditions whose body starts with a tag by adding the trailing
   `&`.
3. Review target conditions beginning `@>-`, `@_-`, `@+-`, or `@~-`.
4. Review grouped `@apply` and `--at-apply` declarations.
5. Build, inspect unmatched-token diagnostics, and diff generated CSS. Only
   selector fixes and width-query ordering should change unexpectedly.
