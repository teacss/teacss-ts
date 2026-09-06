# Tooltip Placement Rename

Restore the explicit inline axis in tooltip placement names:

| Previous | Current |
| --- | --- |
| `tooltip-content--start` | `tooltip-content--inline-start` |
| `tooltip-content--end` | `tooltip-content--inline-end` |

The shortened names no longer generate CSS. Keep the `tooltip-content` base on
the same element. Only the names changed: start/end still follow the logical
inline axis and mirror in RTL. Top, bottom, motion, and other component
families are unchanged.
