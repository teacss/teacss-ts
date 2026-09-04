# `transition-property`

Controls transition property, one part of how property changes animate between states.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition-property:` | named forms `none`, `all`, `colors`, `opacity`, `shadow`, `transform`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition-property:none`, `transition-property:[color,_opacity]`, `transition-property:$property` |

The named forms on this prefix only set `transition-property`. Add
`transition-duration:150 transition-timing:ease` explicitly when those are the
desired application defaults.
