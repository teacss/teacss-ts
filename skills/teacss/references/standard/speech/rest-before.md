# `rest-before`

Controls rest before, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the rest-before: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rest-before:` | named forms `none`, `x-weak`, `weak`, `medium`, `strong`, `x-strong`; numbers such as `120`; times such as `1s` | variable `$name` / `$name\|fallback`, CSS-wide keywords | `rest-before:none`, `rest-before:x-weak`, `rest-before:weak` |
