# `outline`

Sets outline width, style, and color as a focus-friendly line outside the border edge. TeaCSS exposes it through the outline: token prefix.

Standard category: [outlines](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `outline:` | arbitrary CSS `[value]` (e.g. `[2px_solid_red]`); variable `$name` (e.g. `$outline`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `outline:[2px_solid_red]`, `outline:$outline` |

## Notes

- Rule kind: `shorthand`
