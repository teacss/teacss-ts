# `gap`

Sets gutters between grid or flex items without adding extra spacing at the container edges. TeaCSS exposes it through the gap:, gap-column:, and gap-row: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `gap:`, `gap-column:`, `gap-row:` | theme scale `1x…9x`; named forms `normal`; numbers such as `0` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `gap:0`, `gap:1x`, `gap:2x` |
