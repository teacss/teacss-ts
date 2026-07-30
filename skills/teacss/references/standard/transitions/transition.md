# `transition`

Controls transition, one part of how property changes animate between states.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition:` | named forms `full`, `none`, `all`, `colors`, `opacity`, `shadow`, `transform`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition:full`, `transition:[opacity_200ms_ease]`, `transition:$transition` |

## Notes

- Rule kind: `shorthand`
