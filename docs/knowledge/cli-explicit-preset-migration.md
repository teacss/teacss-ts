# CLI Explicit Preset Migration

TeaCSS configuration has one vocabulary rule across every integration: presets
are explicit. The CLI no longer supplies Standard when it cannot find a CSS
entry.

Projects with an entry need no command change:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx,html}";
@teacss;
```

Standalone commands without an entry must select the vocabulary:

```sh
bun run teacss "src/**/*.html" --preset standard -o tea.css
```

Run `bun run teacss --check` to see the resolved entry, presets, source globs,
rule count, and shortcut count without generating CSS.
