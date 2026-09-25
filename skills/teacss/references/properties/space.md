# `space`

Adds space between sibling children on one axis without adding space before the first child or after the last child.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `space-x:`, `space-y:`, `space-a:`, `space-c:` | theme scale `1x…9x`, `-1x…-9x`; numeric spacing such as `4`, `0.5`, `-4`; lengths and percentages such as `10px`, `10%`, `-10px`, `-10%`; fractions such as `1/2`, `-1/2`; arbitrary single values `[value]`; variable `$name` / `$name\|fallback` | `space-x:4`, `space-y:-2x`, `space-a:[clamp(1rem,_2vw,_2rem)]` |
| `space-x-reverse:`, `space-y-reverse:`, `space-a-reverse:`, `space-c-reverse:` | exact value `on` | `space-x-reverse:on`, `space-y-reverse:on`, `space-a-reverse:on` |

## Usage notes

A fraction is a percentage of the containing block, not a spacing multiplier:
`space-x:1/2` is `50%`. Reverse activators switch the used child edge and
need a matching `space-*:<size>` utility. They accept only `on`; removing the
activator restores the default edge.
