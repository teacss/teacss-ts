# Shortcut Direction Modifiers

The Shortcuts component catalogue now uses the same compact direction codes as
Standard utilities. This keeps positional modifiers predictable and removes
long names such as `popover-content--block-start-inline-end`.

| Component | Previous modifier | Current modifier |
| --- | --- | --- |
| carousel | `carousel--vertical` | `carousel--y` |
| carousel control | `--start`, `--end`, `--top`, `--bottom` | `--s`, `--e`, `--t`, `--b` |
| chat | `chat--start`, `chat--end` | `chat--s`, `chat--e` |
| divider | `divider--block` | `divider--c` |
| dropdown | `dropdown--end`, `dropdown--top` | `dropdown--e`, `dropdown--t` |
| indicator item | `--start`, `--end`, `--top`, `--bottom` | `--s`, `--e`, `--t`, `--b` |
| join | `join--block` | `join--c` |
| menu | `menu--horizontal` | `menu--a` |
| range | `range--vertical` | `range--y` |
| sheet | `--block-start`, `--inline-end`, `--block-end`, `--inline-start` | `--u`, `--e`, `--n`, `--s` |
| stats | `--vertical`, `--horizontal` | `--y`, `--x` |
| steps | `steps--vertical` | `steps--c` |
| tab list | `tab-list--vertical` | `tab-list--c` |
| timeline | `timeline--vertical` | `timeline--c` |
| toast | `toast--top`, `toast--bottom` | `toast--t`, `toast--b` |
| tooltip content | `--top`, `--bottom`, `--inline-start`, `--inline-end` | `--t`, `--b`, `--s`, `--e` |

Popover content follows the same rule, preserving the primary side before the
alignment and concatenating compound codes: `block-start` becomes `u`,
`inline-end-block-start` becomes `eu`, and `block-end-inline-start` becomes
`ns`. Forms with another separator, such as `u-e`, are not valid modifiers.

These are replacements rather than compatibility aliases. Semantic child names
such as `navbar-start` and `timeline-end` remain unchanged because they name
owned parts, not modifier directions.
