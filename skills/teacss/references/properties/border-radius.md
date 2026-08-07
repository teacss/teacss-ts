# `border-radius`

Rounds border corners. Use `rd:` for every corner,
`rd-t:`/`rd-r:`/`rd-b:`/`rd-l:` for two-corner side shorthands, and
`rd-tl:`/`rd-ss:` forms for one corner.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `rd:`, `rd-t:`, `rd-r:`, `rd-b:`, `rd-l:`, `rd-s:`, `rd-e:`, `rd-u:`, `rd-n:` | theme scale `1x…9x`; named forms `none`; percentages such as `50%`, `100%`; lengths such as `10px`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rd:none`, `rd:7x`, `rd:[10px_20px/30px_40px]` |
| `rd-tl:`, `rd-tr:`, `rd-br:`, `rd-bl:`, `rd-ss:`, `rd-se:`, `rd-es:`, `rd-ee:` | theme scale `1x…9x`; named forms `none`; percentages such as `50%`, `100%`; lengths such as `10px`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `rd-tl:none`, `rd-tl:9x`, `rd-tl:$edgeRadius` |

## Usage notes

`rd:` targets all corners, side forms target two corners, and corner forms
target one corner. Elliptical slash syntax is demonstrated only on the
all-corner and side profiles. There is no bare `rd`; only the documented
`rd*` forms are valid.
