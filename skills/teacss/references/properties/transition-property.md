# `transition-property`

Controls transition property, one part of how property changes animate between states.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition-property:` | named forms `none`, `all`, `colors`, `opacity`, `shadow`, `transform`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition-property:none`, `transition-property:[color,_opacity]`, `transition-property:$property` |

The named forms on this prefix only set `transition-property`. The bare
`transition-none`, `transition-all`, `transition-colors`,
`transition-opacity`, `transition-shadow`, and `transition-transform`
shortcuts additionally set the Standard `150ms` / `ease` defaults.
