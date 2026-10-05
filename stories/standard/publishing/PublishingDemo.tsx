import { DemoSection } from "@teacss/storybooks/standard/DemoCanvas";
import { LabeledSample } from "@teacss/storybooks/standard/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "@teacss/storybooks/standard/generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup, type StandardGeneratedExampleGroupInput, standardGeneratedReferenceRow } from "@teacss/storybooks/standard/StandardGeneratedSections";
import { BrowserGatedCssNote, BrowserGatedNote } from "@teacss/storybooks/standard/SupportNotes";
import type { CSSProperties, ReactNode } from "react";
import publishingGeneratedTable from "../_vocab/tables.generated/publishing.json";

const articleText = "TeaCSS documents long-form layouts with stable, explicit utilities so generated articles, manuals, and paged output stay predictable across templates.";
const publishingTable = publishingGeneratedTable as GeneratedVocabTable;
const frameClassName = "outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] p:[10px]";
const articleCardClassName = "break-inside:avoid m-t:0 m-x:0 m-b:2x p-y:[6px] p-x:[7px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] rd:1x bg-color:[color-mix(in_oklab,currentColor_5%,transparent)]";
const articleKickerClassName = "d:block m-b:[2px] text-color:primary-900 font-size:[11px] font-weight:7x letter-spacing:0 text-transform:uppercase";
const multiColumnBaseClassName = `${frameClassName} box-sizing:border-box max-w:100% min-w:0 gap-column:4x rule-column:[1px_solid_color-mix(in_oklab,currentColor_16%,transparent)] line-height:[1.42]`;
const fallbackCardClassName = `${frameClassName} box-sizing:border-box d:grid align-content:start gap:2x w:100% max-w:[360px] min-w:0 m:0`;
const fallbackEyebrowClassName = "m:0 text-color:primary-900 font-size:[11px] font-weight:7x text-transform:uppercase letter-spacing:[0.04em]";
const fallbackTitleClassName = "m:0 font-size:[15px] line-height:[1.3] overflow-wrap:anywhere";
const fallbackTextClassName = "m:0 font-size:[12px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_72%,transparent)] overflow-wrap:anywhere";
const fallbackContentClassName = "m:0 p:2x border-l-width:3 border-l-style:solid border-l-color:primary-900 bg-color:[color-mix(in_oklab,var(--color-primary-900)_8%,transparent)] font-size:[13px] line-height:[1.5] overflow-wrap:anywhere";

const multiColumnSizeClassNames = {
  narrow: "w:100% max-w:[180px]",
  medium: "w:100% max-w:[300px]",
  standard: "w:100% max-w:[340px]",
  wide: "w:100% max-w:[360px]",
} as const;

const multiColumnHeightClassNames = {
  auto: "",
  short: "h:[150px]",
  tall: "h:[180px]",
} as const;

type MultiColumnSize = keyof typeof multiColumnSizeClassNames;
type MultiColumnHeight = keyof typeof multiColumnHeightClassNames;

const multiColumnDensityClassNames = {
  normal: "",
  dense: "gap-column:2x font-size:[10px] line-height:[1.25]",
};

function publishingGuidance(property: string, value: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;
  if (property === "column-count") return value === "auto" ? "Lets column width and available space decide the number of columns." : `Requests ${value} column${value === "1" ? "" : "s"} for multi-column content.`;
  if (property === "column-width") {
    if (value === "auto") return "Lets the browser choose the preferred column width.";
    if (value.startsWith("[")) return "Uses an explicit preferred column width.";
    if (value.startsWith("$")) return "Reads the preferred column width from a CSS variable.";
    if (value.endsWith("c")) return "Uses the container scale as the preferred column width.";
    if (/^\d/.test(value)) return "Uses a bare number as a pixel preferred column width.";
    return `Uses ${value} preferred column width.`;
  }
  if (property === "column-height") {
    if (value === "auto") return "Lets the multicol container choose the row height from available space.";
    if (value.startsWith("[")) return "Uses an explicit preferred column row height.";
    if (value.startsWith("$")) return "Reads the preferred column row height from a CSS variable.";
    if (value.endsWith("c")) return "Uses the container scale as the preferred column row height.";
    if (/^\d/.test(value)) return "Uses a bare number as a pixel preferred column row height.";
    return `Uses ${value} preferred column row height.`;
  }
  if (property === "column-wrap") {
    if (value === "auto") return "Uses the browser's default overflow direction for additional columns.";
    if (value === "wrap") return "Places overflow columns on new rows in the block direction.";
    if (value === "nowrap") return "Keeps overflow columns in the inline direction.";
    if (value.startsWith("$")) return "Reads the overflow direction from a CSS variable.";
    return `Uses ${value} column overflow behavior.`;
  }
  if (property === "column-fill") {
    if (value === "auto") return "Fills one column before continuing into the next.";
    if (value === "balance") return "Balances content so columns end at similar heights.";
    if (value === "balance-all") return "Balances all columns, including fragmented or paged output.";
    if (value.startsWith("[")) return "Uses an explicit column-fill value.";
    if (value.startsWith("$")) return "Reads the column-fill behavior from a CSS variable.";
    return `Uses ${value} column-fill behavior.`;
  }
  if (property === "column-span") {
    if (value === "all") return "Lets the element span across every column.";
    if (value === "none") return "Keeps the element inside the current column flow.";
    if (value.startsWith("[")) return "Uses an explicit column-span value.";
    if (value.startsWith("$")) return "Reads the span behavior from a CSS variable.";
    return `Uses ${value} column-span behavior.`;
  }
  if (property === "m-trim") return value.startsWith("[") ? "Combines margin-trim axes with bracket syntax." : `Trims child margins on the ${value} edge set.`;
  if (property === "page") return value === "auto" ? "Uses the default page context." : `Assigns the element to the ${value} named page.`;
  if (property === "orphans" || property === "widows") return `Requires at least ${value} line${value === "1" ? "" : "s"} around a fragmentation break.`;
  if (property === "box-decoration-break") return value === "clone" ? "Paints each fragmented line box with its own border and background." : "Slices the border and background across fragmented line boxes.";
  if (property === "running") return value === "none" ? "Leaves the element as normal content instead of capturing it for page furniture." : `Captures this element as the ${value} running header or footer source.`;
  if (property === "bookmark-level") return value === "none" ? "Keeps this element out of the generated bookmark outline." : `Creates a generated bookmark at level ${value}.`;
  if (property === "bookmark-label") return value.startsWith("$") ? "Reads the bookmark-label value from a CSS variable." : "Uses the supplied generated-content expression as the bookmark label.";
  if (property === "bookmark-state") return `Starts generated bookmarks in the ${value} state.`;
  if (property === "footnote-display") return `Lays out footnotes with ${value} display behavior.`;
  if (property === "footnote-policy") return `Uses ${value} keep behavior for footnote calls and content.`;
  return `Sets ${property} to ${value}.`;
}

