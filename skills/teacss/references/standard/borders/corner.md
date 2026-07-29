# `corner`

Sets corner radius and corner shape together. Use it when a radius and a bevel, notch, scoop, or superellipse curve belong to the same corner group. TeaCSS exposes it through several token prefixes, including the corner:, corner-t:, and corner-r: forms.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `corner:`, `corner-t:`, `corner-r:`, `corner-b:`, `corner-l:`, `corner-s:`, `corner-e:`, `corner-u:`, `corner-n:`, `corner-tl:`, `corner-tr:`, `corner-br:`, `corner-bl:`, `corner-ss:`, `corner-se:`, `corner-es:`, `corner-ee:` | theme scale `1x…6x`; named forms `none`, `full`, `round`, `scoop`, `bevel`, `notch`, `square`, `squircle`; arbitrary CSS `[value]` (e.g. `[10px_bevel]`, `[10px_20px_scoop_notch]`, `[12px_superellipse(2)]`); variable `$name` (e.g. `$corner`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `corner:none`, `corner:[10px_bevel]`, `corner:$corner` |
