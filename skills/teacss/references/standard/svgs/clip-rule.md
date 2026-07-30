# `clip-rule`

Chooses the fill algorithm used when an SVG clip path has overlapping regions.

See [svgs composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `clip-rule:` | named forms `nonzero`, `evenodd`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `clip-rule:nonzero`, `clip-rule:evenodd` |
