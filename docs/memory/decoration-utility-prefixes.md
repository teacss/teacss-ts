# Decoration utility prefixes

TeaCSS shortens focused text-decoration controls where the decoration context remains unambiguous, while the text-emphasis family keeps the complete CSS property spelling:

- `decoration-skip-ink:`, `decoration-skip-box:`, `decoration-skip-inset:`, `decoration-skip-self:`, and `decoration-skip-spaces:` emit their matching `text-decoration-skip-*` CSS properties.
- `underline-position:` emits `text-underline-position`.
- Bare `text-emphasis` emits `text-emphasis: filled`, letting the writing mode choose the default mark shape.
- `text-emphasis-style:`, `text-emphasis-color:`, `text-emphasis-position:`, and `text-emphasis-skip:` emit their matching CSS properties.

The longer `text-decoration-skip-*` and `text-underline-position:` TeaCSS tokens are not aliases. For emphasis, only the bare shorthand and the full longhand prefixes above are provided. Keep the CSS property names intact in emitted CSS, browser-support checks, W3C references, and Storybook property titles.
