import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { DesignExamples, DesignTokens } from "../_design/DesignTokens";
import { designDefinition, designTokenGroups } from "../_design/tokens";

const roles = [
  ["background", "Page canvas", "bg-color:$color-background"],
  ["foreground", "Default text and icons", "bg-color:$color-foreground"],
  ["border", "Decorative boundaries and separators", "bg-color:$color-border"],
  ["card", "Card surface", "bg-color:$color-card"],
  ["card-foreground", "Text on cards", "bg-color:$color-card-foreground"],
  ["popover", "Floating surface", "bg-color:$color-popover"],
  ["popover-foreground", "Text on floating surfaces", "bg-color:$color-popover-foreground"],
  ["primary", "Primary actions", "bg-color:$color-primary"],
  ["primary-foreground", "Text on primary actions", "bg-color:$color-primary-foreground"],
  ["neutral", "Auxiliary surfaces · gray by default", "bg-color:$color-neutral"],
  ["neutral-foreground", "Text on neutral surfaces · use the same family", "bg-color:$color-neutral-foreground"],
  ["muted", "Subtle surfaces", "bg-color:$color-muted"],
  ["muted-foreground", "Supporting text", "bg-color:$color-muted-foreground"],
  ["accent", "Soft accent surface", "bg-color:$color-accent"],
  ["input", "Form control boundaries", "bg-color:$color-input"],
  ["ring", "Keyboard focus indicator", "bg-color:$color-ring"],
  ["destructive", "Destructive state indicator", "bg-color:$color-destructive"],
  ["destructive-foreground", "Destructive state text", "bg-color:$color-destructive-foreground"],
  ["success", "Success indicator", "bg-color:$color-success"],
  ["warning", "Warning indicator", "bg-color:$color-warning"],
  ["warning-foreground", "Warning state text", "bg-color:$color-warning-foreground"],
  ["info", "Information indicator", "bg-color:$color-info"],
] as const;

const definition = `/* Standard already defines background, foreground and border. */
/* Application CSS, after @teacss. Palette variables follow the theme. */
:root, .light, .dark {
  --color-card: var(--color-background);
  --color-card-foreground: var(--color-foreground);
  --color-popover: var(--color-background);
  --color-popover-foreground: var(--color-foreground);
  --color-primary: var(--color-teal-900);
  --color-primary-foreground: var(--color-background);
  --color-neutral: var(--color-gray-300);
  --color-neutral-foreground: var(--color-gray-950);
  --color-muted: var(--color-gray-200);
  --color-muted-foreground: var(--color-gray-900);
  --color-accent: var(--color-teal-100);
  --color-input: var(--color-gray-800);
  --color-ring: var(--color-primary);
  --color-destructive: var(--color-red-900);
  --color-destructive-foreground: var(--color-red-950);
  --color-success: var(--color-jade-900);
  --color-warning: var(--color-amber-900);
  --color-warning-foreground: var(--color-amber-950);
  --color-info: var(--color-blue-900);
}`;

