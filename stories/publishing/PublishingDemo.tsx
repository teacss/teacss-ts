import type { CSSProperties, ReactNode } from "react";
import { DemoSection } from "../_shared/DemoCanvas";
import { LabeledSample } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { StandardGeneratedDemo, type StandardGeneratedExampleGroup, type StandardGeneratedExampleGroupInput, standardGeneratedReferenceRow } from "../_shared/StandardGeneratedSections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 10 } as const;
const box = { background: "#0f766e", color: "#fff", padding: "6px 10px" } as const;
const articleText = "TeaCSS documents long-form layouts with stable, explicit utilities so generated articles, manuals, and paged output stay predictable across templates.";
const publishingTable = tables.publishing as GeneratedVocabTable;
const articleCardStyle: CSSProperties = {
  breakInside: "avoid",
  margin: "0 0 8px",
  padding: "6px 7px",
  border: "1px solid color-mix(in oklab, currentColor 12%, transparent)",
  borderRadius: 4,
  background: "color-mix(in oklab, currentColor 5%, transparent)",
};
const articleKickerStyle: CSSProperties = {
  display: "block",
  marginBottom: 2,
  color: "#0f766e",
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: 0,
  textTransform: "uppercase",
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
  if (property === "bookmark-label") return value.startsWith("$") ? "Reads the bookmark label recipe from a CSS variable." : "Uses the supplied generated-content recipe as the bookmark label.";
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
  "column-wrap": ["Column overflow direction", "Cascade keywords"],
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

function MultiColumnBlock({ className, children, style }: { className: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <div data-multicol-scroll="" className="min-w:0 max-w:full overflow-x:auto">
        <div className={`${className} box-sizing:border-box w:[340px] max-w:full`} data-multicol-card={className} style={{ ...frame, columnGap: 16, columnRule: "1px solid color-mix(in oklab, currentColor 16%, transparent)", lineHeight: 1.42, ...style }}>
          {children ?? (
            <>
              <p style={articleCardStyle}>
                <strong style={articleKickerStyle}>Lead</strong>
                Main article copy starts here.
              </p>
              <p style={articleCardStyle}>
                <strong style={articleKickerStyle}>Body</strong>
                Supporting paragraphs flow into the next column.
              </p>
              <p style={articleCardStyle}>
                <strong style={articleKickerStyle}>Aside</strong>
                Short blocks make the column count visible.
              </p>
              <p style={articleCardStyle}>
                <strong style={articleKickerStyle}>End</strong>
                The final block shows where the flow lands.
              </p>
            </>
          )}
        </div>
      </div>
    </LabeledSample>
  );
}

function ColumnFillBlock({ className, label, style }: { className: string; label: string; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <div className={className} style={{ ...frame, width: 300, minHeight: 132, columnCount: 3, columnGap: 12, lineHeight: 1.35, ...style }}>
        <strong style={{ display: "block", marginBottom: 6 }}>{label}</strong>
        alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu
      </div>
    </LabeledSample>
  );
}

function ColumnSpanBlock({ className, label, style }: { className: string; label: string; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <div className="columns:3" style={{ ...frame, width: 340, columnGap: 14, lineHeight: 1.35 }}>
        <h3 className={className} style={{ ...box, margin: "0 0 8px", ...style }}>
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
      <div style={{ ...frame, width: 180 }}>
        <span className={className} style={{ ...box, lineHeight: 2.2 }}>
          {children}
        </span>
      </div>
    </LabeledSample>
  );
}

function PageSheet({ className, label, children, style }: { className: string; label: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <section data-page-sheet={className} className={className} style={{ ...frame, width: 188, minHeight: 214, padding: 12, background: "#fff", color: "#111827", boxShadow: "0 0 0 1px rgb(17 24 39 / 0.12), 0 12px 30px rgb(15 23 42 / 0.12)", ...style }}>
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #d1d5db", paddingBottom: 6, marginBottom: 10, fontSize: 11, textTransform: "uppercase" }}>
          <span>{label}</span>
          <span>@page</span>
        </div>
        <div style={{ display: "grid", gap: 8, fontSize: 12, lineHeight: 1.35 }}>
          {children}
          <div style={{ display: "flex", justifyContent: "space-between", border: "1px solid #bae6fd", background: "#f0f9ff", color: "#075985", padding: "5px 6px", fontSize: 11 }}>
            <span>header</span>
            <span>page furniture</span>
          </div>
          <div style={{ height: 54, border: "1px dashed #9ca3af", background: "repeating-linear-gradient(0deg, #f3f4f6 0 5px, #fff 5px 10px)" }} />
        </div>
      </section>
    </LabeledSample>
  );
}

function LineKeepBlock({ className, title, detail, beforeLines, afterLines }: { className: string; title: string; detail: string; beforeLines: number; afterLines: number }) {
  const keepSide = className.startsWith("orphans") ? "before" : "after";
  return (
    <LabeledSample label={className}>
      <section data-line-keep-card={className} data-line-keep-side={keepSide} style={{ ...frame, width: 360, display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 8, alignItems: "stretch" }}>
        <div data-line-panel="before" style={{ border: keepSide === "before" ? "2px solid #14b8a6" : "1px solid color-mix(in oklab, currentColor 12%, transparent)", padding: 8, minHeight: 120 }}>
          <strong style={{ fontSize: 12 }}>{title}</strong>
          <div style={{ display: "grid", gap: 4, marginTop: 8 }}>
            {Array.from({ length: beforeLines }, (_, index) => (
              <span key={index} style={{ height: 7, background: "color-mix(in oklab, #0f766e 55%, transparent)" }} />
            ))}
          </div>
        </div>
        <div data-fragment-break="" style={{ display: "grid", placeItems: "center", borderInline: "1px dashed #94a3b8", padding: "0 4px", color: "#64748b", fontSize: 11, writingMode: "vertical-rl" }}>
          fragment break
        </div>
        <div data-line-panel="after" style={{ border: keepSide === "after" ? "2px solid #14b8a6" : "1px dashed color-mix(in oklab, currentColor 18%, transparent)", padding: 8, minHeight: 120 }}>
          <p className={className} style={{ margin: 0, fontSize: 12, lineHeight: 1.4 }}>
            {detail}
          </p>
          <div style={{ display: "grid", gap: 4, marginTop: 8 }}>
            {Array.from({ length: afterLines }, (_, index) => (
              <span key={index} style={{ height: 7, background: "color-mix(in oklab, currentColor 16%, transparent)" }} />
            ))}
          </div>
        </div>
      </section>
    </LabeledSample>
  );
}

function PagedMediaCard({ className, title, detail, style }: { className: string; title: string; detail: ReactNode; style?: CSSProperties }) {
  return (
    <LabeledSample label={className}>
      <section data-publishing-card={className} data-example-mode="paged-output-diagram" className={className} style={{ ...frame, margin: 0, width: 224, minHeight: 132, display: "grid", gap: 8, alignContent: "start", background: "#fff", color: "#111827", ...style }}>
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #d1d5db", paddingBottom: 5, color: "#475569", fontSize: 11 }}>
          <span>content source</span>
          <span>page furniture</span>
        </div>
        <strong>{title}</strong>
        <span style={{ fontSize: 12, lineHeight: 1.35 }}>{detail}</span>
        <div style={{ display: "grid", gap: 4 }}>
          <span style={{ height: 6, background: "#ccfbf1" }} />
          <span style={{ height: 6, width: "78%", background: "#ccfbf1" }} />
          <span style={{ height: 6, width: "58%", background: "#ccfbf1" }} />
        </div>
      </section>
    </LabeledSample>
  );
}

function BookmarkCard({ className, title, detail, level = 1, style }: { className: string; title: string; detail: ReactNode; level?: number; style?: CSSProperties }) {
  const indent = level > 0 ? (level - 1) * 16 : 0;
  return (
    <LabeledSample label={className}>
      <section data-bookmark-card={className} data-outline-level={String(level)} className={className} style={{ ...frame, width: 250, display: "grid", gap: 8, background: "#fff", color: "#111827", ...style }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#475569", fontSize: 11 }}>
          <span>PDF outline</span>
          <span>generated label</span>
        </div>
        <div style={{ display: "grid", gap: 6, border: "1px solid #dbeafe", background: "#eff6ff", padding: 8 }}>
          <span style={{ marginLeft: indent, padding: "5px 7px", borderLeft: level > 0 ? "3px solid #0f766e" : "3px solid #94a3b8", background: "#fff", fontWeight: 700 }}>{title}</span>
          <span style={{ marginLeft: indent + 10, color: "#475569", fontSize: 12 }}>{detail}</span>
        </div>
      </section>
    </LabeledSample>
  );
}

function FootnoteCard({ className, title, detail, area }: { className: string; title: string; detail: ReactNode; area: "display" | "policy" }) {
  return (
    <LabeledSample label={className}>
      <section data-footnote-card={className} data-footnote-area={area} className={className} style={{ ...frame, width: 260, display: "grid", gap: 8, background: "#fff", color: "#111827" }}>
        <div style={{ border: "1px solid #d1d5db", padding: 8, fontSize: 12, lineHeight: 1.35 }}>
          Body copy with a footnote call<sup style={{ color: "#0f766e", fontWeight: 700 }}>1</sup> in the paragraph.
        </div>
        <div style={{ borderTop: "2px solid #0f766e", paddingTop: 7, display: "grid", gap: 5, fontSize: 12 }}>
          <strong>{title}</strong>
          <span>{detail}</span>
        </div>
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
              node: <MultiColumnBlock className="column-count:$cols" style={{ "--cols": "3" } as CSSProperties} />,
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
              node: <MultiColumnBlock className="column-width:auto column-count:3" style={{ width: 340 }} />,
            },
          ],
        },
        {
          note: "Generated examples cover a bare pixel number and the theme container scale.",
          samples: [
            {
              key: "number",
              node: (
                <MultiColumnBlock className="column-width:12" style={{ width: 180, columnGap: 8, fontSize: 10, lineHeight: 1.25 }}>
                  a b c d e f g h i j k l
                </MultiColumnBlock>
              ),
            },
            {
              key: "container",
              node: <MultiColumnBlock className="column-width:1c" style={{ width: 340 }} />,
            },
          ],
        },
        {
          note: "Bracket syntax and value-side variables cover exact measures outside the generated list.",
          samples: [
            {
              key: "bracket",
              node: (
                <MultiColumnBlock className="column-width:[20ch]" style={{ width: 360 }}>
                  <strong>preferred measure</strong> {articleText}
                </MultiColumnBlock>
              ),
            },
            {
              key: "variable",
              node: <MultiColumnBlock className="column-width:$measure" style={{ "--measure": "18ch", width: 360 } as CSSProperties} />,
            },
          ],
        },
        {
          note: "Cascade keywords inherit, reset, or roll back the preferred column width with the same explicit prefix.",
          samples: [
            {
              key: "inherit",
              node: <MultiColumnBlock className="column-width:inherit" style={{ width: 340 }} />,
            },
            {
              key: "initial",
              node: <MultiColumnBlock className="column-width:initial" style={{ width: 340 }} />,
            },
            {
              key: "revert",
              node: <MultiColumnBlock className="column-width:revert" style={{ width: 340 }} />,
            },
            {
              key: "revert-layer",
              node: <MultiColumnBlock className="column-width:revert-layer" style={{ width: 340 }} />,
            },
            {
              key: "unset",
              node: <MultiColumnBlock className="column-width:unset" style={{ width: 340 }} />,
            },
          ],
        },
      ])}
    >
      <DemoSection label="column-width:12" note="Creates narrow columns when the container has room.">
        <MultiColumnBlock className="column-width:12" style={{ width: 300 }} />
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
          samples: [{ key: "auto", node: <MultiColumnBlock className="column-height:auto column-count:3" style={{ height: 150 }} /> }],
        },
        {
          note: "Generated examples cover a bare pixel number and the theme container scale.",
          samples: [
            { key: "number", node: <MultiColumnBlock className="column-height:12 column-count:3" style={{ height: 150 }} /> },
            { key: "container", node: <MultiColumnBlock className="column-height:1c column-count:3" style={{ height: 180 }} /> },
          ],
        },
        {
          note: "Bracket syntax and value-side variables cover exact row heights outside the generated list.",
          samples: [
            { key: "bracket", node: <MultiColumnBlock className="column-height:[20ch] column-count:3" style={{ height: 180 }} /> },
            { key: "variable", node: <MultiColumnBlock className="column-height:$height column-count:3" style={{ "--height": "18ch", height: 180 } as CSSProperties} /> },
          ],
        },
        {
          note: "Cascade keywords keep the column-height property explicit while resetting or inheriting row sizing.",
          samples: [
            { key: "inherit", node: <MultiColumnBlock className="column-height:inherit column-count:3" style={{ height: 150 }} /> },
            { key: "initial", node: <MultiColumnBlock className="column-height:initial column-count:3" style={{ height: 150 }} /> },
            { key: "revert", node: <MultiColumnBlock className="column-height:revert column-count:3" style={{ height: 150 }} /> },
            { key: "revert-layer", node: <MultiColumnBlock className="column-height:revert-layer column-count:3" style={{ height: 150 }} /> },
            { key: "unset", node: <MultiColumnBlock className="column-height:unset column-count:3" style={{ height: 150 }} /> },
          ],
        },
      ])}
    >
      <DemoSection label="column-height:12" note="Keeps each wrapped column row at a compact, explicit block height.">
        <MultiColumnBlock className="column-height:12 column-count:3" style={{ height: 150 }} />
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
          samples: [{ key: "auto", node: <MultiColumnBlock className="column-wrap:auto column-height:12 column-count:3" style={{ height: 150 }} /> }],
        },
        {
          note: "nowrap keeps overflow columns in the inline direction; wrap creates new rows in the block direction.",
          samples: [
            { key: "nowrap", node: <MultiColumnBlock className="column-wrap:nowrap column-height:12 column-count:3" style={{ height: 150 }} /> },
            { key: "wrap", node: <MultiColumnBlock className="column-wrap:wrap column-height:12 column-count:3" style={{ height: 150 }} /> },
            { key: "variable", node: <MultiColumnBlock className="column-wrap:$wrap column-height:12 column-count:3" style={{ "--wrap": "wrap", height: 150 } as CSSProperties} /> },
          ],
        },
        {
          note: "Cascade keywords keep the overflow direction explicit while restoring inherited or initial behavior.",
          samples: [
            { key: "inherit", node: <MultiColumnBlock className="column-wrap:inherit column-height:12 column-count:3" style={{ height: 150 }} /> },
            { key: "initial", node: <MultiColumnBlock className="column-wrap:initial column-height:12 column-count:3" style={{ height: 150 }} /> },
            { key: "revert", node: <MultiColumnBlock className="column-wrap:revert column-height:12 column-count:3" style={{ height: 150 }} /> },
            { key: "revert-layer", node: <MultiColumnBlock className="column-wrap:revert-layer column-height:12 column-count:3" style={{ height: 150 }} /> },
            { key: "unset", node: <MultiColumnBlock className="column-wrap:unset column-height:12 column-count:3" style={{ height: 150 }} /> },
          ],
        },
      ])}
    >
      <DemoSection label="column-wrap:wrap" note="Moves overflow columns into a new block-direction row when the current row is full.">
        <MultiColumnBlock className="column-wrap:wrap column-height:12 column-count:3" style={{ height: 150 }} />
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
              node: <ColumnFillBlock className="column-fill:balance-all" label="balanced all fragments" />,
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
              node: <ColumnFillBlock className="column-fill:$fill" label="variable fill" style={{ "--fill": "balance" } as CSSProperties} />,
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
              node: <ColumnSpanBlock className="column-span:$span" label="variable span" style={{ "--span": "all" } as CSSProperties} />,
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
      <DemoSection label="page:auto" note="Follows the surrounding paged-media context.">
        <PageSheet className="page:auto" label="default">
          <strong>auto page</strong>
          <span>Uses the default @page rule.</span>
        </PageSheet>
      </DemoSection>
      <DemoSection label="page:invoice" note="Targets an @page invoice rule for generated documents.">
        <PageSheet className="page:invoice" label="invoice">
          <strong>named page</strong>
          <span>Uses invoice margins and headers.</span>
        </PageSheet>
      </DemoSection>
      <DemoSection label="page:appendix" note="Targets a separate appendix page template.">
        <PageSheet className="page:appendix" label="appendix">
          <strong>named page</strong>
          <span>Switches to appendix page furniture.</span>
        </PageSheet>
      </DemoSection>
    </PublishingCanvas>
  );
}

