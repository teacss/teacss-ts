# `rule-color`

Sets the color used by rule. TeaCSS exposes it through the rule-color:, rule-column-color:, and rule-row-color: token prefixes.

Standard category: [gutters](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `rule-color:`, `rule-column-color:`, `rule-row-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`, `[red,_blue]`, `[repeat(2,_red,_blue)]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`, `$ruleColor`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `rule-color:gray-100`, `rule-color:red-500/50`, `rule-color:[#abc]` |

## Notes

- Tier: `experimental`
- Browser gate: CSS gap decorations are a draft feature with limited browser support.
