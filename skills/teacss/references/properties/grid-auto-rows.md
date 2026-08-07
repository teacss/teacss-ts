# `grid-auto-rows`

Controls grid auto rows, one part of CSS Grid track sizing or item placement.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `grid-auto-rows:` | named forms `auto`, `min`, `max`, `fr`; nonnegative numbers on the spacing scale such as `4` (`calc(var(--spacing) * 4)`, same as `gap:`); fractions such as `1/2`; lengths such as `10px`; percentages such as `10%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `grid-auto-rows:auto`, `grid-auto-rows:4`, `grid-auto-rows:[minmax(0,_1fr)]` |
