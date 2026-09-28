# `margin`

Adds outside spacing between the element and neighboring boxes.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `m:`, `m-x:`, `m-y:`, `m-inline:`, `m-block:`, `m-s:`, `m-e:`, `m-u:`, `m-n:`, `m-t:`, `m-r:`, `m-b:`, `m-l:` | theme scale `1x…9x`, `-1x…-9x`; numeric spacing such as `4`, `0.5`, `-4`; lengths and percentages such as `10px`, `10%`, `-10px`, `-10%`; fractions such as `1/2`, `-1/2`; named forms `auto`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `m:4`, `m-t:-2`, `m-x:auto` |

## Usage notes

A fraction is a percentage of the containing block, not a spacing multiplier:
`m:1/2` is `50%`, the same meaning it carries for sizing and inset.
