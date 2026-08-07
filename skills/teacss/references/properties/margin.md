# `margin`

Adds outside spacing between the element and neighboring boxes.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `m:`, `m-x:`, `m-y:`, `m-a:`, `m-c:`, `m-s:`, `m-e:`, `m-u:`, `m-n:`, `m-t:`, `m-r:`, `m-b:`, `m-l:` | theme scale `1x…9x`, `-1x…-9x`; numeric spacing such as `4`, `0.5`, `-4`; lengths and percentages such as `10px`, `10%`, `-10px`, `-10%`; fractions such as `1/2`, `-1/2`; named forms `auto`, `full`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `m:4`, `m-t:-2`, `m-x:auto` |

## Usage notes

`full` and fractions are spacing multipliers here, not percentages: `m:full`
resolves to one spacing unit and `m:1/2` to half of one. Write a percentage
value such as `m:50%` for a percentage margin.
