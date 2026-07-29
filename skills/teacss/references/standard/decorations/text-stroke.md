# `text-stroke`

Controls text stroke, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-stroke: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-stroke:` | arbitrary CSS `[value]` (e.g. `[1px_currentColor]`, `[2px_red]`); variable `$name` (e.g. `$value`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-stroke:[1px_currentColor]`, `text-stroke:$value`, `text-stroke:[2px_red]` |

## Notes

- Tier: `advanced`
- Rule kind: `shorthand`
- Browser gate: Non-standard WebKit-prefixed shorthand; confirm browser support before production use.
