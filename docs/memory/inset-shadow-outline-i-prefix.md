# Inset Shadow and Shadow Outline Families Use `i`

TeaCSS uses `i` as the canonical inset mnemonic across the inset shadow and inside shadow-outline families.

- Public utilities are `i-shadow:`, `i-shadow-color:`, `i-shadow-outline-width:`, and `i-shadow-outline-color:`.
- Internal composition variables use `--T-i-shadow*` and `--T-i-shadow-outline*`.
- The theme configuration key is `iShadow`, and `@custom` theme steps use `--i-shadow-*`.
- The former `inset-shadow*`, `inset-ring*`, `ring-*`, `i-ring-*`, `boxrim-*`, and `i-boxrim-*` spellings are not aliases.
- Shadow-outline widths stay explicit: bare `shadow-outline` and bare `i-shadow-outline` are not utilities; use `shadow-outline-width:` and `i-shadow-outline-width:`. Migrate former ring and boxrim width, color, offset, and offset-color prefixes directly to their corresponding `shadow-outline-*` / `i-shadow-outline-*` forms.
