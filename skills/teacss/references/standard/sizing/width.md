# `width`

Sets an explicit physical inline dimension for the element. TeaCSS exposes it through the w:, min-w:, and max-w: token prefixes.

Standard category: [sizing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `w:`, `min-w:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `0`, `0.5`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[calc(100%_-_2rem)]`); variable `$name` with fallback (e.g. `$size`, `$size\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `w:auto`, `w:1/2`, `w:[calc(100%_-_2rem)]` |
| `max-w:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `none`, `px`; numbers such as `0`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[calc(100%_-_2rem)]`); variable `$name` with fallback (e.g. `$size`, `$size\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `max-w:full`, `max-w:1/2`, `max-w:[calc(100%_-_2rem)]` |
