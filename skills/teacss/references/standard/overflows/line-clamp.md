# `line-clamp`

Limits text to a fixed number of lines and clips the overflow. TeaCSS exposes it through the line-clamp: token prefix.

Standard category: [overflows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `line-clamp:` | numbers such as `1`, `2`, `3` | variable `$name` / `$name\|fallback` | `line-clamp:1`, `line-clamp:2`, `line-clamp:3` |

## Notes

- Tier: `advanced`
- Rule kind: `composite`
- Browser gate: Uses the legacy WebKit clamp composite utility; it is not the standard line-clamp shorthand.
