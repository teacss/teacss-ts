# `mask-clip`

Controls mask clip, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through the mask-clip: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-clip:` | named forms `border-box`, `padding-box`, `content-box`, `fill-box`, `stroke-box`, `view-box`, `no-clip`; arbitrary CSS `[value]` (e.g. `[content-box]`); variable `$name` (e.g. `$clip`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-clip:border-box`, `mask-clip:[content-box]`, `mask-clip:$clip` |