type PublishingCanvasProps = {
  children?: ReactNode;
  exampleGroups?: readonly StandardGeneratedExampleGroup[];
  examplesNote?: ReactNode;
  extraReferenceRows?: Parameters<typeof StandardGeneratedDemo>[0]["extraReferenceRows"];
  intro: ReactNode;
  label?: ReactNode;
  note?: ReactNode;
  property?: string;
  referenceNote?: ReactNode;
  sourceHint?: string;
  title: string;
};

const publishingExampleGroupTitles: Record<string, readonly ReactNode[]> = {
  "box-decoration-break": ["Fragment painting", "Cascade keywords"],
  "column-count": ["Automatic column count", "Column count scale", "Dynamic column count", "Cascade keywords"],
  "column-height": ["Automatic column height", "Generated column heights", "Dynamic column height", "Cascade keywords"],
  "column-fill": ["Column fill keywords", "Dynamic column fill", "Cascade keywords"],
  "column-span": ["Column span keywords", "Dynamic column span", "Cascade keywords"],
  "column-width": ["Automatic column width", "Generated column widths", "Dynamic column width", "Cascade keywords"],
  "column-wrap": ["Automatic overflow direction", "Column overflow direction", "Cascade keywords"],
  "m-trim": ["No margin trimming", "Axis trims", "Edge trims", "Dynamic trim set", "Cascade keywords"],
};

function publishingExampleGroups(property: string, groups: readonly StandardGeneratedExampleGroupInput[]): readonly StandardGeneratedExampleGroup[] {
  const titles = publishingExampleGroupTitles[property];
  return groups.map((group, index) => ({ ...group, title: titles?.[index] ?? property }));
}

