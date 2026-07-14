# Inset Shadow and Ring Families Use `i`

TeaCSS uses `i` as the canonical inset mnemonic across the inset shadow and inside ring families.

- Public utilities are `i-shadow:`, `i-shadow-color:`, `i-ring-width:`, and `i-ring-color:`.
- Internal composition variables use `--T-i-shadow*` and `--T-i-ring*`.
- The theme configuration key is `iShadow`, and `@custom` theme steps use `--i-shadow-*`.
- The former `inset-shadow*`, `inset-ring*`, `insetShadow`, and `--inset-shadow-*` spellings are not aliases.
- Ring widths stay explicit: bare `ring` and bare `i-ring` are removed. Their former 1px behavior migrates to `ring-width:1` and `i-ring-width:1`; `ring:` and `i-ring:` shorthand forms are also absent.
