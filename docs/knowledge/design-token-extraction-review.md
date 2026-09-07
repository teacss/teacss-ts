# Design token extraction review

Reviewed Astra's clean local checkout against remote `master` at
`6a9fbf447892614f8b281d9e5d15281416c8af3f`, using `git ls-remote` on 2026-09-07.
[Pinned source](https://github.com/teasim/astrosim/tree/6a9fbf447892614f8b281d9e5d15281416c8af3f/packages/astra/src).

Scope: all Official component source files and their shared control, typography,
overlay and transition foundations; all 79 Astra component recipes, its recipe
barrel and CSS entry. Cross-source scans cover static colors, dimensions,
spacing, radius, shadows, opacity, motion and CSS variable references. Runtime
style writes were checked for ownership, not audited for application logic.

## Selected roles

The Design Story displays 22 base color roles and 20 additional color entries.
Standard-owned radius, spacing and shadow scales are referenced directly,
without aliases. The shared data file drives
the displayed definitions. These selected roles now ship as Official theme
defaults; specimens consume them without local variable injection. Standard
supplies the palette/scales and theme preflight. Applications can override them.

| Repeated source evidence | Design treatment |
| --- | --- |
| Astra button, toggle, menu/listbox actions, navigation, calendar and select | Hover/selected surface and text roles; neutral/accent text partners. Neutral replaces the former secondary role and uses gray by default, with mauve/slate/sage/olive/sand as the only other families. |
| Astra invalid-field, input-group, number-field, dropzone, checkbox and radio-group | `color-invalid`, placeholder and read-only roles; retain separate control border contrast. |
| Astra outline-face, button-group, pagination and toast controls | Strong decorative/action border distinct from base separators and input borders. |
| Astra alert, badge, avatar, toast; Official alert/status/progress specimens | Information, success, warning and destructive soft background/border/text roles. Use existing TeaCSS blue/jade/amber/red choices rather than changing the brand to Astra's sky/green. |
| Astra modal-backdrop, dialog, alert-dialog, sheet and drawer | Backdrop color; blur stays an explicit utility. |
| Both control/field/button, calendar, OTP and color-picker families | Retain component geometry and reuse Standard sizing/spacing utilities; no global control or icon size aliases. |
| Both checkbox/menu, field/popup, alert/code/toolbar, card/calendar/dialog | Reuse Standard radius 2x/4x/5x/6x and literal pill geometry, without new variables. |
| Astra field-shell, outline-face, tooltip, popup-surface and modal-surface | Reuse Standard shadow 1x/3x/4x/5x without semantic aliases. |
| Both focus/control-disabled, disclosure, overlay, icon and progress patterns | Retain existing focus, disabled and motion styles; use Standard utilities, not new global aliases. |

## Boundaries

- Official defines only semantic color defaults. Shared non-color tokens belong
  to Standard when needed; this extraction adds none.
- `sm`, `md`, `lg` and `xl` are reserved for breakpoints in the design
  vocabulary. Size levels use numeric `1x`, `2x`, `3x`. Standard's background,
  foreground and border are displayed for reference, not copied into definitions.

- Status foregrounds target neutral/soft surfaces. Do not use them as inverse
  text on solid status buttons. Solid button color pairs require a separate
  contrast decision; semantic names are not contrast certification.
- Existing typography roles already coordinate size and leading. Keep
  `text-control`, `text-body`, `text-caption` and Standard scales rather than
  adding a parallel type system.
- Layout settings remain `--site-gutter`, `--site-content-width` and
  `--frame-offset`; do not turn every one-off measure into a global variable.
- Local z-index 1/2, floating actions at 40 and portal/toast layers at 50 are
  context-dependent. A universal layering scale would require coordinated
  portal behavior. Native top-layer ordering is not a z-index token.
- Shiki syntax colors, artwork, gradients and native/forced system colors keep
  their renderer or platform ownership. Code diff/highlight surfaces can use
  the status roles where appropriate without creating duplicate code palettes.
- Available space, anchor coordinates, active-tab measurements, progress/meter
  values, marquee timing and drag transforms remain runtime/component data.
- Astra is unchanged. Official now supplies defaults, while components consume
  the documented variable-valued utilities explicitly; geometry is unchanged.

The current-state contract remains [v00](../proposals/v00-teacss.md).
