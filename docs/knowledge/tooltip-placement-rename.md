# Tooltip Placement Rename

Replace the two tooltip inline placement names:

| Previous | Current |
| --- | --- |
| `tooltip-content--inline-start` | `tooltip-content--start` |
| `tooltip-content--inline-end` | `tooltip-content--end` |

The old names no longer generate CSS. Keep the `tooltip-content` base on
the same element. Only the names changed: start/end still follow the logical
inline axis and mirror in RTL. Top, bottom, motion, and other component
families are unchanged.
