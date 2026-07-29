# `scroll-margin`

Controls scroll margin, one part of scrolling behavior or scrollbar presentation. TeaCSS exposes it through several token prefixes, including the scroll-m:, scroll-m-x:, and scroll-m-y: forms.

Standard category: [scrolling](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `scroll-m:`, `scroll-m-x:`, `scroll-m-y:`, `scroll-m-a:`, `scroll-m-c:`, `scroll-m-t:`, `scroll-m-r:`, `scroll-m-b:`, `scroll-m-l:`, `scroll-m-s:`, `scroll-m-e:`, `scroll-m-u:`, `scroll-m-n:` | theme scale `1x…9x`; arbitrary CSS `[value]` (e.g. `[24px]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `scroll-m:1x`, `scroll-m:[24px]`, `scroll-m:2x` |
