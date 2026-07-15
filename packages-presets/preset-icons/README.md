# @teacss/preset-icons

**Pure-CSS icon utilities for TeaCSS.**

Icons are backed by Iconify collections and render through CSS masks or
backgrounds. No runtime script is required.

## Usage

```css
@preset "@teacss/preset-standard";
@preset "@teacss/preset-icons";
@teacss;
```

```html
<span class="i-carbon-sun"></span>
```

Install the Iconify collections you use, such as `@iconify-json/carbon`.

When configuring `presetIcons()` with `cdn`, `customFetch` can replace the
default CDN loader. It receives the complete collection URL and must resolve
to parsed `IconifyJSON` collection data, not a raw `Response` object.

## Status

Pre-1.0. Icon output follows the installed Iconify collection data.
