# `corner`

Sets corner radius and corner shape together. Use it when a radius and a bevel, notch, scoop, or superellipse curve belong to the same corner group.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `corner:`, `corner-t:`, `corner-r:`, `corner-b:`, `corner-l:`, `corner-s:`, `corner-e:`, `corner-u:`, `corner-n:`, `corner-tl:`, `corner-tr:`, `corner-br:`, `corner-bl:`, `corner-ss:`, `corner-se:`, `corner-es:`, `corner-ee:` | theme scale `1x…9x`; named forms `none`, `round`, `scoop`, `bevel`, `notch`, `square`, `squircle`; percentages such as `50%`, `100%`; lengths such as `10px`; fractions such as `1/2`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `corner:none`, `corner:7x`, `corner:[10px_bevel]` |
