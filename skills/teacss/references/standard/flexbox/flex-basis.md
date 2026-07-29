# `flex-basis`

Controls flex basis, one part of how flex containers or flex items distribute space. TeaCSS exposes it through the flex-basis: token prefix.

Standard category: [flexbox](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `flex-basis:` | theme scale `1x…9x`; container scale `1c…9c`; named forms `auto`, `full`, `content`, `min`, `max`, `fit`, `stretch`, `contain`, `px`; numbers such as `2`; fractions such as `1/2`, `2/3`; arbitrary CSS `[value]` (e.g. `[10px]`); variable `$name` (e.g. `$basis`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `flex-basis:auto`, `flex-basis:1/2`, `flex-basis:[10px]` |
