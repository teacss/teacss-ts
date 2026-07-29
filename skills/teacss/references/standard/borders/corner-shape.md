# `corner-shape`

Changes the curve used inside nonzero border-radius corners, such as bevel, notch, scoop, squircle, or superellipse(). TeaCSS exposes it through several token prefixes, including the corner-shape:, corner-t-shape:, and corner-r-shape: forms.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `corner-shape:`, `corner-t-shape:`, `corner-r-shape:`, `corner-b-shape:`, `corner-l-shape:`, `corner-s-shape:`, `corner-e-shape:`, `corner-u-shape:`, `corner-n-shape:`, `corner-tl-shape:`, `corner-tr-shape:`, `corner-br-shape:`, `corner-bl-shape:`, `corner-ss-shape:`, `corner-se-shape:`, `corner-es-shape:`, `corner-ee-shape:` | named forms `round`, `scoop`, `bevel`, `notch`, `square`, `squircle`; arbitrary CSS `[value]` (e.g. `[round_scoop]`, `[superellipse(2)]`); variable `$name` (e.g. `$cornerShape`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `corner-shape:round`, `corner-shape:[round_scoop]`, `corner-shape:$cornerShape` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Borders Level 4 shape controls have limited browser support.
