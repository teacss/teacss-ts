# `contain-intrinsic-height`

Provides fallback intrinsic height information while contained content is skipped.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `contain-intrinsic-h:` | theme scale `4x`; container scale `1c`; named forms `none`; lengths such as `200px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `contain-intrinsic-h:none`, `contain-intrinsic-h:[auto_200px]`, `contain-intrinsic-h:1c` |
