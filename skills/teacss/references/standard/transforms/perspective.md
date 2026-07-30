# `perspective`

Controls perspective, one part of how CSS transforms alter the element's rendered geometry.

See [transforms composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `perspective:` | named forms `none`; numbers such as `0`, `800`, `1.5`; lengths such as `2rem`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `perspective:none`, `perspective:[800px]`, `perspective:$perspective` |
