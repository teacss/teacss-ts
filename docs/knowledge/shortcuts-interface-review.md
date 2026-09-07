# Shortcuts interface review

## 2026-09-07 renewed full-package optimization — complete within agreed scope

The user explicitly approved skipping the remaining VoiceOver speech and
OS-native picker acceptance checks and marking this optimization complete.
Those checks remain unverified, not passed, and are excluded from completion
criteria for this round. No accessibility or picker functionality is removed.
This disposition supersedes the earlier platform blocker recorded below;
all other recorded verification results and limitations remain unchanged.

The new request covers all current Shortcuts code, not only the previous
review's 62 stories. Current inventory: 71 source files and 66 Storybook
exports. The historical approval below is evidence for its recorded revision,
not approval of the renewed scope. The later, explicitly requested collection
renames are incorporated below; no other public renames, palette defaults or
new dependencies are implied by this optimization.

Work proceeds through commons and shared contracts; controls and stateful
components; overlays/navigation; content/layout/prose; then package-wide
regressions and rendered verification. Every group must be checked against
TeaCSS ownership, predictable syntax, utility overrides, nested scope, hidden
states, keyboard use, narrow layout and the six better-interface domains.
Previously recorded checks will be revalidated where current code differs;
uninspected current surfaces remain pending, not implicitly clear.

### Current coverage

| Domain | Evidence inspected in this round | Result |
| --- | --- | --- |
| Accessibility | 132-state Tab-path and relationship screening; 66-story role/name matching; six widget families with native keys; targeted motion, ownership, scroll and native-popup checks | Inspected structure/names and recorded overlay focus paths pass; screen-reader speech and OS-native picker coverage remain unverified |
| Layout | Shared slots/scroll axes, actual Chromium zoom and engine scans across 66 stories; named-scroller follow-ups; all 434 initial text-clipping candidates classified and 132 current states rescanned | Recorded reflow repairs and tested scroll endpoints pass; initial clipping candidates are reconciled with their individual resolutions, not treated as failures solely because scroll content exceeds a viewport |
| Writing | Transition/textarea captions, API descriptions and file-picker state copy | Captions describe blur/manual resize fallback; Dropzone now displays actual selection in R54 |
| Typography | Public type-role source, 66-story root32 multiline-leading scan, contextual truncation follow-up, native Field selection and 30 Prose measure observations | Recorded truncation/selection findings are fixed; sampled font sizing, paragraph leading, reading measures and native selection pass. Arbitrary consumer fonts and clipboard serialization are outside these checks |
| Colors | Initial/opened text, field/checkable/color-input boundaries, action and label SVG ink, forced-color state cues and 24 rendered auto-focus samples in both themes | Recorded findings are fixed; identifying boundary/ink categories and previously uncertain opacity samples are reconciled below. No remaining actionable color finding in the recorded coverage |
| UI | Full reduced-motion screening; Modal/Sheet, Toggle/Collapse, Filter, Swap and Checkbox follow-ups; 42 Radio/Rating/Tree/icon paths and six live Tooltip/Toast reversals | Recorded motion findings are fixed; the listed normal/reduced-motion paths pass. This is state/retargeting evidence, not every animation frame's optical certification |

### Current acceptance ledger

This ledger supersedes dated statements such as “open-state colors pending”
inside the chronological evidence below. It does not supersede their measured
limits or turn an earlier historical approval into current approval. Inventory
was rechecked at `c5e1f861`: 71 source files and 66 story files, with a clean
worktree before this evidence update.

| Requirement | Current evidence | Remaining acceptance work |
| --- | --- | --- |
| TeaCSS structure, ownership and syntax across the whole preset | All 71 source files inspected; direct-owner, override, hidden-state and emitted-CSS regressions; rename-only source comparison and full gate at `c5e1f861` pass 10,889 tests | Recheck affected contracts after any further source changes; do not restart unchanged source review |
| Keyboard and accessible state | Package-wide name/relationship/Tab screening plus recorded widget and opened-overlay paths | Screen-reader speech and OS-native picker behavior remain unverified; DOM semantics alone do not prove either |
| Reflow, readable content and scrolling | 66-story engine scans, actual Chromium zoom, named-scroller and long-text repairs; current 132-state text scan and complete original-candidate classification below | Recorded initial clipping reconciliation is complete; preserve separate opened-state evidence and revalidate affected paths after further changes |
| Color and state meaning | Initial/opened text, checkable marks, forced-color selection, identifying-edge/ink classification and 24 rendered native/ring/proxy focus samples | Recorded color follow-through is complete; revalidate affected colors/states after changes. This is not certification of arbitrary consumer palettes or every anti-aliased pixel |
| Motion | Full reduced-motion screening plus the concrete reversal paths above, including the final 42 control/icon states and six live Tooltip/Toast paths | Listed motion follow-through is complete; revalidate affected paths only if their motion or state source changes |
| Final integration | Diff/coverage reconciliation incorporates `c5e1f861`; build, tests, packaging, examples and guide checks pass | Complete within the user-approved scope; remaining platform checks explicitly waived, not passed |

### Platform acceptance — explicitly skipped by user, not verified

The current environment returns `false` for System Events UI automation
availability, and no VoiceOver process is running. Native app control also
timed out; that timeout's cause is not established. Browser accessibility-tree
output is available, but is not evidence of actual speech or OS popup behavior.
Do not silently grant system permissions or substitute DOM-only results here.

If these checks are resumed later, after the user enables the required access and authorizes temporary VoiceOver
use, or supplies a manual test record, complete these paths in the current
Storybook. Record OS/browser/screen-reader versions, observed speech, input
steps and pass/fail; restore any temporary settings changed for testing.

| Path | Required observation |
| --- | --- |
| Checkbox, Radio, Toggle and Rating | Name, role and current state/value are announced; native Space/arrows update the announced state, with disabled controls identified appropriately |
| Field | Focusing Email reads its label and associated hint; the invalid-field example exposes its error and invalid state |
| Modal and Sheet | Opening identifies the dialog and focused control; background content is unavailable during modal use; closing returns to the trigger |
| Toast | Activate Show notification, dismiss, then activate again: Message sent successfully is announced on both appearances; opening does not steal focus |
| Select | Open the ordinary Browser native picker, select a different option, reopen and cancel; inspect popup text and focus return. Repeat the available customizable/RTL paths, including disabled-option exclusion and form reset |
| Color input and file input | Open the actual system dialog, cancel without changing the value, then confirm a selection; verify focus returns, the chosen color text/file name updates, and picker UI remains operable |

These observations are outside this round's user-approved completion scope.
The table preserves missing evidence for future testing, not newly discovered
defects or a claim of platform accessibility certification.

### Findings

The renewed scope is complete with the explicit platform-check exclusion above.
R57–R61 are fixed and verified below; R62's measured gutter issue is corrected
below. The historical approval is separate from this round's completion.

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| R74 | HIGH | Layout | `packages-presets/preset-shortcuts/src/components/field.ts:11` | Anonymous label text next to a fixed Toggle paints beyond its row at root32/320px | Add overridable `overflow-wrap:anywhere` to field-row | Preserve complete labels without requiring a wrapper or changing native label activation |
| R70 | HIGH | Layout | `packages-presets/preset-shortcuts/src/components/list.ts:6` | Zero-basis List content shrinks to 56–72px at root32/320px; names and descriptions paint outside the clipped example | Use a growing 12ch flex basis and anywhere wrapping so content moves to a readable row | Keep complete names and descriptions inside narrow lists while preserving wide-row growth and consumer overrides |
| R73 | HIGH | Layout | `packages-presets/preset-shortcuts/src/components/select.ts:77` | Picker height is capped against the full viewport; an enlarged focused option ends at y=1096 in a 950px viewport | Cap height against the native anchor area minus 1rem, retaining the 20rem ceiling and native placement rules | Allow the picker to fit above or below its control and keep the focused option visible without adding a scripted combobox |
| R72 | HIGH | Typography | `stories/shortcuts/components/avatar.stories.tsx:138`, `kbd.stories.tsx:75` | Context examples truncate an email and action description with no full-value view; at root32/320px only grace.h… and Du… remain | Wrap the row and its growing 12ch-basis label; keep key caps together with kbd-group | Preserve identity and action meaning while keeping media/key geometry and public shortcuts unchanged |
| R67 | HIGH | Colors | `stories/shortcuts/components/join.stories.tsx:20`, `pagination.stories.tsx:5`, `steps.stories.tsx:7`, `filter.stories.tsx:6`, `toolbar.stories.tsx:6` | Forced colors erase selected Join, Pagination, Steps, Filter and Toolbar color cues, leaving their markers visually identical to siblings | Underline pressed Join/Filter/Toolbar labels, checked native Filter labels and forced-color current-page labels; add localized visible Current text to the current step | Preserve a visible state cue after focus moves without freezing system colors or adding state ownership to public shortcuts |
| R64 | HIGH | Accessibility | `packages-presets/preset-shortcuts/src/components/range.ts:4` | WebKit reports native auto focus after Tab but paints no observable perimeter | Compose focus-ring with a solid outline and full focused opacity; retain browser/current color and native behavior | Make keyboard position visible without taking over native track, thumb or value logic |
| R63 | HIGH | Colors | `packages-integrations/storybooks/src/standard/DemoCanvas.tsx:17`, `stories/shortcuts/_prose/ProseChineseDemo.tsx:11`, `_prose/ProseDemo.tsx:13`, `components/site.stories.tsx:6` | Long introductory/explanatory paragraphs use muted ink (dark APCA 61.63); light inline references score 72.44 | Use the existing foreground role for continuous reading and underline inline references | Meet the skill's body-text floor of 75 without repainting the theme or adding palette ownership to public shortcuts |
| R57 | HIGH | Accessibility | `stories/shortcuts/components/status.stories.tsx:7` | Colored status dots expose names only to assistive technology | Add visible state labels; hide redundant decorative dots from assistive technology | Make meaning available without color perception, including replica and avatar examples |
| R58 | HIGH | Colors | `stories/shortcuts/components/meter.stories.tsx:17`, `progress.stories.tsx:5` | Forced colors erase track/fill distinctions | Pair Canvas tracks and CanvasText outlines/fills in the consumer examples | Keep values visually discernible without adding a palette to public shortcuts |
| R55 | HIGH | Colors | `stories/shortcuts/components/checkbox.stories.tsx:6`, `radio.stories.tsx:5` | Forced colors turn custom Checkbox/Radio mark fills into their background color, hiding checked/mixed states | Pair consumer-owned Canvas surfaces with CanvasText borders and marks only in forced colors | Preserve visible state while retaining automatic color adaptation and the preset's no-palette boundary |
| R54 | HIGH | Writing | `stories/shortcuts/components/file-input.stories.tsx:8` | The live Dropzone says release-notes.pdf with zero files and still says it after choosing a different file | Derive its visible selection from the native input's files; show No file selected when empty | Prevent misleading file identity in a working picker while keeping file handling consumer-owned |
| R48 | HIGH | Colors | `packages-integrations/storybooks/src/tone.ts:21` | Dark Field/Join placeholders use UA gray: 4.30:1 and APCA 29.5 | Apply existing muted-foreground color to the field placeholder and direct input/textarea children of its shell | Make visible hints readable without putting palette ownership in the public preset |
| R76 | HIGH | Colors | `stories/shortcuts/components/file-input.stories.tsx:12` | The enabled upload target uses a decorative border: 1.41:1 light and 1.74:1 dark, with no contrasting surface | Use the existing input border role for the enabled Dropzone | Make the whole upload boundary discernible without assigning palette ownership to the public shortcut |
| R71 | HIGH | Layout | `stories/shortcuts/components/mockup.stories.tsx:97` | Enlarged centered phone text exceeds the fixed display, clipping its beginning and end with no scrolling | Use a named keyboard-scrollable screen, safe centering, inherited radius and the existing inset focus modifier | Preserve the phone geometry while making all screen text and keyboard position reachable |
| R75 | MEDIUM | UI | `packages-presets/preset-shortcuts/src/components/checkbox.ts:31`, `filter.ts:13` | Checkbox delays its mark before shape morphing; Filter options scale in and fade for 300ms after reset | Use undelayed 100ms Checkbox opacity and 150ms non-spatial Filter feedback | Keep frequent changes prompt while retaining static state, keyboard and reduced-motion cues |

Source paths beginning `src/` refer to `packages-presets/preset-shortcuts/`.
The 15-finding table omits the already-resolved R1–R47, R49–R53, R56, R59–R62, R65–R66 and R68–R69; their implementation
and verification remain recorded below. No unresolved blocker is omitted.

### Considered but rejected

| Location | Candidate | Rejected because |
| --- | --- | --- |
| commons/transition | Remove transition-all from the public API | It is an explicit consumer utility; removing it silently breaks callers. Audit component usages instead. |
| Tabs/Listbox/Menu | Add the same forced-color underline to every selectable widget | Tabs retain their 2px selected bottom edge versus 1px siblings; Listbox and Menu retain selected weight 500 versus 400, and Menu checkbox actions retain a visible checkmark. Source, computed styles and screenshots support these cues; the identical-state failure is not universal. |
| toolbar/menu examples | Add toolbar/menu roles to ordinary groups and navigation lists | Toolbar explicitly demonstrates native fieldset/buttons with Tab; only the Archive filters menu claims composite semantics. A styling class alone does not warrant a different keyboard model. |
| layout/card/carousel/divider sample placeholders | Brighten every secondary-on-muted pair to body-text contrast | Tile identifiers, image slots and dummy slide/content labels are supporting schematic placeholders, not continuous body reading. Their magnitude about 59 exceeds the color reference's non-fluent/placeholder floor of 30. Meaningful link/language/region labels are treated separately in R8. |
| Calendar | Shrink the month grid or add a custom ARIA-grid keyboard model | The named, focusable scroller preserves two-dimensional date relationships and enlarged text; ordinary buttons are explicitly documented. All tested dates remain reachable, so changing public geometry or adding a composite runtime is unwarranted. |

### Verification

The collection rename at `c5e1f861` is incorporated into this review:
`avatar-group`, `stat-group`, `kbd-group`, `tab-group` and `step-group`, with
their renamed modifiers and no plural aliases. Source comparison verifies
the five component files differ only by the requested class/selector tokens;
declarations and interaction ownership are unchanged. The migration mapping
is maintained in [Shortcut collection naming](shortcut-group-naming.md).
Historical measurements below retain the names used at their recorded revision.

The renamed paths pass 175 focused tests (1,319 assertions), plus WebKit
light/dark checks for all five stories: 40 group observations across ten
page states. Flex/grid layout, stat/step direction variants and Kbd's 4px
gap remain intact; old collection classes are absent. Tab Home/End selection
passes in both themes. The initial display assertion incorrectly assumed
inline-flex could not compute to flex when blockified; the corrected check
accepts the corresponding inline/blockified display forms. The full gate
passes 10,889 tests, zero failures and 14,993 assertions across 364 files.
Artifacts: `/tmp/group-naming-targeted.log`, `/tmp/group-naming-browser.log`
and `/tmp/group-naming-verify-final.log`. The guide-size failure was fixed by
compacting wording, not increasing its budget. No additional source change
is indicated by this final reconciliation.

Composite identifying-ink follow-through at `1df5837d` visits all 66 stories
in light/dark Chromium root32 (132 initial states). The action-owner query
includes buttons, links, summaries and button/tab/radio/checkbox/switch roles.
It measures 98 opaque SVG stroke/fill observations, minimum absolute Lc
61.63, with no result below the UI floor of 30. These are painted-shape
observations, not 98 distinct controls. The only excluded non-opaque paths
are Rating's fourth/fifth stars in both themes; their opacity-composited ink
was separately measured in the preceding checkable/Rating follow-up.

A second pass covers the 17 source families containing labels or menu/option
roles in both themes (34 additional states). Label/menuitem/option-owned
shapes add 18 opaque observations, minimum Lc 96.02. Eight Field path
observations require opacity handling: two search SVGs, each with two paths,
in both themes. Runtime confirms opacity 0.64 and the existing foreground
over the input background. Composited Lc is 76.42 light / 48.27 dark, so
these are not unmeasured passes or reasons to replace the muted search icons.
Artifacts: `/tmp/shortcut-action-ink-audit.ts` and `.log`, and
`/tmp/shortcut-label-ink-audit.ts` and `.log`. Both passes complete without
harness errors. Hidden/disabled shapes are excluded, while aria-hidden
decorative SVGs inside visible controls are included. A separate runtime
probe confirms horizontal Swap strokes remain included despite Chromium
reporting zero geometric path height; no bounding-box-area exclusion is used.

Color input contributes eight enabled observations in Firefox root16/320px,
both themes. Default, resized and RTL controls retain an opaque 1px input-role
border, background-role surface and 4px padding around the native swatch.
The inspected `/tmp/color-input-boundary-light.png` and dark screenshot show
the exterior boundary distinctly; swatch color does not replace that boundary.
The live example also displays its value as text. OS picker behavior remains
a separate verification limit.

The boundary classification is therefore explicit: editable/checkable boxes
use their measured input-role edge; filled switches use their edge or filled
track; Rating uses its star ink; native Range retains its separately checked
track/thumb and focus behavior; text-led actions use their measured labels,
and icon-led actions use the SVG/CSS mark evidence. Decorative card, panel
and secondary-button separators are not the sole identifying information and
do not justify a blanket palette change. Current/pressed/selected meaning
retains the separately checked underlines, weight, marks and labels, including
forced colors. This closes the recorded enabled-boundary reconciliation;
opened-state evidence is retained separately rather than inferred from these
initial-state scans. No source change is warranted by this follow-through.

The original 434 text/ancestor-clipping candidates are now exhaustively
classified, not just the earlier 13 viewport-overhang families:

| Candidate category | Count | Evidence/resolution |
| --- | --- | --- |
| Story headings hidden only visually | 132 | VariantGrid uses story-visually-hidden; the CSS entry explicitly clips it to 1px while preserving heading semantics |
| Pagination ellipsis speech label | 2 | More pages uses pagination-ellipsis-label / sr-only, beside a visible ellipsis |
| Explicit truncation demonstrations | 6 | Typography, Badge and Navbar captions explicitly demonstrate truncation; source preserves those schematic examples |
| Closed nested disclosure | 2 | Recorded native Enter/Tab/Space follow-up reveals the summary and paragraph |
| Confirmed content defects | 8 | Avatar email, Kbd action, three List texts, two Mockup texts and Toggle label; R70–R72/R74 source and rendered follow-ups |
| Contents outside intentional scrollports | 284 | Layout/Overlay, Calendar, Carousel, Dock, FAB, Frame, Indicator, Prose, Stat, Steps, Table, Tabs, Timeline, Toolbar and Tooltip; recorded named-region endpoints, settled slide labels or focused-control containment |

At `138e512c`, the unchanged text-range/hidden-ancestor heuristic was rerun
over all 66 stories in Chromium root32 and Firefox root16, 320×950px,
reduced motion: 132 completed states, 4,864 text-node observations, no harness
errors and no document horizontal overflow. It reports 427 raw candidates
(273 Chromium, 154 Firefox). Evidence is `/tmp/shortcuts-clip-current.ts`
and `/tmp/shortcuts-clip-current.log`. This is not an equivalent-engine
before/after benchmark: the original normal-font run used Chromium.

The Avatar/Kbd/List/Toggle defect texts no longer appear. Mockup's first text
also fits; its second paragraph remains outside the initial phone viewport,
but now belongs to Phone display content, a named scroll-y region with safe
centering and inset focus. The existing native End follow-up verifies its
last text is reachable. Thus seven former defect candidates disappear and
one is now an intentional, keyboard-reachable scrolling case. Current
candidate families otherwise correspond to the categories above; none is
left unassigned. This closes the recorded initial text-clipping ledger, not
all possible opened overlays or every consumer's content. Existing opened
widget/overlay checks retain their own stated coverage and limitations.

Enabled checkable/OTP boundaries and Rating's identifying ink were measured
at `7a649e82`, Chromium root32/320px, both themes: 11 Checkbox, ten Radio
(including the comparison Checkbox), seven Toggle, eight editable OTP and
20 Rating observations per theme, 112 total. Native disabled and aria-disabled
controls are excluded; static OTP digit spans are not editable controls.
The runtime artifact is `/tmp/control-boundary-final.log`.

Checkbox/Radio/OTP borders use the same opaque input role already measured
for Field/Select: minimum absolute Lc 60.61 light / 31.80 dark against the
outside surface. Toggle either retains that border or uses a contrasting
filled track; its minimum identifying edge/surface contrast is the same.
The dark border-to-inner-muted-track pair is Lc 29.52, but the outside edge
is Lc 31.80 and the thumb-to-track pair Lc 93.74. Treating only the inner
pair as the whole switch's contrast would ignore its visible outside edge
and strongly separated thumb; no token replacement is justified here.

Native Space switches both Notifications and the initially filled LTR
example off in light/dark (four additional paths), followed by Tab to remove
focus. Both return to the same input-border/muted-track pair. The four
`/tmp/toggle-boundary-{theme}-{name}.png` screenshots were inspected: the
complete track and left-positioned thumb remain distinguishable without a
focus outline. This is a normal-color check, not new forced-color evidence.

Rating has zero-width borders; its identifying shape is a currentColor
before-pseudo star or SVG stroke/fill, as confirmed in the story source.
After compositing each control's opacity, minimum identifying ink Lc is
61.49 light / 48.34 dark, above the UI floor of 30. This measures ink colors,
not every anti-aliased edge pixel, and does not infer mark visibility from
a pseudo's background color alone. The earlier state/forced-color and native
keyboard checks remain the evidence for actual selected/unselected behavior.
No source change is needed for these measured candidates. Composite action
boundaries still need reconciliation against their text/icon evidence before
closing the whole color acceptance item.

