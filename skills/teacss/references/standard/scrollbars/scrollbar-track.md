# `scrollbar-track`

Controls scrollbar track, one part of scrolling behavior or scrollbar presentation. TeaCSS exposes it through the scrollbar-track: token prefix.

Standard category: [scrollbars](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `scrollbar-track:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `scrollbar-track:gray-100`, `scrollbar-track:red-500/50`, `scrollbar-track:[#abc]` |

## Notes

- Rule kind: `composer`
