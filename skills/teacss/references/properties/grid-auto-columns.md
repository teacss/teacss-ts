# `grid-auto-columns`

Controls grid auto columns, one part of CSS Grid track sizing or item placement.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `grid-auto-columns:` | named forms `auto`, `min`, `max`, `fr`; nonnegative numbers on the spacing scale such as `4` (`calc(var(--spacing) * 4)`, same as `gap:`); fractions such as `1/2`; lengths such as `10px`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `grid-auto-columns:auto`, `grid-auto-columns:4`, `grid-auto-columns:[minmax(0,_1fr)]` |
