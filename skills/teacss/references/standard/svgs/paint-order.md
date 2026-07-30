# `paint-order`

Controls the order in which SVG fill, stroke, and markers are painted.

See [svgs composition](index.md) before combining this form with related utilities.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `paint-order:` | named forms `normal`, `fill`, `stroke`, `markers`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `paint-order:normal`, `paint-order:fill`, `paint-order:stroke` |