export function OrphansDemo() {
  return (
    <PublishingCanvas title="orphans" intro="Sets the minimum number of lines that must remain before a page or column break.">
      <DemoSection label="orphans:2" note="Keeps at least two lines before the break when possible.">
        <LineKeepBlock className="orphans:2" title="keeps lines before break" detail="The last fragment needs enough lines before it can break." beforeLines={2} afterLines={3} />
      </DemoSection>
      <DemoSection label="orphans:3" note="Requires a stronger keep before the fragment break.">
        <LineKeepBlock className="orphans:3" title="keeps lines before break" detail="Three lines must stay in the earlier fragment." beforeLines={3} afterLines={2} />
      </DemoSection>
    </PublishingCanvas>
  );
}

export function WidowsDemo() {
  return (
    <PublishingCanvas title="widows" intro="Sets the minimum number of lines that must remain after a page or column break.">
      <DemoSection label="widows:2" note="Keeps at least two lines after the break when possible.">
        <LineKeepBlock className="widows:2" title="keeps lines after break" detail="The next fragment starts with enough lines to read." beforeLines={3} afterLines={2} />
      </DemoSection>
      <DemoSection label="widows:3" note="Requires a stronger keep after the fragment break.">
        <LineKeepBlock className="widows:3" title="keeps lines after break" detail="Three lines must start the next fragment." beforeLines={2} afterLines={3} />
      </DemoSection>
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
        <PagedMediaCard className="running:none" title="Normal heading" detail="Not captured for page headers or footers." />
      </DemoSection>
      <DemoSection label="running:chapter" note="Captures this heading as the chapter source for running headers.">
        <PagedMediaCard className="running:chapter" title="Chapter source" detail="running header source" />
      </DemoSection>
      <DemoSection label="running:--folio" note="Uses a custom identifier for a footer or folio source.">
        <PagedMediaCard className="running:--folio" title="Folio source" detail="Custom running footer source." />
      </DemoSection>
      <BrowserGatedCssNote property="position" value="running(chapter)" effect="live paged-media margin box rendering" />
    </PublishingCanvas>
  );
}

