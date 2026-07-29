# `view-timeline-name`

Names a view progress timeline so animations can reference it. TeaCSS exposes it through the view-timeline-name: token prefix.

Standard category: [scrolling](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `view-timeline-name:` | named forms `none`, `--reveal`, `--page` | variable `$name` / `$name\|fallback`, CSS-wide keywords | `view-timeline-name:none`, `view-timeline-name:--reveal`, `view-timeline-name:--page` |
