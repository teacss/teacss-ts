# `mask-mode`

Controls mask mode, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through the mask-mode: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-mode:` | named forms `alpha`, `luminance`, `match-source`; arbitrary CSS `[value]` (e.g. `[alpha]`); variable `$name` (e.g. `$mode`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-mode:alpha`, `mask-mode:[alpha]`, `mask-mode:$mode` |
