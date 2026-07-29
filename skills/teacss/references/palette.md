# Standard Color Palette

Use `<family>-<step>` after a Standard color prefix, for example `bg-color:red-500`, `text-color:red-900`, or `border-color:red-600`. Add `/<opacity>` when that focused property supports the color-opacity suffix, such as `bg-color:red-500/50`.

Choose steps by role, not by assuming a fixed lightness. The class stays unchanged in dark mode; the preset switches the underlying theme variable.

## Families

`gray`, `mauve`, `slate`, `sage`, `olive`, `sand`, `tomato`, `red`, `ruby`, `crimson`, `pink`, `plum`, `purple`, `violet`, `iris`, `indigo`, `blue`, `cyan`, `teal`, `jade`, `green`, `grass`, `brown`, `bronze`, `gold`, `sky`, `mint`, `lime`, `yellow`, `amber`, `orange`

## Steps

| Step | Intended role |
| --- | --- |
| `100` | Application background |
| `150` | Subtle background |
| `200` | UI element background |
| `300` | Hovered UI element |
| `400` | Active or selected UI element |
| `500` | Subtle border or separator |
| `600` | UI border or focus ring |
| `700` | Hovered border |
| `800` | Solid background |
| `850` | Hovered solid background |
| `900` | Low-contrast text |
| `950` | High-contrast text |

A [focused property reference](standard/index.md) remains the authority for whether a prefix also accepts named colors, arbitrary CSS, variables, opacity suffixes, or CSS-wide keywords.
