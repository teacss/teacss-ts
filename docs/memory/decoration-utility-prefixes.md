# Decoration utility prefixes

TeaCSS shortens focused text-decoration controls where the decoration context remains unambiguous, while the text-emphasis and text-stroke families keep their complete utility spelling:

- `decoration-line:` emits `text-decoration-line`; its `strikeline` value maps to the standard CSS `line-through` value. `underline`, `overline`, and `strikeline` are not bare utilities.
- `decoration-skip-ink:`, `decoration-skip-box:`, `decoration-skip-self:`, and `decoration-skip-spaces:` emit their matching `text-decoration-skip-*` CSS properties.
- `underline-position:` emits `text-underline-position`.
- `text-emphasis:<style>` emits a complete shorthand such as `text-emphasis: filled var(--color-emphasis, #D9D9D9)`, letting the writing mode choose the default mark shape while the `emphasis` semantic color role controls its color. Set `theme.semanticColors.emphasis` to `currentColor` when migrating code that must retain inherited text color.
- `text-emphasis:[filled_red]` and `text-emphasis:$value` set a complete shorthand value.
- `text-emphasis-style:`, `text-emphasis-color:`, `text-emphasis-position:`, and `text-emphasis-skip:` emit their matching CSS properties.
- `text-stroke:[2px_red]` and `text-stroke:$value` set a complete shorthand value.
- `text-stroke-width:` and `text-stroke-color:` emit `-webkit-text-stroke-width` and `-webkit-text-stroke-color`.

The bare `text-emphasis` and `text-stroke` classes are not utilities. Direct `text-emphasis:<style>` values use the semantic emphasis color; fully explicit emphasis values and all complete stroke values use bracket or CSS-variable syntax. Direct stroke component values such as `text-stroke:2px` are not accepted. Keep the CSS property names intact in emitted CSS, browser-support checks, W3C references, and Storybook property titles.

`text-decoration-skip-inset` is not exposed because it was removed from the current CSS Text Decoration Level 4 Editor's Draft. TeaCSS follows the current draft surface rather than retaining the obsolete utility.
