# `dynamic-range-limit`

Limits how much HDR headroom descendants may use when rendering high dynamic range colors.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `dynamic-range-limit:` | named forms `standard`, `no-limit`, `constrained`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `dynamic-range-limit:standard`, `dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)]`, `dynamic-range-limit:no-limit` |
