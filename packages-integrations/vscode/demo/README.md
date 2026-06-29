# TeaCSS VS Code Demo

Fixture workspace for testing the TeaCSS VS Code extension in an Extension
Development Host.

Open this folder with the extension development path:

```sh
code --extensionDevelopmentPath=.. .
```

## Files

- `ColorCases.tsx`: TSX, `className`, and `cn(...)` highlighting cases.
- `index.html`: plain HTML class attributes.
- `color-cases.css`: `@custom` variables and CSS directive behavior.
- `Component.tsx` and `App.vue`: smaller TSX and Vue smoke checks.

## Checks

- TeaCSS utilities are highlighted by token part.
- Host-language identifiers such as `cn`, `expanded`, and `&&` keep theme colors.
- CSS files do not show TeaCSS hover cards.
- Color swatches appear when `teacss.colorPreview` is enabled.
- Completion works inside class attributes.
- References work for repeated utilities.
- `TeaCSS: Reload` and `TeaCSS: Restart Language Server` run without errors.