export function BookmarkLevelPublishingDemo() {
  return (
    <PublishingCanvas title="bookmark-level" intro="Creates generated document or PDF bookmarks and chooses their outline depth.">
      <DemoSection label="bookmark-level:none" note="Keeps a heading out of the generated bookmark outline.">
        <BookmarkCard className="bookmark-level:none" title="Preface label" detail="Not included in the outline." level={0} />
      </DemoSection>
      <DemoSection label="bookmark-level:1" note="Creates a top-level bookmark.">
        <BookmarkCard className="bookmark-level:1" title="1. Chapter" detail="Top-level PDF bookmark." level={1} />
      </DemoSection>
      <DemoSection label="bookmark-level:2" note="Creates a nested bookmark below the level 1 chapter.">
        <BookmarkCard className="bookmark-level:2" title="1.1 Section" detail="Nested under the chapter bookmark." level={2} />
      </DemoSection>
      <BrowserGatedCssNote property="bookmark-level" value="1" effect="live PDF outline generation" />
    </PublishingCanvas>
  );
}

export function BookmarkLabelPublishingDemo() {
  return (
    <PublishingCanvas title="bookmark-label" intro="Chooses the label text used by a generated document or PDF bookmark.">
      <DemoSection label="bookmark-label:[content(text)]" note="Uses the element's visible text as the bookmark label.">
        <BookmarkCard className="bookmark-label:[content(text)]" title="Visible title" detail="Generated label comes from content(text)." />
      </DemoSection>
      <DemoSection label="bookmark-label:[attr(title)]" note="Uses an attribute value as the generated bookmark label.">
        <BookmarkCard className="bookmark-label:[attr(title)]" title="Attribute title" detail="Generated label comes from attr(title)." />
      </DemoSection>
      <DemoSection label="bookmark-label:$label" note="Reads the label recipe from a CSS variable.">
        <BookmarkCard className="bookmark-label:$label" title="Template label" detail="Generated label comes from a variable recipe." style={{ ["--label" as string]: "content(text)" }} />
      </DemoSection>
      <BrowserGatedCssNote property="bookmark-label" value="content(text)" effect="live PDF outline label generation" />
    </PublishingCanvas>
  );
}

