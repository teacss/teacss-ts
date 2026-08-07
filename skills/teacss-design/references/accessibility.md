# Accessibility

Accessibility is a design constraint, not a remediation pass. Most of it is
decided while choosing colors, sizes, and states — which is why it belongs in
the same loop as the rest of the visual work. Semantics (roles, names,
relationships) live in markup; this file covers what the styling layer owns.

## Focus

An interface that cannot be operated by keyboard is broken for everyone who
is not using a mouse right now.

```html
<button class="outline-width:2@focus-visible outline-offset:2 outline-color:iris-800">
  Save
</button>
```

- Use `@focus-visible`, not `@focus`, so pointer users do not see a ring on
  every click while keyboard users always do.
- Keep `outline-offset:2` so the ring reads against the control's own border,
  and check it against every surface the control sits on.
- Never write `outline-style:none` without a visible replacement. When the
  ring must not affect layout, use the shadow outline slot instead:
  `shadow-outline-width:2@focus-visible shadow-outline-color:iris-800/40`.
- Composite widgets show focus on the container: `@focus-within` for a field
  wrapper that owns the border, `@in-focus` for a descendant that reacts to
  focus anywhere above it.
- Focus order follows DOM order. Reordering visually with flex or grid
  properties without matching the DOM makes the tab sequence jump around the
  screen.

## Targets and spacing

`44px` is the practical minimum touch target: `min-h:11 min-w:11`. Keep the
visual size the design wants and grow the target with padding, or enlarge it
only where it matters:

```html
<button class="inline-centered w:8 h:8 min-h:11@pointer-coarse min-w:11@pointer-coarse">
  ...
</button>
```

Adjacent targets need separation as much as size — `gap:2` between icon
buttons prevents mis-taps that no target size can fix.

## Contrast and color independence

- Body text uses `text-color:gray-950`, secondary text `text-color:gray-900`.
  Do not build hierarchy with `opacity:` — it produces contrast values that
  cannot be reasoned about and drags in the background behind the element.
- Verify contrast on both modes and on every surface the text can land on,
  including the translucent ones.
- Never carry meaning in hue alone. An error is a color *and* an icon *and* a
  message; a selected row is a color *and* a checkmark or a border.
- `@contrast-more` is where a higher-contrast variant belongs — raise border
  and text steps, thicken a focus ring (`outline-width:3@contrast-more`)
  rather than restyling the whole component.
- Under `@forced-colors` the system replaces colors. Keep the structure
  visible: add `border-width:1@forced-colors` where the design relied on
  background color alone, and do not reach for `forced-color-adjust:none`
  except for content that is genuinely a picture.

## Forms

- The visible label is the label; a placeholder is a hint that disappears
  exactly when it is needed. Style hints with `@::placeholder`, never as a
  substitute for a label.
- Validate on the user's terms: `@user-invalid` reflects state after the user
  has interacted, while `@invalid` fires while they are still typing.

  ```html
  <input class="border-color:gray-600 border-color:red-500@user-invalid" />
  ```

- Pair the input state with a message that names the fix, and connect them in
  markup so it is announced.
- `@peer-*` relations let a label or hint react to the input's state without
  wrapping it: mark the input `peer`, then style the sibling with
  `text-color:red-950@peer-user-invalid`.
- Native controls get their blank slate from the reset profiles
  (`reset-input`, `reset-textarea`, `reset-select`, `reset-checkbox`,
  `reset-radio`, `reset-button`) — after which every state must be redrawn,
  including focus.
- `field-sizing:content` lets a textarea grow with its content instead of
  forcing the user to scroll inside a two-line box.

## Disabled and inert

A `disabled` control is removed from the tab order, so a user who cannot
reach it also cannot discover why it is unavailable. When the reason matters,
prefer an `aria-disabled` control that stays focusable and explains itself.
Style both paths:

```html
<button class="opacity:60@aria-disabled cursor:not-allowed@aria-disabled">
  Publish
</button>
```

Keep disabled styling legible — a disabled control still has to be readable.
`interactivity:inert` removes a whole subtree from interaction; use it for
content behind a modal, not as a styling shortcut.

## Screen-reader-only content

`sr:only` hides content visually while keeping it announced: an icon
button's name in markup is better, but `sr:only` covers table captions,
context for repeated links, and live-region text. `sr:visible` restores it —
the classic pairing is a skip link that appears on focus:

```html
<a class="sr:only sr:visible@focus" href="#main">Skip to content</a>
```

Do not hide anything with `sr:only` that sighted users also need.

## Environment preferences

| Condition | Owed behavior |
| --- | --- |
| `@motion-reduce` | Remove movement, keep the state change legible |
| `@transparency-reduce` | Replace glass with an opaque surface |
| `@contrast-more` | Stronger borders, text, and focus rings |
| `@forced-colors` | Structure survives without author colors |
| `@pointer-coarse` | Larger targets and spacing |
| `@os-dark` / `@os-light` | Follow the system when there is no in-app control |

## Checks

- Every interactive element has a visible `@focus-visible` state.
- Touch targets reach 44px, with spacing between neighbours.
- No meaning carried by color alone; no hierarchy built from opacity.
- Validation reacts after interaction and explains the fix.
- Disabled controls are readable, and unavailable actions are explainable.
- Reduced motion, reduced transparency, more contrast, and forced colors all
  have answers.