The earlier 24 computed auto-focus samples now have matching rendered checks
at `e7a27967`: Button (Save changes), Field (Email), Calendar (first enabled
date) and Dropzone, three engines and both themes. At 320×950px, native Tab
then Shift+Tab returns to each target with focus-visible. Each screenshot
includes a 12px margin around the visible owner, bounded by the viewport;
Dropzone captures the label proxy, not only its overlaid file input. All 24
images were inspected and show a complete visible perimeter. Chromium's
Calendar lies near the viewport bottom, but its entire ring remains visible.

The screenshots are `/tmp/focus-final-{session}-{theme}-{story}.png`, with
sessions `field-label-wrap`, `status-bars-firefox`, `status-bars-webkit`, themes
light/dark and stories btn/field/calendar/file-input. Chromium uses root32,
the others root16; reduced motion and normal colors are requested. Chromium
paints the Dropzone proxy black/light and white/dark, while its other targets
use blue; Firefox and WebKit paint blue rings, with WebKit's softer, wider
native rendering. A uniform hard-coded ring color is not justified by these
samples. This closes the ledger's outstanding rendered inspection of those
24 paths, not exact per-pixel contrast certification or arbitrary consumer
palettes. No preset or story change is needed for this result.

Select's previously excluded enabled boundaries are now checked at `d78f1bb9`:
three engines, light/dark, 320×950px, seven enabled selects per page (42
observations). The filter tests the select's own disabled/aria-disabled state,
not whether any descendant option is disabled. Consequently Preferred tea,
which contains one disabled option, is included. Every enabled control has
an opaque 1px solid input-role border, with the same flat surface inside and
outside the control. Chromium canvas conversion measures 141/141/141 against
white (3.319:1) and 122/122/122 against 10/10/11 (4.610:1); the other engines
resolve the same input role, with minor computed color serialization differences.

Source inspection of `src/components/select.ts` resolves the background-image
exclusion: ordinary single-row controls use two non-repeating 4px gradient
tiles for the trailing arrow, not an image covering the perimeter. Chromium
and WebKit use base-select for the opt-in controls, while Firefox retains the
ordinary fallback. Multiple selection retains native appearance in all three.
The enabled Select boundary candidate therefore needs no palette or shortcut
change; this does not certify operating-system popup rendering.

Native Tab then Shift+Tab returns to Preferred tea with focus-visible in all
three engines. The three inspected dark screenshots
(`/tmp/select-boundary-field-label-wrap.png`,
`/tmp/select-boundary-status-bars-firefox.png`, and
`/tmp/select-boundary-status-bars-webkit.png`) show a complete visible blue
focus perimeter. Firefox/WebKit again serialize auto-outline color as text
color rather than the painted blue. These are three rendered focus checks,
not an exact pixel-contrast measurement or approval of every auto-focus path.
Chromium uses root32 here; Firefox/WebKit use root16. The remaining acceptance
ledger still applies to other boundaries, focus paths and clipping candidates.

The original R40 scan's 13 viewport-overhang families are mapped below to
their individual follow-ups. They are not the same set as the later
13-family named-scroller run (which also includes Overlay, Dock and Frame).
The local logs and current named regions/focus handlers were inspected at
`10645840`; this mapping does not convert the separate 434 text/ancestor
candidates into a complete clipping clearance.

| Original candidate family | Resolution evidence and boundary |
| --- | --- |
| Layout | R40 foundation wrapping; named horizontal/vertical regions reach their endpoints; later vertical wheel containment check |
| Carousel | Settled native-arrow follow-up exposes all 46 labels across ten tracks; snap endpoints need not consume trailing padding |
| FAB | Named positioning diagram intentionally scrolls; fresh root32/320px Chromium light check moves from 470 to 0 with ArrowLeft, then back to 470 with ArrowRight, retaining focus-visible |
| Indicator | Indicator positions diagram reaches its 502px horizontal endpoint in both themes |
| Prose | Named markup and vertical Chinese regions reach endpoints; separate gutter, measure and selection follow-ups cover reading content |
| Stat | Seven overflowing metric groups reach horizontal endpoints per theme; R19 separately verifies that text stays within distinct cells |
| Table | Three named table regions reach horizontal endpoints; pinned-row region also reaches its vertical endpoint |
| Timeline | Release milestones region reaches its 409px endpoint in both themes |
| Tooltip | Three static placement regions expose complete bubbles with native arrow scrolling in both themes; live Tooltip has separate focus/Escape evidence |
| Calendar | LTR/RTL named calendar regions reach +320/-320px endpoints; date-button focus has separate containment evidence |
| Steps | Checkout and connector diagrams reach 150px/20px endpoints in both themes; current-step state has separate localization/forced-color evidence |
| Tabs | Recorded 50-state control follow-up includes both tab groups with unclipped focused controls; consumer focus scrolling remains present |
| Toolbar | The same follow-up includes all five native formatting groups with unclipped focused controls; consumer focus capture scrolls each target into view |

FAB's older endpoint log has zero ArrowRight presses because Tab had already
scrolled a child into view. It proves an attained endpoint, not arrow-driven
movement. The fresh bidirectional check above corrects that evidence gap;
Home did not change its 470px position. No shortcut change is warranted by
this result. These reconciled overhang candidates must not be repeatedly
treated as new defects merely because their scroll contents exceed a viewport.
Remaining acceptance still includes broader text/ancestor clipping
classification, enabled-control boundaries and rendered auto-focus inspection.

The remaining control/icon motion paths are now exercised in three engines,
normal and reduced motion (42 path states): native/ARIA Radio, native/ARIA
Rating, LTR/RTL Tree and standalone icon-crossfade. Normal intermediate
samples show running transitions; Radio's before-pseudo also shows fractional
dot scale. Native Rating returns to 3, ARIA Rating ends on 1 after End/Home,
and ARIA Radio returns to option one. Checked dot scales settle to 1 and
unchecked to 0. Tree returns to its original state (LTR open, RTL closed),
with chevrons at 90 and 180 degrees and summary focus retained. Completed
returns unpressed, with visible/hidden icon opacity 1/0, scale 1/0.25 and
blur 0/4px. Reduced motion keeps the same semantic endpoints without running
transitions; its icon scale/filter are none. No extra runtime state is needed.

WebKit's native Radio does not wrap Right from the final item, unlike the
other engines. The replacement test first selects the first item with Space,
then Right/Left traverses inside the group. All three engines return to the
first item with the correct dots, in both motion modes. WebKit's element-only
`getAnimations()` does not report the pseudo transition in that follow-up;
fractional dot scale, not a zero running-count assertion, proves interpolation.
Evidence: `/tmp/control-reversals-{field-label-wrap,status-bars-firefox,status-bars-webkit}.log`
and `/tmp/native-radio-reversal-{field-label-wrap,status-bars-firefox,status-bars-webkit}.log`.

Six normal-motion live overlay paths add Tooltip and Toast in the same engines.
Tooltip has two running transitions when Escape interrupts entry; Tab/Shift+Tab
reopens it to opacity 1. Final Escape leaves opacity 0, visibility hidden and
no `aria-describedby`. Toast likewise has two running entry transitions;
native Enter on Dismiss returns focus, Enter reopens to opacity 1/no translation,
and final dismissal hides the container and empties the stable live region.
Toast's runtime `[hidden]` removal is immediate; this does not claim an exit
animation. An initial locator depended on its visible Dismiss button and timed
out after closing; the rerun uses the stable container and passes.
Evidence: `/tmp/live-reversal-final-{field-label-wrap,status-bars-firefox,status-bars-webkit}.log`.
These results close the ledger's listed motion follow-through, not the remaining
color, local-clipping reconciliation or assistive-technology evidence limits.

R76 comes from rendered form-boundary classification. The enabled Dropzone's
card surface equals the surrounding surface, making its dashed border the
target boundary rather than a decorative separator. `color-border` paints
217 gray on white (1.412:1, APCA 19.88) and 58 gray on 10/10/11 dark
(1.740:1, APCA 0). The ordinary Field/input-shell/file-input flat samples
already use `color-input` and meet 3:1 / APCA 30; no global token change is
needed. Select samples with background images are not certified by this
flat-color calculation, and the initial selector also skips a Select that
contains a disabled option, so this is not a complete Select boundary audit.

The enabled Dropzone example now uses `border-color:$color-input`. Disabled
presentation, palette values and the public preset are unchanged. The direct
story regression fails first, then all 129 guardrails pass (1,154 assertions).
Three-engine light/dark checks return border 141 gray on white (3.319:1,
APCA 60.61) and 122 gray on 10/10/11 (4.610:1, APCA 31.80). All 12
normal/forced-color-requested states retain a 1px dashed border and the native
input as the center hit target. Chromium/Firefox forced mode maps to black
on white; WebKit retains its theme colors, not proof of OS forced-color paint.
Dark Chromium and WebKit screenshots were inspected. An earlier screenshot
requested dark before theme application had settled and painted light; it
is not dark evidence. Final captures wait for the matching theme class.
Evidence: `/tmp/form-boundary-before.log`, `/tmp/form-boundary-pairs.log`,
`/tmp/dropzone-border-{chromium,firefox,webkit}.log` and matching dark PNGs.

Focus ownership follow-up samples Button, Calendar day, Dropzone's native input
and Field's input in three engines and both themes (24 focused states).
Tab followed by Shift+Tab returns to every intended control. The earlier
reverse order crossed Firefox's document boundary for the first Button/Field;
those four unfocused samples were excluded and rerun, not reported as defects.
Native Button/Field outlines are `auto`; Calendar applies the shared 2px/2px
ring; Dropzone's visible label owns the proxy outline with 2px offset.
Source inspection finds no preset-owned focus color: the only explicit solid
focus style is Range, whose 84-state perimeter/contrast check is recorded below.

Critically, WebKit and Firefox report white `outline-color` on the light solid
Button (and dark text color on the dark Button). Treating those computed values
as painted pixels produces a false 1:1 ratio. Fresh native-key screenshots in
both engines instead visibly paint a blue system ring; Chromium likewise
paints blue and reports blue. The three light screenshots were inspected.
No palette or focus implementation is changed on the basis of this false
positive. The 24 computed observations establish focus ownership, not exact
auto-ring pixel contrast or visual approval of all 24 perimeters.
Evidence: `/tmp/focus-palette-confirmed-{field-label-wrap,status-bars-firefox,status-bars-webkit}.log`
and `/tmp/btn-focus-{light,firefox,webkit}.png`. The intermediate
`/tmp/focus-palette-summary.log` ratios are not accepted as auto-ring contrast
evidence. Future non-text checks must distinguish authored solid borders from
user-agent `auto` painting before proposing a shared-token change.

Vertical `scroll-y` wheel containment is exercised in Chromium root32 and
Firefox/WebKit root16 at 320×950. Browser mouse-wheel input moves the inner
region from 0 to its maximum (434px / 218px / 218px), then back to 0. Three
additional -600px wheel inputs over the top boundary leave outer scrollY
unchanged at 2856 / 622 / 622. Moving the pointer outside and sending -600px
changes outer scrollY to 2256 / 22 / 22, proving that the outer page could
scroll in that direction. The initial bottom-boundary observation alone was
inconclusive because the outer page was already at its bottom. All engines
compute `overscroll-behavior-y:contain`; no source change is warranted.
Evidence: `/tmp/layout-wheel-final-{field-label-wrap,status-bars-firefox,status-bars-webkit}.log`.
This verifies browser wheel-event routing, not physical trackpad momentum,
horizontal chaining against a scrollable outer fixture, or OS rubber-banding.

Swap reversal checks cover six paths in Chromium, Firefox and WebKit, each in
normal and reduced motion (36 path states). Native Space reverses subscription,
inline notifications, rotate and scale while their transitions are running;
all end unchecked, with focus retained and off/on opacity 1/0. Mixed → checked
via the real sort buttons ends checked, not indeterminate, with opacity 0/1/0.
The class-controlled button reverses to unpressed and off/on opacity 1/0.
Reduced motion has no running transitions and no rotation/scale transforms.

The baseline's 300ms default also applies to ordinary text feedback. Extending
R75's high-frequency feedback correction, Swap now defaults to 150ms while
explicit rotate/scale retain their 300ms motion under `motion-safe`. The same
36 path states pass after rebuilding: default duration 0.15s, modifier duration
0.3s, reduced duration 0s, unchanged final states. The emitted-CSS regression
fails before and passes afterward (41 component tests, 126 assertions).
An initial harness wait incorrectly required the intentionally zero-size native
input to be visible; waiting for attachment then using native Space resolves it.
These checks prove state reversal, not a new whole-package approval.

R75 extends to Filter: at Chromium 10% playback, clearing the button filter
starts 300ms opacity and 200ms scale transitions; an available Svelte chip
initially paints at scale 0.014 and opacity 0.009. The inspector speed is
restored afterward. Public Filter now transitions only opacity/visibility at
150ms. Hidden-state scale/width, direct ownership, multiple-selection rules,
keyboard focus guard and reduced-motion guard are unchanged. The emitted-CSS
regression fails before the change; all 40 component tests pass afterward
(123 assertions). The legacy transition guard is updated to the same exact
150ms opacity/visibility contract, retaining its layout-property exclusion;
the combined component/guardrail run passes 168 tests (1,276 assertions).

Three-engine checks in both themes and normal/reduced motion cover 12 page
states. Pointer clear → Svelte → clear → React leaves React pressed, full
opacity and no scale transform. Normal timing is opacity/visibility 150ms;
reduced motion has none. Native Tab from reset reaches Svelte immediately
with no transition. Native radio select/reset/reselect ends on React; adding
Svelte to the checkbox group preserves all three checked values. This verifies
selection modes and transition scope, without changing public class names or
adding runtime behavior. Swap's separate reversal review is not implied by
this Filter fix.

Normal-motion interruption checks cover Modal and six Sheet paths in all
three engines (21 paths, 320×950; Chromium root32 at 10% inspector playback,
Firefox/WebKit root16 at normal speed). Enter opens the native dialog; two
animation frames later every sample still has one or three running
transitions and opacity strictly between 0 and 1. Escape interrupts that
entry, returns focus to the trigger, then Enter reopens before waiting for
settlement. All final states are open, opacity 1, zero/no translation and
focus inside the dialog. A final Escape settles to closed/non-visible for
all paths. Chromium playback speed is restored in the harness's finally
block. The RTL safe-area variant enters from the negative inline direction,
while ordinary inline-end enters from the positive direction. No additional
state machine, longer delay or animation library is justified by these
checks. They establish native retargeting and settled state, not every frame's
optical smoothness; other control/disclosure reversals remain separate.

The next nine control paths cover native Toggle, grid Collapse and standalone
native collapse-motion in the same three engines. Space reverses the state
while one/four transitions are still running, then Space returns it to the
original state with focus retained. Toggle and grid Collapse restore their
original height. The first Chromium native-height reading was premature:
`getAnimations()` was momentarily empty before the next style update, yielding
264.83px instead of the closed 210px. A two-frame synchronization before and
after the animation wait confirms 210px and hidden details content; Firefox
and WebKit likewise return to 58px. This is a harness timing correction, not
a product fix. These checks preserve capability-gated native height animation
rather than introducing a scripted height controller.

The renewed reduced-motion scan covers all 66 current stories in Chromium,
Firefox and WebKit at 320px (198 initial states; Chromium root32, the other
engines root16). It uses display/visibility checks on elements and applicable before/after,
backdrop and details-content computed styles, excluding inert listings and
SVG/code subtrees: 67,691 element/pseudo observations. No candidate has a
nonzero keyframe animation. All nonzero transition candidates reduce to
three shared CodePanel class combinations: Copy/View code border-color at
150ms and the listing veil opacity at 200ms. Their source has no spatial
transition; the listing's separate max-block-size transition is explicitly
disabled under reduced motion. These functional fades are allowed by the
owning accessibility motion guidance, so no global animation kill switch is
introduced. This is computed-style screening, not a replay of every hidden
interaction or an assertion that every element was on-screen simultaneously.

An additional three-engine follow-up actually opens Modal, Popover, live
Tooltip, live Toast and all six Sheet variants under reduced motion (30
opening paths). Open roots, descendants and before/after/backdrop styles
have no remaining nonzero animation or transition. Source also preserves
Carousel's reduced-motion switch from smooth scrolling to auto. Other
normal-motion interruption paths remain separate from these reduced-motion
checks; Checkbox's slow replay and rapid reversals are recorded in R75.

R75 starts from Chromium's animation inspector at 10% playback speed:
Space changes the native input to checked while its mark remains opacity 0.
The before screenshot and animation timings confirm a 100ms delay followed
by 100ms opacity and 300ms clip-path transitions (the source also transitions
rotation/translation for mixed states). Playback speed is restored afterward.
For this frequent interaction, the public mark now transitions opacity only,
100ms ease-out with no delay; geometry, state selectors and palette ownership
are unchanged. The direct regression fails before the change and passes
afterward (39 component tests, 122 assertions).

After rebuilding, Chromium, Firefox and WebKit each exercise native/ARIA
checkboxes in light/dark with normal/reduced motion: 24 control paths, four
rapid Space presses each. All settle checked with opacity 1 and 45-degree
marks. Normal mode computes only opacity/0.1s/0s delay; reduced mode computes
none/0s/0s. In all three engines a separate reduced-motion mixed → checked →
unchecked path retains horizontal mixed marks, diagonal checked marks and
zero unchecked opacity. These checks do not claim a completed motion audit
of every other component.

Prose measure/selection follow-up inspects five articles (base, horizontal
Hans/Hant and vertical Hans/Hant) at 320 and 1280px in Firefox/WebKit root16
and Chromium root32: 30 article observations. Base `65ch` caps resolve to
624px/1248px; Chinese `36em` caps resolve to 576px/1152px. Every computed
inline size remains within its cap, including the physical height of vertical
text. At root16/1280 the base article is 624px wide and horizontal Chinese
articles are 576px; narrow horizontal articles shrink to their container.
These distinct measures preserve script conventions rather than imposing
Latin character counts on Han text.

Native ControlOrMeta+A after clicking the article heading includes every
sampled paragraph string (five base and six per Chinese article, 174 string
checks across the six page states), ignoring browser-specific whitespace.
This establishes presence in the page selection, not exact clipboard
serialization or separate provenance for repeated Chinese passages.
WebKit's first paragraph computes to 16px/28px for base and 16px/28.8px for
all Chinese flows, with `user-select:auto`; Chinese paragraphs remain
justified. Root leading alone is not the paragraph leading. No source change
is warranted by these checks, and arbitrary fonts/languages are not certified.

R47 Dropzone follow-up closes the earlier selection boundary. A source-generated
fixture compares the default content with a consumer `user-select:auto`
override under otherwise identical full-area native file inputs. Firefox's
native ControlOrMeta+A omits the baseline instructions and filename but
includes the override; WebKit includes both. Hit testing still resolves to
the file input in both variants. Removing `user-select:none` from the public
content class restores Firefox's baseline text selection without changing
pointer transparency, geometry, or native picker ownership. After regenerating
the fixture, both engines select both instruction/filename pairs; whitespace
normalization remains browser-specific. The emitted-CSS assertion fails before
the fix and passes afterward (38 tests, 121 assertions).

After rebuilding the preset, actual Storybook Dropzones in Firefox and WebKit
open their native chooser by click and accept the local `dropzone-probe.txt`
test file. Native files and the visible filename match, content computes to
`user-select:auto` / `pointer-events:none`, and the full-area input still wins
hit testing. This does not add a custom drag handler or claim that dragging
directly on the overlaid native input selects text. Remaining source-wide
suppression is limited to concealed Skeleton text and inactive Swap faces,
whose hidden-content behavior is recorded in R59/R47 below.
Full `bun run verify` passes: 10,884 tests, zero failures and 14,973 assertions.
The concurrent package rebuild temporarily reports missing built modules in
Storybook; after completion, fresh Firefox/WebKit reloads emit no console
errors and retain the new computed selection policy.

Native Field typography checks in Firefox and WebKit at root16, 320 and
1280px confirm the existing mobile-size strategy: visible inputs/textareas
compute to 16px below sm and 14px on the wide viewport, inheriting the IBM
Plex Sans/system stack with `user-select:auto`. Input-shell leading is 24px
and 20px respectively; standalone textareas use 26px and 24px. No scale
transform or new font policy is needed. This verifies rendered desktop
engines at those widths, not physical iOS zoom behavior.

In each engine/width, Site address, Release message and Notes accept the
known test value and ControlOrMeta+A selects it in full (12 selections).
An additional wide-screen check in both engines collapses the selection
with ArrowRight and types `!`, yielding `TeaCSS selection 123!` in all six
cases. Clipboard contents were neither read nor replaced. The current source
selection restrictions are confined to Skeleton concealed placeholders,
Swap inactive faces, and the Dropzone content under its native full-area
file input; prior R47/R59 evidence remains relevant. Dropzone's separate
drag/selection boundary below is not closed merely by these Field checks.

The complementary open-color check covers Project actions, Floating panel,
native Dropdown popover, live Toast and live FAB in both themes at Chromium
root32/320×950 with reduced motion (ten opening paths). The Dropdown sample
also includes its five already-open placement/branch companions; Toast's
placement samples are included alongside its live notification. Visible
`aria-hidden` notification text is measured rather than skipped as though
hidden CSS. Text pairs measure APCA magnitude 104.53 in light and 96.02 in
dark, exceeding the body floor of 75 and label floor of 60. FAB's three
currentColor SVG icons per theme measure at least 70.23 APCA and 4.76:1 WCAG,
above non-text floors of 30 and 3:1; their computed stroke equals color and
fill is none. No unresolved compositing pairs were returned. These states
need no palette changes. Repeating the ten paths with Chromium forced colors
returns no uncertain pairs or failures: measured foreground/background pairs
are system black/white (21:1; APCA magnitude at least 106.04). The forced FAB
screenshot retains distinct plus, pencil and close glyphs with outlined
buttons. This is emulation evidence, not OS high-contrast certification, and
does not cover gradients, focus-border contrast or antialiased edge pixels.

