# `animation-delay`

Controls animation delay, one part of how CSS animations run over time.

See [animations composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-delay:` | numbers such as `0`, `-200`, `200`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-delay:0`, `animation-delay:[calc(1s_-_200ms)]`, `animation-delay:$delay` |
