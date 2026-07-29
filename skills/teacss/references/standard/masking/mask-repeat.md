# `mask-repeat`

Controls mask repeat, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through the mask-repeat: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-repeat:` | named forms `repeat`, `repeat-x`, `repeat-y`, `no-repeat`, `space`, `round`; arbitrary CSS `[value]` (e.g. `[repeat_space]`); variable `$name` (e.g. `$repeat`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-repeat:repeat`, `mask-repeat:[repeat_space]`, `mask-repeat:$repeat` |
