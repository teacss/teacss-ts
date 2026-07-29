# `border-spacing`

Controls border spacing, one part of the border drawn around the element. TeaCSS exposes it through the border-spacing:, border-spacing-x:, and border-spacing-y: token prefixes.

Standard category: [tables](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-spacing:` | theme scale `1x…9x` | variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-spacing:1x`, `border-spacing:2x`, `border-spacing:3x` |
| `border-spacing-x:`, `border-spacing-y:` | theme scale `1x…9x` | variable `$name` / `$name\|fallback` | `border-spacing-x:1x`, `border-spacing-x:2x`, `border-spacing-x:3x` |

## Notes

- Rule kind: `composer`
