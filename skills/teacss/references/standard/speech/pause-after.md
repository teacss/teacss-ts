# `pause-after`

Controls pause after, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the pause-after: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `pause-after:` | named forms `none`, `x-weak`, `weak`, `medium`, `strong`, `x-strong`; numbers such as `200`; times such as `1s` | variable `$name` / `$name\|fallback`, CSS-wide keywords | `pause-after:none`, `pause-after:x-weak`, `pause-after:weak` |