const rows = [
  specimenRow(
    "neutral palette",
    [
      {
        node: (
          <div className="vstack gap:3 w:100% min-w:0">
            <p className="m:0 max-w:[65ch]">Neutral is the auxiliary color role. Choose exactly one family: gray (default), mauve, slate, sage, olive or sand. Use its 300 step for --color-neutral and its 950 step for --color-neutral-foreground. Both follow the active theme.</p>
            <div className="hstack flex-wrap:wrap gap:3">
              <span className="p:3 rd:4x bg-color:gray-300 text-color:gray-950">gray · default</span>
              <span className="p:3 rd:4x bg-color:mauve-300 text-color:mauve-950">mauve</span>
              <span className="p:3 rd:4x bg-color:slate-300 text-color:slate-950">slate</span>
              <span className="p:3 rd:4x bg-color:sage-300 text-color:sage-950">sage</span>
              <span className="p:3 rd:4x bg-color:olive-300 text-color:olive-950">olive</span>
              <span className="p:3 rd:4x bg-color:sand-300 text-color:sand-950">sand</span>
            </div>
            <pre className="m:0 p:4 white-space:pre-wrap overflow-wrap:anywhere bg-color:$color-muted rd:4x font-size:1x">
              <code>{`/* Example: choose sage instead of the default gray. */
:root, .light, .dark {
  --color-neutral: var(--color-sage-300);
  --color-neutral-foreground: var(--color-sage-950);
}`}</code>
            </pre>
          </div>
        ),
      },
    ],
    { code: false, stacked: true },
  ),
  specimenRow(
    "semantic colors",
    [
      {
        node: (
          <div className="vstack gap:4 w:100% min-w:0 text-color:$color-foreground">
            <p className="m:0 max-w:[65ch]">Name colors by their role, then share them across components. These swatches use the active Storybook theme. Standard provides background, foreground and border; the application defines the additional roles.</p>
            <dl className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap:3 m:0">
              {roles.map(([name, description, color]) => (
                <div className="d:flex gap:3 align-items:start p:3 border-width:1 border-color:$color-border rd:$radius-4x min-w:0" key={name}>
                  <span aria-hidden="true" className={`w:8 h:8 flex-shrink:0 border-width:1 border-color:$color-border rd:$radius-2x ${color}`} />
                  <div className="min-w:0">
                    <dt className="font-family:mono font-size:1x overflow-wrap:anywhere">--color-{name}</dt>
                    <dd className="m:0 text-caption text-color:$color-muted-foreground">{description}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        ),
      },
    ],
    { code: false, stacked: true },
  ),
  specimenRow(
    "define the roles",
    [
      {
        node: (
          <div className="vstack gap:3 w:100% min-w:0">
            <p className="m:0 max-w:[65ch]">
              A starting palette for application CSS. Override these variables for your brand and verify text, input and focus contrast in both themes. Storybook uses its own surface and accent overrides. Status text roles belong on a neutral surface; they are not inverse text colors for solid status fills.
            </p>
            <pre className="m:0 p:4 white-space:pre-wrap overflow-wrap:anywhere bg-color:$color-muted text-color:$color-foreground rd:$radius-4x font-size:1x">
              <code>{definition}</code>
            </pre>
          </div>
        ),
      },
    ],
    { code: false, stacked: true },
  ),
  ...designTokenGroups.map((group) => specimenRow(group.title, [{ node: <DesignTokens group={group} /> }], { code: false, stacked: true })),
  specimenRow("shared token examples", [{ node: <DesignExamples /> }], { code: false, stacked: true }),
  specimenRow(
    "define the extracted tokens",
    [
      {
        node: (
          <div className="vstack gap:3 w:100% min-w:0">
            <p className="m:0 max-w:[65ch]">
              Add these application aliases after the base color roles above. They are derived from repeated Official and Astra component patterns. Status foregrounds are for soft surfaces, not solid status buttons. The preview applies these definitions locally; importing Official alone does not install them.
            </p>
            <pre className="m:0 p:4 white-space:pre-wrap overflow-wrap:anywhere bg-color:$color-muted text-color:$color-foreground rd:$radius-4x font-size:1x">
              <code>{designDefinition}</code>
            </pre>
            <p className="m:0 max-w:[65ch]">Use h:$size-control-2x, rd:$radius-4x, shadow:4x and transition-duration:$duration-1x explicitly. Override existing responsive utilities at the same breakpoint. Keep motion-reduce and forced-colors behavior.</p>
          </div>
        ),
      },
    ],
    { code: false, stacked: true },
  ),
  specimenRow(
    "reuse Standard scales",
    [
      {
        node: (
          <div className="vstack gap:3 w:100% min-w:0">
            <p className="m:0 max-w:[65ch]">
              Standard already owns radius, spacing and shadow scales. Use rd:2x / rd:4x / rd:5x / rd:6x, gap:2, p:4 and shadow:1x / shadow:4x directly. No duplicate aliases or declarations are needed. sm, md, lg and xl are breakpoint names only; size and duration levels use 1x, 2x and 3x.
            </p>
            <div className="hstack flex-wrap:wrap gap:4">
              <span className="p:4 rd:2x border-width:1 border-color:$color-border">rd:2x</span>
              <span className="p:4 rd:4x border-width:1 border-color:$color-border">rd:4x</span>
              <span className="p:4 rd:5x border-width:1 border-color:$color-border">rd:5x</span>
              <span className="p:4 rd:6x border-width:1 border-color:$color-border">rd:6x</span>
            </div>
            <p className="m:0 max-w:[65ch]">
              Typography already has text-control, text-body, text-caption and the Standard font-size / line-height scales. Reuse those coordinated roles. Site exposes --site-gutter and --site-content-width; Frame exposes --frame-offset. Keep these parameters local to their owning layout.
            </p>
            <p className="m:0 max-w:[65ch]">
              Stacking values belong to their stacking context: local indicators, sticky cells and portals cannot share a universal z-index scale. Native dialogs and popovers use the top layer. Floating coordinates, available height, tab-indicator dimensions, progress values and drag transforms remain runtime data.
              Shiki syntax colors and one-off artwork stay with their renderer.
            </p>
            <a className="focus-ring text-color:$color-foreground decoration-line:underline" href="https://github.com/teasim/astrosim/tree/6a9fbf447892614f8b281d9e5d15281416c8af3f/packages/astra/src">
              Astra source reviewed for these roles
            </a>
          </div>
        ),
      },
    ],
    { code: false, stacked: true },
  ),
  specimenRow("component composition", [
    {
      caption: "card · semantic surfaces, text, borders and actions",
      node: (
        <article className="card w:[24rem] max-w:100% bg-color:$color-card text-color:$color-card-foreground border-color:$color-border">
          <div className="card-body">
            <h3 className="card-title">Shared design roles</h3>
            <p className="card-description text-color:$color-muted-foreground">Change the variables once to update every component using them.</p>
            <div className="hstack gap:2">
              <a className="btn bg-color:$color-primary text-color:$color-primary-foreground border-color:transparent focus-ring outline-color:$color-ring@focus-visible" href="#design-input">
                Try the input
              </a>
            </div>
          </div>
        </article>
      ),
    },
    {
      caption: "input · control border and keyboard focus",
      node: (
        <label className="vstack gap:2 w:[24rem] max-w:100% text-color:$color-foreground" htmlFor="design-input">
          Display name
          <input className="input bg-color:$color-background text-color:$color-foreground border-color:$color-input focus-ring outline-color:$color-ring@focus-visible" defaultValue="TeaCSS" id="design-input" />
          <span className="text-caption text-color:$color-muted-foreground">Use Tab to inspect the focus role.</span>
        </label>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/commons",
  component: VariantGrid,
  args: { rows, title: "Design — semantic variables" },
});

export const Design = meta.story({ name: "design" });
