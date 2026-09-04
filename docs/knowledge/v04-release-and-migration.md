# TeaCSS 0.4.0 Release Notes and Migration

> Historical note: the directional-mark shortcuts introduced in this release
> were later removed from Standard. See
> [Standard Shortcut Removal](preset-standard-shortcut-removal.md).

TeaCSS 0.4.0 keeps the 0.3.x package layout, CSS-entry configuration model, and
token language. Applications on 0.3.x update by bumping the version; the
breaking changes below are narrow, and each one replaces output a browser
already discarded.

## Highlights

- Group syntax `{a;b}@cond` now resolves in `@apply`, the last class-list
  surface that could not read it. Groups nest, up to five levels.
- `theme("key", fallback)` resolves its fallback inside `@apply`, matching the
  declaration-level walker.
- The icons preset bundles `lucide`, `carbon`, `flagpack`, and `crypto` offline,
  and each icon's camelCase spelling resolves to the same icon.
- Eight bare directional-mark shortcuts — `chevron-up` / `chevron-down` /
  `chevron-left` / `chevron-right` and the `triangle-*` four — draw a chevron or
  a solid arrowhead on the host's `::after`.
- The articles preset adds `article:hans` and `article:hant` for Han text.
- Generated CSS no longer depends on the order class names appear in scanned
  source. Among at-rule parents, width media queries now emit last, so the
  mobile-first cascade they express has the final word.

## Breaking changes

### A type selector on an arbitrary condition's subject

`@[tag]`, `@[&tag]`, and `@[tag.active]` no longer match. `&` is one simple
selector, so a type selector cannot follow it — and because `&` is substituted
textually with the escaped class selector, those spellings merged the tag into
their own class name and emitted a rule no element could select.

Write the type selector before the `&`:

```html
<!-- before: matched, but emitted `.d\:none\@\[li\.active\]li.active` -->
<span class="d:none@[li.active]"></span>

<!-- after -->
<span class="d:none@[li.active&]"></span>
```

Every other `@[…]` shape is unchanged. A condition that no longer resolves
leaves the whole token unmatched, so
[unmatched diagnostics](../../skills/teacss/references/tooling.md) report it.

### A target condition opening with a bare hyphen

A target condition — `@>x`, `@_x`, `@+x`, `@~x` — whose first identifier starts
with a bare `-` or `-<digit>` no longer matches. CSS Syntax §4.3.9 starts an
identifier at `-` only when the next code point is another `-`, an
identifier-start character, or an escape; `@>-` and `@_-5` used to emit a
selector the browser dropped whole.

`--custom`, `-webkit-any`, and `_private` targets are unchanged.

### `@apply` group syntax

`@apply {a;b}@cond` and `--at-apply: {a;b}@cond` now resolve. Previously the
at-rule form shipped raw `@apply` to the browser and the `--at-apply` form threw
"no rule matched". A stylesheet that relied on either outcome changes output.

### Earlier in this line

Two breaking changes landed between 0.3.8 and this release and have their own
migrations:

- [Preset Icons Bundled Collections Migration](preset-icons-bundled-collections-migration.md)
  — remote loaders, `cdn`, and `autoInstall` move onto the `collections` option.
- [Composite Family Merge Alignment](composite-family-merge-alignment.md) — all
  four composite families drop a whole-surface token an important component has
  already overridden.

### Later in this line

Three breaking changes landed after this release and have their own migrations:

- [Astro Integration Export Rename](astro-integration-export-rename.md) — 0.4.1
  renames the `@teacss/astro` integration factory from `pluginTeacss` to
  `teacss`.
- [XL Breakpoint Width Migration](xl-breakpoint-width-migration.md) — 0.4.2
  narrows `theme.breakpoint.xl` from `1640px` to `1440px`.
- [Conditioned Space and Divide Selector Migration](conditioned-space-divide-selector-migration.md)
  — 0.4.4 attaches a subject condition on `space-*`/`divide-*` to the subject
  instead of the child.

## Migration checklist

1. Update every `teacss` and `@teacss/*` dependency to `0.4.0` together; the
   packages share one engine and are versioned in lockstep.
2. Search sources for `@[` conditions whose bracket body opens with a bare tag
   name and add the `&`.
3. Search for target conditions opening with a hyphen (`@>-`, `@_-`, `@+-`,
   `@~-`). Keep the `--custom` and `-webkit-*` ones; fix the rest.
4. Search stylesheets for `@apply` and `--at-apply` lines carrying `{`. They now
   resolve — confirm the resulting declarations are the intended ones.
5. Run the build and read the unmatched-token report: all three changes surface
   there rather than silently.
6. Diff the generated CSS. Width media queries move to the end of the at-rule
   run; nothing inside them changes.