export function BookmarkStatePublishingDemo() {
  return (
    <PublishingCanvas title="bookmark-state" intro="Chooses whether generated document or PDF bookmarks start expanded or collapsed.">
      <DemoSection label="bookmark-state:open" note="Starts a short outline branch expanded for scanning.">
        <BookmarkCard className="bookmark-state:open" title="Expanded chapter" detail="Children are visible in the outline." />
      </DemoSection>
      <DemoSection label="bookmark-state:closed" note="Starts a long outline branch collapsed.">
        <BookmarkCard className="bookmark-state:closed" title="Collapsed appendix" detail="Nested children start hidden." />
      </DemoSection>
      <DemoSection label="bookmark-state:$state" note="Reads the open or closed state from a CSS variable.">
        <BookmarkCard className="bookmark-state:$state" title="Template state" detail="Variable-driven outline state." style={{ ["--state" as string]: "closed" }} />
      </DemoSection>
      <BrowserGatedCssNote property="bookmark-state" value="open" effect="live PDF outline state generation" />
    </PublishingCanvas>
  );
}

export function FootnoteDisplayPublishingDemo() {
  return (
    <PublishingCanvas title="footnote-display" intro="Chooses how footnotes are laid out in the footnote area of paged media.">
      <DemoSection label="footnote-display:block" note="Each footnote starts as its own block.">
        <FootnoteCard className="footnote-display:block" title="Block note" detail="Each footnote starts as its own block in the footnote area." area="display" />
      </DemoSection>
      <DemoSection label="footnote-display:inline" note="Short notes can sit on the same line.">
        <FootnoteCard className="footnote-display:inline" title="Inline note" detail="Short notes can share one line when the formatter has room." area="display" />
      </DemoSection>
      <DemoSection label="footnote-display:compact" note="The formatter may use inline layout when notes fit and block layout when they do not.">
        <FootnoteCard className="footnote-display:compact" title="Compact note" detail="Inline when it fits, block when it needs room." area="display" />
      </DemoSection>
      <BrowserGatedCssNote property="footnote-display" value="block" effect="live paged-media footnote layout" />
    </PublishingCanvas>
  );
}

export function FootnotePolicyPublishingDemo() {
  return (
    <PublishingCanvas title="footnote-policy" intro="Controls how footnote calls and footnote content stay together across page breaks.">
      <DemoSection label="footnote-policy:auto" note="Lets the formatter decide how much of the note must stay with the reference.">
        <FootnoteCard className="footnote-policy:auto" title="Flexible keep" detail="The formatter decides how strongly the note stays with the call." area="policy" />
      </DemoSection>
      <DemoSection label="footnote-policy:line" note="Keeps at least the first footnote line with its reference.">
        <FootnoteCard className="footnote-policy:line" title="First line keep" detail="The first footnote line stays near the reference call." area="policy" />
      </DemoSection>
      <DemoSection label="footnote-policy:block" note="Tries to keep the whole footnote block with its reference.">
        <FootnoteCard className="footnote-policy:block" title="Whole note keep" detail="The full note block stays nearby when possible." area="policy" />
      </DemoSection>
      <BrowserGatedCssNote property="footnote-policy" value="line" effect="live paged-media footnote keep behavior" />
    </PublishingCanvas>
  );
}
