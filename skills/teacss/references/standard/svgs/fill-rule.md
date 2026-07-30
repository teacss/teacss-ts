# `fill-rule`

Chooses the algorithm that decides which parts of an SVG shape count as the inside of the fill.

See [svgs composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `fill-rule:` | named forms `nonzero`, `evenodd`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `fill-rule:nonzero`, `fill-rule:evenodd` |
