// concept/Syntax — the editor token-highlighting design, rendered from the real
// language-service tokenizer output (segments.generated.json, produced by
// scripts/gen-syntax.mjs). Each example is decomposed into its grammatical parts
// and colored by role, matching the TeaCSS VS Code extension's active light/dark palette.
import type { ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import data from "./segments.generated.json";
import { SYNTAX_BACKGROUND_CLASS_NAMES, SYNTAX_TEXT_CLASS_NAMES, SYNTAX_THEME_CLASS_NAME, type SyntaxColorRole } from "./syntaxColors";

type Role = SyntaxColorRole;
type Segment = { text: string; role: Role };
type Token = { text: string; segments: Segment[] };
type Section = { label: string; tokens: Token[] };
type WalkthroughPart = { label: string; value: ReactNode; copy: string };

const LEGEND: { role: Role; label: string; example: string }[] = [
  { role: "property", label: "property", example: "bg-color" },
  { role: "value", label: "value", example: "red-500" },
  { role: "bare", label: "bare utility", example: "mask-g-linear" },
  { role: "condition", label: "condition", example: "hover" },
  { role: "separator", label: "separator", example: ":  @" },
  { role: "combinator", label: "selector mark / combinator", example: ".  #  >  _  +  ~" },
  { role: "important", label: "priority", example: "!" },
  { role: "variable", label: "variable", example: "$brand" },
  { role: "bracket", label: "arbitrary region", example: "[  ]" },
  { role: "group", label: "variant group", example: "{  ;  }" },
];

const rootClassName = `${SYNTAX_THEME_CLASS_NAME} d:grid gap:5x min-w:0 max-w:[980px] font-family:sans text-color:$color-foreground`;
const catalogHeaderClassName = "d:flex flex-wrap:wrap justify-content:space-between align-items:end gap:3x min-w:0";
const catalogIntroClassName = "m:0 max-w:[66ch] font-size:[12.5px] line-height:[1.55] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const catalogStatsClassName = "d:flex flex:none gap:2x m:0";
const catalogStatClassName = "d:grid gap:[1px] min-w:[88px] m:0 p-y:2x p-x:3x border-width:1 border-style:solid border-color:$syntax-panel-border radius:1x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const catalogStatLabelClassName = "font-size:[10px] font-weight:7x letter-spacing:[0.04em] text-transform:uppercase text-color:$syntax-count-color";
const catalogStatValueClassName = "m:0 font-family:mono font-size:[15px] font-weight:7x text-color:$color-foreground";
const legendWrapClassName = "d:grid gap:2x min-w:0";
const legendTitleClassName = "m:0 font-size:[11px] font-weight:7x letter-spacing:[0.04em] text-transform:uppercase text-color:$syntax-label-color";
const legendClassName = "d:grid grid-columns:[repeat(5,minmax(0,1fr))] grid-columns:[repeat(2,minmax(0,1fr))]@max-[700px] grid-columns:[minmax(0,1fr)]@max-[360px] gap:2x min-w:0";
const legendKeyClassName = "d:grid grid-columns:[10px_minmax(0,1fr)] align-items:center gap:2x min-w:0 p:2x border-width:1 border-style:solid border-color:$syntax-section-border radius:1x bg-color:[color-mix(in_oklab,currentColor_2%,transparent)]";
const legendSwatchClassName = "w:[10px] h:[10px] radius:full";
const legendTextClassName = "d:grid gap:[1px] min-w:0";
const legendLabelClassName = "font-size:[10.5px] font-weight:7x text-color:$syntax-label-color";
const legendExampleClassName = "max-w:full overflow-x:auto font-family:mono font-size:[11px] white-space:pre";
const panelClassName = "d:grid gap:6x min-w:0 max-w:full";
const catalogGroupClassName = "d:grid gap:3x min-w:0";
const catalogGroupHeaderClassName = "d:grid gap:[3px] min-w:0 p-b:2x border-b-width:1 border-b-style:solid border-b-color:$syntax-panel-border";
const catalogGroupEyebrowClassName = "m:0 font-family:mono font-size:[10px] font-weight:7x letter-spacing:[0.04em] text-transform:uppercase text-color:$teacss-accent";
const catalogGroupTitleClassName = "m:0 font-size:[14px] font-weight:7x text-color:$color-foreground";
const catalogGroupDescriptionClassName = "m:0 max-w:[70ch] font-size:[12px] line-height:[1.5] text-color:$syntax-count-color";
const catalogGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[640px] gap:2x min-w:0";
const sectionClassName = "box-sizing:border-box d:grid align-content:start gap:2x min-w:0 p:3x border-width:1 border-style:solid border-color:$syntax-section-border radius:2x bg-color:$syntax-panel-background";
const sectionLabelClassName = "m:0 font-family:sans font-size:[12px] font-weight:7x text-color:$syntax-label-color";
const sectionDescriptionClassName = "m:0 font-family:sans font-size:[11.5px] line-height:[1.45] text-color:$syntax-count-color";
const sectionCountClassName = "text-color:$syntax-count-color";
const tokenRowClassName = "d:flex flex-wrap:wrap align-items:start gap:[7px] min-w:0 max-w:full";
const tokenClassName = "box-sizing:border-box d:inline-block max-w:full overflow-x:auto p-y:[3px] p-x:[7px] radius:1x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] font-family:mono font-size:[11.5px] line-height:[1.5] white-space:nowrap";
const walkthroughClassName = `${SYNTAX_THEME_CLASS_NAME} box-sizing:border-box d:grid gap:3x min-w:0 max-w:full p:4x border-width:1 border-style:solid border-color:$syntax-panel-border radius:2x bg-color:$syntax-panel-background`;
const walkthroughHeaderClassName = "d:flex flex-wrap:wrap justify-content:space-between align-items:baseline gap:[4px_12px] min-w:0";
const walkthroughTitleClassName = "m:0 font-size:[12px] font-weight:7x text-color:$syntax-label-color";
const walkthroughFormulaClassName = "font-family:mono font-size:[10.5px] text-color:$syntax-count-color";
const walkthroughTokenClassName =
  "box-sizing:border-box d:block max-w:full overflow-x:auto p-y:[11px] p-x:3x border-width:1 border-style:solid border-color:$syntax-section-border radius:1x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] font-family:mono font-size:[15px] line-height:[1.65] white-space:nowrap";
const walkthroughPartsClassName = "d:grid grid-columns:[repeat(3,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[520px] gap:2x min-w:0";
const walkthroughPartClassName = "d:grid align-content:start gap:[3px] min-w:0 p-t:2x border-t-width:2 border-t-style:solid border-t-color:[color-mix(in_oklab,var(--teacss-accent,#0f766e)_46%,transparent)]";
const walkthroughPartLabelClassName = "font-size:[10px] font-weight:7x letter-spacing:[0.035em] text-transform:uppercase text-color:$syntax-label-color";
const walkthroughPartValueClassName = "d:block max-w:full overflow-x:auto font-family:mono font-size:[11.5px] white-space:nowrap";
const walkthroughPartCopyClassName = "m:0 font-size:[11.5px] line-height:[1.4] text-color:$syntax-count-color";
const w3cLinkClassName = "text-color:$teacss-accent decoration-thickness:1 underline-offset:2";

const SECTION_DESCRIPTIONS: Record<string, string> = {
  "Declarations & values": "The basic property:value shape, including theme values, fractions, and multi-part CSS values.",
  "Arbitrary values  [ ]": "Bracket syntax preserves a one-off CSS value while underscores stand in for spaces.",
  "Important & variables": "A trailing ! raises cascade priority; $ reads a named variable from the configured theme.",
  "Display and explicit-value utilities": "Display utilities and other explicit-value utilities share the same property, separator, and value tokenizer roles.",
  "Pseudo-classes": "Append a named state after @ to apply the declaration only while that pseudo-class matches.",
  "Pseudo-class functions  ( )": "Functional pseudo-classes put their argument in brackets so the full token stays class-safe.",
  "Element state": "Element-state conditions target built-in states such as open and inert.",
  "Pseudo-elements  ::": "Pseudo-element conditions start with @:: and style a generated part such as ::before or ::placeholder.",
  "Own class / id & combinators": "Selector pieces after @ target the subject, a child, descendant, or sibling.",
  "Relations: group / peer / in": "Relationship conditions react to an ancestor, sibling, or containing element state.",
  "Attributes: aria / data": "ARIA and data conditions turn accessible or application state into attribute selectors.",
  "Direction & media / mode": "Direction and environment conditions wrap or qualify the same declaration.",
  "Responsive breakpoints": "Named and arbitrary viewport conditions apply utilities within min/max width ranges.",
  "Container queries": "Container conditions respond to the nearest query container instead of the viewport.",
  "At-rules (pass-through)": "Functional at-rule conditions preserve explicit media, supports, or container queries.",
  "Negation  @!": "Prefix a condition with ! to express the opposite selector or environment query.",
  "Stacked conditions (AND)": "Multiple @ suffixes are an AND chain: every condition must match.",
  "Multiple relations": "Named relations can be chained when more than one surrounding state must match.",
  "Variant groups  { ; }": "Braces group several declarations so one shared condition is written only once.",
};

const CATALOG_GROUPS = [
  {
    id: "declarations",
    title: "Declaration forms",
    description: "Start with the property:value body, then add arbitrary values, priority, variables, or an explicit CSS value.",
    labels: ["Declarations & values", "Arbitrary values  [ ]", "Important & variables", "Display and explicit-value utilities"],
  },
  {
    id: "conditions",
    title: "Condition suffixes",
    description: "Everything after the declaration uses @ suffixes to express subject state, selector relationships, responsive queries, and at-rule wrappers.",
    labels: ["Pseudo-classes", "Pseudo-class functions  ( )", "Element state", "Pseudo-elements  ::", "Own class / id & combinators", "Relations: group / peer / in", "Attributes: aria / data", "Direction & media / mode", "Responsive breakpoints", "Container queries", "At-rules (pass-through)"],
  },
  {
    id: "composition",
    title: "Composition & modifiers",
    description: "Negate a supported condition, require several conditions with AND semantics, or share one condition chain across grouped declarations.",
    labels: ["Negation  @!", "Stacked conditions (AND)", "Multiple relations", "Variant groups  { ; }"],
  },
] as const;

function sectionDescription(label: string) {
  const description = SECTION_DESCRIPTIONS[label];
  if (!description) throw new Error(`Missing syntax section description: ${label}`);
  return description;
}

function ColoredSegments({ segments }: { segments: Segment[] }): ReactNode {
  return (
    <>
      {segments.map((seg, index) => (
        <span className={SYNTAX_TEXT_CLASS_NAMES[seg.role]} key={`${index}-${seg.role}`}>
          {seg.text}
        </span>
      ))}
    </>
  );
}

function Chip({ token, className = tokenClassName }: { token: Token; className?: string }): ReactNode {
  return (
    <code className={className} data-syntax-token={token.text}>
      <ColoredSegments segments={token.segments} />
    </code>
  );
}

function TokenFragment({ segments }: { segments: Segment[] }): ReactNode {
  return (
    <code className={walkthroughPartValueClassName} data-syntax-fragment={segments.map((segment) => segment.text).join("")}>
      <ColoredSegments segments={segments} />
    </code>
  );
}

function tokenByText(sections: Section[], text: string): Token {
  const token = sections.flatMap((section) => section.tokens).find((candidate) => candidate.text === text);
  if (!token) throw new Error(`Missing generated syntax example: ${text}`);
  return token;
}

function SyntaxWalkthrough({ kind, step, title, formula, token, parts }: { kind: string; step: number; title: string; formula: string; token: Token; parts: WalkthroughPart[] }) {
  return (
    <section className={walkthroughClassName} data-syntax-anatomy={kind} aria-labelledby={`syntax-walkthrough-${kind}`}>
      <header className={walkthroughHeaderClassName}>
        <h5 className={walkthroughTitleClassName} id={`syntax-walkthrough-${kind}`}>
          {step} · {title}
        </h5>
        <code className={walkthroughFormulaClassName}>{formula}</code>
      </header>
      <Chip token={token} className={walkthroughTokenClassName} />
      <div className={walkthroughPartsClassName}>
        {parts.map((part) => (
          <div className={walkthroughPartClassName} data-syntax-part={part.label} key={part.label}>
            <span className={walkthroughPartLabelClassName}>{part.label}</span>
            {part.value}
            <p className={walkthroughPartCopyClassName}>{part.copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function groupedCatalogSections(sections: Section[]) {
  const sectionByLabel = new Map<string, Section>();
  for (const section of sections) {
    if (sectionByLabel.has(section.label)) throw new Error(`Duplicate syntax section: ${section.label}`);
    sectionByLabel.set(section.label, section);
  }

  const groups = CATALOG_GROUPS.map((group) => ({
    ...group,
    sections: group.labels.map((label) => {
      const section = sectionByLabel.get(label);
      if (!section) throw new Error(`Missing grouped syntax section: ${label}`);
      return section;
    }),
  }));
  const groupedCount = groups.reduce((count, group) => count + group.sections.length, 0);
  if (groupedCount !== sections.length) {
    const groupedLabels = new Set<string>(groups.flatMap((group) => group.labels));
    const ungrouped = sections.filter((section) => !groupedLabels.has(section.label)).map((section) => section.label);
    throw new Error(`Ungrouped syntax sections: ${ungrouped.join(", ")}`);
  }
  return groups;
}

function SyntaxCatalog({ sections, total }: { sections: Section[]; total: number }) {
  const groups = groupedCatalogSections(sections);

  return (
    <div className={rootClassName}>
      <header className={catalogHeaderClassName}>
        <p className={catalogIntroClassName}>Every example below is generated from the language-service tokenizer. Read the three reference families in order, or use the color key to identify one segment in a complete token.</p>
        <dl className={catalogStatsClassName} aria-label="Syntax reference totals">
          <div className={catalogStatClassName}>
            <dt className={catalogStatLabelClassName}>examples</dt>
            <dd className={catalogStatValueClassName}>{total}</dd>
          </div>
          <div className={catalogStatClassName}>
            <dt className={catalogStatLabelClassName}>grammar groups</dt>
            <dd className={catalogStatValueClassName}>{sections.length}</dd>
          </div>
        </dl>
      </header>
      <aside className={legendWrapClassName} aria-label="syntax color legend">
        <p className={legendTitleClassName}>Tokenizer color key</p>
        <div className={legendClassName}>
          {LEGEND.map(({ role, label, example }) => (
            <div className={legendKeyClassName} key={role}>
              <span aria-hidden="true" className={`${legendSwatchClassName} ${SYNTAX_BACKGROUND_CLASS_NAMES[role]}`} />
              <span className={legendTextClassName}>
                <span className={legendLabelClassName}>{label}</span>
                <code className={`${legendExampleClassName} ${SYNTAX_TEXT_CLASS_NAMES[role]}`}>{example}</code>
              </span>
            </div>
          ))}
        </div>
      </aside>
      <div className={panelClassName}>
        {groups.map((group, groupIndex) => {
          const groupTotal = group.sections.reduce((count, section) => count + section.tokens.length, 0);
          return (
            <section className={catalogGroupClassName} data-syntax-reference-group={group.id} aria-labelledby={`syntax-reference-${group.id}`} key={group.id}>
              <header className={catalogGroupHeaderClassName}>
                <p className={catalogGroupEyebrowClassName}>{String(groupIndex + 1).padStart(2, "0")} · reference family</p>
                <h4 className={catalogGroupTitleClassName} id={`syntax-reference-${group.id}`}>
                  {group.title}{" "}
                  <span className={sectionCountClassName}>
                    · {group.sections.length} groups · {groupTotal} examples
                  </span>
                </h4>
                <p className={catalogGroupDescriptionClassName}>{group.description}</p>
              </header>
              <div className={catalogGridClassName}>
                {group.sections.map((section) => (
                  <section className={sectionClassName} data-syntax-section="" key={section.label}>
                    <div>
                      <h5 className={sectionLabelClassName}>
                        {section.label} <span className={sectionCountClassName}>· {section.tokens.length}</span>
                      </h5>
                      <p className={sectionDescriptionClassName} data-syntax-description="">
                        {sectionDescription(section.label)}
                      </p>
                    </div>
                    <div className={tokenRowClassName}>
                      {section.tokens.map((token) => (
                        <Chip token={token} key={token.text} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function SyntaxReference(): ReactNode {
  const sections = data as Section[];
  const total = sections.reduce((n, s) => n + s.tokens.length, 0);
  const declaration = tokenByText(sections, "bg-color:red-500");
  const stacked = tokenByText(sections, "bg-color:red-500@hover@md");
  const group = tokenByText(sections, "{p:4;text-color:red-500}@hover");

  return (
    <DemoCanvasWithReference
      title="syntax"
      intro={
        <>
          TeaCSS utilities use a predictable declaration-shaped grammar. The editor tokenizer separates property, value, importance, conditions, selector pieces, and groups using the same color roles shown below. This model is grounded in the{" "}
          <a href="https://www.w3.org/TR/css-syntax-3/" target="_blank" rel="noreferrer" className={w3cLinkClassName}>
            W3C CSS Syntax specification
          </a>
          .
        </>
      }
      examplesNote="Read the grammar in three layers: form one declaration, append ordered conditions, then share that condition chain across a variant group."
      reference={<SyntaxCatalog sections={sections} total={total} />}
      referenceNote={`All ${total} generated syntax examples, organized into declaration forms, condition suffixes, and composition. Colors come from the real language-service tokenizer.`}
    >
      <DemoSection label={declaration.text} note="Begin with the declaration body. Its property always comes first, followed by one colon and the value that the rule resolves.">
        <SyntaxWalkthrough
          kind="declaration"
          step={1}
          title="Form one declaration"
          formula="property : value"
          token={declaration}
          parts={[
            { label: "property", value: <TokenFragment segments={declaration.segments.slice(0, 1)} />, copy: "Selects the background-color rule." },
            { label: "separator", value: <TokenFragment segments={declaration.segments.slice(1, 2)} />, copy: "Joins the property to its value." },
            { label: "value", value: <TokenFragment segments={declaration.segments.slice(2)} />, copy: "Resolves the red-500 theme color." },
          ]}
        />
      </DemoSection>
      <DemoSection label={stacked.text} note="Append each condition after the complete declaration. The suffixes stay in authored order and combine with AND semantics.">
        <SyntaxWalkthrough
          kind="condition-chain"
          step={2}
          title="Append ordered conditions"
          formula="declaration @ condition @ condition"
          token={stacked}
          parts={[
            { label: "declaration", value: <TokenFragment segments={stacked.segments.slice(0, 3)} />, copy: "The rule matcher receives this complete body." },
            { label: "subject state", value: <TokenFragment segments={stacked.segments.slice(3, 5)} />, copy: "Requires :hover on the classed element." },
            { label: "environment", value: <TokenFragment segments={stacked.segments.slice(5)} />, copy: "Requires the md viewport query too." },
          ]}
        />
      </DemoSection>
      <DemoSection label={group.text} note="Use braces only when several declarations share the same suffix chain. Semicolons separate declarations inside the group.">
        <SyntaxWalkthrough
          kind="variant-group"
          step={3}
          title="Share one condition chain"
          formula="{ declaration ; declaration } @ condition"
          token={group}
          parts={[
            { label: "first declaration", value: <TokenFragment segments={group.segments.slice(0, 4)} />, copy: "The opening brace starts the shared group." },
            { label: "second declaration", value: <TokenFragment segments={group.segments.slice(4, 9)} />, copy: "A semicolon separates it; the closing brace ends the group." },
            { label: "shared condition", value: <TokenFragment segments={group.segments.slice(9)} />, copy: "The suffix applies to every declaration inside." },
          ]}
        />
      </DemoSection>
    </DemoCanvasWithReference>
  );
}
