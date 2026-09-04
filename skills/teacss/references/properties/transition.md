# `transition`

Controls transition, one part of how property changes animate between states.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition:` | native `none`; complete arbitrary shorthand `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition:none`, `transition:[opacity_200ms_ease]`, `transition:$transition` |

`transition:` always owns the complete native shorthand. Standard provides no
transition shortcuts. Use `transition-property:`, `transition-duration:`, and
`transition-timing:` for a readable longhand composition. `transition:none`
is the native shorthand and resets all of its longhands.
