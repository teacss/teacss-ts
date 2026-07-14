// concept/Syntax — the editor token-highlighting design, rendered from the real
// language-service tokenizer output (segments.generated.json, produced by
// scripts/gen-syntax.mjs). Each example is decomposed into its grammatical parts
// and colored by role, matching the TeaCSS VS Code extension's active light/dark palette.
import type { ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import data from "./segments.generated.json";
import { SYNTAX_BACKGROUND_CLASS_NAMES, SYNTAX_TEXT_CLASS_NAMES, SYNTAX_THEME_CLASS_NAME, type SyntaxColorRole } from "./syntaxColors";

type Role = SyntaxColorRole;
type Token = { text: string; segments: { text: string; role: Role }[] };
type Section = { label: string; tokens: Token[] };

const LEGEND: [Role, string][] = [
  ["property", "property"],
  ["value", "value"],
  ["bare", "bare value"],
  ["condition", "condition"],
  ["separator", ": @ separator"],
  ["combinator", ". # > _ + ~ combinator"],
  ["important", "! important"],
  ["variable", "$ variable"],
  ["bracket", "[ ] _ arbitrary"],
  ["group", "{ } ; group"],
];

const rootClassName = `${SYNTAX_THEME_CLASS_NAME} min-w:0 max-w:[920px] font-family:sans text-color:$color-foreground`;
const catalogIntroClassName = "m-t:0 m-x:0 m-b:3x font-size:[12.5px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]";
const legendClassName = "d:flex flex-wrap:wrap gap:[8px_14px] m-t:0 m-x:0 m-b:3x font-family:mono font-size:[11.5px]";
const legendKeyClassName = "d:flex align-items:center gap:[7px] text-color:[color-mix(in_oklab,currentColor_60%,transparent)]";
const legendSwatchClassName = "w:[11px] h:[11px] flex:none";
const panelClassName = "box-sizing:border-box d:grid gap:1x min-w:0 max-w:full p-t:[2px] p-x:[18px] p-b:[14px] border-width:1 border-style:solid border-color:$syntax-panel-border bg-color:$syntax-panel-background";
const sectionClassName = "d:grid gap:[7px] min-w:0 p-y:[11px] border-t-width:1 border-t-style:solid border-t-color:$syntax-section-border";
const firstSectionClassName = "d:grid gap:[7px] min-w:0 p-y:[11px] border-t-width:0";
const sectionLabelClassName = "m:0 font-family:sans font-size:[12px] font-weight:[650] text-color:$syntax-label-color";
const sectionDescriptionClassName = "m:0 font-family:sans font-size:[11.5px] line-height:[1.45] text-color:$syntax-count-color";
const sectionCountClassName = "text-color:$syntax-count-color";
const tokenRowClassName = "d:flex flex-wrap:wrap gap:[6px_18px] min-w:0 max-w:full overflow-x:auto font-family:mono font-size:[12.5px] line-height:[1.5]";
const tokenClassName = "white-space:nowrap";
const previewClassName = `${SYNTAX_THEME_CLASS_NAME} box-sizing:border-box max-w:full overflow-x:auto border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:$syntax-panel-background p:[14px] font-family:mono font-size:[14px]`;
const w3cLinkClassName = "text-color:$teacss-accent decoration-thickness:1 underline-offset:2";

const SECTION_DESCRIPTIONS: Record<string, string> = {
  "Declarations & values": "The basic property:value shape, including theme values, fractions, and multi-part CSS values.",
  "Arbitrary values  [ ]": "Bracket syntax preserves a one-off CSS value while underscores stand in for spaces.",
  "Important & variables": "A trailing ! raises cascade priority; $ reads a named variable from the configured theme.",
  "Display and bare-value utilities": "Display utilities and bare-value utilities share the same tokenizer roles; a bare utility omits the colon because its single value is part of the utility name.",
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

function sectionDescription(label: string) {
  const description = SECTION_DESCRIPTIONS[label];
  if (!description) throw new Error(`Missing syntax section description: ${label}`);
  return description;
}

function Chip({ token }: { token: Token }): ReactNode {
  return (
    <span className={tokenClassName}>
      {token.segments.map((seg, i) => (
        <span className={SYNTAX_TEXT_CLASS_NAMES[seg.role]} key={i}>
          {seg.text}
        </span>
      ))}
    </span>
  );
}

function tokenByText(sections: Section[], text: string): Token {
  const token = sections.flatMap((section) => section.tokens).find((candidate) => candidate.text === text);
  if (!token) throw new Error(`Missing generated syntax example: ${text}`);
  return token;
}

function TokenPreview({ token }: { token: Token }) {
  return (
    <div className={previewClassName}>
      <Chip token={token} />
    </div>
  );
}

function SyntaxCatalog({ sections, total }: { sections: Section[]; total: number }) {
  return (
    <div className={rootClassName}>
      <p className={catalogIntroClassName}>
        {total} generated examples across {sections.length} grammar groups. Colors come from the same tokenizer and light/dark palettes used by the TeaCSS VS Code extension.
      </p>
      <aside className={legendClassName} aria-label="syntax color legend">
        {LEGEND.map(([role, label]) => (
          <span className={legendKeyClassName} key={role}>
            <span className={`${legendSwatchClassName} ${SYNTAX_BACKGROUND_CLASS_NAMES[role]}`} />
            {label}
          </span>
        ))}
      </aside>
      <div className={panelClassName}>
        {sections.map((section, index) => (
          <section className={index === 0 ? firstSectionClassName : sectionClassName} data-syntax-section="" key={section.label}>
            <div>
              <h3 className={sectionLabelClassName}>
                {section.label} <span className={sectionCountClassName}>· {section.tokens.length}</span>
              </h3>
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
      examplesNote="Read the three forms in order: one declaration, a declaration with an AND condition chain, then several declarations sharing one condition."
      reference={<SyntaxCatalog sections={sections} total={total} />}
      referenceNote={`All ${total} generated syntax examples, grouped by the grammar feature they teach and colored by the real language-service tokenizer.`}
    >
      <DemoSection label={declaration.text} note="The colon separates the property prefix from its value: bg-color maps to background-color, and red-500 selects one theme color token.">
        <TokenPreview token={declaration} />
      </DemoSection>
      <DemoSection label={stacked.text} note="Each @ suffix adds a condition. This utility applies only while hover matches and the viewport is at least the md breakpoint.">
        <TokenPreview token={stacked} />
      </DemoSection>
      <DemoSection label={group.text} note="Braces collect multiple property:value declarations; the trailing @hover condition applies to every declaration inside the group.">
        <TokenPreview token={group} />
      </DemoSection>
    </DemoCanvasWithReference>
  );
}
