# Upgrade 0.5.2 to 0.6.0

1. **Inventory.** Read the manifest, lockfile, CSS entry, adapters, recipes,
   presets and state controllers. Preserve the package manager, lockfile and
   host-tool versions unless compatibility requires changes. Node.js must be
   22.12.0 or later. Confirm target packages are available, then align TeaCSS to
   0.6.0; a source manifest does not prove publication.
2. **Packages.** Keep `teacss` and adapters in development dependencies. Import
   `cn`, `recipe`, `omitAttributes` and types from the application dependency
   `@teacss/classes`. `teacss` supplies the CLI and `teacss/cli` its API;
   `@teacss/cli` remains supported. Check [integration wiring](integrations.md).
3. **Migrate configuration and context together.** Replace `@preset` with
   `@presets`; use numbered role colors. Replace `.dark`/`.light`, `.group/card`
   and `.peer/field` with `data-css-mode`, `data-css-group` and `data-css-peer`.
   Replace `.theme-ocean` with explicit role selections, not an attribute rename.
   Defaults now use gray for primary and sage for neutral; review color changes.
   Update SSR, selectors and controllers with markup. Follow
   [setup](setup.md) for palette choices and region resolution, and
   [conditions](conditions.md) for relations. Root-language conditions are optional.
4. **Recipes.** Rename top-level `className` to `defaults` in both modes.
   Do not globally replace `className`: compound outputs and caller overrides
   retain it. Replace `createMerger` with `cn` and `createReciper` with `recipe`;
   remove Standard/Icons `/merge` imports and merger options. Follow the fixed
   [Classes policy](classes.md); preserve raw fragments until the final merge. Libraries need one loaded
   runtime; see [library setup](integration-authors.md).
5. **Syntax.** Check classes, shortcuts, recipes, `@apply`, safelists and dynamic
   tokens against [syntax](syntax.md)
   and the [property index](properties/index.md). Bare names require registered
   shortcuts. Check [Official structure](presets.md) when those classes are used.
6. **Verify.** Rebuild CSS/application and run its type checks/tests. Inspect
   emitted CSS and rendered palette/mode changes, regions, relation states,
   focus and caller overrides. CLI `--check` inspects configuration, unmatched
   diagnostics ignore unrelated classes, and `cn` does not validate CSS.
   None guarantees that all retired bare tokens were migrated.
