# `perspective-origin`

Sets the origin point used by transforms, changing where rotation, scale, or perspective pivots from.

See [transforms composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `perspective-origin:` | named forms `top`, `bottom`, `left`, `right`, `center`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `perspective-origin:top`, `perspective-origin:[20%_30%]`, `perspective-origin:$perspectiveOrigin` |
