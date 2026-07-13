# Font synthesis uses longhands only

TeaCSS provides `font-synthesis-weight:`, `font-synthesis-style:`, and `font-synthesis-small-caps:`. It intentionally does not provide the `font-synthesis:` shorthand because each allow-list value resets every omitted synthesis component to `none`, which makes a single token affect multiple independent choices.

`font-synthesis-position:` also remains unavailable because Chromium does not support the longhand. `font-language-override:` is an independent supported property and is unaffected by this boundary.
