# Inset Shadow and Ring Families Use `i`

TeaCSS uses `i` as the canonical inset mnemonic across the inset shadow and inside ring families.

- Public utilities are `i-shadow:`, `i-shadow-color:`, bare `i-ring`, `i-ring-width:`, and `i-ring-color:`.
- Internal composition variables use `--T-i-shadow*` and `--T-i-ring*`.
- The theme configuration key is `iShadow`, and `@custom` theme steps use `--i-shadow-*`.
- The former `inset-shadow*`, `inset-ring*`, `insetShadow`, and `--inset-shadow-*` spellings are not aliases.
