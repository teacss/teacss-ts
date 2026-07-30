# `transform`

Applies visual transforms such as translate, rotate, scale, or skew without changing normal layout flow.

See [transforms composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `transform:` | named forms `none`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `transform:none`, `transform:[translateX(6px)_rotate(12deg)_scale(1.1)]`, `transform:$transform` |
