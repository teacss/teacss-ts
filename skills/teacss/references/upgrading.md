# Upgrade to 0.6.2

Apply only missing changes; check installed support before adopting new classes.

1. **Inventory.** Inspect packages, entry, presets, recipes and controllers.
   Keep the package manager and compatible hosts; require Node.js 22.12.0+.
   Confirm target packages are published before installing.
2. **Packages.** Keep `teacss`/adapters as dev dependencies; import `cn`, `recipe`,
   `omitAttributes` and types from application dependency `@teacss/classes`.
   See [integrations](integrations.md).
3. **Configuration/DOM.** Replace `@preset` with `@presets`; move
   `theme.rolePalettes` to CSS role lists. Rename `data-css-mode` to
   `data-css-scheme`; seven roles and scheme only work on html. Remove local
   color selection and whole themes; primary/neutral default to gray/sage.
   Update SSR, selectors and controllers together; no compatibility aliases.
   See [setup](setup.md), [relations](conditions.md) for group/peer, and use
   `$scaling:0.5@sm` on html for responsive default spacing.
4. **Recipes.** Rename definition-level `className` to `defaults`; keep caller
   and compound `className`. Replace `createMerger`/`createReciper` with `cn`/`recipe`,
   removing merger options and preset `/merge` imports. Keep raw fragments until
   the final [merge](classes.md); libraries need [one runtime](integration-authors.md).
5. **Syntax.** Check recipes, shortcuts, `@apply`, safelists and dynamic tokens
   against [syntax](syntax.md) and the [property index](properties/index.md).
   Bare names require registered shortcuts; see [Official](presets.md).
6. **Verify.** Rebuild CSS/application, run checks and inspect colors, scaling,
   relations, focus and caller overrides in browsers. CLI `--check` only checks
   configuration; unmatched ignores unrelated classes; `cn` does not validate CSS.

## Adopt numbered typography

Enable Standard + Official; check shortcut name collisions. Replace matching triples
only when all three share ordered conditions and importance:

```txt
font-size:3x@md letter-spacing:3x@md line-height:3x@md
```

becomes `text-3x@md`. Size/leading pairs may inherit different tracking; compare
computed values before adding that property.

Choose `heading-1x…9x` using the [exact mapping](presets.md#typography), preserving
weight, wrapping and HTML semantics. Preserve semantic roles such as `text-body`
and `text-control` with their responsive metrics and extra properties.

`cn("text-3x", "text-5x")` keeps both. Select one complete token per condition in
variants; class order does not pick the CSS winner. Keep atomic overrides; check
conditions, importance and layers. Compare breakpoints and spacing scales: only
heading 2x/3x leading follows `--spacing`; other metrics keep their theme references.
