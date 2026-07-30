# `transform`

Applies visual transforms such as translate, rotate, scale, or skew without changing normal layout flow.

See [transform composition](../composition.md#transforms) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transform:` | named forms `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transform:none`, `transform:[translateX(6px)_rotate(12deg)_scale(1.1)]`, `transform:$transform` |
