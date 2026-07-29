# `block-size`

Sets the element's logical block dimension, which follows the writing mode. TeaCSS exposes it through the block-size:, min-block-size:, and max-block-size: token prefixes.

Standard category: [sizing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `block-size:`, `min-block-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `0`, `0.5`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[calc(100%_-_2rem)]`); variable `$name` with fallback (e.g. `$size`, `$size\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `block-size:auto`, `block-size:1/2`, `block-size:[calc(100%_-_2rem)]` |
| `max-block-size:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `full`, `screen`, `dvw`, `dvh`, `lvw`, `lvh`, `svw`, `svh`, `min`, `max`, `fit`, `stretch`, `contain`, `none`, `px`; numbers such as `0`, `4`; lengths such as `10px`; fractions such as `1/2`; arbitrary CSS `[value]` (e.g. `[calc(100%_-_2rem)]`); variable `$name` with fallback (e.g. `$size`, `$size\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `max-block-size:full`, `max-block-size:1/2`, `max-block-size:[calc(100%_-_2rem)]` |
