import { type ReactNode, useState } from "react";
// Import the vocab maps from their individual files (not the conditions index) —
// the index re-exports resolvers that pull in core runtime (node:crypto via hash),
// which can't bundle for the browser. These files carry only type-only core imports.
import { DEFAULT_BREAKPOINTS } from "../../packages-presets/preset-standard/src/conditions/breakpoint";
import { DEFAULT_CONTAINERS } from "../../packages-presets/preset-standard/src/conditions/container";
import { DIRECTIONS, MEDIA_FEATURES } from "../../packages-presets/preset-standard/src/conditions/media";
import { PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "../../packages-presets/preset-standard/src/conditions/pseudo";
import { HighlightedCode } from "../_shared/CodeHighlight";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { SYNTAX_TEXT_CLASS_NAMES, SYNTAX_THEME_CLASS_NAME } from "../syntax/syntaxColors";
import { conditionsReferenceSourceHint } from "./ConditionsReference.source";

// A reference for the whole `@` condition axis. Most rows are sourced directly
// from the live vocabulary maps (pseudo / media / direction / supports / breakpoints
// / containers) so the page can't drift; the pattern-based kinds (relations,
// attributes, negation, selector pieces) are shown with representative examples.
// `&` denotes the classed subject. Target conditions can move the declaration's
// styled element to a child, descendant, or sibling to the right of that subject.

const referenceClassName = "d:grid gap:6x max-w:[880px] font-family:sans font-size:[14px] line-height:[1.5]";
const sectionClassName = "d:grid gap:2x";
const sectionHeaderClassName = "d:grid gap:[2px] p-b:[6px] border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const sectionTitleClassName = "m:0 font-size:[14px] font-weight:6x";
const sectionCountClassName = "font-size:[12px] font-weight:4x text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const sectionIntroClassName = "m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const rowsClassName = "d:grid gap:[1px] min-w:0";
const rowClassName = "d:grid grid-columns:[minmax(150px,0.8fr)_minmax(0,1.5fr)] grid-columns:[minmax(0,1fr)]@max-[520px] gap:3x align-items:baseline p-y:[3px] min-w:0";
const tokenClassName = "m:0 justify-self:start max-w:full p-y:[2px] p-x:[7px] bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] text-color:$teacss-accent font-family:mono font-size:[12px] white-space:normal overflow-wrap:anywhere word-break:break-word";
const outputClassName = "m:0 min-w:0 font-family:mono font-size:[12px] line-height:[1.5]";
const outputMetaClassName = "d:flex flex-wrap:wrap align-items:center gap:[5px_8px]";
const effectClassName = "d:inline-flex p-y:[1px] p-x:[6px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] font-family:sans font-size:[10px] font-weight:7x letter-spacing:[0.02em] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const outputValueClassName = "overflow-wrap:anywhere word-break:break-word";
const outputNoteClassName = "d:block font-family:sans font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const introCodeClassName = "font-family:mono";
const introLinkClassName = "text-color:$teacss-accent";
const teachingPanelClassName = `${SYNTAX_THEME_CLASS_NAME} box-sizing:border-box d:grid gap:3x min-w:0 max-w:full p:4x border-width:1 border-style:solid border-color:$syntax-panel-border bg-color:$syntax-panel-background`;
const teachingEyebrowClassName = "m:0 font-family:mono font-size:[10.5px] font-weight:7x letter-spacing:[0.04em] text-color:$syntax-label-color";
const teachingCopyClassName = "m:0 font-size:[12px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_66%,transparent)] font-family:mono@_code";
const anatomyTokenClassName =
  "d:flex flex-wrap:wrap align-items:baseline min-w:0 max-w:full p-y:[10px] p-x:3x border-width:1 border-style:solid border-color:$syntax-section-border bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] font-family:mono font-size:[14px] line-height:[1.7] overflow-wrap:anywhere word-break:break-word";
const anatomyConditionClassName = "d:inline-flex";
const anatomyLegendClassName = "d:grid grid-columns:[repeat(4,minmax(0,1fr))] grid-columns:[repeat(2,minmax(0,1fr))]@max-[620px] grid-columns:[minmax(0,1fr)]@max-[390px] gap:2x";
const anatomyLegendItemClassName = "min-w:0 p-t:2x border-t-width:2 border-t-style:solid border-t-color:[color-mix(in_oklab,var(--teacss-accent,#0f766e)_48%,transparent)]";
const anatomyLegendLabelClassName = "d:block m-b:[2px] font-size:[10.5px] font-weight:7x text-color:$syntax-label-color";
const anatomyLegendValueClassName = "d:block font-family:mono font-size:[11.5px] overflow-wrap:anywhere word-break:break-word";
const resolutionGridClassName = "d:grid grid-columns:[repeat(3,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[620px] gap:2x";
const resolutionCardClassName = "min-w:0 p:2x border-width:1 border-style:solid border-color:$syntax-section-border bg-color:[color-mix(in_oklab,currentColor_2%,transparent)]";
const resolutionLabelClassName = "d:block m-b:[3px] font-size:[10.5px] font-weight:7x text-color:$syntax-label-color";
const resolutionCodeClassName = "font-family:mono font-size:[11.5px] overflow-wrap:anywhere word-break:break-word";
const normalizedSelectorClassName = "m:0 min-w:0 p-y:[9px] p-x:3x border-l-width:3 border-l-style:solid border-l-color:$teacss-accent bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] font-family:mono font-size:[12px] overflow-wrap:anywhere word-break:break-word";
const generatedCssClassName =
  "m:0 max-w:full overflow-x:auto p:3x border-width:1 border-style:solid border-color:$syntax-section-border bg-color:[#2d2a2e] text-color:[#e7e4e8] font-family:mono font-size:[11.5px] line-height:[1.6] white-space:pre text-color:[#A1A1AA]@_.syntax-comment text-color:[#D2A3FF]@_.syntax-string text-color:[#67C7C9]@_.syntax-at-rule text-color:[#C5BDF0]@_.syntax-variable text-color:[#BFA3E6]@_.syntax-selector text-color:[#AFCEF6]@_.syntax-property text-color:[#DFAE5E]@_.syntax-number text-color:[#67C7C9]@_.syntax-function text-color:[#BDBDC2]@_.syntax-punctuation";
const effectGridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap:2x";
const effectCardClassName = "min-w:0 d:grid align-content:start gap:[4px] p:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const effectCardTitleClassName = "m:0 font-size:[11px] font-weight:7x text-color:[color-mix(in_oklab,currentColor_60%,transparent)]";
const effectCardCodeClassName = "font-family:mono font-size:[12px] overflow-wrap:anywhere word-break:break-word";
const effectCardCopyClassName = "m:0 font-size:[11.5px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]";
const targetCompareClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[620px] gap:2x";
const targetCompareCardClassName = "min-w:0 d:grid gap:[6px] p:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const guardrailListClassName = "m:0 p-l:[18px] d:grid gap:[4px] font-size:[11.5px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const relationDemoClassName = "group d:grid gap:3x min-w:0 p:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_2%,transparent)]";
const relationControlsClassName = "d:flex flex-wrap:wrap align-items:center gap:2x";
const relationButtonClassName = "appearance:none min-h:[40px] p-y:2x p-x:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:$color-background text-color:$color-foreground font-family:mono font-size:[12px] cursor:pointer outline-offset:3";
const relationStatusClassName = "font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const relationResultClassName =
  "min-w:0 d:grid gap:1x p:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_14%,transparent)] border-color:$color-foreground@group-data-active bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] bg-color:$color-foreground@group-data-active text-color:$color-background@group-data-active transition:full transition-property:colors";
const relationResultTitleClassName = "m:0 font-size:[13px] font-weight:7x";
const relationResultCopyClassName = "m:0 font-family:mono font-size:[11.5px] overflow-wrap:anywhere word-break:break-word";

type ConditionEffect = "parent" | "prefix" | "pseudo-element" | "suffix" | "target";
type Row = { token: string; out: string; effect: ConditionEffect; note?: string };

const effectLabels: Record<ConditionEffect, string> = {
  parent: "at-rule wrapper",
  prefix: "context prefix",
  "pseudo-element": "pseudo-element",
  suffix: "subject suffix",
  target: "target selector",
};

const entriesToRows = (map: Record<string, string>, token: (k: string) => string, out: (v: string, k: string) => string, effect: ConditionEffect): Row[] => Object.entries(map).map(([k, v]) => ({ token: token(k), out: out(v, k), effect }));

// ── map-sourced rows ────────────────────────────────────────────────────────
const pseudoRows = entriesToRows(
  PSEUDO_CLASSES,
  (k) => `@${k}`,
  (v) => `&${v}`,
  "suffix",
);
const pseudoFnRows = entriesToRows(
  PSEUDO_FUNCTIONS,
  (k) => `@${k}-[…]`,
  (v) => `&${v}(…)`,
  "suffix",
);
const stateRows = entriesToRows(
  STATE_ATTRS,
  (k) => `@${k}`,
  (v) => `&${v}`,
  "suffix",
);
const directionRows = entriesToRows(
  DIRECTIONS,
  (k) => `@${k}`,
  (v) => `${v.trim()} &`,
  "prefix",
);
const mediaRows: Row[] = [
  { token: "@dark", out: ".dark &", effect: "prefix", note: "class-triggered; OS preference via @os-dark" },
  { token: "@light", out: ".light &", effect: "prefix" },
  ...entriesToRows(
    MEDIA_FEATURES,
    (k) => `@${k}`,
    (v) => v,
    "parent",
  ),
];
const breakpointRows: Row[] = [
  ...Object.entries(DEFAULT_BREAKPOINTS).map(([k, v]) => ({ token: `@${k}`, out: `@media (min-width: ${v})`, effect: "parent" as const })),
  ...Object.entries(DEFAULT_BREAKPOINTS).map(([k, v]) => ({ token: `@max-${k}`, out: `@media (max-width: ${v})`, effect: "parent" as const })),
  { token: "@min-[600px]", out: "@media (min-width: 600px)", effect: "parent", note: "arbitrary" },
  { token: "@max-[600px]", out: "@media (max-width: 600px)", effect: "parent", note: "arbitrary" },
];
const containerRows: Row[] = [
  ...Object.entries(DEFAULT_CONTAINERS).map(([k, v]) => ({ token: `@container-${k}`, out: `@container (min-width: ${v})`, effect: "parent" as const })),
  { token: "@container-max-sm", out: "@container (max-width: 24rem)", effect: "parent" },
  { token: "@container-sm/sidebar", out: "@container sidebar (min-width: 24rem)", effect: "parent", note: "named container" },
  { token: "@container-min-[475px]", out: "@container (min-width: 475px)", effect: "parent", note: "arbitrary" },
];

// ── pattern-based rows (representative) ─────────────────────────────────────
const relationRows: Row[] = [
  { token: "@group-hover", out: ".group:hover &", effect: "prefix", note: "any ancestor .group state" },
  { token: "@group-hover/card", out: ".group\\/card:hover &", effect: "prefix", note: "named group" },
  { token: "@group-has-[a]", out: ".group:has(a) &", effect: "prefix" },
  { token: "@group-aria-checked", out: '.group[aria-checked="true"] &', effect: "prefix" },
  { token: "@group-data-active", out: ".group[data-active] &", effect: "prefix" },
  { token: "@peer-checked", out: ".peer:checked ~ &", effect: "prefix", note: "preceding sibling .peer" },
  { token: "@peer-aria-[expanded=true]", out: '.peer[aria-expanded="true"] ~ &', effect: "prefix" },
  { token: "@in-focus", out: ":where(:focus) &", effect: "prefix", note: "marker-less ancestor" },
  { token: "@in-aria-checked", out: ':where([aria-checked="true"]) &', effect: "prefix" },
];
const attributeRows: Row[] = [
  { token: "@aria-checked", out: '&[aria-checked="true"]', effect: "suffix", note: "booleans: busy checked disabled expanded grabbed hidden pressed readonly required selected" },
  { token: "@aria-[expanded=true]", out: '&[aria-expanded="true"]', effect: "suffix", note: "arbitrary" },
  { token: "@data-active", out: "&[data-active]", effect: "suffix", note: "boolean presence (any name)" },
  { token: "@data-[size=large]", out: '&[data-size="large"]', effect: "suffix", note: "arbitrary key=value" },
];
const negationRows: Row[] = [
  { token: "@!disabled", out: "&:not(:disabled)", effect: "suffix", note: "negate a subject suffix" },
  { token: "@!forced-colors", out: "@media not (forced-colors: active)", effect: "parent", note: "negate a query wrapper" },
  { token: "@!supports(display:grid)", out: "@supports not (display:grid)", effect: "parent" },
];
const selectorRows: Row[] = [
  { token: "@.is-active", out: "&.is-active", effect: "suffix", note: "own class / id" },
  { token: "@#main", out: "&#main", effect: "suffix" },
  { token: "@::before", out: "&::before", effect: "pseudo-element", note: "one pseudo-element may appear on a token" },
  { token: "@>li", out: "& > li", effect: "target", note: "child target (the target receives the declaration)" },
  { token: "@_p", out: "& p", effect: "target", note: "descendant" },
  { token: "@+span", out: "& + span", effect: "target", note: "next sibling" },
  { token: "@~span", out: "& ~ span", effect: "target", note: "subsequent sibling" },
  { token: "@>*", out: "& > *", effect: "target", note: "all direct children" },
  { token: "@_*", out: "& *", effect: "target", note: "all descendants" },
  { token: "@[.parent_&]", out: ".parent &", effect: "prefix", note: "explicit & places the classed subject; content before it contributes a prefix; content after it contributes a suffix" },
];
const atRuleRows: Row[] = [
  { token: "@media(min-width:600px)", out: "@media (min-width:600px)", effect: "parent", note: "query passed through verbatim" },
  { token: "@supports(display:grid)", out: "@supports (display:grid)", effect: "parent" },
  { token: "@container(min-width:30rem)", out: "@container (min-width:30rem)", effect: "parent" },
];

const SECTIONS: { title: string; intro: string; rows: Row[] }[] = [
  { title: "Pseudo-classes", intro: "Interaction / form / structural state on the element itself.", rows: pseudoRows },
  { title: "Pseudo-class functions", intro: "Take an arg in [ ] — e.g. @nth-[2n+1].", rows: pseudoFnRows },
  { title: "Element state", intro: "Attribute-presence states.", rows: stateRows },
  { title: "Relations (group / peer / in)", intro: "An ancestor or sibling contributes a context prefix before the classed subject.", rows: relationRows },
  { title: "Attributes (aria / data)", intro: "Attribute selectors on the subject.", rows: attributeRows },
  { title: "Direction", intro: "Ancestor [dir].", rows: directionRows },
  { title: "Media features", intro: "Mode classes add a context prefix; environment features add an @media or @starting-style wrapper.", rows: mediaRows },
  { title: "Responsive breakpoints", intro: "Viewport min/max-width. Bare = viewport (container uses @container-*).", rows: breakpointRows },
  { title: "Container queries", intro: "Size relative to the nearest query container.", rows: containerRows },
  { title: "At-rules", intro: "Functional media, supports, and container queries pass through as parent wrappers.", rows: atRuleRows },
  { title: "Negation (@!)", intro: "Supported subject suffixes become :not(); query wrappers receive not. Prefixes and targets are not inverted.", rows: negationRows },
  { title: "Selector pieces", intro: "Own class/id, pseudo-elements, target combinators, arbitrary selectors.", rows: selectorRows },
];

const WALKTHROUGH_TOKEN = "bg-color:red-500@group-hover@hover@md";
const WALKTHROUGH_CSS = "@media (min-width: 1024px){.group:hover .bg-color\\:red-500\\@group-hover\\@hover\\@md:hover{background-color:var(--color-red-500);}}";
const WALKTHROUGH_DISPLAY_CSS = ["@media (min-width: 1024px) {", "  .group:hover .bg-color\\:red-500\\@group-hover\\@hover\\@md:hover {", "    background-color: var(--color-red-500);", "  }", "}"].join("\n");

const anatomyLegend = [
  { label: "declaration", value: "bg-color:red-500", copy: "The rule matcher receives this body." },
  { label: "context", value: "@group-hover", copy: "Adds an ancestor prefix before the subject." },
  { label: "subject state", value: "@hover", copy: "Adds :hover directly to the subject." },
  { label: "environment", value: "@md", copy: "Wraps the finished rule in a media query." },
] as const;

const resolutionEffects = [
  { title: "Subject suffix", token: "@hover", output: "&:hover", copy: "State on the element carrying the class." },
  { title: "Context prefix", token: "@group-hover", output: ".group:hover &", copy: "Ancestor or sibling context before the subject." },
  { title: "Target", token: "@>li", output: "& > li", copy: "Moves the declaration to a related element." },
  { title: "Pseudo-element", token: "@::before", output: "&::before", copy: "Places one pseudo-element at the right edge." },
  { title: "Parent wrapper", token: "@md", output: "@media (…) { & }", copy: "Wraps the complete selector in an at-rule." },
] as const;

function ConditionAnatomy() {
  return (
    <div className={teachingPanelClassName} data-condition-anatomy="">
      <p className={teachingEyebrowClassName}>1 · split at each depth-0 @</p>
      <code className={anatomyTokenClassName} data-condition-token={WALKTHROUGH_TOKEN}>
        <span className={SYNTAX_TEXT_CLASS_NAMES.property} data-condition-part="property">
          bg-color
        </span>
        <span className={SYNTAX_TEXT_CLASS_NAMES.separator} data-condition-part="separator">
          :
        </span>
        <span className={SYNTAX_TEXT_CLASS_NAMES.value} data-condition-part="value">
          red-500
        </span>
        <span className={anatomyConditionClassName}>
          <span className={SYNTAX_TEXT_CLASS_NAMES.separator} data-condition-part="separator">
            @
          </span>
          <span className={SYNTAX_TEXT_CLASS_NAMES.condition} data-condition-part="condition" data-condition-value="group-hover">
            group-hover
          </span>
        </span>
        <span className={anatomyConditionClassName}>
          <span className={SYNTAX_TEXT_CLASS_NAMES.separator} data-condition-part="separator">
            @
          </span>
          <span className={SYNTAX_TEXT_CLASS_NAMES.condition} data-condition-part="condition" data-condition-value="hover">
            hover
          </span>
        </span>
        <span className={anatomyConditionClassName}>
          <span className={SYNTAX_TEXT_CLASS_NAMES.separator} data-condition-part="separator">
            @
          </span>
          <span className={SYNTAX_TEXT_CLASS_NAMES.condition} data-condition-part="condition" data-condition-value="md">
            md
          </span>
        </span>
      </code>
      <p className={teachingCopyClassName}>
        Parentheses and brackets are literal regions, so separators inside <code>supports(...)</code> or <code>[...]</code> stay inside that condition. A declaration-level <code>!</code>, when present, belongs immediately before the first <code>@</code>.
      </p>
      <div className={anatomyLegendClassName}>
        {anatomyLegend.map((item) => (
          <div key={item.label} className={anatomyLegendItemClassName}>
            <span className={anatomyLegendLabelClassName}>{item.label}</span>
            <code className={anatomyLegendValueClassName}>{item.value}</code>
            <span className={outputNoteClassName}>{item.copy}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConditionResolution() {
  return (
    <div className={teachingPanelClassName}>
      <p className={teachingEyebrowClassName}>2 · resolve into canonical slots</p>
      <div className={resolutionGridClassName}>
        <div className={resolutionCardClassName} data-condition-resolution-role="parent">
          <span className={resolutionLabelClassName}>parent</span>
          <code className={resolutionCodeClassName}>@media (min-width: 1024px)</code>
        </div>
        <div className={resolutionCardClassName} data-condition-resolution-role="prefix">
          <span className={resolutionLabelClassName}>prefix</span>
          <code className={resolutionCodeClassName}>.group:hover </code>
        </div>
        <div className={resolutionCardClassName} data-condition-resolution-role="suffix">
          <span className={resolutionLabelClassName}>suffix</span>
          <code className={resolutionCodeClassName}>:hover</code>
        </div>
      </div>
      <p className={teachingCopyClassName}>The escaped full token remains the classed subject. Cross-role pieces assemble as context prefix → subject → subject suffix → target → pseudo-element, then parent at-rules wrap the result.</p>
      <p className={normalizedSelectorClassName} data-condition-normalized-selector=".group:hover &:hover">
        normalized selector · <code>.group:hover &amp;:hover</code>
      </p>
      <pre className={generatedCssClassName} data-condition-generated-css={WALKTHROUGH_CSS}>
        <code>
          <HighlightedCode code={WALKTHROUGH_DISPLAY_CSS} language="css" />
        </code>
      </pre>
    </div>
  );
}

function ConditionEffectOverview() {
  return (
    <section className={effectGridClassName} aria-label="Condition resolver effects">
      {resolutionEffects.map((effect) => (
        <div key={effect.title} className={effectCardClassName} data-condition-overview-effect={effect.title}>
          <p className={effectCardTitleClassName}>{effect.title}</p>
          <code className={effectCardCodeClassName}>{effect.token}</code>
          <code className={effectCardCodeClassName}>→ {effect.output}</code>
          <p className={effectCardCopyClassName}>{effect.copy}</p>
        </div>
      ))}
    </section>
  );
}

function TargetConditionComparison() {
  return (
    <div className={teachingPanelClassName} data-condition-target-compare="">
      <p className={teachingEyebrowClassName}>target state stays inside the target segment</p>
      <div className={targetCompareClassName}>
        <div className={targetCompareCardClassName}>
          <code className={effectCardCodeClassName}>text-color:red-500@&gt;li:hover</code>
          <code className={effectCardCodeClassName}>&amp; &gt; li:hover</code>
          <p className={effectCardCopyClassName}>The child li owns :hover.</p>
        </div>
        <div className={targetCompareCardClassName}>
          <code className={effectCardCodeClassName}>text-color:red-500@&gt;li@hover</code>
          <code className={effectCardCodeClassName}>&amp;:hover &gt; li</code>
          <p className={effectCardCopyClassName}>The classed subject owns :hover; li is only the target.</p>
        </div>
      </div>
      <ul className={guardrailListClassName}>
        <li>Every condition must match; a chain has AND semantics, not OR.</li>
        <li>Cross-role pieces normalize by slot; conditions in the same slot and nested wrappers keep authored order.</li>
        <li>Negation is defined for subject conditions and query wrappers; context prefixes, targets, pseudo-elements, and @starting are not inverted.</li>
        <li>At most one pseudo-element is allowed per token.</li>
        <li>Unknown conditions emit no CSS.</li>
      </ul>
    </div>
  );
}

function RelationConditionDemo() {
  const [active, setActive] = useState(false);

  return (
    <div className={relationDemoClassName} data-active={active ? "" : undefined} data-condition-relation-state={active ? "active" : "inactive"}>
      <div className={relationControlsClassName}>
        <button type="button" className={relationButtonClassName} data-condition-toggle="" aria-controls="condition-relation-result" aria-pressed={active} onClick={() => setActive((current) => !current)}>
          {active ? "Remove data-active" : "Add data-active"}
        </button>
        <span className={relationStatusClassName} aria-live="polite">
          {active ? "Context matches: .group[data-active]" : "Context does not match yet"}
        </span>
      </div>
      <div id="condition-relation-result" className={relationResultClassName}>
        <p className={relationResultTitleClassName}>Relation target</p>
        <p className={relationResultCopyClassName}>border-color:$color-foreground@group-data-active</p>
        <p className={relationResultCopyClassName}>bg-color:$color-foreground@group-data-active</p>
        <p className={relationResultCopyClassName}>text-color:$color-background@group-data-active</p>
      </div>
    </div>
  );
}

function Section({ title, intro, rows }: { title: string; intro: string; rows: Row[] }) {
  return (
    <section className={sectionClassName}>
      <div className={sectionHeaderClassName}>
        <h4 className={sectionTitleClassName}>
          {title} <span className={sectionCountClassName}>· {rows.length}</span>
        </h4>
        <p className={sectionIntroClassName}>{intro}</p>
      </div>
      <dl className={rowsClassName}>
        {rows.map((r) => (
          <div key={r.token} className={rowClassName}>
            <dt className={tokenClassName}>
              <code>{r.token}</code>
            </dt>
            <dd className={outputClassName}>
              <span className={outputMetaClassName}>
                <span className={effectClassName} data-condition-effect={r.effect}>
                  {effectLabels[r.effect]}
                </span>
                <code className={outputValueClassName}>{r.out}</code>
              </span>
              {r.note ? <span className={outputNoteClassName}>{r.note}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ConditionsReference(): ReactNode {
  const total = SECTIONS.reduce((n, s) => n + s.rows.length, 0);
  const reference = (
    <section className={referenceClassName} data-condition-reference="">
      {SECTIONS.map((s) => (
        <Section key={s.title} {...s} />
      ))}
    </section>
  );

  return (
    <DemoCanvasWithReference
      title="condition"
      intro={
        <>
          Conditions are suffixes on a complete utility. Each depth-0 <code className={introCodeClassName}>@</code> starts one ordered AND condition, contributing to one or more of five roles: subject suffix, context prefix, target, pseudo-element, and at-rule wrapper. <code className={introCodeClassName}>&</code>{" "}
          names the classed subject; target conditions can move the declaration to a related element. Selector conditions follow the matching model in{" "}
          <a href="https://www.w3.org/TR/selectors-4/" target="_blank" rel="noreferrer" className={introLinkClassName}>
            W3C Selectors Level 4
          </a>
          .
        </>
      }
      reference={reference}
      referenceNote={`All named standard conditions plus representative parameterized patterns · ${total} rows across ${SECTIONS.length} groups. Open this index after the parsing walkthrough.`}
      examplesNote="Read one complete utility in four passes: split its condition suffixes, resolve their output slots, compare subject and target state, then try a deterministic relation."
    >
      <DemoSection label={WALKTHROUGH_TOKEN} note="Start with the complete utility. The first depth-0 @ ends the declaration; every later @ adds another condition to the same AND chain.">
        <span hidden data-source={conditionsReferenceSourceHint} />
        <ConditionAnatomy />
        <ConditionResolution />
      </DemoSection>
      <DemoSection label="text-color:teal-700@hover" note="A resolved condition contributes to one or more of five slots. This is the stable mental model behind pseudo states, relations, selector targets, and environment queries.">
        <ConditionEffectOverview />
      </DemoSection>
      <DemoSection label="text-color:red-500@>li:hover" note="A target condition changes which element receives the declaration. Keep target-local state inside the same @ segment.">
        <TargetConditionComparison />
      </DemoSection>
      <DemoSection label="bg-color:$color-foreground@group-data-active" note="Toggle a real data attribute on the .group ancestor. The child styles resolve from a context prefix, so the state is deterministic on keyboard, touch, and narrow screens.">
        <RelationConditionDemo />
      </DemoSection>
    </DemoCanvasWithReference>
  );
}
