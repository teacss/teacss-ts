# `inline-size`

Sets the element's logical inline dimension, which follows the writing mode. TeaCSS exposes it through the inline-size:, min-inline-size:, and max-inline-size: token prefixes.

Standard category: [sizing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `inline-size:`, `min-inline-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `0`, `0.5`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[calc(100%_-_2rem)]`); variable `$name` with fallback (e.g. `$size`, `$size\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `inline-size:auto`, `inline-size:1/2`, `inline-size:[calc(100%_-_2rem)]` |
| `max-inline-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `none`, `px`; numbers such as `0`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[calc(100%_-_2rem)]`); variable `$name` with fallback (e.g. `$size`, `$size\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `max-inline-size:full`, `max-inline-size:1/2`, `max-inline-size:[calc(100%_-_2rem)]` |
