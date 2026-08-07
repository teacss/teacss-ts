# `space`

Adds space between sibling children on one axis without adding space before the first child or after the last child.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `space-x:`, `space-y:`, `space-a:`, `space-c:` | theme scale `1x…9x`, `-1x…-9x`; numeric spacing such as `4`, `0.5`, `-4`; lengths and percentages such as `10px`, `10%`, `-10px`, `-10%`; fractions such as `1/2`, `-1/2`; named forms `full`; arbitrary single values `[value]`; variable `$name` / `$name\|fallback` | `space-x:4`, `space-y:-2x`, `space-a:[clamp(1rem,_2vw,_2rem)]` |

## Usage notes

`full` and fractions are spacing multipliers here, not percentages:
`space-x:full` resolves to one spacing unit and `space-x:1/2` to half of one.
Write a percentage value such as `space-x:50%` for a percentage gap.
