# `animation-fill-mode`

Controls animation fill mode, one part of how CSS animations run over time.

See [animations composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `animation-fill:` | named forms `none`, `forwards`, `backwards`, `both`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `animation-fill:none`, `animation-fill:[none,_both]`, `animation-fill:$fillMode` |
