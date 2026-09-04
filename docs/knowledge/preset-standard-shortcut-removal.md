# Standard Shortcut Removal

`@teacss/preset-standard` no longer registers preset-owned shortcuts. This is a
deliberate ownership change: reusable compositions depend on product semantics,
so applications and design systems should define them outside the general CSS
vocabulary.

## Removed built-ins

The removed names are:

```txt
hstack vstack centered inline-centered
truncate skeleton
chevron-up chevron-down chevron-left chevron-right
triangle-up triangle-down triangle-left triangle-right
sr-only sr-visible
transition-none transition-all transition-colors transition-opacity transition-shadow transition-transform
reset-heading reset-list
reset-button reset-select reset-textarea reset-input
reset-checkbox reset-radio
```

They no longer generate CSS, appear in Standard autocomplete, or participate in
Standard merge families. The `CustomShortcut` type is no longer exported by
`@teacss/preset-standard`; use `Shortcut`, `StaticShortcut`, or
`DynamicShortcut` from `@teacss/core`.

## Migration

Move each composition that the application still needs into its CSS entry or a
sourced CSS file:

```css
@preset "standard";
@shortcut hstack "d:flex flex-direction:row align-items:center";
@shortcut truncate "overflow:hidden text-overflow:ellipsis white-space:nowrap";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Applications may keep the old names during migration, rename them to their
design-system vocabulary, or replace call sites with explicit utilities. Audit
accessibility and native-control reset bundles rather than copying them
blindly: their correct behavior depends on markup and supported browsers.

Core's CSS-entry `@shortcut` directive and programmatic custom-shortcut API are
unchanged. Bare rule-owned Standard utilities such as `divide-x`,
`mask-g-linear`, and `space-x-reverse` also remain available.