function titleCase(value: string) {
  return value
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function firstClassToken(label: string) {
  return label.trim().split(/\s+/)[0] ?? "";
}

function firstTokenValue(label: string) {
  const token = firstClassToken(label);
  const colonIndex = token.indexOf(":");
  return colonIndex === -1 ? token : token.slice(colonIndex + 1);
}

function publishingSectionTitle(property: string, label: string): ReactNode {
  const value = firstTokenValue(label);

  if (property === "page") {
    if (value === "auto") return "Default page context";
    if (value.startsWith("$")) return "Variable page name";
    if (value.startsWith("[")) return "Arbitrary page name";
    return `${titleCase(value)} page`;
  }

  if (property === "orphans") return `Keep ${value} line${value === "1" ? "" : "s"} before break`;
  if (property === "widows") return `Keep ${value} line${value === "1" ? "" : "s"} after break`;

  if (property === "running") {
    if (value === "none") return "Normal content flow";
    if (value.startsWith("$")) return "Variable running source";
    if (value.startsWith("--")) return "Custom running source";
    return `${titleCase(value)} running source`;
  }

  if (property === "bookmark-level") {
    if (value === "none") return "No bookmark entry";
    if (value.startsWith("$")) return "Variable bookmark level";
    return `Level ${value} bookmark`;
  }

  if (property === "bookmark-label") {
    if (value.startsWith("$")) return "Variable bookmark label";
    if (value.includes("content")) return "Text-content bookmark label";
    if (value.includes("attr")) return "Attribute bookmark label";
    return "Custom bookmark label";
  }

  if (property === "bookmark-state") {
    if (value.startsWith("$")) return "Variable bookmark state";
    return `${titleCase(value)} bookmark state`;
  }

  if (property === "footnote-display") return `${titleCase(value)} footnotes`;

  if (property === "footnote-policy") {
    if (value === "auto") return "Automatic footnote policy";
    return `${titleCase(value)} footnote keep`;
  }

  if (value.startsWith("$")) return "Variable value";
  if (value.startsWith("[")) return "Arbitrary value";
  return titleCase(value);
}

function PublishingCanvas({ title, intro, property = title, label = `${property}:`, note = `Representative authored examples for ${property}.`, examplesNote, exampleGroups, extraReferenceRows, referenceNote, sourceHint, children }: PublishingCanvasProps) {
  return (
    <StandardGeneratedDemo
      anchorPrefix={`publishing-${property}`}
      examplesNote={examplesNote}
      exampleGroups={exampleGroups}
      exampleTitleForSection={(sectionLabel) => publishingSectionTitle(property, sectionLabel)}
      extraReferenceRows={extraReferenceRows}
      guidance={(value) => publishingGuidance(property, value)}
      groupReferenceRowsByCssProperty
      intro={intro}
      label={label}
      note={note}
      property={property}
      referenceGroupDataAttribute="data-family"
      referenceNote={referenceNote}
      sourceHint={sourceHint}
      splitDemoSections
      table={publishingTable}
      title={title}
    >
      {children}
    </StandardGeneratedDemo>
  );
}

const columnCountExtraReferenceRows = [
  standardGeneratedReferenceRow("column-count:[4]", "column-count:4;", "Uses bracket syntax for an exact positive integer column count."),
  standardGeneratedReferenceRow("column-count:$cols", "column-count:var(--cols);", "Reads the preferred column count from a value-side CSS variable."),
  standardGeneratedReferenceRow("column-count:inherit", "column-count:inherit;", "Inherits the column-count value from the parent."),
  standardGeneratedReferenceRow("column-count:initial", "column-count:initial;", "Resets column-count to its CSS initial value."),
  standardGeneratedReferenceRow("column-count:revert", "column-count:revert;", "Reverts column-count to the previous cascade origin."),
  standardGeneratedReferenceRow("column-count:revert-layer", "column-count:revert-layer;", "Reverts column-count within the current cascade layer."),
  standardGeneratedReferenceRow("column-count:unset", "column-count:unset;", "Unsets column-count according to inheritance rules."),
];

const columnWidthExtraReferenceRows = [
  standardGeneratedReferenceRow("column-width:inherit", "column-width:inherit;", "Inherits the preferred column width from the parent."),
  standardGeneratedReferenceRow("column-width:initial", "column-width:initial;", "Resets column-width to its CSS initial value."),
  standardGeneratedReferenceRow("column-width:revert", "column-width:revert;", "Reverts column-width to the previous cascade origin."),
  standardGeneratedReferenceRow("column-width:revert-layer", "column-width:revert-layer;", "Reverts column-width within the current cascade layer."),
  standardGeneratedReferenceRow("column-width:unset", "column-width:unset;", "Unsets column-width according to inheritance rules."),
];

const columnHeightExtraReferenceRows = [
  standardGeneratedReferenceRow("column-height:inherit", "column-height:inherit;", "Inherits the preferred column height from the parent."),
  standardGeneratedReferenceRow("column-height:initial", "column-height:initial;", "Resets column-height to its CSS initial value."),
  standardGeneratedReferenceRow("column-height:revert", "column-height:revert;", "Reverts column-height to the previous cascade origin."),
  standardGeneratedReferenceRow("column-height:revert-layer", "column-height:revert-layer;", "Reverts column-height within the current cascade layer."),
  standardGeneratedReferenceRow("column-height:unset", "column-height:unset;", "Unsets column-height according to inheritance rules."),
];

const columnFillExtraReferenceRows = [
  standardGeneratedReferenceRow("column-fill:[balance]", "column-fill:balance;", "Uses bracket syntax for an explicit column-fill keyword."),
  standardGeneratedReferenceRow("column-fill:$fill", "column-fill:var(--fill);", "Reads the column-fill behavior from a value-side CSS variable."),
];

const columnSpanExtraReferenceRows = [standardGeneratedReferenceRow("column-span:[all]", "column-span:all;", "Uses bracket syntax for an explicit column-span keyword."), standardGeneratedReferenceRow("column-span:$span", "column-span:var(--span);", "Reads the span behavior from a value-side CSS variable.")];

function MultiColumnBlock({ className, children, variables, size = "standard", height = "auto", density = "normal" }: { className: string; children?: ReactNode; variables?: CSSProperties; size?: MultiColumnSize; height?: MultiColumnHeight; density?: keyof typeof multiColumnDensityClassNames }) {
  return (
    <LabeledSample label={className}>
      <section data-multicol-scroll="" className="min-w:0 max-w:100% overflow-x:auto overscroll-behavior-x:contain scrollbar-width:thin" aria-label={`Local preview for ${className}; scroll horizontally if columns overflow`}>
        <div className={`${className} ${multiColumnBaseClassName} ${multiColumnSizeClassNames[size]} ${multiColumnHeightClassNames[height]} ${multiColumnDensityClassNames[density]}`} data-multicol-card={className} style={variables}>
          {children ?? (
            <>
              <p className={articleCardClassName}>
                <strong className={articleKickerClassName}>Lead</strong>
                Main article copy starts here.
              </p>
              <p className={articleCardClassName}>
                <strong className={articleKickerClassName}>Body</strong>
                Supporting paragraphs flow into the next column.
              </p>
              <p className={articleCardClassName}>
                <strong className={articleKickerClassName}>Aside</strong>
                Short blocks make the column count visible.
              </p>
              <p className={articleCardClassName}>
                <strong className={articleKickerClassName}>End</strong>
                The final block shows where the flow lands.
              </p>
            </>
          )}
        </div>
      </section>
    </LabeledSample>
  );
}

function ColumnFillBlock({ className, label, variables }: { className: string; label: string; variables?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <div className={`${className} ${frameClassName} box-sizing:border-box w:100% max-w:[300px] min-h:[132px] columns:3 gap-column:3x line-height:[1.35]`} style={variables}>
        <strong className="d:block m-b:[6px]">{label}</strong>
        alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu
      </div>
    </LabeledSample>
  );
}

function ColumnSpanBlock({ className, label, variables }: { className: string; label: string; variables?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <div className={`columns:3 ${frameClassName} box-sizing:border-box w:100% max-w:[340px] min-w:0 gap-column:[14px] line-height:[1.35]`}>
        <h3 className={`${className} m-t:0 m-x:0 m-b:2x p-y:[6px] p-x:[10px] bg-color:primary-900 text-color:primary-100`} style={variables}>
          {label}
        </h3>
        {articleText}
      </div>
    </LabeledSample>
  );
}

function BoxDecorationInlineSample({ className, children }: { className: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <div className={`${frameClassName} box-sizing:border-box w:100% max-w:[180px] min-w:0`}>
        <span className={`${className} p-y:[6px] p-x:[10px] bg-color:primary-900 text-color:primary-100 line-height:[2.2]`}>{children}</span>
      </div>
    </LabeledSample>
  );
}

function PageFallback({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <article data-page-fallback={className} data-example-mode="ordinary-flow-fallback" className={`${className} ${fallbackCardClassName}`}>
        <p className={fallbackEyebrowClassName}>Screen fallback · {label}</p>
        <div data-page-content="" className={`${fallbackContentClassName} d:grid gap:1x`}>
          {children}
        </div>
        <p className={fallbackTextClassName}>Screen fallback: this article remains in ordinary flow. Named @page selection appears only in paged or print output.</p>
      </article>
    </LabeledSample>
  );
}

function FragmentationFallback({ className, title, detail }: { className: string; title: string; detail: string }) {
  const property = className.startsWith("orphans") ? "orphans" : "widows";
  return (
    <LabeledSample label={className}>
      <section data-fragmentation-fallback={className} data-fragmentation-property={property} data-example-mode="ordinary-flow-fallback" className={fallbackCardClassName}>
        <p className={fallbackEyebrowClassName}>Ordinary-flow paragraph</p>
        <strong className={fallbackTitleClassName}>{title}</strong>
        <p className={`${className} ${fallbackContentClassName}`}>
          {articleText} {detail}
        </p>
        <p className={fallbackTextClassName}>The real {className} class is on the paragraph. This continuous screen preview does not force a page or column break.</p>
      </section>
    </LabeledSample>
  );
}

function RunningFallback({ className, title, detail }: { className: string; title: string; detail: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <article data-running-fallback={className} data-example-mode="ordinary-flow-fallback" className={fallbackCardClassName}>
        <p className={fallbackEyebrowClassName}>Ordinary document flow</p>
        <h3 className={`${className} ${fallbackTitleClassName}`}>{title}</h3>
        <p className={fallbackContentClassName}>{detail}</p>
        <p className={fallbackTextClassName}>Screen fallback: this remains a normal heading. A compatible paged-media formatter can capture it as a running source.</p>
      </article>
    </LabeledSample>
  );
}

function BookmarkFallback({ className, title, detail, variables }: { className: string; title: string; detail: ReactNode; variables?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <section data-bookmark-fallback={className} data-example-mode="ordinary-flow-fallback" className={fallbackCardClassName}>
        <p className={fallbackEyebrowClassName}>Semantic heading fallback</p>
        <h3 className={`${className} ${fallbackTitleClassName}`} style={variables}>
          {title}
        </h3>
        <p className={fallbackContentClassName}>{detail}</p>
        <p className={fallbackTextClassName}>Screen fallback: this remains a semantic heading. A compatible document formatter can use the real class when generating bookmarks.</p>
      </section>
    </LabeledSample>
  );
}

function FootnoteFallback({ className, title, detail }: { className: string; title: string; detail: ReactNode }) {
  return (
    <LabeledSample label={className}>
      <section data-footnote-fallback={className} data-example-mode="ordinary-flow-fallback" className={fallbackCardClassName}>
        <p className={fallbackContentClassName}>
          Body copy with a footnote call<sup className="text-color:primary-900 font-weight:7x">1</sup> in the paragraph.
        </p>
        <aside className={`${className} d:grid gap:1x border-t-width:2 border-t-style:solid border-t-color:primary-900 p-t:[7px] font-size:[12px]`} aria-label={title}>
          <strong>{title}</strong>
          <span>{detail}</span>
        </aside>
        <p className={fallbackTextClassName}>Ordinary screen fallback: the note stays as a semantic aside in document flow. A compatible paged formatter can move and keep the real footnote.</p>
      </section>
    </LabeledSample>
  );
}

export function ColumnCountDemo() {
  return (
    <PublishingCanvas
      title="column-count"
      intro="Sets the preferred number of columns for multi-column content."
      examplesNote="Core column-count examples: automatic layout, generated count tokens, dynamic forms, and cascade keywords."
      extraReferenceRows={columnCountExtraReferenceRows}
      exampleGroups={publishingExampleGroups("column-count", [
        {
          note: "column-count:auto lets column-width and available inline size choose the number of columns.",
          samples: [
            {
              key: "auto",
              node: <MultiColumnBlock className="column-count:auto column-width:[20ch]" />,
            },
          ],
        },
        {
          note: "The generated vocabulary lists the common positive integer counts directly.",
          samples: [
            {
              key: "1",
              node: <MultiColumnBlock className="column-count:1" />,
            },
            {
              key: "2",
              node: <MultiColumnBlock className="column-count:2" />,
            },
            {
              key: "3",
              node: <MultiColumnBlock className="column-count:3" />,
            },
            {
              key: "4",
              node: <MultiColumnBlock className="column-count:4" />,
            },
            {
              key: "5",
              node: <MultiColumnBlock className="column-count:5" />,
            },
          ],
        },
        {
          note: "Bracket syntax and value-side variables cover positive integer counts beyond the generated list.",
          samples: [
            {
              key: "bracket",
              node: <MultiColumnBlock className="column-count:[4]" />,
            },
            {
              key: "variable",
              node: <MultiColumnBlock className="column-count:$cols" variables={{ "--cols": "3" } as CSSProperties} />,
            },
          ],
        },
        {
          note: "Cascade keywords inherit, reset, or roll back the preferred column count without changing the utility prefix.",
          samples: [
            {
              key: "inherit",
              node: <MultiColumnBlock className="column-count:inherit" />,
            },
            {
              key: "initial",
              node: <MultiColumnBlock className="column-count:initial" />,
            },
            {
              key: "revert",
              node: <MultiColumnBlock className="column-count:revert" />,
            },
            {
              key: "revert-layer",
              node: <MultiColumnBlock className="column-count:revert-layer" />,
            },
            {
              key: "unset",
              node: <MultiColumnBlock className="column-count:unset" />,
            },
          ],
        },
      ])}
    >
      <DemoSection label="column-count:2" note="Splits article copy into two balanced reading columns.">
        <MultiColumnBlock className="column-count:2" />
      </DemoSection>
    </PublishingCanvas>
  );
}

export function ColumnWidthDemo() {
  return (
    <PublishingCanvas
      title="column-width"
      intro="Sets the preferred width of columns in a multi-column container."
      examplesNote="Core column-width examples: automatic layout, generated width values, dynamic forms, and cascade keywords."
      extraReferenceRows={columnWidthExtraReferenceRows}
      exampleGroups={publishingExampleGroups("column-width", [
        {
          note: "column-width:auto leaves the preferred column measure to the browser, often paired with a column count.",
          samples: [
            {
              key: "auto",
              node: <MultiColumnBlock className="column-width:auto column-count:3" />,
            },
          ],
        },
        {
          note: "Generated examples cover a bare pixel number and the theme container scale.",
          samples: [
            {
              key: "number",
              node: (
                <MultiColumnBlock className="column-width:12" size="narrow" density="dense">
                  a b c d e f g h i j k l
                </MultiColumnBlock>
              ),
            },
            {
              key: "container",
              node: <MultiColumnBlock className="column-width:1c" />,
            },
          ],
        },
        {
          note: "Bracket syntax and value-side variables cover exact measures outside the generated list.",
          samples: [
            {
              key: "bracket",
              node: (
                <MultiColumnBlock className="column-width:[20ch]" size="wide">
                  <strong>preferred measure</strong> {articleText}
                </MultiColumnBlock>
              ),
            },
            {
              key: "variable",
              node: <MultiColumnBlock className="column-width:$measure" size="wide" variables={{ "--measure": "18ch" } as CSSProperties} />,
            },
          ],
        },
        {
          note: "Cascade keywords inherit, reset, or roll back the preferred column width with the same explicit prefix.",
          samples: [
            {
              key: "inherit",
              node: <MultiColumnBlock className="column-width:inherit" />,
            },
            {
              key: "initial",
              node: <MultiColumnBlock className="column-width:initial" />,
            },
            {
              key: "revert",
              node: <MultiColumnBlock className="column-width:revert" />,
            },
            {
              key: "revert-layer",
              node: <MultiColumnBlock className="column-width:revert-layer" />,
            },
            {
              key: "unset",
              node: <MultiColumnBlock className="column-width:unset" />,
            },
          ],
        },
      ])}
    >
      <DemoSection label="column-width:12" note="Creates narrow columns when the container has room.">
        <MultiColumnBlock className="column-width:12" size="medium" />
      </DemoSection>
    </PublishingCanvas>
  );
}

export function ColumnHeightDemo() {
  return (
    <PublishingCanvas
      title="column-height"
      intro="Sets the block-direction height of each row of columns in a wrapped multi-column container."
      examplesNote="Core column-height examples: automatic layout, generated lengths, dynamic forms, and cascade keywords."
      extraReferenceRows={columnHeightExtraReferenceRows}
      exampleGroups={publishingExampleGroups("column-height", [
        {
          note: "column-height:auto leaves row sizing to the available multicol container.",
          samples: [
            {
              key: "auto",
              node: (
                <>
                  <MultiColumnBlock className="column-height:auto column-count:3" height="short" />
                  <BrowserGatedCssNote property="column-height" value="12px" effect="guaranteed Multicol 2 row sizing; the fixed-height fallback only contains the preview and does not prove column-height support" />
                </>
              ),
            },
          ],
        },
        {
          note: "Generated examples cover a bare pixel number and the theme container scale.",
          samples: [
            { key: "number", node: <MultiColumnBlock className="column-height:12 column-count:3" height="short" /> },
            { key: "container", node: <MultiColumnBlock className="column-height:1c column-count:3" height="tall" /> },
          ],
        },
        {
          note: "Bracket syntax and value-side variables cover exact row heights outside the generated list.",
          samples: [
            { key: "bracket", node: <MultiColumnBlock className="column-height:[20ch] column-count:3" height="tall" /> },
            { key: "variable", node: <MultiColumnBlock className="column-height:$height column-count:3" height="tall" variables={{ "--height": "18ch" } as CSSProperties} /> },
          ],
        },
        {
          note: "Cascade keywords keep the column-height property explicit while resetting or inheriting row sizing.",
          samples: [
            { key: "inherit", node: <MultiColumnBlock className="column-height:inherit column-count:3" height="short" /> },
            { key: "initial", node: <MultiColumnBlock className="column-height:initial column-count:3" height="short" /> },
            { key: "revert", node: <MultiColumnBlock className="column-height:revert column-count:3" height="short" /> },
            { key: "revert-layer", node: <MultiColumnBlock className="column-height:revert-layer column-count:3" height="short" /> },
            { key: "unset", node: <MultiColumnBlock className="column-height:unset column-count:3" height="short" /> },
          ],
        },
      ])}
    >
      <DemoSection label="column-height:12" note="Keeps each wrapped column row at a compact, explicit block height.">
        <MultiColumnBlock className="column-height:12 column-count:3" height="short" />
      </DemoSection>
    </PublishingCanvas>
  );
}

export function ColumnWrapDemo() {
  return (
    <PublishingCanvas
      title="column-wrap"
      intro="Controls whether overflow columns remain inline or wrap into new block-direction rows."
      examplesNote="Core column-wrap examples: automatic behavior, nowrap, wrap, and cascade keywords."
      sourceHint="column-wrap:auto"
      exampleGroups={publishingExampleGroups("column-wrap", [
        {
          note: "auto leaves the overflow direction to the browser.",
          samples: [{ key: "auto", node: <MultiColumnBlock className="column-wrap:auto column-height:12 column-count:3" height="short" /> }],
        },
        {
          note: "nowrap keeps overflow columns in the inline direction; wrap creates new rows in the block direction.",
          samples: [
            { key: "nowrap", node: <MultiColumnBlock className="column-wrap:nowrap column-height:12 column-count:3" height="short" /> },
            {
              key: "wrap",
              node: (
                <>
                  <MultiColumnBlock className="column-wrap:wrap column-height:12 column-count:3" height="short" />
                  <BrowserGatedCssNote property="column-wrap" value="wrap" effect="guaranteed Multicol 2 row wrapping; the local scroller contains inline overflow without pretending that columns wrapped" />
                </>
              ),
            },
            { key: "variable", node: <MultiColumnBlock className="column-wrap:$wrap column-height:12 column-count:3" height="short" variables={{ "--wrap": "wrap" } as CSSProperties} /> },
          ],
        },
        {
          note: "Cascade keywords keep the overflow direction explicit while restoring inherited or initial behavior.",
          samples: [
            { key: "inherit", node: <MultiColumnBlock className="column-wrap:inherit column-height:12 column-count:3" height="short" /> },
            { key: "initial", node: <MultiColumnBlock className="column-wrap:initial column-height:12 column-count:3" height="short" /> },
            { key: "revert", node: <MultiColumnBlock className="column-wrap:revert column-height:12 column-count:3" height="short" /> },
            { key: "revert-layer", node: <MultiColumnBlock className="column-wrap:revert-layer column-height:12 column-count:3" height="short" /> },
            { key: "unset", node: <MultiColumnBlock className="column-wrap:unset column-height:12 column-count:3" height="short" /> },
          ],
        },
      ])}
    >
      <DemoSection label="column-wrap:wrap" note="Moves overflow columns into a new block-direction row when the current row is full.">
        <MultiColumnBlock className="column-wrap:wrap column-height:12 column-count:3" height="short" />
      </DemoSection>
    </PublishingCanvas>
  );
}

export function ColumnFillDemo() {
  return (
    <PublishingCanvas
      title="column-fill"
      intro="Chooses whether multi-column content is balanced across columns or filled sequentially."
      examplesNote="Core column-fill examples: fill keywords, dynamic forms, and cascade keywords."
      extraReferenceRows={columnFillExtraReferenceRows}
      exampleGroups={publishingExampleGroups("column-fill", [
        {
          note: "The generated keywords cover sequential filling, balanced columns, and balancing across fragments.",
          samples: [
            {
              key: "auto",
              node: <ColumnFillBlock className="column-fill:auto" label="sequential fill" />,
            },
            {
              key: "balance",
              node: <ColumnFillBlock className="column-fill:balance" label="balanced columns" />,
            },
            {
              key: "balance-all",
              node: (
                <>
                  <ColumnFillBlock className="column-fill:balance-all" label="balanced all fragments" />
                  <BrowserGatedCssNote property="column-fill" value="balance-all" effect="guaranteed balancing across every fragmented or paged column set" />
                </>
              ),
            },
          ],
        },
        {
          note: "Bracket syntax and value-side variables keep project-specific fill behavior explicit.",
          samples: [
            {
              key: "bracket",
              node: <ColumnFillBlock className="column-fill:[balance]" label="explicit balance" />,
            },
            {
              key: "variable",
              node: <ColumnFillBlock className="column-fill:$fill" label="variable fill" variables={{ "--fill": "balance" } as CSSProperties} />,
            },
          ],
        },
        {
          note: "Cascade keywords inherit, reset, or roll back column-fill with the same explicit prefix.",
          samples: [
            {
              key: "inherit",
              node: <ColumnFillBlock className="column-fill:inherit" label="inherit fill" />,
            },
            {
              key: "initial",
              node: <ColumnFillBlock className="column-fill:initial" label="initial fill" />,
            },
            {
              key: "revert",
              node: <ColumnFillBlock className="column-fill:revert" label="revert fill" />,
            },
            {
              key: "revert-layer",
              node: <ColumnFillBlock className="column-fill:revert-layer" label="revert layer" />,
            },
            {
              key: "unset",
              node: <ColumnFillBlock className="column-fill:unset" label="unset fill" />,
            },
          ],
        },
      ])}
    >
      <DemoSection label="column-fill:balance" note="Balances content so columns end at similar heights.">
        <ColumnFillBlock className="column-fill:balance" label="balanced columns" />
      </DemoSection>
    </PublishingCanvas>
  );
}

export function ColumnSpanPublishingDemo() {
  return (
    <PublishingCanvas
      title="column-span"
      intro="Controls whether an element stays in one column or spans across all columns in a multi-column layout."
      examplesNote="Core column-span examples: span keywords, dynamic forms, and cascade keywords."
      extraReferenceRows={columnSpanExtraReferenceRows}
      exampleGroups={publishingExampleGroups("column-span", [
        {
          note: "The generated keywords cover staying in the current column flow or spanning the full column set.",
          samples: [
            {
              key: "none",
              node: <ColumnSpanBlock className="column-span:none" label="stays in flow" />,
            },
            {
              key: "all",
              node: <ColumnSpanBlock className="column-span:all" label="spans all columns" />,
            },
          ],
        },
        {
          note: "Bracket syntax and value-side variables keep project-specific span behavior explicit.",
          samples: [
            {
              key: "bracket",
              node: <ColumnSpanBlock className="column-span:[all]" label="explicit full span" />,
            },
            {
              key: "variable",
              node: <ColumnSpanBlock className="column-span:$span" label="variable span" variables={{ "--span": "all" } as CSSProperties} />,
            },
          ],
        },
        {
          note: "Cascade keywords inherit, reset, or roll back column-span with the same explicit prefix.",
          samples: [
            {
              key: "inherit",
              node: <ColumnSpanBlock className="column-span:inherit" label="inherit span" />,
            },
            {
              key: "initial",
              node: <ColumnSpanBlock className="column-span:initial" label="initial span" />,
            },
            {
              key: "revert",
              node: <ColumnSpanBlock className="column-span:revert" label="revert span" />,
            },
            {
              key: "revert-layer",
              node: <ColumnSpanBlock className="column-span:revert-layer" label="revert layer" />,
            },
            {
              key: "unset",
              node: <ColumnSpanBlock className="column-span:unset" label="unset span" />,
            },
          ],
        },
      ])}
    >
      <DemoSection label="column-span:all" note="A heading can interrupt the full column set before prose continues below it.">
        <ColumnSpanBlock className="column-span:all" label="spans all columns" />
      </DemoSection>
    </PublishingCanvas>
  );
}

export function PagePublishingDemo() {
  return (
    <PublishingCanvas title="page" intro="Assigns an element to a named page type in paged media and print output.">
      <DemoSection label="page:auto" note="Follows the surrounding paged-media context; the screen fallback remains an ordinary article.">
        <PageFallback className="page:auto" label="default page intent">
          <strong>auto page</strong>
          <span>Authored intent: use the default @page rule when a formatter paginates this article.</span>
        </PageFallback>
      </DemoSection>
      <DemoSection label="page:invoice" note="Targets an @page invoice rule in generated documents; no invoice sheet is simulated on screen.">
        <PageFallback className="page:invoice" label="invoice page intent">
          <strong>named page</strong>
          <span>Authored intent: select invoice margins and headers in compatible paged output.</span>
        </PageFallback>
      </DemoSection>
      <DemoSection label="page:appendix" note="Targets an appendix page template in paged output; the browser still shows normal document flow.">
        <PageFallback className="page:appendix" label="appendix page intent">
          <strong>named page</strong>
          <span>Authored intent: switch to the appendix @page rule when pagination is available.</span>
        </PageFallback>
      </DemoSection>
      <BrowserGatedNote>Browser-gated paged-media behavior: these examples apply the real page:* classes to ordinary articles. Named @page selection appears only in paged or print output, so the screen fallbacks intentionally keep the same layout.</BrowserGatedNote>
    </PublishingCanvas>
  );
}

export function OrphansDemo() {
  return (
    <PublishingCanvas title="orphans" intro="Sets the minimum number of lines that must remain before a page or column break.">
      <DemoSection label="orphans:2" note="Keeps at least two lines before the break when possible.">
        <FragmentationFallback className="orphans:2" title="Two-line orphan constraint" detail="A fragmenting formatter should keep at least two lines before a break when possible." />
      </DemoSection>
      <DemoSection label="orphans:3" note="Requires a stronger keep before the fragment break.">
        <FragmentationFallback className="orphans:3" title="Three-line orphan constraint" detail="A fragmenting formatter should keep at least three lines before a break when possible." />
      </DemoSection>
      <BrowserGatedNote>Fragmentation-only behavior: the real orphans classes are applied to prose, but this continuous screen preview does not force a page or column break. Verify the line constraint in print preview, multicol fragmentation, or a paged-media formatter.</BrowserGatedNote>
    </PublishingCanvas>
  );
}

export function WidowsDemo() {
  return (
    <PublishingCanvas title="widows" intro="Sets the minimum number of lines that must remain after a page or column break.">
      <DemoSection label="widows:2" note="Keeps at least two lines after the break when possible.">
        <FragmentationFallback className="widows:2" title="Two-line widow constraint" detail="A fragmenting formatter should start the next fragment with at least two lines when possible." />
      </DemoSection>
      <DemoSection label="widows:3" note="Requires a stronger keep after the fragment break.">
        <FragmentationFallback className="widows:3" title="Three-line widow constraint" detail="A fragmenting formatter should start the next fragment with at least three lines when possible." />
      </DemoSection>
      <BrowserGatedNote>Fragmentation-only behavior: the real widows classes are applied to prose, but this continuous screen preview does not force a page or column break. Verify the line constraint in print preview, multicol fragmentation, or a paged-media formatter.</BrowserGatedNote>
    </PublishingCanvas>
  );
}

export function BoxDecorationBreakPublishingDemo() {
  return (
    <PublishingCanvas
      title="box-decoration-break"
      intro="Controls how borders/backgrounds render when an inline box wraps lines."
      examplesNote="Core box-decoration-break examples: fragment painting keywords and cascade keywords."
      exampleGroups={publishingExampleGroups("box-decoration-break", [
        {
          note: "slice paints one continuous decoration across wrapped fragments; clone paints each fragment independently.",
          samples: [
            {
              key: "slice",
              node: <BoxDecorationInlineSample className="box-decoration-break:slice">this highlighted phrase wraps onto two lines</BoxDecorationInlineSample>,
            },
            {
              key: "clone",
              node: <BoxDecorationInlineSample className="box-decoration-break:clone">this highlighted phrase wraps onto two lines</BoxDecorationInlineSample>,
            },
          ],
        },
        {
          note: "Cascade keywords inherit, reset, or roll back fragment decoration behavior with the same explicit prefix.",
          samples: [
            {
              key: "inherit",
              node: <BoxDecorationInlineSample className="box-decoration-break:inherit">inherits decoration break behavior</BoxDecorationInlineSample>,
            },
            {
              key: "initial",
              node: <BoxDecorationInlineSample className="box-decoration-break:initial">uses the initial decoration break behavior</BoxDecorationInlineSample>,
            },
            {
              key: "revert",
              node: <BoxDecorationInlineSample className="box-decoration-break:revert">reverts decoration break behavior</BoxDecorationInlineSample>,
            },
            {
              key: "revert-layer",
              node: <BoxDecorationInlineSample className="box-decoration-break:revert-layer">reverts the current cascade layer</BoxDecorationInlineSample>,
            },
            {
              key: "unset",
              node: <BoxDecorationInlineSample className="box-decoration-break:unset">unsets decoration break behavior</BoxDecorationInlineSample>,
            },
          ],
        },
      ])}
    >
      <DemoSection label="box-decoration-break:slice" note="The border and background are sliced across wrapped line fragments.">
        <BoxDecorationInlineSample className="box-decoration-break:slice">this highlighted phrase wraps onto two lines</BoxDecorationInlineSample>
      </DemoSection>
      <DemoSection label="box-decoration-break:clone" note="Each wrapped line fragment gets its own full border/background.">
        <BoxDecorationInlineSample className="box-decoration-break:clone">this highlighted phrase wraps onto two lines</BoxDecorationInlineSample>
      </DemoSection>
    </PublishingCanvas>
  );
}

export function RunningPublishingDemo() {
  return (
    <PublishingCanvas title="running" intro="Names an element as the source for a running header or footer in paged media.">
      <DemoSection label="running:none" note="Leaves a heading as normal content rather than capturing it for page furniture.">
        <RunningFallback className="running:none" title="Normal heading" detail="Authored intent: keep this heading in ordinary content instead of capturing it." />
      </DemoSection>
      <DemoSection label="running:chapter" note="Captures this heading as the chapter source for running headers.">
        <RunningFallback className="running:chapter" title="Chapter source" detail="Authored intent: expose this heading as the chapter running source in paged output." />
      </DemoSection>
      <DemoSection label="running:--folio" note="Uses a custom identifier for a footer or folio source.">
        <RunningFallback className="running:--folio" title="Folio source" detail="Authored intent: expose this heading under the custom --folio source name." />
      </DemoSection>
      <BrowserGatedCssNote property="position" value="running(chapter)" effect="live paged-media margin box rendering" />
    </PublishingCanvas>
  );
}

export function BookmarkLevelPublishingDemo() {
  return (
    <PublishingCanvas title="bookmark-level" intro="Creates generated document or PDF bookmarks and chooses their outline depth.">
      <DemoSection label="bookmark-level:none" note="Keeps a heading out of the generated bookmark outline.">
        <BookmarkFallback className="bookmark-level:none" title="Preface heading" detail="Authored intent: do not create a generated bookmark for this heading." />
      </DemoSection>
      <DemoSection label="bookmark-level:1" note="Creates a top-level bookmark.">
        <BookmarkFallback className="bookmark-level:1" title="1. Chapter" detail="Authored intent: generate a level 1 bookmark in a compatible document formatter." />
      </DemoSection>
      <DemoSection label="bookmark-level:2" note="Creates a nested bookmark below the level 1 chapter.">
        <BookmarkFallback className="bookmark-level:2" title="1.1 Section" detail="Authored intent: generate a level 2 bookmark without drawing a fake outline here." />
      </DemoSection>
      <BrowserGatedCssNote property="bookmark-level" value="1" effect="live PDF outline generation" />
    </PublishingCanvas>
  );
}

export function BookmarkLabelPublishingDemo() {
  return (
    <PublishingCanvas title="bookmark-label" intro="Chooses the label text used by a generated document or PDF bookmark.">
      <DemoSection label="bookmark-label:[content(text)]" note="Uses the element's visible text as the bookmark label.">
        <BookmarkFallback className="bookmark-label:[content(text)]" title="Visible title" detail="Authored value: the generated bookmark label comes from content(text)." />
      </DemoSection>
      <DemoSection label="bookmark-label:[attr(title)]" note="Uses an attribute value as the generated bookmark label.">
        <BookmarkFallback className="bookmark-label:[attr(title)]" title="Attribute title" detail="Authored value: the generated bookmark label comes from attr(title)." />
      </DemoSection>
      <DemoSection label="bookmark-label:$label" note="Reads the label value from a CSS variable.">
        <BookmarkFallback className="bookmark-label:$label" title="Template label" detail="Authored value: the generated label reads the --label variable." variables={{ ["--label" as string]: "content(text)" }} />
      </DemoSection>
      <BrowserGatedNote>Generated bookmark labels are not exposed in this screen preview. The real classes remain on semantic headings for compatible PDF or document formatters.</BrowserGatedNote>
      <BrowserGatedCssNote property="bookmark-label" value="content(text)" effect="live PDF outline label generation" />
    </PublishingCanvas>
  );
}

export function BookmarkStatePublishingDemo() {
  return (
    <PublishingCanvas title="bookmark-state" intro="Chooses whether generated document or PDF bookmarks start expanded or collapsed.">
      <DemoSection label="bookmark-state:open" note="Starts a short outline branch expanded for scanning.">
        <BookmarkFallback className="bookmark-state:open" title="Expanded chapter intent" detail="Authored intent: start this generated bookmark branch open." />
      </DemoSection>
      <DemoSection label="bookmark-state:closed" note="Starts a long outline branch collapsed.">
        <BookmarkFallback className="bookmark-state:closed" title="Collapsed appendix intent" detail="Authored intent: start this generated bookmark branch closed." />
      </DemoSection>
      <DemoSection label="bookmark-state:$state" note="Reads the open or closed state from a CSS variable.">
        <BookmarkFallback className="bookmark-state:$state" title="Template state" detail="Authored intent: read the generated outline state from --state." variables={{ ["--state" as string]: "closed" }} />
      </DemoSection>
      <BrowserGatedCssNote property="bookmark-state" value="open" effect="live PDF outline state generation" />
    </PublishingCanvas>
  );
}

export function FootnoteDisplayPublishingDemo() {
  return (
    <PublishingCanvas title="footnote-display" intro="Chooses how footnotes are laid out in the footnote area of paged media.">
      <DemoSection label="footnote-display:block" note="Each footnote starts as its own block.">
        <FootnoteFallback className="footnote-display:block" title="Block note intent" detail="A compatible paged formatter lays each footnote out as its own block." />
      </DemoSection>
      <DemoSection label="footnote-display:inline" note="Short notes can sit on the same line.">
        <FootnoteFallback className="footnote-display:inline" title="Inline note intent" detail="A compatible paged formatter can place short footnotes on the same line." />
      </DemoSection>
      <DemoSection label="footnote-display:compact" note="The formatter may use inline layout when notes fit and block layout when they do not.">
        <FootnoteFallback className="footnote-display:compact" title="Compact note intent" detail="A compatible formatter chooses inline or block footnote layout based on available room." />
      </DemoSection>
      <BrowserGatedCssNote property="footnote-display" value="block" effect="live paged-media footnote layout" />
    </PublishingCanvas>
  );
}

export function FootnotePolicyPublishingDemo() {
  return (
    <PublishingCanvas title="footnote-policy" intro="Controls how footnote calls and footnote content stay together across page breaks.">
      <DemoSection label="footnote-policy:auto" note="Lets the formatter decide how much of the note must stay with the reference.">
        <FootnoteFallback className="footnote-policy:auto" title="Flexible keep intent" detail="A compatible formatter decides how strongly the note stays with its call." />
      </DemoSection>
      <DemoSection label="footnote-policy:line" note="Keeps at least the first footnote line with its reference.">
        <FootnoteFallback className="footnote-policy:line" title="First-line keep intent" detail="A compatible formatter keeps at least the first footnote line with its call." />
      </DemoSection>
      <DemoSection label="footnote-policy:block" note="Tries to keep the whole footnote block with its reference.">
        <FootnoteFallback className="footnote-policy:block" title="Whole-note keep intent" detail="A compatible formatter keeps the full footnote block with its call when possible." />
      </DemoSection>
      <BrowserGatedCssNote property="footnote-policy" value="line" effect="live paged-media footnote keep behavior" />
    </PublishingCanvas>
  );
}
