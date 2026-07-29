# `height`

Sets an explicit physical block dimension for the element. TeaCSS exposes it through the h:, min-h:, and max-h: token prefixes.

Standard category: [sizing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `h:`, `min-h:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `0`, `0.5`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[calc(100%_-_2rem)]`); variable `$name` with fallback (e.g. `$size`, `$size\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `h:auto`, `h:1/2`, `h:[calc(100%_-_2rem)]` |
| `max-h:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `none`, `px`; numbers such as `0`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[calc(100%_-_2rem)]`); variable `$name` with fallback (e.g. `$size`, `$size\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `max-h:full`, `max-h:1/2`, `max-h:[calc(100%_-_2rem)]` |
