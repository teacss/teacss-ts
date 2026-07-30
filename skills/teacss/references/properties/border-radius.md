# `border-radius`

Rounds border corners. Use radius: for every corner, radius-t:/radius-r:/radius-b:/radius-l: for two-corner side shorthands, and radius-tl:/radius-ss: style tokens for one corner.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `radius:`, `radius-t:`, `radius-r:`, `radius-b:`, `radius-l:`, `radius-s:`, `radius-e:`, `radius-u:`, `radius-n:` | theme scale `1x…9x`; named forms `none`, `full`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `radius:none`, `radius:7x`, `radius:[10px_20px/30px_40px]` |
| `radius-tl:`, `radius-tr:`, `radius-br:`, `radius-bl:`, `radius-ss:`, `radius-se:`, `radius-es:`, `radius-ee:` | theme scale `1x…9x`; named forms `none`, `full`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `radius-tl:none`, `radius-tl:9x`, `radius-tl:$edgeRadius` |

## Usage notes

`radius:` targets all corners, side forms target two corners, and corner forms target one corner. Elliptical slash syntax is demonstrated only on the all-corner and side profiles.
