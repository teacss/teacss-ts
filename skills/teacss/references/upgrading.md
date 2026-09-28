# Upgrade to 0.6.2

1. **Inventory.** Inspect dependencies, entry, presets, recipes and controllers.
   Keep the package manager and compatible host versions. Require Node.js
   22.12.0+, and confirm target packages are published before installation.
2. **Packages.** Keep `teacss`/adapters in devDependencies. Import `cn`, `recipe`,
   `omitAttributes` and types from application dependency `@teacss/classes`.
   Follow [integration wiring](integrations.md).
3. **Configuration and DOM.** Replace `@preset` with `@presets`. Move
   `theme.rolePalettes` to CSS role lists. Rename `data-css-mode` to
   `data-css-scheme`; seven roles and scheme only work on html. Remove local
   color selection. No compatibility aliases remain. Replace whole themes with
   explicit roles; defaults use gray/sage for primary/neutral. Update SSR,
   selectors and controllers together. See [setup](setup.md).
   Use `data-css-group`/`data-css-peer` for [relations](conditions.md), and
   `$scaling:0.5@sm` on html for responsive default spacing.
4. **Recipes.** Rename definition-level `className` to `defaults`; keep caller
   and compound `className`. Replace `createMerger`/`createReciper` with `cn`/`recipe`,
   removing injected merger options and preset `/merge` imports. Preserve raw
   fragments until the final [merge](classes.md). Libraries require one loaded
   runtime; see [library setup](integration-authors.md).
5. **Syntax.** Check recipes, shortcuts, `@apply`, safelists and dynamic tokens
   against [syntax](syntax.md) and the [property index](properties/index.md).
   Bare names require registered shortcuts. Check [Official structure](presets.md).
6. **Verify.** Rebuild CSS/application and run checks. Inspect global color/scheme
   changes, scaling, relations, focus and caller overrides in a browser.
   CLI `--check` validates configuration; unmatched diagnostics ignore unrelated
   classes, and `cn` does not validate generated CSS.
