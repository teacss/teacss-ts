# @teacss/storybooks

Private, source-only presentation helpers for this workspace's Storybook. The
package follows the workspace version but is not published.

## Entries

| Import                                 | Purpose                                                |
| -------------------------------------- | ------------------------------------------------------ |
| `@teacss/storybooks`                   | Shortcut specimen presentation.                        |
| `@teacss/storybooks/site`              | Shared page frame, section links and reading navigation. |
| `@teacss/storybooks/standard/<module>` | Standard, concepts, and article guides and references. |
| `@teacss/storybooks/learning`          | Pure learning state, activity, copy and consumer code. |
| `@teacss/storybooks/testing`           | Shared server rendering for story tests.               |

## Main helpers

- `VariantGrid`, `Specimen`, and `specimenRow` build shortcut examples.
  Captions are prose unless the first ` — ` separates a code value from its
  description. Set `captionKind: "code"` for standalone machine tokens, or
  `captionKind: "text"` when prose contains that separator. Framed specimens
  and guide cards use `material-surface`; guide code uses `material-sunken`.
- `CodePanel` and `specimenCode` show copyable consumer markup.
- `Canvas` and `canvasSpecimen` mark scaffolding that should not appear in
  snippets.
- `tone` contains shared numbered role color utilities.
- `DemoCanvas` and the guide components build Standard and concepts pages.
- Standard property pages start with a finite learning activity and current usage/CSS,
  followed by original examples and overview; complete token references remain lazy. Large references provide labelled search, counts, and grouped value guidance.
- `SiteFrame` supplies page spacing, breadcrumbs and an in-flow outline disclosure at every width from
  explicit `data-doc-heading` markers. `StoryLink` uses a decorator-provided
  Storybook navigation callback and retains an ordinary anchor fallback.
- `renderDemo` and `renderStoryNode` support static assertions.

Story files use explicit Standard subpaths to keep ownership visible and avoid
circular barrel initialization. See
[Story presentation](../../notes/guides/maintaining.md#story-presentation).


`LearningSession` renders without Storybook hooks for SSR. The preview bridge owns
Args synchronization, normalizes finite options and guards old asynchronous replies.
`LearningWorkbench` reads the same definition for controls, preview and code;
use patch/functional updates rather than spreading stale Args. `specimenHandler`
registers a complete consumer expression for private example event handlers.
Official manifests retain stable scene keys and keep React rows outside Args.

The learning workbench places its 240px inspector beside the output when its
container is at least 760px wide. Below that, one control tree precedes the output
in document order. These private presentation rules preserve existing props, Args,
globals, scene keys, and exports. See the [browser acceptance procedure](../../notes/guides/storybook-gallery.md#in-page-integration-gate) for all 544 leaves.

Generated Standard references use the current vocabulary directly. Their private
row and page metadata contain no compatibility alias roles or lists; keep retired
spellings in migration guidance and rejection tests.

The manager uses a separate document with a fixed ink/gray theme. Its sidebar and
toolbar mirror the sunken neutral material; preview palette controls affect the
examples. Appearance stays synchronized between both documents. Shared preview
chrome uses Official heading, prose and label roles and materials without changing
the styles demonstrated inside specimens. Code remains monospace with ligatures
disabled. Variable activities include their parent definitions and child consumers
in both the preview and copied usage code.
