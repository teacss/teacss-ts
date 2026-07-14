# Inset Shadow and Boxrim Families Use `i`

TeaCSS uses `i` as the canonical inset mnemonic across the inset shadow and inside boxrim families.

- Public utilities are `i-shadow:`, `i-shadow-color:`, `i-boxrim-width:`, and `i-boxrim-color:`.
- Internal composition variables use `--T-i-shadow*` and `--T-i-boxrim*`.
- The theme configuration key is `iShadow`, and `@custom` theme steps use `--i-shadow-*`.
- The former `inset-shadow*`, `inset-ring*`, `insetShadow`, and `--inset-shadow-*` spellings are not aliases.
- Boxrim widths stay explicit: bare `boxrim` and bare `i-boxrim` are not utilities; use `boxrim-width:` and `i-boxrim-width:`. Rename the former `ring-width:`, `ring-color:`, `ring-offset:`, `ring-offset-color:`, `i-ring-width:`, and `i-ring-color:` prefixes directly to their corresponding `boxrim-*` / `i-boxrim-*` forms; no old spelling remains as an alias.
