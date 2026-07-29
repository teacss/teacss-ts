# `rest-after`

Controls rest after, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the rest-after: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rest-after:` | named forms `none`, `x-weak`, `weak`, `medium`, `strong`, `x-strong`; numbers such as `120`; times such as `1s` | variable `$name` / `$name\|fallback`, CSS-wide keywords | `rest-after:none`, `rest-after:x-weak`, `rest-after:weak` |
