# `scroll-margin`

Controls scroll margin, one part of scrolling behavior or scrollbar presentation.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `scroll-m:`, `scroll-m-x:`, `scroll-m-y:`, `scroll-m-inline:`, `scroll-m-block:`, `scroll-m-t:`, `scroll-m-r:`, `scroll-m-b:`, `scroll-m-l:`, `scroll-m-s:`, `scroll-m-e:`, `scroll-m-u:`, `scroll-m-n:` | bare spacing multipliers such as `4` and `-4`; theme scale `1x…9x`; positive or negative lengths such as `10px` and `-10px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `scroll-m:4`, `scroll-m:-4`, `scroll-m:[24px]` |

`scroll-margin` is length-only: bare `auto`, percentages, and fractions do not
match.
