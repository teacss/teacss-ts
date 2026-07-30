# `border-radius`

Rounds border corners. Use radius: for every corner, radius-t:/radius-r:/radius-b:/radius-l: for two-corner side shorthands, and radius-tl:/radius-ss: style tokens for one corner.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `radius:`, `radius-t:`, `radius-r:`, `radius-b:`, `radius-l:`, `radius-s:`, `radius-e:`, `radius-u:`, `radius-n:` | theme scale `1x…6x`; named forms `none`, `full`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `radius:none`, `radius:[10px_20px/30px_40px]`, `radius:[10px_20px]` |
| `radius-tl:`, `radius-tr:`, `radius-br:`, `radius-bl:`, `radius-ss:`, `radius-se:`, `radius-es:`, `radius-ee:` | theme scale `1x…6x`; named forms `none`, `full`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `radius-tl:none`, `radius-tl:[10px_20px]`, `radius-tl:$edgeRadius` |

## Usage notes

`radius:` targets all corners, side forms target two corners, and corner forms target one corner. Elliptical slash syntax is demonstrated only on the all-corner and side profiles.
