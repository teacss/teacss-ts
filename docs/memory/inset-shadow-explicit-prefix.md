# Inset Shadow Families Use the Explicit `inset-shadow` Prefix

TeaCSS uses the full `inset-shadow` spelling across inset shadows and inside shadow outlines so the public syntax remains immediately understandable without an `i` mnemonic.

- Public utilities are `inset-shadow:`, `inset-shadow-color:`, `inset-shadow-outline-width:`, and `inset-shadow-outline-color:`.
- Internal composition variables use `--T-inset-shadow*` and `--T-inset-shadow-outline*`.
- The theme configuration key is `insetShadow`, and `@custom` theme steps use `--inset-shadow-*`.
- The former `i-shadow*`, `inset-ring*`, `ring-*`, `i-ring-*`, `boxrim-*`, and `i-boxrim-*` spellings are not aliases.
- Shadow-outline widths stay explicit: bare `shadow-outline` and bare `inset-shadow-outline` are not utilities; use `shadow-outline-width:` and `inset-shadow-outline-width:`. Migrate former ring and boxrim width, color, offset, and offset-color prefixes directly to their corresponding `shadow-outline-*` / `inset-shadow-outline-*` forms.
