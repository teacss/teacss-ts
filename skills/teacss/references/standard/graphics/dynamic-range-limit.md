# `dynamic-range-limit`

Limits how much HDR headroom descendants may use when rendering high dynamic range colors. TeaCSS exposes it through the dynamic-range-limit: token prefix.

Standard category: [graphics](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `dynamic-range-limit:` | named forms `standard`, `no-limit`, `constrained`; arbitrary CSS `[value]` (e.g. `[dynamic-range-limit-mix(standard_40%,no-limit_60%)]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `dynamic-range-limit:standard`, `dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)]`, `dynamic-range-limit:no-limit` |
