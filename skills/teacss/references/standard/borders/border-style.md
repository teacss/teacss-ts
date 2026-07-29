# `border-style`

Sets the visual style used by border. TeaCSS exposes it through several token prefixes, including the border-style:, border-t-style:, and border-r-style: forms.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-style:`, `border-t-style:`, `border-r-style:`, `border-b-style:`, `border-l-style:`, `border-x-style:`, `border-y-style:`, `border-a-style:`, `border-c-style:`, `border-s-style:`, `border-e-style:`, `border-u-style:`, `border-n-style:` | named forms `solid`, `dashed`, `dotted`, `double`, `groove`, `ridge`, `inset`, `outset`, `hidden`, `none` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-style:solid`, `border-style:dashed`, `border-style:dotted` |