R63 open-state follow-up finds the same secondary/body-role mismatch in
Modal, Popover and Sheet descriptions. At root32/320px the actual opened
dark surfaces paint these explanatory paragraphs at APCA magnitude 61.63
(WCAG ratio 9.54:1): this passes ordinary WCAG contrast but misses the
better-colors body-block floor of 75. Use existing `tone.text` for those
paragraphs, including the flattened Modal companion. Keep the short workspace
input hint secondary; it is a control instruction, not a prose block. Public
shortcuts, palette values and runtime behavior remain unchanged.
The direct story regression fails before the fix; all 128 guardrails pass
afterward (1,154 assertions). The scan opens nine paths in both themes:
Modal, Popover, live Tooltip and six Sheet variants, including RTL safe-area.
It samples composited text/background colors after native opening and with
reduced motion, independently of initial-page contrast checks. It does not
cover gradients, backdrop contrast, icons, or other unopened overlay families.
After the fix all 18 paths finish with no uncertain text pairs or WCAG text
failures. The 26 reading-paragraph observations measure magnitude 104.53 in
light and 96.02 in dark (ratios 17.72:1 and 16.91:1). The short hint remains
at 61.63 in dark, above its non-body floor of 60. A dark opened Modal render
confirms that the warning now reads at foreground strength while its input
hint remains secondary.

R74 reproduces in Toggle's native label example: at root32/320px the
`notifications` text originally ends at x=320.73 while the label ends at
x=276.84, and the specimen clips it. After rebuilding the preset, the inherited
anywhere wrapping keeps both anonymous label texts inside their row. Chromium
root32 checks at 320 and 1280px in both theme URLs confirm eight contained
labels and four successful native label clicks toggling the input. The narrow
screenshot shows complete wrapped text without shrinking the control. The
direct emitted-CSS regression fails before the change and passes afterward
(38 tests, 120 assertions). These checks do not claim cross-engine coverage.
Full `bun run verify` passes: 10,883 tests, zero failures, 14,969 assertions
across 364 files; dependency, lint, types, builds and packaging gates pass.

Additional Progress/Meter/Loading checks in Firefox and WebKit cover both
themes, ordinary/forced colors and reduced motion at 320px (24 family states).
Progress's native increase action changes 20 to 50; Meter retains its 64%
value/fill; loading glyph animations are disabled while status names remain.
All documents fit horizontally. Forced-color track and fill remain distinct;
this is browser emulation evidence, not OS high-contrast certification.

The remaining static Tooltip clipping candidates are keyboard-reachable:
at Chromium root32/320×950 in both themes, Shift+Tab then Tab enters each
named placement region with a visible native outline. Settled ArrowLeft
scrolls `tip-start` from 267 to 147; ArrowRight scrolls `tip-end` from 267 to
347 and RTL `tip-rtl-start` from -267 to -147. All three complete bubbles fit
inside their scrollport afterward (six checked states). Light/dark screenshots
confirm readable text and the focused region perimeter. The diagram preserves
the spatial relation between trigger and bubble, so replacing it with a
reflowing column or shrinking its text is unwarranted. This is static-diagram
evidence, separate from the live hover/focus/Escape tests below.

Tabs/Toolbar clipping candidates correspond to the 50-state keyboard
follow-up below. Current Tabs still calls nearest-edge `scrollIntoView` after
selection; subsequent Toolbar edits add language and selected underlines,
not different scrolling ownership. No new source fix is indicated by those
initial offscreen labels. Dynamic open-state color and broader
typography/motion evidence still require consolidation before full approval.

