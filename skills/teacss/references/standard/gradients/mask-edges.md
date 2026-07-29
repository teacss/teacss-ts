# `mask-edges`

Controls mask edges, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through several token prefixes, including the mask-t-1-color:, mask-t-9-color:, and mask-b-1-color: forms.

Standard category: [gradients](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-t-1-color:`, `mask-t-9-color:`, `mask-b-1-color:`, `mask-b-9-color:`, `mask-l-1-color:`, `mask-l-9-color:`, `mask-r-1-color:`, `mask-r-9-color:`, `mask-x-1-color:`, `mask-x-9-color:`, `mask-y-1-color:`, `mask-y-9-color:` | named forms `black`, `transparent` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-t-1-color:black`, `mask-t-1-color:transparent`, `mask-t-9-color:black` |
| `mask-t-1-position:`, `mask-t-9-position:`, `mask-b-1-position:`, `mask-b-9-position:`, `mask-l-1-position:`, `mask-l-9-position:`, `mask-r-1-position:`, `mask-r-9-position:`, `mask-x-1-position:`, `mask-x-9-position:`, `mask-y-1-position:`, `mask-y-9-position:` | percentages such as `0%`, `50%`, `100%` | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `mask-t-1-position:0%`, `mask-t-1-position:50%`, `mask-t-1-position:100%` |

## Notes

- Rule kind: `composer`
