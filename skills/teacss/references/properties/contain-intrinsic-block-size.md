# `contain-intrinsic-block-size`

Provides fallback logical block size information while contained content is skipped.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `contain-intrinsic-block-size:` | theme scale `3x`; container scale `2c`; named forms `none`; lengths such as `100px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `contain-intrinsic-block-size:none`, `contain-intrinsic-block-size:[auto_100px]`, `contain-intrinsic-block-size:2c` |