R73 follows the Select long-value/open-state classification. In the root32,
320×950px story, Space opens the enhanced picker and two ArrowDown presses focus
Oolong. Even after scrolling settles, its 400px option ends at y=1096.375,
outside the viewport. The picker computes to 640px high because its authored
maximum uses the whole viewport; none of its native positioning alternatives
can fit that height in the available anchor area. The
[CSS Anchor Positioning specification](https://www.w3.org/TR/css-anchor-position-1/#position-area)
defines percentage maximum heights relative to the position-area. Changing the
cap to `min(20rem, calc(100% - 1rem))` retains native placement but lets the picker
use the available space. After rebuilding the preset, the same focused option
spans y=217–617 and its complete text/focus perimeter is visible. No `position-area`
or `position-try` override, palette, keyboard handler or new public name is added.

The emitted-CSS test fails with the old height rule and passes with the new one;
it also guards against replacing native positioning rules. README, v00 and the
self-contained preset guide describe the area-relative cap. The guide's link,
example and size checks pass (20 tests, 125 assertions).
`/tmp/select-bounds-audit.ts` checks 32 states: Chromium root16/root32, WebKit and
Firefox root16, 320/1280px, light/dark and normal/forced colors. All states have
zero document overflow and visible focus after Tab re-entry. The 12 enhanced
picker states keep the complete focused Oolong option inside the viewport,
select it with End/Enter and reset to Sencha. The remaining 20 platform-picker
states preserve their native appearance, but the automated key sequence leaves
the value unchanged and the system popup open. A platform-only select without
TeaCSS reproduces that limitation with Space/End/Enter. Native popup painting
and keyboard selection are therefore **not verified by this run**, rather than
classified as a shortcut regression. Results are in `/tmp/select-bounds-audit.log`.
Full `bun run verify` passes: 10,882 tests, zero failures and 14,968 assertions
across 364 files. All four Select audit sessions were closed.

R72 separates meaningful context labels from deliberate truncation demonstrations.
At root32/320px, Avatar's email needs 308px but receives 104px, and Kbd's action
description needs 283px but receives 56px; both use hidden overflow and nowrap.
Screenshots show only grace.h… and Du…, with no in-example full-value reveal.
The examples now use wrapping flex rows, a growing 12ch label basis and anywhere
wrapping. Kbd composes the existing `kbd-group` to keep its chord together.
Both full labels occupy two readable lines in the enlarged/narrow screenshot;
the avatar stays square and the two key caps stay on the same line. Captions
describe the new behavior. Public component definitions, colors and APIs do not
change, and no tooltip or JavaScript disclosure is added.

The two direct story guardrails fail before the edit and pass afterward; the
complete guardrail suite passes 127 tests and 1,151 assertions. The browser
follow-up checks text-range containment, complete labels, avatar aspect ratio,
key-cap alignment and document overflow at 320/1280px in light/dark. Chromium
root16/root32 produces 16 passing family states; WebKit and Firefox root16 add
16 passing states with the same checks. Screenshots in all three engines confirm
readable labels and preserved shapes. Root32 tests enlarged default text, not
actual browser zoom. Local results are in `/tmp/shortcuts-text-wrap-audit.log`
and `/tmp/shortcuts-text-wrap-cross-browser.log`.
Full `bun run verify` passes with 10,882 tests, zero failures and 14,966
assertions across 364 files. All four wrap-audit browser sessions were closed.

Typography's explicitly captioned ellipsis specimen, Badge's schematic squeezed
deployment name and Navbar's schematic long-brand specimen remain demonstrations
of truncation, not hidden actionable identities. Their captions and source were
inspected; this decision does not excuse missing full-value access in real
applications. Native Select value truncation and its popup behavior remain a
separate classification task, not implicitly covered by these two fixes.

The local-clipping follow-up classifies scroll candidates in 13 families:
commons Layout/Overlay and Calendar, Carousel, Dock, FAB, Frame, Indicator,
Prose, Stat, Steps, Table and Timeline. At Chromium root32, 320×950px,
light/dark and reduced motion, the 12 non-Carousel families yield 24 completed
states, 58 named scroller observations and 60 scroll-axis endpoint checks.
All measured endpoints are keyboard-reachable, focus-visible matches and
document overflow is zero. The observations include an incidental Dock code
listing, so 58 is not a count of distinct public component regions.
The harness is `/tmp/shortcuts-scroll-reachability.ts`, with results in
`/tmp/shortcuts-scroll-reachability.log`; these are local audit artifacts,
not a committed regression suite.

Carousel's two initial cases timed out: rapid repeated arrows interrupt native
scrolling, and the final CSS snap point need not consume trailing padding.
The follow-up `/tmp/carousel-settled-reachability.ts` sends individual ArrowRight
keys and waits for stable scroll positions. Its final light/dark results in
`/tmp/carousel-settled-reachability-final.log` confirm all 46 label observations
across ten tracks become fully visible, with focus-visible retained. Oversized
gesture slides require within-slide panning before the next snap; increasing
the bounded key count from 12 to 24 reaches every label without changing the
visibility criterion. Screenshots confirm the final label and focus perimeter.
This rejects a custom keyboard handler or snap removal for these candidates;
it does not verify every carousel state or input mode.

The two nested Collapse candidates are closed native disclosure content, not
inaccessible text. Reloading the root32/320px story reports both descendants
invisible and `::details-content` hidden. Enter on the outer summary reveals
the inner summary only; Tab reaches it with visible focus, and Space reveals
its paragraph. Both texts then report visible, document overflow remains zero,
and a full-viewport screenshot confirms readable text and the focus perimeter.
No source change is warranted by this closed-state candidate. Other deliberate
truncations, remaining local clips and broader open-state coverage stay pending.
This evidence-only update passes `git diff --check` and `bun run verify`:
10,880 tests, zero failures and 14,961 assertions across 364 files. The two
follow-up-owned browser sessions were closed; the user's Storybook is retained.

The new local-clipping screen visits all 66 stories at 320px in Chromium
root16/root32 (132 states, 4,858 text-node observations). It compares text
ranges against hidden/clip ancestors, excluding code displays and explicit
hidden content. The 434 raw candidates include intentionally clipped screen-reader
labels, closed native disclosure content, text outside inner scrollports and
explicit truncation demonstrations; the raw count is not an issue count.
Source and screenshot inspection confirms R70 and R71. Other candidate clusters
still require reachability classification, so this is not a package-wide
local-clipping clearance or a claim about all open states.

R70 changes public List content to a 12ch growing basis with anywhere wrapping.
At root32/320px, the two affected content columns grow from 71.6875/55.6875px
to 167.6875px on separate flex rows; full names/descriptions stay inside.
R71 keeps the public phone shape unchanged and makes only its example content
scrollable with safe centering. An initial plain outline-offset override lost
to focus-ring's conditioned specificity; the existing inset modifier and
inherited screen radius produce a visible -2px, rounded internal perimeter.
The two new regressions fail before implementation; the focused component and
guardrail suites then pass 162 tests and 1,265 assertions.
The final focused harness verifies 64 family states: List and Mockup in
Chromium, Firefox, WebKit and Chromium root32, at 320/1280px in light/dark and
normal/forced colors. All 160 List text measurements fit their content boxes.
The phone starts with its first paragraph inside the screen; End reaches the
last paragraph when content overflows. Focus remains visible with -2px inset
and inherited 54px radius, verified in screenshots across the three engines.
Document overflow is zero. The first scroll probe sampled as soon as native
scrolling began; the final probe waits for the actual end position, not a fixed
delay. Four enlarged/narrow cases were rechecked after adding visible keyboard
instructions to the phone caption. Root32 is not actual browser zoom and
forced-color emulation is not OS high-contrast certification.
Full `bun run verify` passes: 10,880 tests, zero failures and 14,961 assertions
across 364 files. All four audit-owned browser sessions were closed.

R69 is grounded in root32/320px Filter geometry: Svelte ends at y=438.515625
and Vue starts at that same coordinate; Vue ends exactly where React starts.
The public `filter` now uses `gap-row:2`, matching its existing inline spacing.
The emitted-CSS regression failed before implementation, then passes with the
other component behavior tests (36 tests, 117 assertions). README, the current
v00 contract and the external-user preset guide record the new default.
The final browser harness covers 32 states: Chromium, Firefox, WebKit and
Chromium root32, light/dark, normal/forced colors and 320/1280px. All 120
measured inter-row gaps match the spacing step (8px at root16, 16px at root32).
Tab entry reveals choices, native selection retains Vue plus reset after focus
leaves, button reset clears pressed state, focus is visible after Tab return,
and document overflow is zero. A separate fixture using the actual generated
CSS measures default 8px and an ordinary `filter gap-row:0` override at 0px.

An initial WebKit check measured expansion after ArrowRight rather than Tab
entry. WebKit changes native radio focus without matching `:focus-visible`
after ArrowRight; an unstyled three-radio fixture reproduces this after genuine
Tab/Space entry. The final harness separates Tab reveal from selection and
blur checks instead of changing the public focus guard or adding keyboard JS.
This browser behavior remains documented, not claimed fixed by row spacing.
Root32 is not browser zoom; forced-color emulation is not OS certification.
The first full gate caught the external guide exceeding its existing aggregate
size limit. Redundant wording on the same preset page was shortened; the limit
and its assertions were retained. The primary guide total is 99,983 bytes,
below 100,000, and its focused suite passes 20 tests and 125 assertions.
Final `bun run verify` passes: 10,878 tests, zero failures and 14,956 assertions
across 364 files. All five audit-owned browser sessions were closed.

Filter and Toolbar extend R67. Chromium forced colors makes checked Vue/React
and unchecked Svelte identical (black text, white background, 1px black border,
weight 500); pressed Toolbar buttons likewise lose their local state cue after
focus moves. The consumer examples now underline checked native Filter labels
through `decoration-line:underline@checked@::after`, and pressed button labels
through `decoration-line:underline@aria-pressed`. This retains non-color cues
in ordinary themes too. Reset geometry, focus-reveal behavior, native values
and public Filter/Toolbar definitions are unchanged. Both new regression tests
failed before implementation; `bun test stories/shortcuts/navigation-selection.test.ts
packages-presets/preset-shortcuts/tests/guardrails.test.ts` then passes 128 tests
and 1,154 assertions.

The Filter/Toolbar/Menu harness completes 96 family states across Chromium,
Firefox, WebKit and Chromium root32, each at 320/1280px in light/dark and
normal/forced colors. Radio Space/ArrowRight selects Vue; button Tab/Space
selects React. Multi-select Space removes and restores Vue's underline, which
persists after focus moves to React; unchecked Svelte remains undecorated.
All five Toolbar groups, including RTL, vertical, narrow and nested examples,
retain only the pressed button's underline after Tab. Menu ArrowDown/Space and
ArrowUp/Space move its checkmark with checked state, keep one tab stop, and
retain current navigation weight 500 versus 400; no Menu change is needed.
All sampled focus checks pass and document overflow is zero. Screenshots
confirm forced-color chip cues, wrapped large-text chips and RTL Toolbar marks.
Root32 is enlarged default text, not zoom; forced-color emulation does not
establish actual OS high-contrast or screen-reader compatibility.
Full `bun run verify` passes with 10,877 tests, zero failures and 14,955
assertions across 364 files. All four audit-owned browser sessions were closed.

R68 audits all Arabic-script occurrences in the component stories. Nine families
needed language annotations; Steps already declares Arabic after R67. Wholly
Arabic collections inherit `lang="ar"`; mixed-language Indicator, Breadcrumb,
Select and Tooltip examples annotate only the relevant text. Tooltip's named
placement region now uses the demonstrated utility rather than mixing an English
prefix with its Arabic anchor label. The Field's Arabic value and accessible
name share Arabic language. No preset classes or runtime interactions changed.

The direct guardrail fails before implementation and passes afterward:
`bun test packages-presets/preset-shortcuts/tests/guardrails.test.ts` reports
124 tests, zero failures and 1,143 assertions. Chromium visits the nine families
at 320/1280px (18 states); all 56 Arabic text/name/value occurrences resolve to
Arabic and all states have zero document overflow. Source-code displays are
excluded from the language scan. This verifies DOM language metadata, not actual
screen-reader pronunciation; that remains unverified.
Native RTL Select opens with ArrowDown, moves to the second option with another
ArrowDown and commits black with Enter, restoring visible focus. The initial
ArrowDown focuses the open option rather than the select; its unchanged value
is not a failed selection. The Arabic Toolbar's Bold button toggles pressed via
Space with visible focus. The first full gate found formatter differences in
the new language markup; only the affected files were formatted, and the text
guards tolerate JSX whitespace without relaxing their language assertions.
The final `bun run verify` passes: 10,875 tests, zero failures and 14,950
assertions across 364 files. The audit-owned browser session was closed.

Steps extends R67: its numbered markers become identical in forced colors.
The consumer helper now renders Current beside the active title while retaining
`aria-current="step"`; the Arabic specimen supplies its own label and `lang="ar"`.
Public Steps classes, palette ownership and native scrolling are unchanged.
The direct guardrail regression failed before implementation and now passes:
`bun test packages-presets/preset-shortcuts/tests/guardrails.test.ts` reports
123 passing tests and 1,127 assertions.

The Dock/Navbar/Steps browser harness completed 96 family states: three families
at 320/1280px, light/dark and normal/forced colors in Chromium, Firefox, WebKit
and Chromium root32. All have zero document overflow and visible keyboard focus.
Dock's reserved bottom padding matches its rendered height. Dock and Navbar
retain current-item weight 500 versus ordinary-item weight 400, so no additional
decoration was added. Steps exposes four current labels, none on other steps;
overflowing horizontal sequences scroll with ArrowRight. Narrow forced-color
and large-text screenshots were inspected. Root32 is not browser zoom and
forced-color emulation is not an OS accessibility certification.
Full `bun run verify` passes with 10,874 tests, zero failures and 14,934
assertions across 364 files. Only this audit's four browser sessions were closed;
the user's Storybook server and tabs were preserved.

Navigation selection review inspects public Tabs, Pagination, Join and Listbox
definitions and their consumer examples. Join's Week/Day/Month become identical
black-on-white, 1px-bordered, weight-500 buttons under Chromium forced colors;
Pagination's current page becomes indistinguishable from other page links when
the shadow disappears and every transparent border is painted. R67 adds
consumer-owned text decorations, not new preset classes, states or palettes.
Both new regressions failed before the changes; the focused navigation tests
and existing guardrails pass all 125 tests and 1,129 assertions.

The navigation harness visits four families at 320/1280px in light/dark and
normal/forced colors using Chromium, Firefox, WebKit and a separate Chromium
root32 profile (128 family states). Join switches Week→Day via Space, retains
Day's underline after focus moves to Month, and leaves unpressed siblings
undecorated. Pagination retains current page 1 after focus leaves; only forced
colors add its underline. Tabs End selects Settings and exposes its panel;
vertical Down selects Security. Their selected 2px bottom borders persist.
Listbox End selects Development, retaining exactly one tab stop and its 500
weight versus unselected 400. All tested states have zero document overflow.
Screenshots include stacked large-text Join choices and wrapped page links.

WebKit ordinary Tab skips page links and reaches Copy. A bare two-link/button
fixture reproduces that behavior; Option+Tab enters the second link. Eight
Pagination rechecks with actual theme readiness, both widths and both color
modes confirm Option+Tab focuses page 2 while page 1 retains its marker. No
tabindex or keyboard override was added for this browser preference. Root32
is not zoom; simulated forced colors are not an OS/screen-reader certification.
The first full gate caught the new test file missing from the fixed Storybook
inventory (54→55). The inventory was updated to match the actual tree; no
behavior assertion or validator was removed.
The next full gate timed out waiting for the Bun adapter's failed-attempt
watch input notification. That untouched module's 27 tests pass in isolation
(including the failed case in about 69ms). Its existing tests document native
watch notification loss under parallel load; timeout and watcher behavior
were not changed for this interface slice.
The final full gate passes: 10,874 tests, zero failures, 14,930 assertions
across 364 files, plus dependency audit, lint, typecheck, builds, packaging,
examples, generated references and published-guide checks.

Calendar review keeps the public six-class family structural: native table
geometry, zero-specificity button reset, tabular digits, native disabled state
and focus-ring remain intact. The example owns full date labels, month state,
the pressed date, theme and scrolling. R66 changes only its forced-color
selected marker. The regression failed first; both Calendar test files now
pass all three tests and 20 assertions. The marker inherits current/system
ink and does not freeze colors or alter geometry. Normal-theme selection
retains its existing border, and dates do not gain transition/press animation.

The Calendar harness covers 64 LTR/RTL states: three engines at 320/1280px,
light/dark and normal/forced colors, plus Chromium root32 at the same widths
and appearances. Enter selects September 8, output becomes 2026-09-08,
Previous opens August, and Next restores September with 8 still pressed.
Underlines appear only in forced colors and persist after focus leaves the
date. The first of the month remains natively disabled. No document overflow
was observed; minimum date dimensions were 32×32 CSS pixels.

All 256 focused-date checks (2, 6, 12, 30, covering both extreme weekday
columns) expose focus-visible and keep the complete 4px outline extent
inside the horizontal scroller. Use Shift+Tab then Tab from each target:
the original Firefox final-page Tab-then-Shift+Tab attempt left the document,
so that attempt was excluded and all states repeated with an in-document
predecessor. Inspected screenshots cover ordinary/forced selected markers,
RTL, small screens and large text. Forced-color emulation remains distinct
from actual OS high contrast, and WebKit emulation does not remap the palette
like Chromium/Firefox. Screen-reader speech and arbitrary app locales are not
proven by these native table/button labels or this English RTL geometry demo.
Final `bun run verify` passes: 10,872 tests, zero failures, 14,924 assertions
across 363 files and all repository build/quality gates. A fresh post-build
Chromium visit has no pageerror; four Next activations reach January 2027
with 31 dates, four Previous activations restore September 2026 and its
original selected date/forced-color underline.

R65 follow-up corrects only the Range consumer example. Its `field` parent
intentionally uses `align-items:start`; the tick row previously shrank to
56.016px beside a 263.125px slider. Adding `w:100%` matches their inline bounds.
Removing the tick row's `p-x:2.5` avoids moving endpoint labels inward as text
grows (the former inset alone grew from 10px to 20px at root32).

The strengthened existing guard failed before the change; all 123 guardrail
tests now pass. Sixteen browser states cover Chromium/WebKit/Firefox at
320/1280px in light/dark plus Chromium root32 at both widths/themes. Every
tick row shares its slider bounds, its middle label is centered within 0.1px,
and the Home/Right/Right/Right/End sequence yields 1/2/3/4/5 with visible focus.
No tested state introduces document overflow. Inspected root32 and native
engine screenshots retain legible, distributed numbers; native thumb size
and endpoint paint remain browser-owned, not pixel-normalized by the example.
Root32 is a font preference check, not actual browser zoom.
`bun run verify` passes after R65: 10,871 tests, zero failures, 14,921
assertions across 363 files, plus the full repository build/quality gates.

Field, Meter and Progress source composition was checked for the same
shrink-wrap cause: Meter/Progress use stretching vertical containers, and
Field controls declare their widths separately. No public base alignment was
changed to repair one decorative consumer row. Remaining Calendar and broader
open-state review is not implied complete by this fix.

WebKit 26.5 follow-up covers 66 stories in light/dark at 320px/root16:
132 states without document-level horizontal overflow. Twelve initial
Toggle/Rating/Range states and 88 normal-theme mark/boundary pairs pass the
same checks described below. Forced-color emulation activates fallback CSS,
but does not remap the author palette as Chromium/Firefox do; this is not
actual Safari/iOS or OS high-contrast validation.

All 14 normal-motion Modal/Sheet paths open with Enter, close with Escape,
fit 320×850, and restore trigger focus. Invalid Modal submission retains the
dialog and focuses the name input. A Tab stage reports BODY while the document
loses focus; a bare native dialog reproduces it without focusing background
controls. No custom focus manager was added for this engine behavior.

WebKit vertical Range increases with Up and decreases with Down, but Home
selects 100 and End selects 0. The bare vertical-lr/direction:rtl native input
reproduces these endpoints and its dark track painting. Native keyboard and
paint remain browser-owned; these differences are not silently normalized.
The independent invisible-focus defect is fixed in R64: native Tab entry now
paints a 2px solid perimeter with a 2px offset. The emitted-CSS regression
failed before implementation and all 35 component-behavior tests now pass.
Package build and all 20 published-guide checks pass. Browser/current outline
color is preserved, including Chromium's native focus color; no palette or
JavaScript was added to the preset.

R64 follow-up covers all seven focusable ranges in three engines, two themes
and normal/forced colors (84 focused states). Tab followed by Shift+Tab enters
each target; Right changes enabled values and leaves ARIA-disabled at 30.
All inspected computed outlines are solid 2px with 2px offset; centered
perimeters fit 320×850. Screenshots confirm horizontal/vertical and disabled
perimeters. The first Firefox Shift+Tab-then-Tab attempt left the document at
its first control; it was not counted as a successful entry.

The first color audit found the focused ARIA-disabled Chromium light outline
at 2.982:1 after whole-control opacity. Range now restores full opacity under
focus-visible. Recomputed outline/adjacent-surface pairs, including native
alpha and forced-color remapping, have minima 5.985:1 and APCA 70.981 across
all 84 states. This validates the supplied flat examples, not arbitrary app
backgrounds. R65 is corrected in the follow-up below.
Full repository verification after the focused-opacity change passes:
10,871 tests, zero failures, 14,920 assertions across 363 files, plus build,
lint, types, packaging, examples and guide checks. Storybook briefly displays
module-reload errors while the gate rebuilds dist; visual checks are repeated
after the build rather than counting error-overlay screenshots as passing.

Firefox follow-up uses an isolated Playwright Firefox 155.0 runtime/profile;
the missing browser was installed into the Playwright cache, not as a project
dependency or into the user's browser profile. All 66 stories in light/dark
at 320px/root16 (132 states) have zero document-level horizontal overflow.
This is not Firefox 200% zoom or a complete local-clipping audit.

Toggle, Rating and Range are separately checked in normal/forced colors and
both themes (12 initial states). The same 88 normal-theme mark/boundary pairs
meet WCAG 3:1 and APCA 30 (minima 3.319 and 31.798). Inspected screenshots show
native/custom toggle thumbs and native/custom rating marks. Space toggles the
custom switch, End selects rating 5, and Right increments the native slider
40→41. Vertical Range additionally passes Up 65→66, Down 66→65, Home→0 and
End→100 in all four combinations. Forced-color emulation is not actual OS
high-contrast or screen-reader evidence.

With normal motion, Modal and all six Sheet variants open and close through
native Enter/Escape in both themes (14 cases); every panel fits 320×850 and
focus returns to its own trigger. Modal's empty destructive submission keeps
the dialog open and focuses its invalid name input. Five Tab steps per case
remain inside the open dialog, but Firefox stops at the last control rather
than wrapping forward. A separate native dialog without TeaCSS or Storybook
reproduces that behavior; Shift+Tab returns through Cancel to the input. This
is not evidence for adding a second JavaScript focus manager. Native focus
containment and return are verified, not a cross-engine-identical Tab cycle.
Evidence: `/tmp/shortcuts-firefox-layout.log`, `shortcuts-firefox-marks.log`,
`shortcuts-firefox-overlays.log`, `shortcuts-firefox-vertical.log` and the
unmodified-native comparison `/tmp/shortcuts-native-dialog.html`.
A final fresh-session full-page Toggle screenshot confirms opposite checked
thumb placement in LTR/RTL, complete labels and the native focus ring. An
earlier element-only capture after media changes showed incomplete paint and
is not used as defect or pass evidence; the fresh full-page rendering and
18px thumb/computed logical translation agree. The cause of the earlier
capture is not established. `bun run verify` passes for this evidence-only
checkpoint: 10,870 tests and 14,916 assertions, zero failures.

Additional non-text review: Toggle, Rating and Range are inspected at 320px
in light/dark, normal/forced colors, with reduced motion (12 initial states).
For enabled Toggle thumb/track and track/surface boundaries plus Rating star
and SVG marks, compositing authored alpha/opacity over their actual flat
surfaces yields 88 normal-theme pairs: minimum WCAG 3.319:1 and APCA 31.798.
Disabled examples are not included in those minima. Evidence is recorded in
`/tmp/shortcuts-extra-marks.log` and the corresponding score script/output.

In all four appearance combinations, native Space turns the custom switch
off with visible focus, End selects the fifth custom rating radio, and
ArrowRight increments Volume from 40 to 41. Forced-dark screenshots show
native Toggle/Rating inputs reverting to checkboxes/radios, the custom Toggle
thumb retaining its contrasting perimeter, and Rating SVG marks retaining
their shape. Native Range screenshots show its system thumb and outlined
track, not an inferred vendor-pseudo paint result. A separate vertical Range
check confirms Up 65→66, Down 66→65, Home→0, End→100 in all four combinations;
the maximum thumb is at the top. ArrowRight and End leave the ARIA-disabled
range at 30. No component changes are justified by these checks. Other
engines, actual OS high-contrast themes and speech output are not established
by Chromium media emulation.
This evidence-only checkpoint passes `bun run verify`: 10,870 tests and
14,916 assertions, zero failures.

R63: the renewed 132-state text scan covers 4,824 direct-text samples across
all 66 stories in both themes at 320px. It excludes inert code previews,
ARIA-hidden replicas and disabled controls, and flags two opacity-dependent
samples as uncertain. Ancestor background compositing initially reports four
WCAG failures in the layered Hero; these are false positives because its two
backgrounds are sibling grid layers. Inspecting their actual colors and alpha
composite gives APCA magnitudes 96.40/light and 77.51/dark; the dark screenshot
confirms readable dark text on its pale blue surface. No Hero repaint is needed.

The scan's role classification identifies real continuous-reading paragraphs
in the Prose introduction/writing-mode explanation and Site sections using
muted foreground. The dark pair is rgb(180 180 180) on rgb(10 10 11): WCAG
9.54:1 passes, but APCA 61.63 misses the owning skill's body minimum of 75.
Inline Prose references on light backgrounds similarly score 72.44. These are
design-threshold findings, not claims that WCAG 2 fails. Existing foreground
ink now serves those paragraphs and the three authored inline reference links;
underlines retain a non-color link cue. Captions, short labels and status hints
remain secondary rather than globally brightening the muted theme token.

Regression tests fail before the changes and pass afterward. Browser sampling
of 22 targeted paragraphs/links per theme finds minimum APCA 104.53/light and
96.02/dark, with minimum WCAG ratios 17.72 and 16.91 respectively. The inspected
320px dark Prose screenshot confirms the body/link treatment; its reference
link remains focus-visible with an automatic outline and computed underline.
Public preset CSS and theme color values are unchanged. Other text-role and
open-state color classification remains pending; this does not establish all
contrast coverage from one scan.
Final `bun run verify` passes with 10,870 tests and 14,916 assertions. An
earlier rerun aborted after a Bun worker SIGSEGV in the language-service suite;
that suite and the updated Chinese-demo tests then passed in isolation (56
tests), and the unchanged full gate passed on retry. The crash's root cause
is not established; no tests or runtime limits were relaxed.

R62: live ancestor inspection confirms both the framed Specimen and the
editorial background spend 32px on each inline edge at root32/320px. The
shared frame's caption/sample gutters now use `min(1rem,4%)`; large-viewport
sample gutters retain their `2rem` cap. Block-axis padding is unchanged.
The editorial background uses the same width-relative inline bound. New
regression assertions fail before the implementation and pass afterward;
the old fixed-all-axis padding assertion is updated to check the retained
block spacing and adaptive inline bounds.

The same live article now measures 215px (previously 126px), with 151px of
list text (previously approximately 62px), while root/body text remains 32px.
The inspected list screenshot reads whole short words instead of repeatedly
breaking into two-to-four-letter lines. Large headings and long words can
still wrap at this constrained measure; this is not a claim of desktop-like
line lengths or completion of the broader typography review.
After the gutter changes, all 66 stories in both themes at 320px and root16
or root32 (264 states) have zero document-level horizontal overflow. This
checks the shared frame's broad layout impact, not every local scroller or
interaction. Prose screenshots at 320px/dark and 1280px/light confirm readable
normal-size paragraphs and list text; its article measures 242px and 624px
respectively. At 1280px its decorative padding remains 16px, preserving the
wide-screen cap. Default-font enlargement here is separate from the actual
200% zoom checks recorded for the earlier revision.
Final `bun run verify` passes: 10,867 tests, 14,911 assertions, zero failures.

R60 follow-up: native keyboard checks at root32/320px in both themes cover
50 focused states across Dropdown, Toolbar and Tabs. Their inspected focus
rings and controls stay inside clipping ancestors; no extra container tab
stops are needed for those paths. This is not all open-state coverage.

The root32 local-scroll log contains 526 code-region occurrences: 134 named
focusable listings, 390 folded listings, and two unnamed Prose code blocks
(one per theme). `CodePanel.tsx` deliberately marks folded previews `inert`
until View code expands them; these are not missing keyboard entries.
The independent `ProseDemo` preformatted block now has a name, region role,
tab stop and existing focus-ring utility. Its regression assertion failed
before the change; all four ProseDemo tests pass afterward. Native Shift+Tab
then Tab returns to the code block, ArrowRight advances scrollLeft from zero,
and the inspected screenshot shows a 2px focus outline. Public Prose CSS is
unchanged. The same root32 screenshot exposes R62's narrow list measure;
that separate layout issue is not resolved by making code scrollable.
`bun run verify` passes with 10,866 tests and 14,908 assertions. Two earlier
runs timed out in different infrastructure tests (buffered command execution
and a Bun file-watch callback); each passed in isolation, then the unchanged
full gate passed. Their root causes are not established by these retries.

R60–R61 follow local-scroll screening of all 66 stories in light/dark at
320px: 132 root16 states before this increment identify 592 overflowing
containers, 66 outside code-listing regions; 132 root32 states after the
Carousel/Prose changes identify 630, 104 outside code listings. These are
occurrence counts, not distinct bugs. Named regions already cover tables,
diagrams, code mockups and metric groups. The remaining unnamed Dropdown and
Toolbar scroll layers contain native buttons; the follow-up above verifies
the inspected large-text focus paths rather than treating overflow itself
as an automatic failure or approval.

Four overflowing static Carousel examples and two vertical Chinese passages
lacked names and explicit tab stops. Five static carousel tracks now share a
small named section wrapper (the two-item track also overflows with large
text); the passages use named focusable sections. Root32 then revealed two
horizontal Steps lists with the same omission; their named native lists gain
tabindex and the existing focus ring. All three source regressions failed
before their corresponding fixes. Native Right Arrow moves the overflowing
Carousel regions; Steps moves from scrollLeft=0 with a 2px auto outline.
The initial carousel probe incorrectly accepted any positive offset, including
the track's initial 8px snap offset; the follow-up requires movement relative
to the prior offset. No public shortcut, automatic-scrolling runtime or custom
keyboard handler was added.

The vertical passage's title was initially at x=1105 inside a 254px scroller
starting at x=33. With an RTL container and an explicitly LTR article, its title
begins at x=226 within the viewport, with unchanged vertical glyph flow.
Left Arrow produces negative scrollLeft and reveals later columns. Inspected
`/tmp/prose-vertical-start-after.png` and `/tmp/steps-large-scroll-after.png`.
Evidence: `/tmp/shortcuts-local-scroll-audit.ts`,
`/tmp/shortcuts-local-scroll-normal.log`, `/tmp/shortcuts-local-scroll-large.log`.
The large scan preceded the Steps fix, which was then checked directly.
These scans do not cover hidden overflow, every scrolled endpoint, or every
opened state. They are root-font tests, distinct from the actual zoom evidence.
Native Shift+Tab/Tab round trips also enter representative Carousel, traditional
Prose and Steps regions at root32; the browser shows auto outlines (1px on the
native Carousel section and 2px on explicit focus-ring regions). After fixing
test-file quote formatting, full `bun run verify` passes 10,865 tests with zero
failures and 14,906 assertions (`/tmp/local-scroll-complete-verify.log`).

Actual browser 200% zoom now has direct evidence, superseding the earlier
failed-access notes below. A temporary extension in an isolated Chromium
profile applies [chrome.tabs.setZoom](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-setZoom)
only to localhost:3000. Its `getZoom` returns 2 on every tested state. This uses
Playwright's documented [persistent Chromium extension setup](https://playwright.dev/docs/chrome-extensions),
not a user's existing browser profile. Browser.setContentsSize changes native
window contents to 640 or 1280 DIP; the resulting CSS viewports are 320 or 640
pixels, DPR is 2, visualViewport.scale is 1, and root font size remains 16px.
No page CSS zoom, enlarged root font, pinch zoom, or device-metrics override is
used as a substitute. The test extension has no external host access and no
application content scripts.

All 66 story exports in both themes at both window sizes (264 states) retain
zoom=2 and have no document overflow or uncaught page errors. This screening
covers initial states; it does not prove that every local scroller, clipped
descendant, open panel or pointer path works. At the narrower 320 CSS-pixel
viewport, keyboard selection of September 30 in Calendar succeeds in both
themes with a visible focused date and updated output. Modal opens, fits inside
the viewport, closes with Escape and restores trigger focus. All six Sheet
variants in both themes open the expected titled panel and return focus after
Escape once closing animations settle. An initial rapid sequence produced one
false focus-return result; the corrected sequence validates trigger focus,
panel identity and settled closing state before advancing. This is not evidence
of a diagnosed product defect or a stress test of overlapping transitions.

Playwright's default screenshot path crops the actual-zoom viewport, so its
initial Calendar/Modal captures are not visual evidence of clipping. A raw
Page.captureScreenshot capture, inspected after Modal settled, shows the entire
dialog, text, input focus ring and both actions in the 640×1000 physical-pixel
viewport. The screenshot follow-up also corrected a test that looked for
`dialog[open]` after closing; the target was retained before Escape instead.
Evidence: `/tmp/shortcuts-zoom.dtAygF/{config.json,extension/}`, `audit.ts`,
`audit.log`, `interactions.ts`, `interactions.log`, `sheets-settled.ts` and
`sheets-final.log`. The zoom access gap is closed for this Chromium path;
package-wide interaction/reader coverage and other browser engines remain open.
The evidence-only checkpoint also passes full `bun run verify`: 10,863 tests,
zero failures, 14,899 assertions (`/tmp/zoom-evidence-verify.log`).

R59: Chromium forced colors changed the original Skeleton's direct transparent
text to black, visibly painting `Loading placeholder` instead of its shape
(`/tmp/skeleton-forced-before.png`). With reduced motion, the original background
was transparent after its animation stopped. The example now places sizing
text in a hidden child, marks the decorative parent aria-hidden, provides a
static muted background and a forced-color outline, and puts readable
`Loading preview…` text outside it. The source guard failed before and passes
after the fix. Inspected normal-dark and forced light/dark screenshots at
320px; child visibility stays hidden, animation is none with reduced motion,
and no document overflow occurs. The first multi-theme sample raced theme
application; normal-dark was rechecked after html.dark was present, producing
the correct dark background. The accessibility snapshot excludes the decorative
preview and retains the loading explanation; it is not a screen-reader speech
test. This static specimen does not claim to implement live loading announcements.
Evidence: `/tmp/skeleton-forced-after.png`, `/tmp/skeleton-dark-normal-final.png`,
`/tmp/skeleton-dark-active-after.png`. Full `bun run verify` passes 10,863 tests,
zero failures and 14,899 assertions (`/tmp/skeleton-example-verify.log`).

Swap continuation of R47: dragging across a source-generated inline sentence
initially copied `Notifications are` and `for this workspace`, omitting the
visible `off` state. The root no longer disables selection. Inactive faces
retain suppression, with selection following the same direct checked, mixed
and class-controlled selectors as opacity. Actual dragging now copies only
the visible `off` or `on`; the active specimen copies `Active`, and a mixed
sentence includes `Mixed` without `Off`/`On`. Chromium includes line breaks
around inline-grid contents; this change does not normalize copied whitespace.
Direct dragging inside the short mixed label produced an empty selection,
whereas dragging across its surrounding sentence succeeds. The native label's
direct drag behavior remains a browser interaction limit, not proof that every
selection gesture works. Pointer-event routing and the native checkbox are
unchanged. Its initial root-CSS test failed before the fix; all 34 component
behavior tests and all 55 browser-boundary checks pass after it. Full
`bun run verify` passes 10,862 tests, zero failures, 14,895 assertions
(`/tmp/swap-copy-tests.log`, `/tmp/swap-copy-verify.log`). The mixed sentence
fixture was then expanded and rechecked in the browser with all checks passing.

The remaining selection audit extends R47 to File input (including its native
file-selector button), Rating children, Toggle and Pagination ellipsis. These
shortcuts supply no drag handler and should not preempt browser/consumer text
selection. The generated-CSS regression failed before removal and all 33
component-behavior tests pass afterward. This removes restrictions rather than
forcing native controls to expose selectable text; native file-input behavior
is still browser-owned. Four computed-style checks added to the existing
browser-boundaries fixture pass alongside its earlier checks (52 total).
Actual pointer dragging selects the fixture's rating text `3`; native Space
still toggles the wrapped input, and selecting a local test file retains its
filename. These checks use source-generated CSS, not stale Storybook output.
Evidence: `/tmp/selection-controls-red.log`, `/tmp/selection-controls-green.log`
and `packages-presets/preset-shortcuts/tests/browser-boundaries.ts`.
Full `bun run verify` passes 10,861 tests with 14,890 assertions and zero
failures (`/tmp/selection-controls-verify.log`).

Two root/content restrictions remain classified for separate review:
Skeleton conceals placeholder text; Dropzone
content sits beneath a full-area native file input with pointer events disabled.
Blindly restoring selection does not establish useful copying in these cases.
Their contracts need hidden-text/selection verification before changing them;
this is a pending boundary, not approval of every remaining restriction.

R57–R58 retain the public structural/palette boundary. Status now shows state
text next to its decorative marks; replica identifiers wrap instead of being
truncated. Inspected the full normal-light page at 320px, including replicas
and the Online avatar, and the forced-dark status labels. Meter and Progress
use consumer-owned system colors without disabling automatic forced colors.
Chromium screenshots show distinct native 0/40/100 percent tracks and a 64%
meter fill. Light/dark forced-color runs at 320px have no document overflow;
the live progress button changes 20% to 50% in both modes. Reduced motion was
enabled; the custom indeterminate bar retains its existing static full-width
fallback, not a determinate completion value. The Mozilla vendor selector is
source-covered, but Firefox painting was not verified. Three targeted tests
failed before the fixes; all 120 guardrail tests now pass. Evidence includes
`/tmp/status-bars-guardrails.log`, `/tmp/status-normal-full-after.png`, and
`/tmp/{status,meter,progress}-forced-{light,dark}-after.png`.
Full `bun run verify` passes 10,861 tests with zero failures and 14,886
assertions (`/tmp/status-bars-verify.log`). This does not close the remaining
package-wide coverage or actual browser-zoom gaps.

The live Tooltip passes four theme/viewport combinations (light/dark,
320/1280px): focus and hover open it; its visible ID supplies aria-describedby;
Escape hides it without moving focused-trigger focus; the description reference
clears; moving onto the bubble keeps it open; hover Escape closes; pointer
re-entry reopens and leaving both trigger/bubble closes it. These are native
keyboard/pointer actions (`/tmp/shortcuts-tooltip-audit.ts` and `.log`), not
synthetic state injection. No Tooltip source change was warranted.

R56 was found on the related controlled Floating panel: Enter opened it while
focus stayed on Toggle floating panel, then Escape left aria-expanded=true
and the panel unhidden. Its handler only covered the inner section. Moving the
existing logic to the shared owner fixes both trigger and content paths, with
an open-state guard and no extra role/tab stop. The new source regression fails
before the fix and passes afterward; all 118 guardrail tests pass. Both themes
now pass Enter/Escape from the trigger and Enter/Tab/Escape from Close, with
focus returning to the trigger. Public shortcuts and native disclosure models
are unchanged; this does not close unrelated open-state/reader gaps.
After normalizing the shortened section's JSX formatting, full `bun run verify`
passes 10,859 tests with zero failures (`/tmp/floating-escape-verify-final.log`).

R55 follows a rendered non-text check of Checkbox, Radio, Toggle and Rating:
102 enabled visible marks across light/dark, including pseudo fills and SVG
strokes. Flat-background alpha compositing gives a minimum WCAG ratio of 3.43
and minimum APCA magnitude 48.34; none are below 3:1 or the recommended UI 30.
Evidence: `/tmp/shortcuts-mark-contrast.ts` and its `.log`. This is a core-mark
pass, not coverage of every non-text component or antialiased edge pixel.

Forced-color inspection then found custom Checkbox and Radio marks painted
white on white. The checked Checkbox screenshot showed only its empty border.
The examples now explicitly use system Canvas/CanvasText pairs, following
[CSS Color Adjustment](https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties).
No forced-color-adjust opt-out is needed. A preliminary preset-level approach
was rejected by the existing no-colour guardrail; the final implementation
keeps all colors in consumer compositions and leaves public source unchanged.
The new source guardrail fails before the example fix and passes after it.

The existing browser fixture now checks custom Checkbox checked/mixed marks
as well as Radio fill contrast, rather than geometry alone. It passes in normal
mode and both emulated forced-color schemes. Storybook confirms contrasting
marks in both schemes; Space hides the Checkbox mark and ArrowRight deselects
the first Radio. Light/dark screenshots were inspected. Native input fallback
and Toggle's outlined thumb remain intact. The external guide documents the
system pair without increasing its size budget; all 20 skill-reference checks
pass after condensing existing prose. Actual OS high-contrast themes and reader
speech are not claimed by browser emulation.
Full `bun run verify` passes 10,858 tests, zero failures and 14,873 assertions
across 363 files (`/tmp/forced-mark-verify.log`).

The next package-wide semantic pass inspected all 66 stories in light/dark at
320px (132 states). No duplicate IDs, unresolved aria-labelledby/describedby/
controls/owns/activedescendant or label-for targets, images missing alt, or
positive tabindex values were found. Hidden elements present in the DOM are
included in this relationship check; dynamic elements absent until opened are
not. Existence of an ID does not prove the associated text is appropriate.
Evidence: `/tmp/shortcuts-semantics-audit.ts` and its `.log` output.

A separate Playwright getByRole pass searched exact empty accessible names
across 18 roles in all 66 light-theme stories: buttons, checkboxes, comboboxes,
links, listboxes, three menu-item roles, options, radios, searchboxes, sliders,
spinbuttons, switches, tabs, textboxes, treeitems and images. No candidates
were found. This improves on the earlier DOM-text heuristic but only covers
currently exposed roles, not every browser accessibility-tree implementation,
opened/selected state or reader speech. Evidence: `/tmp/shortcuts-names-audit.ts`
and its `.log` output. No source change was justified by these two screenings.
The documentation checkpoint passes `git diff --check` and full `bun run verify`:
10,858 tests, zero failures, 14,871 assertions across 363 files
(`/tmp/semantics-audit-verify.log`).

R54 was found while classifying remaining selection restrictions. The native
Dropzone input had zero files while its visible selection said release-notes.pdf;
choosing `/tmp/shortcuts-audit-notes.txt` changed the native file list but not
the label. A small story-owned state now tracks the first native file name and
the empty state. The decorative upload icon is explicitly aria-hidden. The
selection remains aria-hidden as a duplicate of the native file value, keeping
the wrapping label's accessible name stable instead of appending the file name.
No upload endpoint, custom file-picker behavior or public CSS changed.

The expanded guardrail failed before the fix; all 117 guardrail tests now pass.
At 320px in both themes, Playwright setInputFiles verifies empty → selected →
cleared states. The accessibility snapshot retains the visible picker name
“Drop a file here or choose one”; selected-state screenshots were inspected.
This checks the native file list and rendered feedback, not OS-picker cancel,
drag-and-drop event delivery or screen-reader announcement timing. Selection
restrictions on native input overlays, stacked Swap faces and decorative marks
remain separately classified work; no blanket removal was inferred from this fix.
A long hyphenated file name wraps within the 204px selection column at 320px
(client and scroll widths both 204px). Full `bun run verify` passes 10,858
tests with zero failures after correcting the new test's quote formatting
(`/tmp/dropzone-state-verify-final.log`).

R53 expands the open-state check from the primary Dropdown example to all six
interactive details examples. At 320px in both themes, native Tab into default,
end, top, branch and bare panels followed by Escape left each open; Project
actions already closed and returned focus. All six now share the existing
handler. The expanded guardrail failed with one handler and passes with six;
all 117 guardrail tests pass. Repeating the 12 theme/example paths now closes
each panel and focuses its own summary. Enter can reopen Bare, followed by
Tab/Escape closing it again with outline:auto on the summary. Public shortcuts,
native details semantics and initial open placement demonstrations are unchanged.

The same pass rechecks native Modal and all six Sheet demonstrations in both
themes: Enter opening focuses content, Escape closes and returns focus. Empty
modal confirmation remains invalid and focuses the workspace input. Repeated
Tab never reaches a background control in the sampled cycle; Chromium reports
body once between the last action and returning to the input, so this is not
claimed as a strict DOM-contained Tab loop. No custom focus trap was added.
Evidence: `/tmp/shortcuts-overlay-audit.log` and `/tmp/shortcuts-overlay-after.log`.
These are default-font Chromium checks, not browser zoom or reader verification.
The first full verification stopped at Bun's watcher test waiting 20 seconds
for an unsuccessful rebuild; 10,857 other tests passed. The isolated failing
test passed in 73ms. Its source already documents dropped recursive-watch
notifications under parallel load; this observation is consistent with that
limitation, but does not prove the timeout's cause. No unrelated watcher code
or time budget was changed, and the failing gate was not treated as a pass.
The subsequent full `bun run verify` passes all 10,858 tests, zero failures
and 14,869 assertions across 363 files (`/tmp/dropdown-escape-verify-retry.log`).

R52 was reproduced in both themes at 320px: Space toggled Underline's
`aria-pressed` to true while the preview computed to `text-decoration-line:none`.
Standard's rule test explicitly rejects the long prefix. The story now uses
`decoration-line:`; its source regression failed before the fix and passes
afterward. Native Space now produces underline in both themes. A dark screenshot
was inspected; combining Bold/Italic yields weight 700, italic and underline,
and toggling Underline off returns to none. Public shortcuts and Standard's
vocabulary remain unchanged. Full `bun run verify` passes 10,858 tests,
zero failures and 14,867 assertions across 363 files
(`/tmp/toolbar-formatting-verify.log`).

The companion native-key pass covers Menu checkbox arrows/Home/End/Space and
Tab exit; Listbox arrows/Home/End and Tab exit; custom Radio/Rating selection
and wrapping; horizontal/vertical Tabs and Tab entry into the active panel;
and Toolbar's native Tab/Space path. All recorded checks pass in light/dark
at 320px (`/tmp/shortcuts-composite-keys-after.log`). Each inspected composite
retains one tab entry. The first Menu predicate incorrectly compared textContent
including an aria-hidden checkmark; checking the named option's actual focus
resolved that audit false positive without changing the component. This pass
does not certify all RTL variants, all open overlays or screen-reader speech.

R51 was found by default Tab-path screening across all 66 stories in both
themes at 320px: 132 states and 1,916 observed stops, including presentation
controls. The four candidates were Svelte/React button-filter options in each
theme. A targeted timing check confirms focus-visible at opacity/scale zero
on entry, opacity 0.178 / scale 0.260 after approximately 50ms, and full
visibility after the 300ms entrance. This is delayed feedback, not a claim
that the ring stays absent. A direct-child focus-visible transition override
now makes the first sample opacity 1 / scale none / transition none in both
themes. A screenshot was inspected; Space selects Svelte and Enter on reset
clears it. The emitted-CSS regression fails before the change and passes
afterward. Full `bun run verify` passes 10,857 tests, zero failures and 14,865
assertions across 363 files.
Screening inspects active-element ancestry for an outline/shadow, hidden
attributes and a heuristic name. It does not prove full accessible-name
computation, ring contrast/clipping, APG navigation or unopened overlays.
Evidence: `/tmp/shortcuts-focus-scan.log`; the follow-up uses full Tab cycles
instead of stopping when focus first returns to the document body.
The completed follow-up (`/tmp/shortcuts-focus-after.log`) covers 132 states
and the same 1,916 stops with zero candidates in this detector. The two Meter
states contain no Tab stops; source inspection confirms a noninteractive
labelled meter, so their iteration limit is not a trapped-focus finding.

R50 removes selection suppression from plain step-marker spans. Before the
change, the live marker computed to `none` and selecting it yielded no text.
The emitted-CSS assertion fails before the change and passes afterward. The
source fixture passes all 48 boundary checks, including connector geometry.
After rebuilding/restarting Storybook, dragging across the glyph selects `1`
at 320/1280px in both themes; the highlighted result was inspected. Double-click
word-boundary behavior is left native rather than forced. Full `bun run verify`
passes 10,856 tests, zero failures and 14,864 assertions across 363 files.

At the R50 checkpoint, actual browser zoom was **Not verified**. An isolated Chrome extension tab
was opened, but native app inspection timed out twice. A browser-content zoom
shortcut left width and devicePixelRatio unchanged, so it was not counted as
zoom. The local Chrome automation interface could not resolve that test URL;
no keystrokes were sent to an unrelated foreground window. The temporary tab
was closed. This is an access-path limitation, not evidence of a UI defect or
of successful 200% zoom coverage; default-font tests remain distinct.

R49 resolves the default native-select scan's gradient uncertainty: source and
rendered CSS show two 4px currentColor arrows in the trailing 40px padding,
not a gradient behind the selected text. Light text/arrow pairs retain 17.72:1;
dark pairs retain 16.91:1. Both screenshots were inspected. Input outlines
use the application-owned `--color-input` role: rgb(141,141,141) on white
in light (3.319:1, |Lc| 60.614), and previously rgb(110,110,110) on
rgb(10,10,11) in dark (3.881:1, |Lc| 26.363). The latter passes WCAG's
non-text threshold but misses the color skill's recommended UI floor.
The dark-only role refinement renders rgb(122,122,122), 4.610:1 / |Lc| 31.798.
Light input borders, general separators and public Shortcuts remain unchanged.
The customizable native picker opens with visible labels/checkmark/focus;
its dark Canvas pair is white on rgb(18,18,18), 18.734:1 / |Lc| 107.307.
ArrowDown/Enter selects Matcha; reset restores Sencha. Forced-colors emulation
restores native appearance and removes the gradient arrow. This does not
prove every OS-native popup or cross-browser paint implementation. The new
source guard failed before the theme refinement and passes afterward.
Post-build reloads of Select, Field, Checkbox, Radio and Toggle in both themes
confirm the shared border role and report no page errors. Full `bun run verify`
passes 10,856 tests, zero failures and 14,863 assertions across 363 files.

R48 follows a native-field scan of all 66 stories in light/dark at 320px.
The 132 states contain 96 visible text-entry/select controls: 14 disabled,
10 conservatively deferred because their select arrows use background images,
and 72 flat-color candidates. No inspected control has text below 16px.
Two candidates are intentionally invisible floating-label placeholders at
opacity zero; focus reveals them while moving the visible label. The five
remaining failing default-state placeholders are Field email/notes/search and
Join search/name. Their dark pair is rgb(117,117,117) on rgb(10,10,11), WCAG
4.295 and APCA |Lc| 29.500. The focused floating placeholder shares that pair.
Shared `tone.input` now applies muted-foreground to its own placeholder and
direct input/textarea descendants, preserving consumer palette ownership and
floating-label opacity. After HMR and again after the build, Field/Join light
placeholders measure 5.918:1 / |Lc| 79.622; dark 9.545:1 / |Lc| 61.629.
Focused floating-label visibility was checked in both themes; dark before/after
screenshots were inspected.
The regression failed before the change. Full `bun run verify` passes 10,855
tests, zero failures, 14,861 assertions across 363 files. This is not a claim
about every native popup, file-picker value, browser zoom or OS paint mode.
Evidence: `/tmp/shortcuts-native-scan.log` and `/tmp/shortcuts-native-after.log`.

R47: the live listbox, tabs and FAB computed to `user-select:none`. Their
examples use clicking and keyboard navigation, not dragging. After removing
the declarations and restarting the built Storybook, all three compute to
`auto`. Listbox ArrowDown/End selects Preview/Development; tab ArrowRight/End
selects Activity/Settings; opening FAB and pressing Escape on its close action
closes it and returns focus to the trigger. A source-backed FAB paragraph
fixture permits double-click selection of “reference”, with all 47 boundary
checks passing. Chromium's native option buttons still do not select text on
double-click at `auto`; this change removes preset suppression, not native
button behavior. Forcing `user-select:text` was rejected because it would
replace rather than preserve that behavior. The emitted-CSS regression failed
before the fix; 32 component behavior tests pass afterward. The first full gate
failed only the existing skills byte budget; concise usage wording restores
the budget without increasing it. Remaining selection restrictions still need
individual interaction review.

R46 was confirmed in the source-backed browser fixture: base, Hans and Hant
paragraphs computed to `text-wrap:pretty`, while headings computed to `balance`.
Removing the root declaration lets normal wrapping remain the default instead
of imposing short-description formatting on long-form content. This does not
override a consumer's inherited choice. The new emitted-CSS assertion failed
before the change; all 11 Prose tests pass afterward. Browser checks now cover
normal paragraph wrapping and an explicit `text-wrap:pretty` description in all
three variants. All 22 checks pass at 320/1280px and 16/32px roots. This is a
default-contract correction, not a measured performance or line-count claim.
Selection inventory also found suppression in file-input, tabs, listbox, FAB,
swap, rating, toggle, steps, pagination and skeleton; interaction-level evidence
is still required before deciding which declarations to remove or preserve.

R45 changes public Prose heading leading from 1.25 to 1.4. The emitted-CSS
regression fails with the old declaration and passes with the new baseline.
The source-backed Prose browser fixture passes all 20 checks at 320px with
both 16px and 32px roots, including Latin/Hans/Hant headings, utility overrides,
exclusions, code scrolling, vertical text and RTL quotations. Computed h1
leading is 44.8px and 89.6px respectively. The fixture explicitly sets the root
size: the enlarged check uses `?large`, not browser launch preferences alone.
Both screenshots were inspected; large titles still wrap within the narrow
fixture, and this change does not claim to solve all typography or measure
questions. These checks are not actual browser zoom. Full `bun run verify`
passes 10,853 tests with zero failures and 14,855 assertions across 363 files.

R44 is a nested-composition defect missed by the document-overflow scan. At
320px/root32, the 190px Site demo spends 64px on outer gutters and another
96px on hero padding, leaving a 30px content column. The heading wrapped to
23 lines. The example now establishes query containers, uses local
`--site-gutter:min(1rem,4cqi)` where demonstrating default composition, and
reduces inner inline padding below 18rem. The explicit RTL 1rem gutter
demonstration retains its variable override. Example grids switch by container
width rather than page viewport. Hero text gains approximately 159px of
usable width, and its heading uses three ascending size steps at 10/18rem
with unitless 1.5 leading. Narrow section headings retain a compatible weight
and size hierarchy. Public Site classes, lines and minimum-height contracts
remain unchanged. Initial trials exposed an orphan period and overlapping
max-width font overrides; the final minimum-width progression avoids both.
The source regression failed before implementation. Prose and other remaining
typography coverage are not cleared by this Site correction.
Final root32 browser measurement is 32px/48px in a 159px title box, four lines
instead of 23. Root16 checks retain contained titles and one/two-column grid
behavior at 320/1280px. Prior light/dark checks of all Site headings, paragraphs
and block actions found no internal overflow after the inset correction.
Full `bun run verify` passes with 10,853 tests, zero failures and 14,854
assertions across 363 files. This remains default-font testing, not actual zoom.

R43 addresses the typography story, not the public metric primitives. Its
field note previously occupied 57 lines at 24px/32px; it mixed internal
maintenance instructions with a fixed 14px/20px claim. The actual root32
narrow field is 32px/48px. Before changes, both heading samples were already
32px/52px at weight 400: the claim that one was user-agent 2em bold was false
under current Standard preflight. The copy now describes responsive field
metrics/inherited family and honestly identifies both heading inheritance
paths. Sample headings use h3 instead of introducing extra h1s. Metadata uses
unitless 1.5 leading; the shortened field explanation uses text-description,
not a code label. A first trial still let the word preflight exceed the 124px
text area, so example frames now use smaller narrow padding and safe wrapping.
The final note has matching 156px client/scroll widths at root32, with
32px/52px body metrics; dark-mode 320/1280px checks also fit. The screenshot
shows the complete explanation. The focused source guard failed before implementation.
Prose/Site and other typography review gaps remain open.
Final `bun run verify` passed: 10,852 tests, zero failures, 14,850 assertions
across 363 files, including generated/demo-class checks.

The typography pass inspects role definitions, explicit component line heights,
selection suppression and truncation uses, then scans all 66 stories at
320px/root32 for direct text nodes spanning at least three lines with leading
below 1.4. `/tmp/shortcuts-type-scan.log` records 164 shared caption-value
candidates: 24px type with 32px line-height. This is one shared presentation
cause, not 164 component defects. R42 sets Specimen's value to unitless 1.5;
the focused rendered-markup test fails before and passes after. Live Control
captions now compute to 24px/36px; short state labels elsewhere are unaffected.
Remaining non-shared candidates occur in commons/typography, prose and site,
including long metadata paragraphs and multi-line headings. They are not
cleared by this fix. The scan excludes preformatted text and cannot certify
inline-rich paragraph measure, text spacing, native values or every state.
Dark-mode screenshot verification also shows complete 190px-wide caption
content at 24px/36px. Full `bun run verify` passed: 10,851 tests, zero failures,
14,845 assertions across 363 files. No public shortcut metrics were changed.

R41 follows through the carousel candidate with fresh rendered evidence.
At 320px/root32 the horizontal controls occupy x=73–145 and x=175–247 at
the track's text baseline. The first screenshot shows the Next glyph crowding
`one`; at the last snap the `six` text bounds overlap the previous control.
Both controls are hit-testable, so this is content/control overlap, not missing
pointer access. The example now uses a query container and a two-column grid:
below 18rem the two controls enter normal flow on row 2, and the track spans
row 1. Wide positioning, vertical controls, public shortcuts and handlers are
unchanged. After screenshots show separate content and controls, with 8px
clearance at root32. Light/dark Space activation reaches the final snap with
the complete `six` label contained, controls below the track and native focus.
Repeated Previous activation reaches the initial 16px snap; the previously
observed 1252px final snap excludes padding rather than proving an unreachable
slide. Root32 at 1280px restores absolute controls and a 766px track in a 768px
root. The focused source guard failed first and passed after implementation.
Root16 checks also show static controls at 320px and absolute controls at
1280px, with contained tracks. Full `bun run verify` passed: 10,850 tests,
zero failures, 14,844 assertions across 363 files.

After R40, a fresh scan visits all 66 current story exports in both themes
at 320px with two real browser default-font configurations: root16 and root32.
Each run produces 132 records, with the expected font and theme on every page,
zero pageerror events and zero document-level horizontal overflow. Raw local
evidence is `/tmp/shortcuts-r40-normal.log` and `/tmp/shortcuts-r40-large.log`.
Root16 candidates are layout, carousel, FAB, indicator, prose, stat, table,
timeline and tooltip. Root32 adds calendar, steps, tabs and toolbar (13 total).
These are descendants beyond the viewport, not a defect count. The scanner
does not detect left clipping, all ancestor clipping, text overlap, or all
open states; it collects only the first five candidates per story and excludes
fixed/absolute elements and preformatted descendants. The reduced count cannot
certify the complete interface. Prior individual repairs remain the evidence
for the issues they actually checked.

Carousel follow-through at root32 distinguishes its negative inline margin
from clipping: the vertical frame's 8px overhang is visible within the specimen
and its two controls are contained. Native Space on Next advances both tracks.
Under reduced motion computed scroll-behavior is auto, otherwise smooth. The
vertical track reaches its full 690px range. The horizontal track settles at
1252px of a possible 1268px after repeated activation; final snap-edge/slide
visibility still needs inspection before treating that path as fully verified.
No carousel source change is justified solely by its scan candidates.
The evidence checkpoint passes `bun run verify`: 10,850 tests, zero failures,
14,841 assertions across 363 files. This gate does not close the stated browser
and domain coverage gaps.

R40 distinguishes foundations from explicit scrolling demonstrations. At
320px/root32, the hstack/inline-hstack frames had 188px client and 232px scroll
width. Allowing those example rows to wrap and bounding/wrapping tile labels
brings all five foundation frames and their children within their widths.
The after screenshot shows complete labels. The two intentional scrollers
now use named sections with tabindex=0 and native focus rings; captions explain
the relevant arrow keys. In both themes, 30 ArrowRight presses reach the full
1012px horizontal range, and 30 ArrowDown presses reach the full 434px vertical
range, each with outline:auto. This does not change public layout primitives
or make all hstacks wrap; application composition still owns that choice.
The focused source guard failed before implementation and passed afterward.
At root16, all five foundation frames also fit at 320px and 1280px. Full
`bun run verify` passed: 10,850 tests, zero failures, 14,841 assertions across
363 files. Root32 tests enlarge the browser default font, not browser zoom.

R39 was reproduced in source-backed Storybook: at 320px/root32 the LTR
connector center was x=124 while the marker center was x=105; RTL centers
were x=196/215. The screenshot showed the line leaving the marker off-axis.
The emitted-CSS regression failed before the fix. Vertical connectors now
use `place-self:center`, zero inline margin and `translate:0px -50%`; removing
the opposite RTL translation makes the same grid geometry work in both
directions. Rebuilt Storybook measures exact centers 105/105 and 215/215.
The existing browser fixture now compares line/marker geometry instead of
merely asserting the old translations: all 46 checks pass at root16. At
root32 the two new geometry checks and nested horizontal ownership pass;
four unrelated fixed-pixel select/toggle expectations do not scale to this
font preference, so that run is not claimed as a full fixture pass.
Horizontal steps remain keyboard-scrollable in this Chromium build: native
Tab reaches the overflowing list with outline:auto, and eight ArrowRight
presses reach its complete 194px scroll range. Explicit cross-browser scroll
focus and the awkward vertical long-word specimen remain pending review.
Dark Storybook at 320/1280px also measures zero line/marker center offset.
Full `bun run verify` passed: 10,849 tests, zero failures, 14,835 assertions
across 363 files, including the published-guide budget and generated checks.

R38 was reproduced before implementation. At 320px with a 32px browser default
font, the first vertical timeline is 190px wide but has 298px scroll width;
First commit extends from x=188 to x=362.94 outside the specimen ending at
x=255. In the alternating boxed example, Ticket opened starts at x=-42.36
and Assigned to on-call ends at x=384.70. A rendered screenshot confirms the
right-side text is clipped by the surrounding specimen. Preserve the wide
two-sided layout, but investigate a narrow one-sided arrangement rather than
compressing readable event text into character-wide columns or hiding overflow.
The horizontal Release milestones example is a separate, intentional scroller:
focus plus 16 ArrowRight presses reaches scrollLeft=453, its full scroll range,
with a native focus outline. End did not scroll it horizontally. No horizontal
timeline defect is inferred from the scan alone. Steps also has internal scroll
widths 384/256 in 190px regions, while both vertical steps fit at 190px; its
keyboard discovery and rendered sequence still need classification.

The R38 fix keeps the public timeline untouched. Its vertical examples now
establish an inline-size container, bound to 24rem, and move start/end content
to one column below 18rem. DOM order remains unchanged. The marker and both
first/last connector rules move to column 1; their selectors preserve the
specificity required to override the public structural rule without importance.
Narrow decorative icons use 24px and card inline padding uses one spacing step,
avoiding the initial trial's broken `commit` word. A final screenshot shows
Ticket opened and Assigned to on-call completely readable. At 320px/root32,
both themes produce 190px client/scroll widths, with 24px/166px grid columns,
all event parts internally contained and every connector in column 1. At
1280px/root32, both themes restore three columns and connectors in column 2;
both 768px examples fit. Root16 at 320/1280px likewise fits (254px/384px).
Source regression assertions failed before the change and passed afterward.
This checks browser default font resizing, not actual browser-menu zoom.
Full `bun run verify` passed: 10,848 tests, zero failures, 14,833 assertions
across 363 files. The final caption edits also pass the targeted formatter check.

R37 follows up the calendar's intentional two-dimensional scrolling, not a
request to collapse its seven-day grid. At 320px/root32 the September 3 button
ended exactly at the region's 255px right edge, clipping the 2px native outline
with its 2px offset; RTL mirrored the defect at the 65px left edge. A screenshot
confirmed the missing side. The source regression failed before adding
`scroll-m:1` and passed afterward. Real Tab navigation across both month actions
and all 29 available September dates, in LTR/RTL and both themes, now leaves at
least 4px inline clearance with `outline-style:auto`. Space on September 30
updates the visible output in all four cases. The after screenshot shows the
complete focus perimeter. This changes only the example scroll contract, not
public calendar sizing, state ownership or palette. Root32 is a browser default
font preference, not actual browser zoom; other environments remain pending.
The full repository gate passed: 10,848 tests, zero failures and 14,830
assertions across 363 files, including generated/demo-class validation.

R36 distinguishes intended tab-list scrolling from defects. Before the fix,
End selected Settings and revealed its complete trigger, but its panel had
188px client width and 204px scroll width. The Availability example's last
label was 239.98px wide in a 190px scroll area; those disabled tabs cannot be
reached by its existing keyboard navigation. Panels now wrap long text and
use smaller narrow padding. Only the state-only list wraps its bounded labels;
the live horizontal list retains its scroll/selection behavior. In both themes
at 320px/root32, ArrowRight visits all three workspace panels and ArrowDown
visits both profile panels. All have matching 188px client/scroll widths,
visible focus and contained selected triggers. Home returns to the first tab.
All Availability labels are fully visible and internally contained; native
disabled stays disabled, and Space on the ARIA-disabled button leaves it
unselected. The screenshot shows all three labels and the active panel.
Root16 checks at 320/1280px and root32 at 1280px also retain panel/state-list
containment. Public tab defaults and event handlers remain unchanged. The
regression failed before the fix; the existing native-button semantics guard
was preserved by keeping the literal tab class in the state JSX.
Full `bun run verify` passed: 10,848 tests, zero failures, 14,829 assertions.

R34–R35: at 320px/root32 the second language action reached 447.73px and
the icon row extended from −64.81px to 384.81px. The shared example control
composition now bounds width, wraps labels, uses minimum height and reduces
narrow inline insets; groups wrap independently. This preserves one-line
English with its mark instead of splitting off its last letter. All nine
control examples have no internal overflow in both themes at 320/1280px and
root16/root32. English retains 36/32px heights at root16, 72/64px at root32.
The checkable example exposes visible Checked/Unchecked text, hidden only
from accessibility naming because the native checkbox already exposes state.
Its label can wrap onto a new row rather than squeezing long words beside
the square. Both themes pass Tab→Space selection of Chinese, with marker
opacities 0/1; Space unchecks the native checkbox and updates visible text,
with `outline:auto`. The press example still computes scale 0.96 during
keyboard activation and scale/transition none under reduced-motion emulation.
The source guardrails failed before each corresponding fix. Public control
defaults, disabled contracts and field editing behavior remain unchanged.
Full `bun run verify` passed: 10,848 tests, zero failures, 14,826 assertions.

R33: the six-digit input row had 190px client width and 416px scroll width at
320px/root32. Consumer examples now permit inline shrinking with a 24px floor,
retain their font sizes/heights and bound wrapper widths. Narrow six-digit
spacing is 1px and the decorative separator is 0.5rem. Its six cells measure
28×56px with the original 36px type; all digits are visible in the screenshot.
All six OTP groups have matching client/scroll widths in both themes at
320/1280px and root16/root32. Normal first-row cells remain 28/32px squares;
wide root32 restores 64px squares. The narrow adaptive cells intentionally
become rectangular rather than clipping enlarged text; the caption states
width adaptation rather than promising square cells at every size.
All eight native inputs are reached by Tab in both themes with `outline:auto`
and horizontal containment. Home then Shift+End selects the first digit;
inserting `98` leaves `9` under native maxlength=1. The one-time-code attribute
is preserved. This is text insertion, not an OS clipboard or autofill test;
multi-cell paste distribution and automatic advancement remain app-owned and
are not implemented by this specimen. Within RTL, OTP digit x positions still
increase in DOM order while the comparison row runs in reverse. Public OTP
defaults remain unchanged. The revised regression failed before the fix.
Full `bun run verify` passed: 10,847 tests, zero failures, 14,821 assertions.

R32 reserves inline margins around ordinary indicator examples and wraps the
RTL row. Targets use available width and minimum heights; the Notifications
button wraps with top clearance for its New mark. Marks use bounded max-content
width, smaller inline padding, wrapping and minimum heights. Early iterations
exposed fixed-height badge overflow and label overlap; both received failing
guardrails before correction. At 320px/root32 all seven ordinary targets are
142px wide. In both themes at 320/1280px and root16/root32, marks have no
internal overflow, remain inside the viewport and do not intersect the target
text range. RTL end marks remain centered on the target's left edge; centered
marks remain at half its width. The responsive inline mark moves from start
to end at md. Fixed-width surface dimensions are retained where space permits. The nine-position scroll
diagram keeps its fixed geometry and placements. Public indicator classes,
accessible names and hidden decorative status semantics remain unchanged.
Native Tab reaches Inbox, Notifications and Indicator positions with visible
focus; ArrowRight moves the diagram 40px. The final RTL screenshot retains
complete single-line mark labels. Full `bun run verify` passed: 10,847 tests,
zero failures, 14,820 assertions. Fresh post-build loading has no page errors.

R31 at 320px/root32: the disclosure trigger measured 332.34px. Pointer-demo
text needed 1264px in a 414px-high frame, and Edit draft began at −16.39px.
The trigger now wraps within 190px. The pointer example retains its deliberate
two-dimensional overlap as a 22rem canvas in a named focusable scroll region,
with instructions for keyboard inspection, rather than clipping the diagram.
Its action is limited by the query container. After native End then two Tabs,
the browser initially left 33px of the focused action clipped; its local focus
handler now scrolls it nearest, placing the entire 190px button inside the
190px region. The hidden example uses minimum rather than fixed height.
In both themes at 320/1280px/root32, Space opens, Tab reaches Create item,
Escape restores trigger focus, and activating Close quick actions hides the
group. Diagram text has equal 414px client/scroll heights and Edit draft has
visible focus and full inline containment. Hit testing between its actions
reaches the underlying frame, not the pointer-transparent stack. The screenshot
confirms the complete focused action. The scroll diagram is a positioning
lesson, not a claim that horizontal scrolling is suitable for ordinary body
copy. Public fixed positioning, reverse ordering, pointer behavior and palette
ownership remain unchanged. The regression and focus guardrails failed first.
Normal-font checks at 320/1280px retain 36/32px trigger heights and contained
focused actions; diagram content has equal 206px client/scroll heights.
Five native ArrowRight presses scroll the narrow diagram from 0 to 200px.
The post-build page reports no page errors. Full `bun run verify` passed:
10,847 tests, zero failures, 14,815 assertions.

R30 at 320px/root32: native stars overflow their 190px group; custom/read-only
groups measure 256px and the enlarged example 336px. Example frames now supply
a definite query-container width. Items divide available inline space after
the four gaps, clamped from 24px to 1.5rem (32px to 2rem for the enlarged
read-only example), and retain square geometry. All six groups now fit with
34.8px stars, without line wrapping or horizontal scrolling. Both themes at
320/1280px and root16/root32 show equal client/scroll widths. Normal font
targets retain 24px, enlarged targets 32px; wide root32 restores 48/64px.
In both themes native ArrowRight selects 3→4→5; ARIA End selects 5 and Home
selects 1, with visible `outline:auto` and contained focus. Forced-colors
emulation retains `appearance:auto`, hides the decorative pseudo-element,
and preserves the 34.8px native radio target. Screenshots confirm all five
stars and focus visibility. The guardrail failed before the fix. Public
rating geometry/state selectors remain unchanged. FAB candidates and the
broader typography, contrast and actual browser-menu zoom review remain open.
Full `bun run verify` passed: 10,847 tests, zero failures, 14,810 assertions.

R28–R29: at 320px/root32 the native vertical hr had zero height despite a
160px parent; the reset explicitly gives hr `height:0`, preventing stretch.
`divider--block` now emits `height:auto`, restoring 160px height and two 80px
pseudo-element segments. The labeled vertical rule retains its 160px height.
The long muted-foreground label previously produced 297px scroll width in
190px. Example labels now wrap; shrinking placeholder tiles also prevent row
overflow. Long-label rules reserve `min-w:2` on each segment and use `gap:2`,
so the label cannot consume both visible lines. Public label nowrap remains
unchanged; consumers opt into wrapping with ordinary utilities.
Both themes at 320/1280px and root16/root32 have no divider or parent horizontal
overflow. Native vertical hr heights are 80/160px respectively. The narrow
root32 long-label rule retains 16px segments on each side; screenshots confirm
visible lines, complete labels and the restored vertical separator. Source
and specimen regressions failed first, including a separate minimum-segment
assertion after the initial wrapping fix let both lines collapse to zero.
This is static layout evidence, not proof of the remaining zoom/contrast scope.
Full `bun run verify` passed: 10,847 tests, zero failures, 14,807 assertions.
Post-build reload reports no page errors and retains the 160px vertical rule.

R27 at 320px/root32: Saving changes measured 328.22px, Decrease/Increase
263.13/255.36px and Reset selection 274.48px before the fix. All now measure
190×98px in both themes, with matching client/scroll dimensions on both axes.
The screenshots show complete two-line labels, an uncompressed spinner and
distinct progress actions. Keyboard Space increases native progress 20→50;
Shift+Tab and Space decrease it to 20 with visible focus. Selecting Matcha,
then Tab and Space on Reset selection, restores the native default Sencha.
No event handler, disabled state, status semantics or public shortcut changed.
At root16, 320/1280px controls retain 36/32px heights and have no internal
overflow. Both themes at 1280px/root32 also retain single-line 64px controls
without internal overflow. The new specimen guardrail failed first and passed
after the changes. These checks address the action labels, not all native
picker states, non-text contrast or actual browser-menu zoom.
Full `bun run verify` passed: 10,846 tests, zero failures, 14,803 assertions.

R26 uses existing `join--block` with a 14rem container condition; examples
bound groups and permit multiline action labels. Public join structure,
visible-child edge selection and state ownership remain unchanged. At
320px/root32 in both themes all seven groups have equal client/scroll widths:
the choice group is 143px and the other groups are 190px. Search now provides
a 190px input instead of 50px. All 15 controls are reached by native Tab in
both themes with horizontal containment and `outline:auto`. Space selects
Day, and native editing accepts Acme and 250.00 in Search and Amount.
The screenshot confirms readable vertically welded choices with rounded
outer corners and square internal edges. Both themes at 1280px/root32 and
root16 at 320/768/1280px have no join-group overflow; wide groups retain their
horizontal axis except the explicitly block-oriented examples. The specimen
guardrail failed first and passed after implementation. Browser-menu zoom
and the wider package review remain pending.
Full `bun run verify` passed: 10,845 tests, zero failures and 14,800 assertions.
A fresh post-build dark-theme load captures no `pageerror` events.

Post-R25 scan checkpoint (revision `81ad8693`): the existing runtime scanner
completed 132 observations at each of root16 and root32: all 66 stories in
both light and dark themes, viewport 320×850. Both sets have zero captured
`pageerror` events and zero document-level horizontal overflow. This does not
prove descendant containment: the scanner reports only the first five
right-edge candidates, excludes absolute/fixed elements and source previews,
and does not detect left-edge clipping, overlap or hidden ancestor content.
Root32 is a browser default-font preference, not browser-menu zoom.

Root16 flags eight stories: layout, carousel, indicator, prose, stat, table,
timeline and tooltip. Root32 flags 21: control, layout, calendar, carousel,
divider, fab, indicator, join, loading, otp, progress, prose, rating, select,
stat, steps, table, tabs, timeline, toolbar and tooltip. Control/layout are
commons; the rest are components. These are investigation candidates rather
than 21 new findings: deliberate scrolling diagrams and previously verified
scroll surfaces remain in the list. Calendar's previous keyboard-scroll
evidence is retained; its flag alone does not justify compressing its grid.

A fresh light-theme root32 inspection of `.join` at this viewport measured
the Day/Week/Month group at 378.59px, the USD/input group at 430.77px and the
responsive action group at 450.86px, with the latter starting at −65.42px.
The mixed Search group had 190px client width and 200px scroll width, and
its input was only 50px wide. R26 above records the subsequent repair of
these compositions; this earlier scan checkpoint alone did not prove a fix
or completion of the remaining package scope.

R24's before screenshot at 320px/root32 shows Disabled and only part of
Aria-disabled, with Enabled outside the frame. The bar has 188px client width
and 290px scroll width; children measure 94/92/88px before margins. The public
bar now uses a safe-area-aware minimum height, shrinkable/stretching items,
wrapped centered labels and `gap:1`; icons align at their items' start.
The fixed specimen observes the actual dock height and reserves matching
padding in its keyboard-scrollable content. Resize from 1280 to 320px updates
that space from 130px to 170px without remounting. End-scroll reveals the final
paragraph above the bar. Both themes at 320/1280px pass bar overflow and content
clearance checks. Eight native Tab stops remain fully contained with visible
focus; native disabled is skipped and aria-disabled remains discoverable.
Final gap verification preserves these bounds and aligned icons. Normal root16
at 320/1280px gives no bar overflow, 4px gaps and 65px client heights. Screenshots
confirm all three availability labels, without hiding or truncating them.
Source and specimen regressions failed first. Full `bun run verify` passed:
10,844 tests, zero failures, 14,796 assertions. Safe-area expressions are
preserved but no physical notch was emulated; default-font testing is not
browser-menu zoom. This resolves R24, not the full remaining review scope.

R25 measured seven menu panels at 199–342px inside a 190px specimen before the
fix. All now have 188px client/scroll widths. In both themes at 320px/root32,
all 17 normal Tab stops are visited with full horizontal containment and
`outline:auto`; the native-disabled action is skipped and aria-disabled remains
discoverable. Space toggles Show archived off, ArrowDown then Space toggles
Show drafts on, and Home/End reach the first/last checkbox actions. The after
screenshot shows wrapped checked-action labels with their indicator retained.
The new guardrail failed first; the existing selected-style assertion now
includes wrapping while still requiring its original surface, ink and weight.
Public menu classes and roving-focus logic remain unchanged.
At 1280px/root32 and at 320/768/1280px/root16, all seven panels also have no
internal horizontal overflow. Full `bun run verify` passed: 10,843 tests,
zero failures, 14,786 assertions. R24 is addressed above; wider review coverage
remains open.

R23 reproduced a 352px side and 248px disclosure trigger in a 190px frame at
320px/root32. All four examples now have equal 188px client/scroll widths.
Eight links pass native Tab with full horizontal containment and `outline:auto`;
the named wide-content section responds to ArrowRight. Its intentionally
unbroken specimen line remains internally scrollable rather than being hidden.
Both themes at 320/1280px pass Enter-to-hide/restore, retained button focus,
aria-expanded updates and a persistent aria-controls target with display:none
when closed. The trigger is multiline; its screenshot confirms visible focus
and the full label. Public frame sizing/sticky rules remain unchanged.
Source guardrails failed before the changes; semantic lint required a section
for the named scrolling region, with an explained keyboard-scroll exception.
Normal 16px root at 320/768/1280px passes frame overflow checks and retains
the first side's 176px width and sticky positioning. Full `bun run verify`
passed: 10,842 tests, zero failures, 14,783 assertions.

R22 screenshots at 320px/root32 show only the first horizontal footer group,
and cropped centered links/copyright. Horizontal and centered examples measured
188/456px and 188/346px client/scroll widths. All four examples now measure
188/188px, with contained link/title/paragraph boxes. In both themes at
320/1280px, all 15 links pass native Tab with full horizontal containment and
`outline:auto`; the horizontal example changes row-to-column flow at its
26rem container threshold. The inserted style node remains `display:none`.
After screenshots confirm all three groups and centered copyright are readable.
The new assertions failed before implementation, then 110 guardrail tests passed.
Public footer rules remain unchanged; this is responsive example composition.
Normal 16px root at 320/540/768/1280px also passes all four footer overflow
checks. Full `bun run verify` passed: 10,842 tests, zero failures, 14,777
assertions. Default-font checks do not substitute for browser-menu zoom.

R21 now emits one `minmax(0,1fr)` hero column; hero-content has a zero logical
minimum and unbroken-text wrapping. Example actions have bounded multiline
geometry and smaller narrow inline padding; media rows wrap when needed.
At 320px/root32, all four content regions fit the 188px hero width. The first
hero still reports decorative overflow from its intentionally clipped circle;
every meaningful content/action box is contained. Both links pass native Tab,
visible focus and equal client/scroll widths at 320/1280px in both themes.
The layered hero retains `grid-area:1/1` on all three layers, with background
layers filling the band. Screenshots confirm the title, description and actions
are readable rather than cropped. Normal 16px font checks at 320/768/1280px
also pass meaningful-content and action overflow checks. Source and example
regressions failed before implementation. This does not claim browser-menu
zoom or completion of the other navigation/layout families.
Full `bun run verify` passed: 10,842 tests, zero failures, 14,774 assertions.

R20 screenshot at 320px/root32 confirms overlapping brand/navigation text;
the primary bar measured 188px client / 338px scroll width. All five examples
now have equal client/scroll widths. In both themes at 320/1280px, all seven
links passed native Tab, visible `outline:auto` and full horizontal containment.
The two balanced-end demonstrations retain zero measured center displacement
in the wide row layout. Narrow containers stack, and the after screenshot
shows all four primary links separately. Public navbar sizing stays unchanged;
the example owns its container-query composition. The new guardrail failed
before implementation; its existing sign-in assertion was updated to follow
the shared ACTION string, preserving the two-link requirement.
Normal 16px root checks at 320/540/768/1280px also pass overflow checks, with
column/column/row/row layouts. Full `bun run verify` passed: 10,840 tests,
zero failures, 14,766 assertions. Browser-menu zoom remains separately unverified.

The same six-family scan measured additional candidates at 320px/root32:
footer 188/456px, frame 188/352px, dock 188/290px and menu groups up to 342px
inside the narrow specimen. These need individual clipping/overlap and keyboard
classification. Hero 188/401px is a confirmed screenshot failure (R21), not
merely a scroll-width flag; it is now addressed above. Other families remain
unverified, so the full-package review is still in progress and historical
approval below does not apply.

R19 screenshot confirms overlapping labels and values: at 320px with a 32px
root font, two 96px tracks contain text extending beyond x=400px. With
`minmax(max-content,1fr)` implicit columns, those tracks measure 383.8px and
290.3px and their contents stay within separate tracks. All stat descendants
fit their own cells at 320/1280px in both themes; normal 16px root checks at
both widths also pass, without document overflow. Horizontal group scrolling
is retained, not presented as text reflow or a completed zoom audit.
All eight named description lists are Tab-reachable, show `outline:auto` and
respond to ArrowRight when overflowing. The example actions use smaller narrow
padding and reveal themselves on focus: both pass native Tab-to-full-visibility
in both themes. Before that focus handler, Add funds was only partly revealed.
The emitted-column and example guardrails each failed before their fixes.
The external guide was condensed without dropping its contracts to stay under
its existing byte budget; the budget was not raised.
Final `bun run verify` passed: 10,840 tests, zero failures, 14,763 assertions.

R18 screenshots at 320px with a 32px default font confirm a letter-per-line
header, a clipped Cancel action, side media hiding the entire body and an
overlay missing its title above the media's top edge. All seven card examples
now measure equal 188px client/scroll widths in that configuration. The
overlay title and description both fit within their parent. The three native
buttons pass Tab with visible focus and bounds inside the card in both themes
at 320/1280px. Narrow containers compute column media and static captions;
wide containers retain row media and absolute captions. Normal 16px font at
320/768/1280px also passes card overflow checks, with the original two-column
header restored at the two wider sizes. After screenshots confirm readable
titles, body content and actions. The guardrail failed first, then all 109
guardrail tests passed. This is example-owned container composition, not new
public card breakpoints, palette or runtime behavior.
Final post-build navigation confirms the side media label is centered and its
body remains visible. Full `bun run verify` passed: 10,839 tests, zero failures,
14,758 assertions. Default-font testing does not claim browser-menu zoom coverage.

R17 reproduced the empty-state action at 343.6px, extending from x=-11.8 to
x=331.8 in a 320px viewport with a 32px default font. Its screenshot confirms
clipped label ends. Smaller example-only narrow insets and multiline button
composition give a 158px action with equal 156px client/scroll widths; the
empty container has equal 190px client/scroll widths. Native Tab reaches the
action with `outline:auto`; the after screenshot confirms the entire label.
The new guardrail failed before the fix, then all 108 guardrail tests passed.
Public empty geometry, typography, colors and semantics remain unchanged.
Both themes at 320/1280px with a 32px root passed equal container and button
client/scroll widths and native Tab focus. Normal 16px font at 320/768/1280px
also has no container/button overflow and retains 36/32/32px action heights.
Full `bun run verify` passed:
10,838 tests, zero failures, 14,753 assertions.

The same large-font inspection measured card composition at 188px client /
197px scroll width and its side card at 188px / 405px, now addressed in R18.
Stat's overlapping tracks and keyboard access are now addressed in R19;
remaining reflow and broader state coverage are not implicitly approved.

R16 reproduced a 315px live trigger inside a 190px specimen and static side
bubbles extending beyond the viewport at 320px with a 32px default font.
The trigger now measures 190px; focus opens its tooltip and Escape hides it,
removes aria-describedby and preserves focus. Seven visible static diagrams
passed Tab/arrow-key scrolling with visible focus, including both RTL cases;
each bubble could be fully revealed on both axes. Bubble width reserves two
rem of scroll viewport clearance, and the initial scroll shows the anchor.
The RTL screenshot confirms readable wrapped text. The example-only component
owns initial scrolling; public tooltip shortcuts and placement names are
unchanged. Normal 16px font checks at 320/1280px show all eight anchors initially
inside their regions and no document overflow. Fresh post-build navigation
produced no new error entries (earlier rebuild errors were transient).
Full `bun run verify` passed: 10,837 tests, zero failures, 14,751 assertions.
This checks default-font preferences, not browser-menu zoom, and does not
complete the remaining package-wide review.

R15 reproduced six disclosure roots with some widths up to 293px inside a
190px specimen, plus 191px scroll width in a 188px floating panel. The native
popover itself already fit the viewport and did not need new positioning.
After explicit example constraints, all six roots measure 190px and their
panels have matching 188px client/scroll widths; the floating panel does too.
The screenshot verifies wrapped text rather than a clipped final letter.
The regression failed first, then all 106 guardrail tests passed.
At 320px with a 32px root in both themes, native Popover, controlled floating
panel and details each passed Tab-to-content, visible `outline:auto`, Escape
close and focus return (six interaction paths). Native Tab through the branch
list reached `chore/deps`, fully inside the panel with `outline:auto`, after
364px internal scrolling. Full `bun run verify` passed: 10,836 tests, zero
failures, 14,745 assertions. Other large-font and open-state candidates remain
pending; this does not close the full-package review.

R14 follow-through inspected all six sheet examples. The motion-only panel's
close action was 406px wide in a 254px content viewport. In the inline-end
sheet, the sticky Close button overlapped the paragraph's first line; the
screenshot confirmed that this was not merely offscreen scrollable content.
The shared example action composition now wraps, including trigger labels.
Sheet footer composition supplies its own surface, stays in flow below sm and
explicitly retains the sheet's 2rem trailing offsets/padding (independent of
Modal's new narrow 1rem default). Public sheet edge/safe-area/motion rules are
unchanged. The new guardrail failed first, then all 105 guardrail tests passed.
All six examples passed at 320/1280px in both themes with a 32px root font
and reduced motion (24 checks): contained panels, no horizontal overflow,
no paragraph/action overlap, fully visible close actions and Escape focus
return. This includes the RTL safe-area example; it does not emulate a device
notch. After-build fresh navigation also verified Enter submits the native
close form and returns focus without page errors. Screenshots confirm the
reflowed motion-only action and the separated inline-sheet paragraph/action.
Full `bun run verify` passed: 10,835 tests, zero failures, 14,742 assertions.

R14 was reproduced in the live dialog at 320px with a 32px root: 254px client
width versus 440px scroll width, with buttons extending to x=345px beyond the
dialog's right edge at 288px. The corrected column is 190px, padding 32px,
and client/scroll widths both 254px. Root padding and footer trailing offsets
remain paired: one rem below sm, two rem from sm. The preset remains palette
free; the example supplies the footer surface and multiline action geometry.
Hit-testing exposed a second failure after adding an opaque footer: the tall
sticky actions obscured the focused input. The example now uses
`pos:static@!sm`, retaining desktop stickiness; hit-testing reaches the actual
input at narrow width. Native validation still prevents empty confirmation.
The emitted-CSS test failed first; focused behavior and guardrail tests cover
the new geometry and sample composition. The external guide was condensed
without increasing its existing byte budget to document the changed contract.
The refreshed Storybook passed four live-dialog checks (320/1280px, both
themes, 32px root): no horizontal overflow, input center hit-tests to the input,
empty confirmation stays open, entering Teasim allows closing, and focus returns
to Open dialog. Native Tab shows Cancel and Delete fully inside the dialog with
`outline:auto`; Escape also returns focus. The final screenshot confirms no
footer/text overlap. These deterministic checks used reduced-motion emulation.
Normal 16px-root checks at 320/768/1280px also have matching client/scroll
widths; padding changes from 16px to 32px at sm and the example footer from
static to sticky. Full `bun run verify` passed: 10,834 tests, zero failures,
14,740 assertions across 363 files. Other overlays and large-font candidates
remain pending; this is not full-package approval.

R13's live large-font popover measured y=721px and bottom=1375px in an 850px
viewport, despite viewport-relative height caps. Escape returned focus, but
the focused Close button was outside the visible viewport. A temporary story
override established that an additional `span-all` fallback contains the
panel (y=180px, bottom=834px) and Close (bottom=801px); the override was then
removed and the behavior implemented in all twelve public placement modifiers.
The requested side and existing flip retain priority. The fallback can overlap
the trigger, an intentional tradeoff only when both side placements fail.
This uses the full anchor grid defined by the
[CSS Anchor Positioning specification](https://www.w3.org/TR/css-anchor-position-1/),
not JavaScript repositioning or a replacement for native Popover behavior.
The emitted-CSS regression failed first, then all 25 component-behavior tests
passed. The source-generated `tests/popover-browser.ts` fixture checks all
12 placements at 320/1280px, LTR/RTL and a 32px root font: all 48 cases kept
the popup and Close within bounds, closed with Escape and returned focus to
Open. Twenty-four cases required internal scrolling. The published guide,
package README and current contract record the extra collision fallback.
Four compact-content checks at 1280px and 16px root font confirm the requested
block-start, block-end, inline-start and inline-end sides still win when they
fit, each with an 8px gap from its anchor.
The first tall fixture let its minimum-height paragraph shrink and overlap
Close; that fixture error was corrected by disabling direct-child shrinking.
All 48 checks were repeated after waiting for the native toggle focus handler,
now also checking paragraph/button non-overlap. All passed. This explicit
readiness gate supersedes measurements taken before the toggle event settled.
Full `bun run verify` passed with 10,833 tests and zero failures. Storybook was
restarted after the package build to invalidate its cached preset output.
The refreshed live story uses `flip-block, span-all` without a story override;
both themes place its bottom at 834px and Close at 801px inside the 850px
viewport, matching the source fixture's containment behavior.

The post-R12 large-font initial-state scan repeated all 132 story/theme visits
with no uncaught page errors. Its descendant candidates still include
intentional scroll surfaces and unresolved examples; the scan does not prove
open-state containment, as R13 demonstrates. Continue classifying those cases
instead of treating a clean document width as full interface approval.

R11 was reproduced and visually inspected in the vertical formatting example:
Bold and Italic exceeded the available row, while Underline itself was wider
than the frame. The corrected vertical example measures matching 190px
client/scroll widths in both themes at 320px with a 32px default font; at
1280px those widths both measure 768px. Native Tab traversal through horizontal,
vertical, Arabic RTL, narrow and nested examples recorded 22 button focus
visits, all fully inside their nearest toolbar with `outline:auto`.
The after screenshot confirms that vertical buttons wrap intact. Horizontal
groups retain scrolling and the existing consumer-owned focus handler.
The source regression failed first, then passed with the four story audits.
Full `bun run verify` passed: 10,831 tests, zero failures, 14,726 assertions
across 362 files.

R12 reproduced the URL-slug input-shell
example in `stories/shortcuts/components/field.stories.tsx`: at 320px with a
32px root, the shell has 188px client width and 353px scroll width, while its
native input computes to zero width. The screenshot shows the prefix and
divider but not the editable text or suffix. The block-affix textarea also
had 330px scroll width inside its 188px shell.
After explicit responsive addon composition, all seven input shells have
matching 188px client/scroll widths; the URL, site and RTL editable boxes are
188px wide. Screenshots verify visible URL text and wrapped block descriptions.
Native Tab reaches URL slug with `outline:auto`; keyboard typing updates its
value in both themes. RTL retains `direction:rtl` and the same full input width.
Boundary checks at 767/768/769px found overlapping inclusive max/min queries
in the first attempt; complementary `@!sm` / `@sm` resolve this. At 768px,
addons occupy columns 1 and 3, not a spanning column over the input. Desktop
1280px retains inline addons. No preset defaults, native semantics or palette
changed. The source regression failed before implementation and passed after.
Normal-font checks at 320/768/1280px retain positive editable width and matching
shell client/scroll widths (252px narrow, 318px desktop). Full
`bun run verify` passed after this change.
Other field states and package-wide large-font candidates remain under review.

R10 follow-through reproduces the action alert at 320px with a 32px default
font: its columns were `32px 0px 356.344px`, with the button beyond the viewport.
The corrected example computes one 156px content column, a 188px client/scroll
width, and a fully contained wrapping action. The screenshot confirms readable
content rather than a zero-width text column. Native Tab reaches the action
with `outline:auto`. At 1280px with the same font preference, three columns
and the single-line action remain, with client/scroll width both 958px.
This is font-preference evidence, not browser-menu zoom. The shared preview
now uses `p:4 p:8@sm`: a targeted narrow inset reduction justified by the
reproduced failure, not a blanket padding removal or overflow wrapper.
The public alert shortcut, palette and live-region ownership are unchanged.
The normal-font 320px scan completed all 132 story/theme visits with no
document overflow, theme mismatch or uncaught page errors. Concurrent package
rebuilding briefly produced missing-module development overlay messages;
after the build, a fresh alert navigation had neither page errors nor an
overlay. Its normal-font client/scroll widths both measure 252px.
Full `bun run verify` passed: 10,830 tests, zero failures, 14,723 assertions
across 361 files. These initial-state checks do not close the remaining
large-font, open-state and non-text color review.

Commons source pass completed for all ten files including registration. This
checked syntax, structure/palette separation, state selectors, resets and
motion declarations; it is not a six-domain runtime approval of all commons.
The control follow-through read avatar, badge, breadcrumb, btn, calendar,
checkbox, radio, toggle and swap. The subsequent pass read the remaining
component implementations and root registration/types. Private prose and
component registration were also read in full: logical metrics, script variants,
exclusion guard, zero-specificity descendant scope and pseudo-element handling
retain their existing contracts. Current source coverage is complete;
package-wide runtime review remains pending.

Current-round runtime scan while the checkout was at `e2c26342`: an isolated Playwright CLI session
loaded all 66 story files directly from localhost Storybook at 320×850, once
per light/dark theme (132 visits). Each measurement waited for the specimen
heading, the matching `html.light`/`html.dark` class, and loaded fonts.
All 132 visits had a 320px document scroll width and no uncaught page errors.
This is initial-state geometry evidence, not a contrast or interaction pass.
The first exploratory scan measured before the theme decorator settled; its
theme evidence was discarded and all visits repeated with the explicit gate.

Eight stories have descendants extending past the viewport: commons/layout,
carousel, indicator, prose, steps, table, tabs and timeline. Source confirms
scrolling compositions in these families; keyboard reachability and actual
clipping need follow-through before accepting every case. In particular,
inspect horizontal steps rather than assuming that no document overflow
means all content is reachable. No new product defect is claimed from this
geometry scan alone. The isolated browser session was closed afterwards.

Follow-through found that the existing Storybook process retains cached preset
styles across source changes. The scan therefore describes the running preview,
not proof that every current-source fix was loaded. Refresh the preview process
before final current-revision runtime approval.

After rebuilding and restarting Storybook at `36e15adb`, all 132 theme/320px
visits were repeated with the same readiness gates: 66 stories, no theme
mismatches, no document overflow and no uncaught page errors. The steps
specimens now compute `overflow-wrap:anywhere`; the long-token specimen's
client and scroll widths both equal 222px. Seven intentional scroll surfaces
remain in the descendant-geometry list, with steps removed.

Native Tab traversal reached indicator positions, release timeline, pinned
column table, commons scroll-x, vertical Chinese prose and carousel's Next
slide button, all with `outline:auto`. ArrowRight increased each region's
scrollLeft; Enter advanced the carousel. Tabs' End key selected Settings,
scrolled its tab list 36px and left the focused tab entirely within 320px
(right edge 269.97px). This proves these paths in the tested Chromium, not
every engine or assistive technology. No scroll-layout rewrite is warranted
for these seven surfaces.

Runtime reduced-motion emulation also verifies carousel tracks use
`scroll-behavior:auto`, the vertical track retains y-axis containment, and
both icon-crossfade layers have `transition-duration:0s`, `scale:none` and
`filter:none` while retaining opposite opacity states. Full-package contrast,
zoom and remaining state review are still pending. The two isolated browser
sessions were closed; refreshed Storybook remains running for the user.

Color follow-through: 132 initial story/theme visits inspected 51,162 direct
text-bearing elements (including documentation/source previews). Computed
ancestor background colors were alpha-composited in sRGB; image/gradient,
filter/blend and non-unit-opacity cases were not silently passed. Native input
values, pseudo-elements and non-text contrast need separate checks. There were
36 disabled-text exclusions and two opacity cases, both the deliberately
disabled upload specimen. Skeleton's concealed placeholder is not readable
content; its 1:1 pair is intentional. Hero's sibling layers required separate
compositing: actual light/dark ratios are 9.73 and 12.62, not the scanner's
false 1:1 ancestor-only result. No other WCAG AA text-ratio candidate remained.

APCA used the upstream `apca-w3@0.1.9` implementation in an isolated temporary
tool directory, with no repository dependency added. Prose's figure/table
caption mixture missed the skill's non-body magnitude-60 target; R6 replaces
both with `text-color:$color-muted-foreground`. Browser computed colors and
the dark caption screenshot confirm the change; magnitudes are now about
61.1 dark and 74.1 light. The markup regression failed first, then all three
ProseDemo tests passed. APCA is a readability target here, not a WCAG 2 legal
conformance claim. The upstream algorithm is documented at
[Myndex APCA](https://github.com/Myndex/apca-w3).

Outstanding color review: dark source-preview line numbers/tag/attribute
colors on rgb(34,34,34) measure magnitudes 59.35, 58.62 and 59.23. They pass
WCAG ratios but require review against the skill's APCA target and code-text
role. Do not call the package color domain complete yet; body-role APCA
classification and the excluded surfaces remain pending.

R7 follow-through resolves the three source-preview candidates at their shared
surface. `CodePanel` retains the light muted background and uses
`bg-color:$color-background@dark` in dark appearance. The preview background
computes to rgb(10,10,11), yielding magnitudes 61.63 (neutral/line numbers),
60.90 (tags) and 61.50 (keywords), up from 59.35/58.62/59.23. This shared
storybook-only component also serves Standard demonstrations; neither preset
nor global theme palette changes. The markup assertion failed first and all
eight CodePanel tests then passed. The expanded tree listing was visually
inspected at 320px; its line numbers, hue distinctions and horizontal scroll
region remain present. Body-role APCA and excluded/non-text surfaces are still
not a completed domain-wide pass.
The repeat scan completed all 132 visits; the source-preview candidates are
resolved. Removing those first-occurrence representatives from deduplicated
color pairs exposes remaining dark secondary-on-muted examples in layout,
card, carousel, divider, frame, hero, indicator and mockup. These pre-existing
pairs need role-specific review (readable text versus decorative placeholders),
not a blind global palette change. Full `bun run verify` passed: 10,825 tests,
zero failures.

R8 role review keeps the distinction between primary reading, concise UI labels
and schematic placeholders. Indicator's Inbox link, mockup's language badge,
frame's side label and hero's descriptions now use foreground ink. No package
shortcut or theme-token definition changed. Two source contract tests failed
before implementation and pass afterwards. Eight fresh story/theme visits
confirm the affected neutral-surface pair has magnitude 95.02 in light and
93.74 in dark. A 320px dark hero screenshot was inspected; its reading order,
actions and layout remain intact. The layered-hero ancestor-only false positive
remains excluded for the previously verified sibling-compositing reason.
Other decorative sample labels remain intentionally quieter; do not infer a
universal body-text approval from their separate role classification.
The first full gate detected the new test file in the explicit story-audit
inventory; its expected count was updated from 49 to 50. The final full gate
passed: 10,827 tests, zero failures.

Large-type follow-through uses a separate Chromium launch with default font
32px (verified computed root 32px; field text 28px), not a claim of browser
menu zoom emulation. All 66 stories were visited in both themes at 320px:
132 visits, no document overflow or uncaught page errors. Thirty-six stories
have extending descendants in this additional stress condition; their
reachability still needs individual classification. A zero document overflow
count alone does not prove zoom usability.

The source prose fixture's `?large=1` mode passes all 19 checks at both 768px
and 320px, covering Latin/Hans/Hant, vertical code/media/table geometry, RTL,
exclusions and utility overrides. R9 was visually reproduced in the calendar
story and fixed with a `scroll-x` region, not reduced type. At 32px root,
Tab reaches the region with `outline:auto`; ArrowRight scrolls it. Tab through
dates then Space selects September 30, with the focused day fully inside its
scroll region in both LTR and RTL. The source contract failed before each
scroll/focus addition and now passes. Normal-font 320px rendering retains
the original grid size within the bounded region. Browser-menu zoom and the
remaining large-type candidates are not yet a completed package-wide pass.
Full `bun run verify` passed: 10,828 tests, zero failures. Temporary browser
sessions and the prose fixture server were closed after validation.

Large-type boundary clarification: 320px viewport plus a doubled default font
is an additional combined stress case, not interchangeable with browser menu
zoom. To separate the causes, all 66 stories were also loaded in both themes
at 1280px with the verified 32px root font (132 visits). No document overflow
or uncaught page errors occurred. Only commons/layout, carousel, vertical prose
and table retained extending descendants, inside their intentional scrolling
compositions. Other prior candidates, including alert, field, empty and toolbar,
do not extend beyond the viewport in this desktop large-type condition.

The shared Specimen source was inspected: its centered content and fixed-scale
padding explain why the extra-small combined stress case offers little inline
space. A global overflow wrapper or blanket padding reduction was considered
and rejected: it would alter every demo and conceal intrinsic layout limits
without proving a component defect. The separately confirmed calendar clipping
remains fixed. Current evidence covers 320px normal-font reflow and 200% default
font at desktop width, plus extra prose/calendar stress tests; it does not
certify every combination of font preferences, viewport and open popup state.
This desktop pass does not waive meaningful clipping in the combined narrow,
large-type case; those candidates remain unresolved until individually checked.
Open-state, narrow large-type reachability and native-control paint remain the
next audit items. Full `bun run verify` passed after this evidence update.

R5 was reproduced in the steps story: the long-token vertical specimen has a
222px client width and 321px scroll width; a screenshot shows text extending
under the marker. The emitted-CSS regression failed first, then passed among
24 focused tests. A fresh source-generated browser fixture with the same token
now has matching 222px client/scroll widths and visibly wraps the text beside
the marker. All 46 boundary checks pass. Existing horizontal short-label
specimens already fit; changing the whole steps layout was unnecessary.
Full `bun run verify` passed: 10,823 tests, zero failures.

R4's emitted-CSS regression failed before implementation and now passes with
23 focused tests. All 45 browser boundary checks pass, including ordinary
utility override of resize. In the supporting browser, ten entered lines grow
the textarea from 80px to 254px. The unsupported path is verified through the
emitted feature query, not an old-browser runtime. The existing viewport cap
and overflow behavior are unchanged. The rationale follows
[MDN field-sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/field-sizing):
content sizing is newly available and older browsers can lack support.
The first full gate caught the added skill prose exceeding its existing byte
budget; the paragraph was shortened without relaxing the guardrail. The final
`bun run verify` passed: 10,822 tests, zero failures.

R3 failed its emitted-CSS regression first, and the before browser fixture
confirmed missing vertical containment while horizontal containment passed.
After reusing `scroll-y`, all 42 browser boundary checks and 22 focused tests
pass. The new minimum-block-size assertion was adjusted to TeaCSS's emitted
spacing expression, not treated as a product defect. The fixture already
computed a zero minimum block size before the change; no shrink defect is
claimed. Physical wheel scroll chaining has not been tested.
Full `bun run verify` passed: 10,821 tests, zero failures. Temporary fixture
servers were stopped after validation.

R2 failed its emitted-CSS regression first. The before browser fixture showed
an unchecked outer track with the same `calc(-100% + 36px)` translation as a
direct checked input. After narrowing ownership, it reports `0px`; direct
checked LTR/RTL tracks retain their opposite translations. All 39 boundary
fixture checks pass, including the previous 36 checks. The focused behavior
suite passes 21 tests. Initial direct-track fixture assertions incorrectly
parsed computed `calc()` strings as numbers; those assertions were corrected,
not counted as product failures.
Clicking the directly owned input closes the track (`0px`); Space reopens it
with `outline:auto` on the visible owner. The full repository gate then passed:
10,820 tests, zero failures. Temporary fixture servers and tabs were closed.

R1's emitted-CSS test failed before implementation. Afterwards the focused
icon-crossfade and published-skill checks passed: 21 tests, zero failures.
Browser Tab/Space toggled pressed state with native `outline:auto`; the hidden
icon reports opacity 0, scale 0.25 and blur(4px), and the visible icon opacity 1,
scale 1 and blur(0px). The 20px layout slot remains stable, 320px page width
does not overflow, and the fresh page has no warning/error logs.
Full `bun run verify` passed: 10,819 tests, zero failures. Reduced-motion OS
emulation and a slow-motion replay have not been performed in this slice.
Whole-package completion remains unproven until the current inventory and
runtime states have been reviewed. The rest of this document is the historical
2026-09-06 report.

## Scope and Coverage

Full review requested on 2026-09-06. Scope: every file in `packages-presets/preset-shortcuts`,
all 62 Shortcuts Storybook exports, and supporting demonstrations and tests.
Implementation is authorized for confirmed bugs and useful improvements.

TeaCSS uses Bun, TypeScript, CSS-entry generation, and React Storybook.
Project conventions inspected: `AGENTS.md`, repository README, package README,
the v00 contract, knowledge and memory indexes, published skill entry points,
and the maintenance guide. Preserve colon utilities, suffix conditions,
consumer-owned palette, descriptive part names, and existing dependencies.

References: Radix's [accessibility guidance](https://www.radix-ui.com/primitives/docs/overview/accessibility)
grounds roles, labels, keyboard operation, and focus; its
[styling guide](https://www.radix-ui.com/primitives/docs/guides/styling) separates
component state from application styling; its
[typography system](https://www.radix-ui.com/themes/docs/theme/typography)
provides a reference for consistent metrics. These are review inputs, not an
instruction to copy Radix APIs or its theme into this structural preset.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | All source and story markup; ownership fixtures; keyboard selection, disclosure, dialog and disabled-state paths | Focus/ownership bugs and native keyboard traps fixed; no screen-reader certification claimed |
| Layout | All 62 stories at 320px; source fixtures for nested controls, overlays, tables, site and mockup | Narrow examples and Han min-content overflow fixed; fixed-width iframe verifies the actual content viewport |
| Writing | All 62 story sources and supporting prose demonstrations | Incorrect card explanation, active-member count and unenforced upload-size promise corrected; static specimens distinguished from live interactions |
| Typography | All source metrics; prose Latin/Hans/Hant, RTL and vertical fixtures at 320/768px, including 200% text | Shared scale and overrides retained; enlarged mixed-script tables now fit |
| Colors | Palette-ownership guardrail; light/dark initial-state text scan across 61 non-prose stories; prose notes and layered hero reviewed separately | Low-contrast small notes fixed using the existing theme token; transparent/disabled/decorative exceptions are not counted as text-contrast passes |
| UI | All source surfaces, motion and icon geometry; live state tests; emitted reduced-motion/forced-color rules; computed control geometry | Existing compact scale, consumer palette and native focus retained; no new dependency or decorative redesign |

All 67 source files were
read, including commons, registration/types and the private prose rule.
Package metadata and build configuration were read. The following table
tracks deeper runtime evidence beyond the common initial layout/theme scan.
All Storybook sources, supporting prose components, and package test sources
were read. Runtime verification is risk-based, not every possible consumer
composition or every browser/assistive-technology combination.

| Family | Source triage | Story source | Runtime in this review |
| --- | --- | --- | --- |
| alert | Read | Read | Initial layout/theme scan; static status/action anatomy |
| avatar | Read | Read | Initial layout/theme scan; fallback/alt source reviewed |
| badge | Read | Read | Initial layout/theme scan; compact target/pseudo-element source reviewed |
| breadcrumb | Read | Read | Initial layout/theme scan; long trail and RTL |
| btn | Read | Read | Initial layout/theme scan; native/ARIA-disabled source paths |
| card | Read | Read | Initial layout/theme scan; heading explanation corrected |
| carousel | Read | Read | Keyboard Next moves the native scroll track |
| chat | Read | Read | Initial layout/theme scan; labelled conversation and metadata |
| checkbox | Read | Read | Space changes native and ARIA mixed states; ARIA focus outlined |
| collapse | Read | Read | Enter/Space toggles data-open and aria-expanded; nested ownership fixture |
| divider | Read | Read | Initial layout/theme scan; native separator orientation |
| dock | Read | Read | Initial layout/theme scan; named navigation and disabled states |
| dropdown | Read | Read | 320/768px long labels fit after specimen fix |
| empty | Read | Read | Initial layout/theme scan; static empty-state anatomy |
| fab | Read | Read | Enter/Tab opens and reaches actions; Escape closes and restores trigger focus |
| field | Read | Read | Initial layout/theme scan; label/description/error associations; floating-label fixture |
| file-input | Read | Read | Focus-proxy fixture; size-validation copy corrected; no file uploaded |
| filter | Read | Read | Ownership, pointer selection/reset, arrow keys passed |
| footer | Read | Read | Initial layout/theme scan; named navigation groups |
| frame | Read | Read | Initial layout/theme scan; disclosure/source and scroll region |
| hero | Read | Read | Initial layout/theme scan; layered color false positive manually resolved |
| indicator | Read | Read | Initial scan plus self/nested RTL ownership fixture |
| join | Read | Read | Space selects Month and clears Day/Week pressed states |
| kbd | Read | Read | Initial layout/theme scan; inline keycap metrics |
| list | Read | Read | Initial layout/theme scan; shared divider stays square |
| listbox | Read | Read | ArrowDown/End/Home updates focus and selection; visible native outline |
| loading | Read | Read | Initial layout/theme scan; labelled status outside decorative spinner |
| menu | Read | Read | Ownership, ArrowDown/Space, visible focus passed |
| meter | Read | Read | Initial scan; named meter and value associations |
| mockup | Read | Read | 18 fixture checks at 320/768px with 200% text: line numbers, full-width rows, RTL, focus, header and scrolling |
| modal | Read | Read | 320px dialog fits; initial focus, invalid form and Cancel focus return passed |
| navbar | Read | Read | Initial layout/theme scan; navigation names and truncation |
| otp | Read | Read | 320/768px cells fit after specimen fix |
| pagination | Read | Read | Initial layout/theme scan; current-page and disabled semantics |
| popover | Read | Read | 320px open, initial focus, description, Escape/Close and trigger focus return passed |
| progress | Read | Read | Increase control updates the polite output from 20% to 50% |
| prose | Read | Read, including supporting demonstrations | 19 fixture checks at 320/768px, 100%/200% text; Han/Latin, exclusion, ruby, code, media, table and RTL |
| radio | Read | Read | Native/ARIA arrow selection; dot centering and resized/RTL geometry fixture |
| range | Read | Read | ARIA-disabled value remains 30; Tab/Shift+Tab escape after fix |
| rating | Read | Read | ARIA End selects 5; ArrowRight wraps to 1; outlined/unclipped focus fixture |
| select | Read | Read | ARIA-disabled value stays locked; Tab/Shift+Tab escape after fix |
| sheet | Read | Read | All four directions fit at 320px; initial focus, Escape and trigger focus return passed |
| site | Read | Read | 20 fixture checks: 320/768px at 200% text and 1440px baseline; grid/borders/RTL/gutters/natural height |
| stat | Read | Read | Initial layout/theme scan; description-list semantics |
| status | Read | Read | Initial layout/theme scan; accessible names and inline status text |
| steps | Read | Read | Initial layout/theme scan; long token and RTL; ordered/current step semantics |
| swap | Read | Read | Initial layout/theme scan; state/focus source and reduced-motion rules |
| table | Read | Read | Nested pinning and border ownership fixture passed; summary count corrected |
| tabs | Read | Read | 320px End/Home scroll selected trigger into view |
| timeline | Read | Read | Initial layout/theme scan; keyboard-scrollable horizontal region, ordered semantics |
| toast | Read | Read | 320px notification fits; status updates, Dismiss hides and returns focus |
| toggle | Read | Read | Wrapped-input missing focus reproduced; source fixture and rebuilt Storybook now outline track |
| tooltip | Read | Read | 320px focused bubble fits and is described; Escape hides it while retaining trigger focus |

Every family above also received an initial 320px page-width check. The 61
non-prose stories (287 specimens) received a heuristic control-clipping scan;
prose's four specimens received page-width checks and separate typography fixtures. This scan does
not itself prove accessible names, popup states, contrast, zoom, or keyboard
behavior; the separate checks above cover those selected paths.

Commons source triaged: accessibility, chevron, control, layout, overlay,
reset, skeleton, transition, typography, and their index. All nine commons
stories received the same initial 320px and light/dark scans. Their source and
semantics were reviewed; the editable ARIA-disabled field example was corrected
and rechecked with actual keyboard input and Tab navigation.

## Findings

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Accessibility | `packages-presets/preset-shortcuts/src/components/filter.ts:16` and `menu.ts:35` | Filter descendant `:has(...)` collapses unrelated outer options to `width:0; opacity:0`; reset and menu indicator selectors read unrelated ancestors | Filter selection/focus matches direct controls; reset and menu indicator match their owning direct parent | Hidden options and false selection cues cross component boundaries. Fixed; browser and emitted-CSS regressions passed |
| 2 | HIGH | Layout | `stories/shortcuts/components/otp.stories.tsx:20`, `dropdown.stories.tsx:5` | Six 36px OTP cells overflow their narrow specimen; max-content dropdown buttons require horizontal scrolling to read a label | Six-cell specimen uses 28px cells and 4px gaps below sm, preserving 32px desktop cells; panels fit their owner and long button labels wrap | At 320px the last code digit was clipped; long action text exceeded the frame. Fixed in the examples, without changing preset defaults |
| 3 | HIGH | Accessibility | `stories/shortcuts/components/tabs.stories.tsx:52` | End selects and focuses Settings but leaves its right edge at 305.97px outside the list ending at 271px | Explicit nearest-edge scrolling after keyboard selection | The focused control must remain visible. Browser now reports scrollLeft 36 and right edge 269.97px; Home returns to Overview |
| 7 | HIGH | Accessibility | `stories/shortcuts/components/range.stories.tsx:68`, `select.stories.tsx:76`, `commons/control.stories.tsx:63` | Blanket key prevention traps Tab/Shift+Tab in disabled range/select; the disabled text-field example still accepts typing | Gate value-changing keys only; use readOnly for the focusable text field | Confirmed with real keyboard input. Values stay unchanged and Tab/Shift+Tab can leave; source guards added |
| 8 | HIGH | Colors | `stories/shortcuts/_prose/ProseChineseDemo.tsx:12` and `packages-integrations/storybooks/src/standard/DemoCanvas.tsx:17` | 12.5–13.5px supporting text uses 55% foreground; measured composition is about 3.95:1 on white | Existing muted-foreground theme tone replaces opacity-based text | Ordinary text needs 4.5:1. New tone measures about 5.92:1 light / 9.55:1 dark; shared demo chrome also benefits without adding preset colors |
| 9 | HIGH | Typography | `packages-presets/preset-shortcuts/src/prose.ts:220` | At 320px with 200% text, Han prose tables have 299px intrinsic width and extend to x332; break-word does not shrink their min-content width | Han variants retain the base's overflow-wrap:anywhere | Mixed-script words can shrink without losing strict Han line breaking. Before/after browser regression and emitted-CSS assertions passed |
| 5 | HIGH | Accessibility | `packages-presets/preset-shortcuts/src/components/toggle.ts:7` | Wrapped input is keyboard-focused at 0×0px while its visible track has `outline:none` | Compose the existing `focus-proxy` so direct native-input focus outlines the track | A keyboard user otherwise cannot locate this switch's focus. Failing emitted-CSS test established the missing rule; the source browser fixture now reports track `outline:auto` with 2px offset |
| 4 | MEDIUM | Layout | `packages-presets/preset-shortcuts/src/components/table.ts:25` | Outer pinning and row-border selectors reach independent nested tables | Match directly owned sections/rows/cells for pinning and direct cells for row borders | Inner header/footer/row header incorrectly became sticky, and its cells gained the outer row's border. Fixed; base typography and utility specificity unchanged |
| 6 | MEDIUM | Accessibility | `stories/shortcuts/components/popover.stories.tsx:34` | Opening the dialog-role popover leaves focus on its trigger and its description unassociated | Native open toggle focuses Close; `aria-describedby` connects the visible paragraph | Aligns the dialog demonstration with Radix's focus-managed popover pattern. Pointer/Enter opening, Escape/Close dismissal and focus return passed at 320px; native light-dismiss remains unchanged |
| 10 | LOW | Writing | `stories/shortcuts/components/card.stories.tsx:37`, `table.stories.tsx:96`, `file-input.stories.tsx:18` | Card references a nonexistent preceding paragraph; table says four active members but has three; upload copy promises an unenforced 2MB limit | Describe the title metrics correctly; show three active; state that size validation belongs in the upload handler | Examples should not teach behavior they do not implement |

No confirmed finding remains intentionally unfixed. Static navigation/action
specimens illustrate structure rather than a complete product. Native `hidden`
versus arbitrary display overrides was reviewed without strengthening the
global reset: that would change consumer override semantics outside this task.

## Considered but Rejected

| Location | Candidate | Rejected because |
| --- | --- | --- |
| `src/components/filter.ts:11` | Animate width/margins to smooth collapsing | Existing opacity/scale motion avoids layout-animation cost and already honors reduced motion |
| `src/components/menu.ts:39` | Give the checked owner a higher-specificity selector | `:where(...)` preserves ordinary utility overrides while narrowing ownership |
| `src/components/btn.ts` and shared control metrics | Enlarge every control to 44px | Compact desktop controls are deliberate; target-size spacing and touch/narrow cases need evidence before changing the global scale |
| `src/components/tabs.ts:5` | Remove horizontal scrolling and wrap every tab list | Horizontal scrolling is appropriate when active keyboard selection is kept visible; fixed the demo focus path instead |
| `stories/shortcuts/components/hero.stories.tsx:39` | Treat the ancestor-background scanner's 1:1 result as a color defect | The background is painted by overlapping siblings. Reading the actual layers and compositing them gives roughly 9.7:1 light / 12.7:1 dark in clamped sRGB; the scanner's ancestor assumption does not apply |

## Verification

- New emitted-CSS regressions failed before the fix: two failures, 16 passes.
- Browser fixture before the fix: outer filter option `width:0px`,
  `opacity:0`; outer reset incorrectly visible; five assertions failed.
- `bun test packages-presets/preset-shortcuts/tests/component-behavior.test.ts packages-presets/preset-shortcuts/tests/guardrails.test.ts`:
  117 passed, zero failures.
- `bun packages-presets/preset-shortcuts/tests/browser-boundaries.ts` in
  connected Chrome: all 30 checks passed after the fix.
- Keyboard fixture: Tab from “Outer selected” to “Outer alternative” restored
  opacity 1 and width 134.781px with native `outline:auto`; the next Tab into
  “Inner option” retained its visible focus and collapsed the outer alternative.
- Rebuilt Storybook: radio pointer selection collapsed only siblings; ArrowRight
  selected React and restored all choices during keyboard focus; button reset
  cleared all pressed states. Menu ArrowDown focused Show drafts with a visible
  outline, and Space updated both `aria-checked` and marker opacity to true/1.
- Initial full `bun run verify`: formatting corrected, then one published-guide
  byte-budget failure (10,778 other tests passed). Condensed existing guide
  wording; its 20 targeted tests now pass. Full rerun passed: **10,779 tests,
  zero failures**, including lint, typecheck, builds, packaging and examples.
  This gate belongs to the first ownership slice (`631567e8`).
- Browser viewport override did not apply (actual `innerWidth` stayed 1749),
  then a stale debugger error interrupted reset. Do not count those attempts
  as narrow-width coverage. Recovered with `bun packages-presets/preset-shortcuts/tests/story-browser.ts`:
  an iframe gives an independently measured content viewport. Read its actual
  `innerWidth` on each visit (320 in all 62 initial story checks).
- New narrow-specimen guards failed before their fixes: 99 passed, three
  failed. After fixes, all 102 guardrail tests passed. Demo-class validation
  passed for 1,688 authored and 4,038 rendered class tokens.
- Browser after fixes: OTP and dropdown clipping scans report no flags at
  320px and 768px; desktop OTP cells remain 32px square. Tabs End reveals
  Settings completely, Home reveals Overview. Other tabs intentionally remain
  in the horizontally scrollable strip; the scanner flags these for manual
  review rather than treating every offscreen tab as a defect.
- Full repository gate for the second narrow-layout slice passed: **10,782
  tests, zero failures**, plus lint, typecheck, builds, packaging and examples.
- Nested table regressions: emitted-CSS test failed first; four browser checks
  failed before the fix. After the fix, the fixture passes all 36 checks;
  outer header/row header remain sticky, inner sections/cells remain static,
  and inner cells no longer receive the outer row's border. The relevant
  behavior/guardrail pair passes all 121 tests. Full gate passed for this slice:
  **10,783 tests, zero failures**, plus lint, typecheck, builds, packaging and examples.
- Focus slice: the wrapped-toggle regression failed first; source fixture and
  rebuilt Storybook now expose `outline:auto` and `outline-offset:2px` on the
  visible track during native Tab navigation. Popover pointer/Enter opening
  focuses Close, and Escape/Close dismissal returns focus to its trigger.
  Full gate passed: **10,784 tests, zero failures**, plus lint, typecheck,
  builds, packaging and examples.
- Final accessibility regressions failed before implementation: disabled
  range/select blocked both Tab and Shift+Tab; the ARIA-disabled text field
  accepted typing. Real keyboard checks now preserve their values, permit
  Tab/Shift+Tab navigation, and keep the read-only text field focusable.
- Small-note regression failed before the color fix. Browser-computed colors
  give approximately 3.95:1 before, 5.92:1 in light and 9.55:1 in dark after.
  The shared DemoCanvas change affects documentation chrome, not preset colors.
- Light/dark scans made 122 visits across 61 non-prose stories at 320px,
  evaluating 1,452 directly measurable text samples. Four hero flags were
  manually resolved as layered-background false positives; 1,448 simple
  samples passed. This heuristic excludes disabled, hidden, translucent,
  gradient, SVG and other unsupported paint cases; it is not a contrast
  certification for every state, icon or arbitrary consumer palette.
- Source fixtures passed: site 20 checks at 320/768px with 200% text and
  1440px baseline; mockup 18 checks at 320/768px with 200% text; prose 19
  checks at 320px baseline and 320/768px with 200% text. Before the Han fix,
  the prose fixture's horizontal-overflow check failed at 320px/200%.
  These enlarge the root font, not the browser zoom setting.
- Additional real keyboard paths passed for listbox, native/ARIA radio,
  native/ARIA checkbox, rating, collapse, segmented join, FAB and toast.
  Progress announced its changed percentage. Modal validation prevented an
  invalid submission; Cancel restored trigger focus. All four sheet
  directions and the focused tooltip fit the 320px content viewport.
- Not exercised: cross-browser/WebKit/Firefox behavior, screen-reader speech,
  actual browser zoom, OS forced-colors or OS reduced-motion emulation, and
  every combination of popup, hover and consumer overrides. Source and
  emitted-CSS guards cover the existing reduced-motion/forced-color rules;
  this is not a substitute for those environment checks.
- Final `bun run verify` passed: **10,787 tests, zero failures**, 14,496
  assertions across 345 files. Dependency audit, lint, typecheck, builds,
  recipe types, packaging, examples, generated references, published-guide
  budget and demo-class checks passed. Rebuilt Storybook at 320px reports
  `overflow-wrap:anywhere` for all prose roots, no page overflow, the updated
  supporting-text color, and no browser error logs.

## Verdict

**Approve**

All confirmed findings in this review are fixed and regression-checked.
Approval covers the reviewed source, repository checks and documented Chrome
paths; the untested environments above remain explicit validation limits.
