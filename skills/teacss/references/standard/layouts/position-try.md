# `position-try`

Sets anchor-position fallback order and fallback candidates with one shorthand. TeaCSS exposes it through the position-try: token prefix.

Standard category: [layouts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `position-try:` | documented names (57); `flip` name group (5; e.g. `flip-block`, `flip-inline`, `flip-start`); `span` name group (25; e.g. `span-top`, `span-bottom`, `span-left`); `self` name group (10; e.g. `self-start`, `self-end`, `self-x-start`); `none`, `center`, `top`, `bottom`, `left`, `right`, `start`, `end`, `x-start`, `x-end`, `y-start`, `y-end` (17 other documented names); arbitrary CSS `[value]` (e.g. `[most-height_flip-block]`, `[most-width_flip-inline,_--fallback]`); variable `$name` (e.g. `$try`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `position-try:none`, `position-try:[most-height_flip-block]`, `position-try:$try` |
