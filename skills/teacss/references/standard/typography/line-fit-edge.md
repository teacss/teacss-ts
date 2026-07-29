# `line-fit-edge`

Chooses the font metrics used to measure inline box height in a line. TeaCSS exposes it through the line-fit-edge: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `line-fit-edge:` | named forms `leading`, `text`, `ideographic`, `ideographic-ink`; arbitrary CSS `[value]` (e.g. `[cap_alphabetic]`); variable `$name` (e.g. `$lineFitEdge`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `line-fit-edge:leading`, `line-fit-edge:[cap_alphabetic]`, `line-fit-edge:$lineFitEdge` |
