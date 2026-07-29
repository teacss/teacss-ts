# `caret-animation`

Controls whether the text insertion caret blinks automatically or stays under script/user-agent control. TeaCSS exposes it through the caret-animation: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `caret-animation:` | named forms `auto`, `manual`; arbitrary CSS `[value]` (e.g. `[manual]`); variable `$name` (e.g. `$caretAnimation`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `caret-animation:auto`, `caret-animation:[manual]`, `caret-animation:$caretAnimation` |
