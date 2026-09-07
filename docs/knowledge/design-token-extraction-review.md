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

The Design Story retains its 21 existing color roles and adds 46 entries,
including four already-established radius aliases. The shared data file drives
both the new specimen variables and copyable CSS definitions. All additions
are application-level conventions, not new Official preset defaults.

| Repeated source evidence | Design treatment |
| --- | --- |
| Astra button, toggle, menu/listbox actions, navigation, calendar and select | Hover/selected surface and text roles; secondary/accent text partners. |
| Astra invalid-field, input-group, number-field, dropzone, checkbox and radio-group | `color-invalid`, placeholder and read-only roles; retain separate control border contrast. |
| Astra outline-face, button-group, pagination and toast controls | Strong decorative/action border distinct from base separators and input borders. |
| Astra alert, badge, avatar, toast; Official alert/status/progress specimens | Information, success, warning and destructive soft background/border/text roles. Use existing TeaCSS blue/jade/amber/red choices rather than changing the brand to Astra's sky/green. |
| Astra modal-backdrop, dialog, alert-dialog, sheet and drawer | Backdrop color and optional blur. |
| Both control/field/button, calendar, OTP and color-picker families | Small/default/large control sizes, icon size, control gap/inline padding and panel/content spacing. Copyable CSS includes compact overrides matching default Standard sm. |
| Both checkbox/menu, field/popup, alert/code/toolbar, card/calendar/dialog | Existing sm/md/lg/xl radius aliases plus pill radius. |
| Astra field-shell, outline-face, tooltip, popup-surface and modal-surface | Control, tooltip, popover and modal shadow roles over Standard shadow scales. |
| Both focus/control-disabled, disclosure, overlay, icon and progress patterns | Focus width/offset, disabled opacity, 150/200/300ms durations and standard easing. |

## Boundaries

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
- This change does not edit Astra or replace existing Official declarations.
  Applications explicitly apply the documented variable-valued utilities.

The current-state contract remains [v00](../proposals/v00-teacss.md).
