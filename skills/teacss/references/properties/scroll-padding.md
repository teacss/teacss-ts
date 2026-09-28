# `scroll-padding`

Controls scroll padding, one part of scrolling behavior or scrollbar presentation.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `scroll-p:`, `scroll-p-x:`, `scroll-p-y:`, `scroll-p-inline:`, `scroll-p-block:`, `scroll-p-t:`, `scroll-p-r:`, `scroll-p-b:`, `scroll-p-l:`, `scroll-p-s:`, `scroll-p-e:`, `scroll-p-u:`, `scroll-p-n:` | nonnegative bare spacing multipliers such as `4`; theme scale `1x…9x`; nonnegative lengths such as `10px`; percentages such as `10%`; fractions such as `1/2`; `auto`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `scroll-p:4`, `scroll-p:auto`, `scroll-p:1/2` |

Negative values do not match.
