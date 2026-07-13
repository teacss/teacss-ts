# Decoration utility prefixes

TeaCSS shortens focused text-decoration controls where the decoration context remains unambiguous, while the text-emphasis and text-stroke families keep their complete utility spelling:

- `decoration-skip-ink:`, `decoration-skip-box:`, `decoration-skip-inset:`, `decoration-skip-self:`, and `decoration-skip-spaces:` emit their matching `text-decoration-skip-*` CSS properties.
- `underline-position:` emits `text-underline-position`.
- Bare `text-emphasis` emits `text-emphasis: filled`, letting the writing mode choose the default mark shape.
- `text-emphasis-style:`, `text-emphasis-color:`, `text-emphasis-position:`, and `text-emphasis-skip:` emit their matching CSS properties.
- Bare `text-stroke` emits `-webkit-text-stroke: 1px`; the omitted color follows `currentColor`.
- `text-stroke-width:` and `text-stroke-color:` emit `-webkit-text-stroke-width` and `-webkit-text-stroke-color`.

The longer `text-decoration-skip-*` and `text-underline-position:` TeaCSS tokens are not aliases. For emphasis and stroke, only the bare default shorthands and the listed longhand prefixes are provided; value-bearing `text-emphasis:*` and `text-stroke:*` forms are not available. Keep the CSS property names intact in emitted CSS, browser-support checks, W3C references, and Storybook property titles.
