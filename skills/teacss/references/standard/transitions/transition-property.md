# `transition-property`

Controls transition property, one part of how property changes animate between states.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transition-property:` | named forms `none`, `all`, `colors`, `opacity`, `shadow`, `transform`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transition-property:none`, `transition-property:[color,_opacity]`, `transition-property:$property` |
