# Popover Placement Naming

Popover placement modifiers now use Standard's compact logical direction
letters: `u` (block-start), `n` (block-end), `s` (inline-start), and `e`
(inline-end). This change is limited to popover; other component modifiers,
including tooltip's explicit inline names, are unchanged.

## Migration

Replace only the suffix after `popover-content--`:

| Previous suffix | Current suffix |
| --- | --- |
| `block-start` | `u` |
| `block-start-inline-start` | `us` |
| `block-start-inline-end` | `ue` |
| `inline-end` | `e` |
| `inline-end-block-start` | `eu` |
| `inline-end-block-end` | `en` |
| `block-end` | `n` |
| `block-end-inline-start` | `ns` |
| `block-end-inline-end` | `ne` |
| `inline-start` | `s` |
| `inline-start-block-start` | `su` |
| `inline-start-block-end` | `sn` |

For example, replace `popover-content popover-content--block-end-inline-start`
with `popover-content popover-content--ns`. Keep the `popover-content` base,
native popover attributes, anchor setup, and consumer styling unchanged.

The first letter selects the side; the optional second letter selects
cross-axis alignment. `us` and `su` are distinct placements, not aliases.
The emitted `position-area` and `position-try` declarations are unchanged,
including logical-axis behavior and collision flipping.

The old long-form names no longer generate CSS. Update templates, recipes,
CSS-entry safelists, and any consumer-owned shortcut definitions together.
This pre-1.0 rename does not introduce compatibility aliases.

See the [current contract](../proposals/v00-teacss.md#shortcuts) and
[Shortcuts catalogue](../../packages-presets/preset-shortcuts/README.md).
