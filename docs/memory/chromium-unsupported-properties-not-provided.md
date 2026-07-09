# Chromium-unsupported properties are not provided

TeaCSS does not expose standard-property utilities when Chrome/Chromium is explicitly recorded as not supporting the property, because emitting an ignored declaration would overstate practical support.

The following previously implemented utilities were removed and their Coverage rows are `Not provided`: `m-trim:`, `font-synthesis-position:`, `font-width:`, `flow-tolerance:`, `block-ellipsis:`, `continue:`, `max-lines:`, `speak-as:`, `hanging-punctuation:`, `text-decoration-inset:`, and `text-decoration-skip:`. The last property was previously supported by Chrome in a limited form and later removed.

This decision does not automatically apply to experimental-only entries, properties missing from browser-compatibility data, or supported focused properties such as `text-decoration-skip-ink:`. Reconsider removed utilities when interoperable browser support exists.
