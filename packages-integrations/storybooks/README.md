# @teacss/storybooks

Private, source-only presentation helpers for this workspace's Storybook. The
package follows the workspace version but is not published.

## Entries

| Import                                 | Purpose                                                |
| -------------------------------------- | ------------------------------------------------------ |
| `@teacss/storybooks`                   | Shortcut specimen presentation.                        |
| `@teacss/storybooks/site`              | Shared page frame, section links and reading navigation. |
| `@teacss/storybooks/standard/<module>` | Standard, concepts, and article guides and references. |
| `@teacss/storybooks/testing`           | Shared server rendering for story tests.               |

## Main helpers

- `VariantGrid`, `Specimen`, and `specimenRow` build shortcut examples.
- `CodePanel` and `specimenCode` show copyable consumer markup.
- `Canvas` and `canvasSpecimen` mark scaffolding that should not appear in
  snippets.
- `tone` contains shared numbered role color utilities.
- `DemoCanvas` and the guide components build Standard and concepts pages.
- Standard property pages put generated overview information after the learning
  goal, share one explanation/sample layout, and keep complete token references
  lazy. Large references provide labelled search, counts, and grouped value guidance.
- `SiteFrame` supplies page spacing, breadcrumbs and a desktop outline from
  explicit `data-doc-heading` markers. `StoryLink` uses a decorator-provided
  Storybook navigation callback and retains an ordinary anchor fallback.
- `renderDemo` and `renderStoryNode` support static assertions.

Story files use explicit Standard subpaths to keep ownership visible and avoid
circular barrel initialization. See
[Story presentation](../../docs/guides/maintaining.md#story-presentation).
