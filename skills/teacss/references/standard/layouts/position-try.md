# `position-try`

Sets anchor-position fallback order and fallback candidates with one shorthand.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `position-try:` | documented names (57); `flip` name group (5; e.g. `flip-block`, `flip-inline`, `flip-start`); `span` name group (25; e.g. `span-top`, `span-bottom`, `span-left`); `self` name group (10; e.g. `self-start`, `self-end`, `self-x-start`); `none`, `center`, `top`, `bottom`, `left`, `right`, `start`, `end`, `x-start`, `x-end`, `y-start`, `y-end` (5 additional documented names); arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `position-try:none`, `position-try:[most-height_flip-block]`, `position-try:$try` |
