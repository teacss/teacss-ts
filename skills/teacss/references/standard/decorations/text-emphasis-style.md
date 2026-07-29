# `text-emphasis-style`

Sets the visual style used by text emphasis. TeaCSS exposes it through the text-emphasis-style: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-emphasis-style:` | named forms `none`, `filled`, `open`, `dot`, `circle`, `double-circle`, `triangle`, `sesame`; arbitrary CSS `[value]` (e.g. `[filled_dot]`); variable `$name` (e.g. `$style`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-emphasis-style:none`, `text-emphasis-style:[filled_dot]`, `text-emphasis-style:$style` |
