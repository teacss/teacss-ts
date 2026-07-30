# `contain-intrinsic-inline-size`

Provides fallback logical inline size information while contained content is skipped.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `contain-intrinsic-inline-size:` | theme scale `3x`; container scale `2c`; named forms `none`; lengths such as `50px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `contain-intrinsic-inline-size:none`, `contain-intrinsic-inline-size:[auto_50px]`, `contain-intrinsic-inline-size:2c` |
