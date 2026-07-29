# `border-radius`

Rounds border corners. Use radius: for every corner, radius-t:/radius-r:/radius-b:/radius-l: for two-corner side shorthands, and radius-tl:/radius-ss: style tokens for one corner. TeaCSS exposes it through several token prefixes, including the radius:, radius-t:, and radius-r: forms.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `radius:`, `radius-t:`, `radius-r:`, `radius-b:`, `radius-l:`, `radius-s:`, `radius-e:`, `radius-u:`, `radius-n:` | theme scale `1x…6x`; named forms `none`, `full`; arbitrary CSS `[value]` (e.g. `[10px_20px]`, `[10px_20px/30px_40px]`); variable `$name` (e.g. `$edgeRadius`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `radius:none`, `radius:[10px_20px/30px_40px]`, `radius:[10px_20px]` |
| `radius-tl:`, `radius-tr:`, `radius-br:`, `radius-bl:`, `radius-ss:`, `radius-se:`, `radius-es:`, `radius-ee:` | theme scale `1x…6x`; named forms `none`, `full`; arbitrary CSS `[value]` (e.g. `[10px_20px]`); variable `$name` (e.g. `$edgeRadius`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `radius-tl:none`, `radius-tl:[10px_20px]`, `radius-tl:$edgeRadius` |

## Usage notes

`radius:` targets all corners, side forms target two corners, and corner forms target one corner. Elliptical slash syntax is demonstrated only on the all-corner and side profiles.
