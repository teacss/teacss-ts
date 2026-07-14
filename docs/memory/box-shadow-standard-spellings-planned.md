# Box-shadow standard spellings are Planned

Current outer shadows use `shadow:` and emit TeaCSS's composed standard `box-shadow` declaration. Existing `box-shadow:` tokens migrate directly to `shadow:`; there is no compatibility alias. Theme steps, complete bracket values, CSS variables, opacity modifiers, and CSS-wide keywords remain available through `shadow:`, while `shadow-color:` recolors only the generated or themed outer-shadow layer.

The standard CSS spelling `box-shadow:` is reserved as Planned together with the CSS Borders 4 longhands `box-shadow-offset:`, `box-shadow-blur:`, `box-shadow-spread:`, `box-shadow-position:`, and `box-shadow-color:`. The shorthand is mature CSS, but the five longhands remain draft features without mature browser support. Keep all six out of the current preset, conflict metadata, generated vocabulary, and current property groups until TeaCSS can review the standard family as one predictable public surface.
