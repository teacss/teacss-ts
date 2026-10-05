---
status: implemented
priority: P1
---
# Storybook documentation website

Source: the request to redesign the existing Concepts, Standard, Official and
Icons website around Storybook's own mechanisms.

## Outcome

The library has four complementary browsing experiences: learning guides,
property references, component specimens and searchable icon collections. It
uses the default ink/gray roles, supports the existing appearance and palette
globals, and preserves the VS Code syntax-highlighting design.

## Design and ownership

- Storybook owns the four-root sidebar, search, keyboard navigation, story URLs,
  isolated previews and toolbar. Root labels explain each section's purpose;
  a Home tool returns to the introduction through `selectStory`.
- The introduction is the library entrance, with four section cards and direct
  installation/syntax links. Its existing five-step teaching content remains.
- A global preview decorator supplies page width, spacing, breadcrumbs, a
  desktop page outline and a footer. Concepts include previous/next links.
  Outline entries come only from explicitly marked documentation headings, so
  headings inside examples do not become navigation items.
- Preview links emit Storybook's `SELECT_STORY` event inside its manager.
  Real anchors remain available for standalone previews, other embeds and new
  tabs. Both paths preserve the active globals; outline anchors stay inside the
  preview.
- Concepts and Standard share readable headings and consistent section rhythm.
  Standard retains title → Core examples → Token reference, the complete
  generated vocabulary and lazy reference rendering.
- Official shows the story's visible name, introduction, example-group count,
  live specimens and copyable markup. Existing story IDs, variations and source
  extraction remain intact.
- Icons uses a dedicated search surface, result count, aligned grid and clear
  empty state. Copy success is announced only after the clipboard write succeeds;
  failures offer a selectable class for manual copying.

No standalone router, replacement search, new styling system or global
Autodocs/Controls migration is needed. Current Official `rows` are presentation
data, not a useful public Controls interface.

## Acceptance and verification

- [x] Existing story IDs, source groups and Standard ordering remain intact.
- [x] Home, section cards, breadcrumbs and Concepts reading links use native
  navigation and keep appearance/palette globals.
- [x] Four representative pages work in light/dark; a narrow viewport keeps
  navigation, content and search usable without page-level horizontal overflow.
- [x] Official has one visible page heading and still exposes its copyable
  specimens. Standard's Token reference remains collapsed and lazy initially.
- [x] Icon search, empty recovery and honest clipboard feedback work with
  complete collection/alias coverage.
- [x] Structure/learning/generated-data audits, focused tests, static Storybook
  build and `bun run verify` pass.

Verified on 2026-10-05: all 540 story IDs remain unchanged; the learning audit
covers 472 pages, and `bun run verify` passes 11,727 tests. The static Storybook
build succeeds. Browser checks cover the four templates at desktop and 390px
widths, light/dark and palette persistence, the native reading path, standalone
preview navigation, in-frame outline links, lazy reference expansion, component
source expansion/copying, and icon search/empty-state/copying.

Use the procedures in [Maintaining](../guides/maintaining.md#story-presentation)
and [Gallery authoring](../guides/storybook-gallery.md). Runtime helpers, preset
semantics, public class names and release versions are outside this redesign.
