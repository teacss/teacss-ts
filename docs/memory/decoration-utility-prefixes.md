# Decoration utility prefixes omit `text-`

TeaCSS uses the established decoration-family prefixes for these focused text-decoration controls:

- `decoration-skip-ink:`, `decoration-skip-box:`, `decoration-skip-inset:`, `decoration-skip-self:`, and `decoration-skip-spaces:` emit their matching `text-decoration-skip-*` CSS properties.
- `underline-position:` emits `text-underline-position`.
- `emphasis-skip:` emits `text-emphasis-skip`.

The longer `text-decoration-skip-*`, `text-underline-position:`, and `text-emphasis-skip:` TeaCSS tokens are not aliases. Keep the CSS property names intact in emitted CSS, browser-support checks, W3C references, and Storybook property titles.
