# Expanded Standard Preflight

Standard's existing default reset now covers common HTML element baselines in
addition to universal spacing, borders, and root typography. No new package,
preset name, or configuration field is required: `@preset "standard"` enables it.

## Visible changes

- Headings inherit font size and weight; links inherit color and decoration.
- Lists lose default markers. Add `role="list"` when an unstyled list must keep
  its list semantics in Safari/VoiceOver, or restore markers with utilities.
- Replaced media is block-level; images and videos have `max-width: 100%` and
  `height: auto`. Audio without controls stays hidden.
- Tables collapse borders; horizontal rules get one current-color top border.
- Hidden elements stay hidden despite media/summary display resets. The
  case-insensitive `hidden="until-found"` state retains native discovery;
  explicit display utilities can still override the low-specificity baseline.
- Small text uses 80%; sub/sup use 75% without enlarging surrounding line boxes.
  Titled abbreviations have dotted underlines, and progress aligns to text.
  Dialogs and popovers retain auto margins for native centering; closed elements
  stay hidden. Use explicit margin utilities for custom positioning.
- Code, keyboard, sample, and preformatted text use the theme's monospace stack
  at the surrounding font size. Form controls inherit application typography
  and text color, with transparent backgrounds and zero border radius.
- `::before` and `::after` gain the same zero-width solid border baseline as
  elements, so border-width utilities work without a separate style declaration.

Native appearance, keyboard focus outlines, disabled state, and disclosure
behavior remain available. This is not a brand theme or a global motion policy.

File-selector buttons also inherit the input's font, font settings, letter
spacing, and color without resetting their native border, background, or
appearance. Fieldsets use `min-inline-size: 0` instead of the native intrinsic
minimum, allowing their boxes to shrink in narrow layouts. This does not wrap
or resize oversized descendants; keep the appropriate content-sizing rules.
Grouped options in `select[multiple]` and `select[size]` restore a 20px
inline-start indent, preserving visual hierarchy in both LTR and RTL. Ungrouped
options are unchanged, and explicit padding utilities can override the indent.

## Migrating a site

Remove only site-level declarations that exactly duplicate the new baseline.
Keep brand fonts and colors, heading scales, control variants, animation curves,
page decorations, and layout overrides. For prose, use Shortcuts' `prose` family or
explicit typography and list utilities; the reset does not supply a document
design. Existing element-local `reset-*` shortcuts remain in Shortcuts.

Sites that relied on browser heading sizes, link decoration, list markers,
inline images, or native table spacing need explicit presentation after an
upgrade. Check forms, navigation, prose, and third-party embeds before removing
compatibility CSS. This change does not automatically upgrade consuming sites.

Programmatic `preflight: false` still disables reset and theme variables.
`preflight: "on-demand"` keeps the full reset and now retains both its sans and
monospace font dependencies even without matching utility tokens.
