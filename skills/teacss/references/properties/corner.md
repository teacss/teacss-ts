# `corner`

Sets corner radius and corner shape together. Use it when a radius and a bevel, notch, scoop, or superellipse curve belong to the same corner group.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `corner:`, `corner-t:`, `corner-r:`, `corner-b:`, `corner-l:`, `corner-s:`, `corner-e:`, `corner-u:`, `corner-n:`, `corner-tl:`, `corner-tr:`, `corner-br:`, `corner-bl:`, `corner-ss:`, `corner-se:`, `corner-es:`, `corner-ee:` | theme scale `1x…6x`; named forms `none`, `full`, `round`, `scoop`, `bevel`, `notch`, `square`, `squircle`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `corner:none`, `corner:[10px_bevel]`, `corner:$corner` |
