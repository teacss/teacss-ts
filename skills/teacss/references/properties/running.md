# `running`

Names an element as a running header or footer source for paged media.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `running:` | named forms `none`, `chapter`, `--folio`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `running:none`, `running:$name`, `running:--folio` |

## Notes

- Tier: `experimental`
- `running:` follows the separate `running` property in the GCPM alternative
  proposal. It is not the `position:running(<name>)` syntax from the primary
  proposal.
- Browser gate: support is renderer-dependent. Verify the target print engine
  or document formatter before relying on it.
