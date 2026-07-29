# `paint-order`

Controls the order in which SVG fill, stroke, and markers are painted. TeaCSS exposes it through the paint-order: token prefix.

Standard category: [svgs](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `paint-order:` | named forms `normal`, `fill`, `stroke`, `markers` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `paint-order:normal`, `paint-order:fill`, `paint-order:stroke` |
