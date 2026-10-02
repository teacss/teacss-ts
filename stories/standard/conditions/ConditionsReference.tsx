import { HighlightedCode } from "@teacss/storybooks/standard/CodeHighlight";
import { DemoCanvasWithReference } from "@teacss/storybooks/standard/DemoCanvas";
import { type ReactNode, useState } from "react";
// Import static condition data without pulling resolver or core runtime code
// into the browser bundle.
import { DEFAULT_BREAKPOINTS, DEFAULT_CONTAINERS, DIRECTIONS, MEDIA_FEATURES, PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "../../../packages-presets/preset-standard/src/conditions/vocabulary";
import { SYNTAX_TEXT_CLASS_NAMES, SYNTAX_THEME_CLASS_NAME } from "../../concepts/syntax/syntaxColors";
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
const tokenClassName = "m:0 justify-self:start max-w:100% p-y:[2px] p-x:[7px] bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] text-color:$teacss-accent font-family:mono font-size:[12px] white-space:normal overflow-wrap:anywhere";
const outputClassName = "m:0 min-w:0 font-family:mono font-size:[12px] line-height:[1.5]";
const outputMetaClassName = "d:flex flex-wrap:wrap align-items:center gap:[5px_8px]";
const effectClassName = "d:inline-flex p-y:[1px] p-x:[6px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] font-family:sans font-size:[10px] font-weight:7x letter-spacing:[0.02em] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const outputValueClassName = "overflow-wrap:anywhere";
const outputNoteClassName = "d:block font-family:sans font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const introCodeClassName = "font-family:mono";
const introLinkClassName = "text-color:$teacss-accent";
const learningPathClassName = "d:grid gap:0 min-w:0";
const learningStepClassName = "d:grid gap:4x min-w:0 p-y:5x p-t:0@first border-t-width:1 border-t-width:0@first border-t-style:solid border-t-color:[color-mix(in_oklab,currentColor_10%,transparent)]";
const learningHeaderClassName = "d:grid grid-columns:[auto_minmax(0,1fr)] gap:3x align-items:start min-w:0";
const learningNumberClassName =
  "d:inline-flex align-items:center justify-content:center w:[30px] h:[30px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,var(--teacss-accent,#0f766e)_42%,transparent)] bg-color:[color-mix(in_oklab,var(--teacss-accent,#0f766e)_8%,transparent)] text-color:$teacss-accent font-family:mono font-size:[11px] font-weight:7x";
const learningHeaderCopyClassName = "d:grid gap:[3px] min-w:0";
const learningTitleClassName = "m:0 font-size:[14px] font-weight:7x text-color:neutral-950";
const learningNoteClassName = "m:0 max-w:[72ch] font-size:[12.5px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]";
const learningContentClassName = "min-w:0";
const teachingPanelClassName = `${SYNTAX_THEME_CLASS_NAME} box-sizing:border-box d:grid gap:3x min-w:0 max-w:100% p:4x border-width:1 border-style:solid border-color:$syntax-panel-border bg-color:$syntax-panel-background`;
const teachingEyebrowClassName = "m:0 font-family:mono font-size:[10.5px] font-weight:7x letter-spacing:[0.04em] text-color:$syntax-label-color";
const teachingCopyClassName = "m:0 font-size:[12px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_66%,transparent)] font-family:mono@_code";
const anatomyTokenClassName = "d:flex flex-wrap:wrap align-items:baseline min-w:0 max-w:100% p-y:[10px] p-x:3x border-width:1 border-style:solid border-color:$syntax-section-border bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] font-family:mono font-size:[14px] line-height:[1.7] overflow-wrap:anywhere";
const anatomyConditionClassName = "d:inline-flex";
const anatomyLegendClassName = "d:grid grid-columns:[repeat(4,minmax(0,1fr))] grid-columns:[repeat(2,minmax(0,1fr))]@max-[620px] grid-columns:[minmax(0,1fr)]@max-[390px] gap:2x";
const anatomyLegendItemClassName = "min-w:0 p-t:2x border-t-width:2 border-t-style:solid border-t-color:[color-mix(in_oklab,var(--teacss-accent,#0f766e)_48%,transparent)]";
const anatomyLegendLabelClassName = "d:block m-b:[2px] font-size:[10.5px] font-weight:7x text-color:$syntax-label-color";
const anatomyLegendValueClassName = "d:block font-family:mono font-size:[11.5px] overflow-wrap:anywhere";
const resolutionGridClassName = "d:grid grid-columns:[repeat(3,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[620px] gap:2x";
const resolutionCardClassName = "min-w:0 p:2x border-width:1 border-style:solid border-color:$syntax-section-border bg-color:[color-mix(in_oklab,currentColor_2%,transparent)]";
const resolutionLabelClassName = "d:block m-b:[3px] font-size:[10.5px] font-weight:7x text-color:$syntax-label-color";
const resolutionCodeClassName = "font-family:mono font-size:[11.5px] overflow-wrap:anywhere";
const normalizedSelectorClassName = "m:0 min-w:0 p-y:[9px] p-x:3x border-l-width:3 border-l-style:solid border-l-color:$teacss-accent bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] font-family:mono font-size:[12px] overflow-wrap:anywhere";
const generatedCssClassName =
  "m:0 max-w:100% overflow-x:auto p:3x border-width:1 border-style:solid border-color:$syntax-section-border bg-color:[#2d2a2e] text-color:[#e7e4e8] font-family:mono font-size:[11.5px] line-height:[1.6] white-space:pre text-color:[#A1A1AA]@_.syntax-comment text-color:[#D2A3FF]@_.syntax-string text-color:[#67C7C9]@_.syntax-at-rule text-color:[#C5BDF0]@_.syntax-variable text-color:[#BFA3E6]@_.syntax-selector text-color:[#AFCEF6]@_.syntax-property text-color:[#DFAE5E]@_.syntax-number text-color:[#67C7C9]@_.syntax-function text-color:[#BDBDC2]@_.syntax-punctuation";
const familyGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[620px] gap:2x";
const familyCardClassName = "min-w:0 d:grid align-content:start gap:[4px] p:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const familyCardTitleClassName = "m:0 font-size:[12px] font-weight:7x text-color:neutral-950";
const familyCardCodeClassName = "font-family:mono font-size:[12px] overflow-wrap:anywhere";
const familyCardCopyClassName = "m:0 font-size:[11.5px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const familyMappingClassName = "m:0 d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[520px] gap:2x p-y:2x";
const familyMappingItemClassName = "d:grid align-content:start gap:[3px] min-w:0";
const familyMappingLabelClassName = "font-size:[10px] font-weight:7x letter-spacing:[0.04em] text-transform:uppercase text-color:$syntax-label-color";
const familyMappingValueClassName = "m:0 min-w:0";
const familyExamplesClassName = "d:grid gap:3x min-w:0";
const targetCompareClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[620px] gap:2x";
const targetCompareCardClassName = "min-w:0 d:grid align-content:start gap:[6px] p:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const targetCompareTitleClassName = "m:0 font-size:[12px] font-weight:7x text-color:neutral-950";
const guardrailListClassName = "m:0 p-l:[18px] d:grid gap:[4px] font-size:[11.5px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const relationDemoClassName = "d:grid gap:3x min-w:0 p:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_2%,transparent)]";
const relationIntroClassName = "d:grid gap:[3px] min-w:0";
const relationHeadingClassName = "m:0 font-size:[12px] font-weight:7x text-color:neutral-950";
const relationDescriptionClassName = "m:0 max-w:[68ch] font-size:[11.5px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const relationSyntaxClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[520px] gap:2x";
const relationSyntaxItemClassName = "d:grid gap:[3px] min-w:0 p:2x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_10%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const relationControlsClassName = "d:flex flex-wrap:wrap align-items:center gap:2x";
const relationButtonClassName = "appearance:none min-h:[40px] p-y:2x p-x:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:neutral-100 text-color:neutral-950 font-family:mono font-size:[12px] cursor:pointer outline-offset:3";
const relationStatusClassName = "font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";
const relationResultClassName =
  "min-w:0 d:grid gap:1x p:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_14%,transparent)] border-color:neutral-950@group-data-active bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] bg-color:neutral-950@group-data-active text-color:neutral-100@group-data-active transition-property:colors transition-duration:150 transition-timing:ease";
const relationResultTitleClassName = "m:0 font-size:[13px] font-weight:7x";
const relationResultCopyClassName = "m:0 font-family:mono font-size:[11.5px] overflow-wrap:anywhere";

type ConditionEffect = "parent" | "prefix" | "pseudo-element" | "suffix" | "target";
type ConditionFamilyId = "pseudo-class" | "pseudo-element" | "query" | "selector";
type Row = { token: string; out: string; effect: ConditionEffect; note?: string };
type ReferenceSection = { title: string; intro: string; rows: Row[] };
type ReferenceFamily = { id: ConditionFamilyId; title: string; intro: string; sections: ReferenceSection[] };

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
const modeRows: Row[] = [
  { token: "@dark", out: 'html[data-css-appearance="dark"]', effect: "target", note: "html and descendant targets; OS preference via @os-dark" },
  { token: "@light", out: 'html[data-css-appearance="light"]', effect: "target", note: "html and descendant targets; configured aliases also match html" },
];
const mediaRows = entriesToRows(
  MEDIA_FEATURES,
  (k) => `@${k}`,
  (v) => v,
  "parent",
);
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
  { token: "@group-hover", out: "[data-css-group]:hover &", effect: "prefix", note: "any ancestor [data-css-group] state" },
  { token: "@group-hover/card", out: '[data-css-group~="card"]:hover &', effect: "prefix", note: "named group" },
  { token: "@group-has-[a]", out: "[data-css-group]:has(a) &", effect: "prefix" },
  { token: "@group-aria-checked", out: '[data-css-group][aria-checked="true"] &', effect: "prefix" },
  { token: "@group-data-active", out: "[data-css-group][data-active] &", effect: "prefix" },
  { token: "@peer-checked", out: "[data-css-peer]:checked ~ &", effect: "prefix", note: "preceding sibling [data-css-peer]" },
  { token: "@peer-aria-[expanded=true]", out: '[data-css-peer][aria-expanded="true"] ~ &', effect: "prefix" },
  { token: "@in-focus", out: ":where(:focus) &", effect: "prefix", note: "marker-less ancestor" },
  { token: "@in-aria-checked", out: ':where([aria-checked="true"]) &', effect: "prefix" },
];
const attributeRows: Row[] = [
  { token: "@aria-checked", out: '&[aria-checked="true"]', effect: "suffix", note: "booleans: busy checked disabled expanded grabbed hidden pressed readonly required selected" },
  { token: "@aria-[expanded=true]", out: '&[aria-expanded="true"]', effect: "suffix", note: "arbitrary" },
  { token: "@data-active", out: "&[data-active]", effect: "suffix", note: "boolean presence (any name)" },
  { token: "@data-[size=large]", out: '&[data-size="large"]', effect: "suffix", note: "arbitrary key=value" },
];
const languageRows: Row[] = [
  { token: "@lang-zh", out: '&:is(:where(html:root)[lang="zh" i],:where(html:root)[lang="zh" i] *)', effect: "suffix", note: "complete root lang; ignores ASCII case, not local lang" },
  { token: "@lang-zh-CN", out: 'root lang="zh-cn" (ASCII case-insensitive)', effect: "suffix", note: "complete tag; independent of zh and zh-Hans" },
  { token: "@lang-zh-Hans", out: 'root lang="zh-hans" (ASCII case-insensitive)', effect: "suffix", note: "script tags use the same exact comparison" },
  { token: "@lang-en-u-ca-gregory", out: 'root lang="en-u-ca-gregory"', effect: "suffix", note: "extension subtags stay part of the complete identity" },
];
const negationRows: Row[] = [
  { token: "@!disabled", out: "&:not(:disabled)", effect: "suffix", note: "negate a subject suffix" },
  { token: "@!lang-en", out: 'root lang is missing, empty, or not "en"', effect: "suffix", note: "negate the complete root language comparison" },
  { token: "@!forced-colors", out: "@media not (forced-colors: active)", effect: "parent", note: "negate a query wrapper" },
  { token: "@!supports(display:grid)", out: "@supports not (display:grid)", effect: "parent" },
];
const pseudoElementRows: Row[] = [
  { token: "@::before", out: "&::before", effect: "pseudo-element", note: "one pseudo-element may appear on a token" },
  { token: "@::after", out: "&::after", effect: "pseudo-element" },
  { token: "@::marker", out: "&::marker", effect: "pseudo-element" },
  { token: "@::placeholder", out: "&::placeholder", effect: "pseudo-element" },
  { token: "@::selection", out: "&::selection", effect: "pseudo-element" },
  { token: "@::backdrop", out: "&::backdrop", effect: "pseudo-element" },
];
const selfSelectorRows: Row[] = [
  { token: "@.is-active", out: "&.is-active", effect: "suffix", note: "own class / id" },
  { token: "@#main", out: "&#main", effect: "suffix" },
];
const targetSelectorRows: Row[] = [
  { token: "@>li", out: "& > li", effect: "target", note: "child target (the target receives the declaration)" },
  { token: "@_p", out: "& p", effect: "target", note: "descendant" },
  { token: "@+span", out: "& + span", effect: "target", note: "next sibling" },
  { token: "@~span", out: "& ~ span", effect: "target", note: "subsequent sibling" },
  { token: "@>*", out: "& > *", effect: "target", note: "all direct children" },
  { token: "@_*", out: "& *", effect: "target", note: "all descendants" },
];
const arbitrarySelectorRows: Row[] = [{ token: "@[.parent_&]", out: ".parent &", effect: "prefix", note: "explicit & places the classed subject; content before it contributes a prefix; content after it contributes a suffix" }];
const atRuleRows: Row[] = [
  { token: "@media(min-width:600px)", out: "@media (min-width:600px)", effect: "parent", note: "query passed through verbatim" },
  { token: "@supports(display:grid)", out: "@supports (display:grid)", effect: "parent" },
  { token: "@container(min-width:30rem)", out: "@container (min-width:30rem)", effect: "parent" },
];

const REFERENCE_FAMILIES: ReferenceFamily[] = [
  {
    id: "pseudo-class",
    title: "Pseudo-classes",
    intro: "CSS pseudo-class states on the classed subject, including functional structural forms.",
    sections: [
      { title: "Named pseudo-classes", intro: "Interaction, form, and structural state.", rows: pseudoRows },
      { title: "Functional pseudo-classes", intro: "Take an argument in [ ] — for example @nth-[2n+1].", rows: pseudoFnRows },
    ],
  },
  {
    id: "pseudo-element",
    title: "Pseudo-elements",
    intro: "A ::pseudo-element on the final styled element. These entries are representative patterns.",
    sections: [{ title: "Pseudo-elements", intro: "At most one may appear on a complete utility token.", rows: pseudoElementRows }],
  },
  {
    id: "selector",
    title: "Selector conditions",
    intro: "Subject selectors, relationships, root language, modes, directions, targets, and arbitrary selector fragments.",
    sections: [
      { title: "Element state", intro: "Attribute-presence aliases on the subject.", rows: stateRows },
      { title: "Attributes (aria / data)", intro: "Attribute selectors on the subject.", rows: attributeRows },
      { title: "Root language", intro: "@lang-<tag> uses complete BCP 47 tags and compares html:root[lang] exactly, ignoring ASCII case without trimming or parent-language matching.", rows: languageRows },
      { title: "Subject class / id", intro: "A class or id added to the classed subject.", rows: selfSelectorRows },
      { title: "Relations (group / peer / in)", intro: "Ancestor or sibling context before the classed subject.", rows: relationRows },
      { title: "Mode and direction", intro: "Color scheme and configured aliases match html; direction uses ancestor [dir] context. Both are independent of operating-system queries.", rows: [...modeRows, ...directionRows] },
      { title: "Target selectors", intro: "A combinator moves the declaration to a related target.", rows: targetSelectorRows },
      { title: "Arbitrary selectors", intro: "Place the classed subject explicitly with & when it does not belong at the front.", rows: arbitrarySelectorRows },
    ],
  },
  {
    id: "query",
    title: "Query & at-rule conditions",
    intro: "Media, viewport, and container queries plus explicit at-rule wrappers around the generated rule.",
    sections: [
      { title: "Environment and starting styles", intro: "Media queries for the environment, plus the @starting-style wrapper.", rows: mediaRows },
      { title: "Responsive breakpoints", intro: "Viewport min/max-width. Bare = viewport; containers use @container-*.", rows: breakpointRows },
      { title: "Container queries", intro: "Size relative to the nearest query container.", rows: containerRows },
      { title: "Explicit at-rules", intro: "Functional media, supports, and container queries pass through as wrappers.", rows: atRuleRows },
    ],
  },
];

const COMBINING_REFERENCE: ReferenceSection = {
  title: "Negation modifier (@!)",
  intro: "Negation modifies a supported selector or query condition; it is not a separate condition family.",
  rows: negationRows,
};

const WALKTHROUGH_TOKEN = "bg-color:red-500@group-hover@hover@md";
const WALKTHROUGH_CSS = "@media (min-width: 1024px){[data-css-group]:hover .bg-color\\:red-500\\@group-hover\\@hover\\@md:hover{background-color:var(--color-red-500);}}";
const WALKTHROUGH_DISPLAY_CSS = ["@media (min-width: 1024px) {", "  [data-css-group]:hover .bg-color\\:red-500\\@group-hover\\@hover\\@md:hover {", "    background-color: var(--color-red-500);", "  }", "}"].join("\n");
const LANGUAGE_CSS = '.p\\:10\\@lang-zh-CN:is(:where(html:root)[lang="zh-cn" i],:where(html:root)[lang="zh-cn" i] *){padding:calc(var(--spacing) * 10);}';
const LANGUAGE_MARKUP = '<html lang="zh-CN">\n  <body>\n    <p lang="en" class="p:4 p:10@lang-zh-CN">English content</p>\n  </body>\n</html>';

const anatomyLegend = [
  { label: "declaration", value: "bg-color:red-500", copy: "The rule matcher receives this body." },
  { label: "selector condition", value: "@group-hover", copy: "A relation to an ancestor [data-css-group]." },
  { label: "pseudo-class", value: "@hover", copy: "The :hover state on the subject." },
  { label: "query condition", value: "@md", copy: "A viewport query around the rule." },
] as const;

const conditionFamilies = [
  { id: "pseudo-class", title: "Pseudo-classes", token: "@hover", output: "&:hover", copy: "Named and functional states on the classed subject, such as @disabled and @nth-[2n+1]." },
  { id: "pseudo-element", title: "Pseudo-elements", token: "@::before", output: "&::before", copy: "A ::pseudo-element on the final styled element. A token may contain at most one." },
  { id: "selector", title: "Selector conditions", token: "@group-hover", output: "[data-css-group]:hover &", copy: "Subject attributes, relations, root language, modes, directions, targets, and arbitrary selectors." },
  { id: "query", title: "Query & at-rule conditions", token: "@md", output: "@media (…) { & }", copy: "Media, viewport, and container queries plus explicit at-rule wrappers around the rule." },
] as const;

type ConditionLearningStepId = "compile" | "families" | "guardrails" | "selector";

function ConditionLearningStep({ children, id, note, number, title }: { children: ReactNode; id: ConditionLearningStepId; note: ReactNode; number: string; title: string }) {
  const headingId = `condition-learning-${id}`;

  return (
    <article className={learningStepClassName} data-condition-learning-step={id} aria-labelledby={headingId}>
      <header className={learningHeaderClassName}>
        <span className={learningNumberClassName} aria-hidden="true">
          {number}
        </span>
        <div className={learningHeaderCopyClassName}>
          <h3 id={headingId} className={learningTitleClassName}>
            {title}
          </h3>
          <p className={learningNoteClassName}>{note}</p>
        </div>
      </header>
      <div className={learningContentClassName} data-condition-learning-content="">
        {children}
      </div>
    </article>
  );
}

function ConditionAnatomy() {
  return (
    <div className={teachingPanelClassName} data-condition-anatomy="">
      <p className={teachingEyebrowClassName}>parse · split at each depth-0 @</p>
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
      <p className={teachingEyebrowClassName}>generate · assemble CSS roles</p>
      <div className={resolutionGridClassName}>
        <div className={resolutionCardClassName} data-condition-resolution-role="parent">
          <span className={resolutionLabelClassName}>parent</span>
          <code className={resolutionCodeClassName}>@media (min-width: 1024px)</code>
        </div>
        <div className={resolutionCardClassName} data-condition-resolution-role="prefix">
          <span className={resolutionLabelClassName}>prefix</span>
          <code className={resolutionCodeClassName}>[data-css-group]:hover </code>
        </div>
        <div className={resolutionCardClassName} data-condition-resolution-role="suffix">
          <span className={resolutionLabelClassName}>suffix</span>
          <code className={resolutionCodeClassName}>:hover</code>
        </div>
      </div>
      <p className={teachingCopyClassName}>
        The escaped full token remains the classed subject. Prefix, suffix, target, pseudo-element, and parent are generated CSS roles—not condition categories. They assemble as context prefix → subject → subject suffix → target → pseudo-element, then parent at-rules wrap the result.
      </p>
      <p className={normalizedSelectorClassName} data-condition-normalized-selector="[data-css-group]:hover &:hover">
        normalized selector · <code>[data-css-group]:hover &amp;:hover</code>
      </p>
      <pre className={generatedCssClassName} data-condition-generated-css={WALKTHROUGH_CSS}>
        <code>
          <HighlightedCode code={WALKTHROUGH_DISPLAY_CSS} language="css" />
        </code>
      </pre>
    </div>
  );
}

function ConditionFamilyOverview() {
  return (
    <section className={familyGridClassName} aria-label="Condition families">
      {conditionFamilies.map((family) => (
        <div key={family.id} className={familyCardClassName} data-condition-family={family.id}>
          <h5 className={familyCardTitleClassName}>{family.title}</h5>
          <dl className={familyMappingClassName}>
            <div className={familyMappingItemClassName}>
              <dt className={familyMappingLabelClassName}>TeaCSS condition</dt>
              <dd className={familyMappingValueClassName} data-condition-family-input={family.token}>
                <code className={familyCardCodeClassName}>{family.token}</code>
              </dd>
            </div>
            <div className={familyMappingItemClassName}>
              <dt className={familyMappingLabelClassName}>CSS effect</dt>
              <dd className={familyMappingValueClassName} data-condition-family-output={family.output}>
                <code className={familyCardCodeClassName}>{family.output}</code>
              </dd>
            </div>
          </dl>
          <p className={familyCardCopyClassName}>{family.copy}</p>
        </div>
      ))}
    </section>
  );
}

function TargetConditionComparison() {
  return (
    <section className={teachingPanelClassName} data-condition-target-compare="" aria-labelledby="condition-target-comparison-title">
      <h5 id="condition-target-comparison-title" className={teachingEyebrowClassName}>
        Where does :hover apply?
      </h5>
      <div className={targetCompareClassName}>
        <div className={targetCompareCardClassName} data-condition-state-owner="target">
          <h6 className={targetCompareTitleClassName}>Target owns :hover</h6>
          <dl className={familyMappingClassName}>
            <div className={familyMappingItemClassName}>
              <dt className={familyMappingLabelClassName}>TeaCSS utility</dt>
              <dd className={familyMappingValueClassName}>
                <code className={familyCardCodeClassName}>text-color:red-500@&gt;li:hover</code>
              </dd>
            </div>
            <div className={familyMappingItemClassName}>
              <dt className={familyMappingLabelClassName}>CSS selector</dt>
              <dd className={familyMappingValueClassName}>
                <code className={familyCardCodeClassName}>&amp; &gt; li:hover</code>
              </dd>
            </div>
          </dl>
          <p className={familyCardCopyClassName}>The declaration reaches the child only while that li is hovered.</p>
        </div>
        <div className={targetCompareCardClassName} data-condition-state-owner="subject">
          <h6 className={targetCompareTitleClassName}>Subject owns :hover</h6>
          <dl className={familyMappingClassName}>
            <div className={familyMappingItemClassName}>
              <dt className={familyMappingLabelClassName}>TeaCSS utility</dt>
              <dd className={familyMappingValueClassName}>
                <code className={familyCardCodeClassName}>text-color:red-500@&gt;li@hover</code>
              </dd>
            </div>
            <div className={familyMappingItemClassName}>
              <dt className={familyMappingLabelClassName}>CSS selector</dt>
              <dd className={familyMappingValueClassName}>
                <code className={familyCardCodeClassName}>&amp;:hover &gt; li</code>
              </dd>
            </div>
          </dl>
          <p className={familyCardCopyClassName}>The declaration reaches each li while the classed subject is hovered.</p>
        </div>
      </div>
    </section>
  );
}

function ConditionGuardrails() {
  return (
    <div className={teachingPanelClassName}>
      <p className={teachingEyebrowClassName}>composition rules</p>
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

function RootLanguageExample() {
  return (
    <section className={teachingPanelClassName} data-condition-root-language="" aria-labelledby="condition-language-heading">
      <h5 id="condition-language-heading" className={teachingEyebrowClassName}>
        Root language controls the document
      </h5>
      <p className={teachingCopyClassName}>
        <code>@lang-zh-CN</code> uses only <code>html:root[lang]</code>. The paragraph below matches even with its own <code>lang="en"</code>. It does not match <code>@lang-zh</code>, <code>@lang-zh-Hans</code>, or <code>@lang-en</code>. Palette and color scheme selections do not change this source.
      </p>
      <pre className={generatedCssClassName} data-condition-language-markup={LANGUAGE_MARKUP}>
        <code>
          <HighlightedCode code={LANGUAGE_MARKUP} language="html" />
        </code>
      </pre>
      <p className={teachingCopyClassName}>
        Language tags ignore ASCII case: <code>@lang-zh-CN</code>, <code>@lang-zh-cn</code>, and <code>@lang-ZH-CN</code> match the same root language. Matching does not trim or infer relationships: <code>zh</code>, <code>zh-Hans</code>, and <code> zh-CN </code> do not match. <code>@!lang-en</code> also matches missing
        or empty root language. Changing the root attribute updates existing CSS without regeneration or preflight.
      </p>
      <pre className={generatedCssClassName} data-condition-language-css={LANGUAGE_CSS}>
        <code>
          <HighlightedCode code={LANGUAGE_CSS} language="css" />
        </code>
      </pre>
      <ul className={guardrailListClassName}>
        <li>Use complete BCP 47 tags: zh, zh-CN, zh-Hans, es-419, en-u-ca-gregory, x-private, or i-klingon. The lang- prefix remains case-sensitive; underscores, spaces, wildcards, and malformed tags are unmatched.</li>
        <li>Language guards contribute 0,1,0 specificity before existing wrappers; space/divide utilities stay zero. Conditions remain AND; conflicting languages never match.</li>
        <li>cn ignores ASCII language-tag case when comparing conditions and preserves the winning token spelling. Distinct complete tags never merge; order and other condition case remain significant.</li>
        <li>Rename custom breakpoints using the reserved lang- prefix. Applications own translations, dir, and the initial HTML language.</li>
      </ul>
    </section>
  );
}

function RelationConditionDemo() {
  const [active, setActive] = useState(false);

  return (
    <section className={relationDemoClassName} data-css-group="" data-active={active ? "" : undefined} data-condition-relation-state={active ? "active" : "inactive"} aria-labelledby="condition-relation-heading" aria-describedby="condition-relation-description">
      <div className={relationIntroClassName}>
        <h5 id="condition-relation-heading" className={relationHeadingClassName}>
          Ancestor state controls a descendant
        </h5>
        <p id="condition-relation-description" className={relationDescriptionClassName}>
          Toggle <code>data-active</code> on the ancestor group to make the relation condition match.
        </p>
      </div>
      <div className={relationSyntaxClassName}>
        <div className={relationSyntaxItemClassName}>
          <span className={familyMappingLabelClassName}>Condition token</span>
          <code className={familyCardCodeClassName}>@group-data-active</code>
        </div>
        <div className={relationSyntaxItemClassName}>
          <span className={familyMappingLabelClassName}>CSS context</span>
          <code className={familyCardCodeClassName}>[data-css-group][data-active] &amp;</code>
        </div>
      </div>
      <div className={relationControlsClassName}>
        <button type="button" className={relationButtonClassName} data-condition-toggle="" aria-controls="condition-relation-result" aria-describedby="condition-relation-status" aria-pressed={active} onClick={() => setActive((current) => !current)}>
          {active ? "Remove data-active" : "Add data-active"}
        </button>
        <span id="condition-relation-status" className={relationStatusClassName} aria-live="polite">
          {active ? "Context matches: [data-css-group][data-active]" : "Context does not match yet"}
        </span>
      </div>
      <section id="condition-relation-result" className={relationResultClassName} aria-labelledby="condition-relation-result-title">
        <h6 id="condition-relation-result-title" className={relationResultTitleClassName}>
          Relation target
        </h6>
        <p className={relationResultCopyClassName}>border-color:neutral-950@group-data-active</p>
        <p className={relationResultCopyClassName}>bg-color:neutral-950@group-data-active</p>
        <p className={relationResultCopyClassName}>text-color:neutral-100@group-data-active</p>
      </section>
    </section>
  );
}

function Section({ title, intro, rows }: ReferenceSection) {
  return (
    <section className={sectionClassName}>
      <div className={sectionHeaderClassName}>
        <h5 className={sectionTitleClassName}>
          {title} <span className={sectionCountClassName}>· {rows.length}</span>
        </h5>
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

function ReferenceGroup({ title, intro, sections, family, syntax }: { title: string; intro: string; sections: ReferenceSection[]; family?: ConditionFamilyId; syntax?: "combining" }) {
  const total = sections.reduce((count, section) => count + section.rows.length, 0);

  return (
    <section className={sectionClassName} data-condition-reference-family={family} data-condition-reference-syntax={syntax}>
      <div className={sectionHeaderClassName}>
        <h4 className={sectionTitleClassName}>
          {title} <span className={sectionCountClassName}>· {total}</span>
        </h4>
        <p className={sectionIntroClassName}>{intro}</p>
      </div>
      <div className={familyExamplesClassName}>
        {sections.map((section) => (
          <Section key={section.title} {...section} />
        ))}
      </div>
    </section>
  );
}

export function ConditionsReference(): ReactNode {
  const total = REFERENCE_FAMILIES.reduce((familyCount, family) => familyCount + family.sections.reduce((sectionCount, section) => sectionCount + section.rows.length, 0), negationRows.length);
  const reference = (
    <section className={referenceClassName} data-condition-reference="">
      {REFERENCE_FAMILIES.map((family) => (
        <ReferenceGroup key={family.id} family={family.id} title={family.title} intro={family.intro} sections={family.sections} />
      ))}
      <ReferenceGroup syntax="combining" title="Combining conditions" intro="Cross-family syntax that controls how conditions compose; this is not another condition family." sections={[COMBINING_REFERENCE]} />
    </section>
  );

  return (
    <DemoCanvasWithReference
      title="condition"
      intro={
        <>
          Conditions follow a complete utility and belong to four user-facing families: pseudo-classes, pseudo-elements, selector conditions, and query / at-rule conditions. Each depth-0 <code className={introCodeClassName}>@</code> adds one ordered AND condition. <code className={introCodeClassName}>&</code> names the
          classed subject; selector conditions can move the declaration to a related element. They follow the matching model in{" "}
          <a href="https://www.w3.org/TR/selectors-4/" target="_blank" rel="noreferrer" className={introLinkClassName}>
            W3C Selectors Level 4
          </a>
          .
        </>
      }
      reference={reference}
      referenceNote={`All named standard conditions plus representative parameterized patterns · ${total} rows across four condition families, plus combining syntax.`}
      examplesNote="Follow the learning path from the four CSS-facing families to generated CSS, selector ownership, and the rules for composing conditions."
    >
      <div className={learningPathClassName} data-condition-learning-path="">
        <ConditionLearningStep id="families" number="01" title="Choose a condition family" note="Classify a condition by what it means in CSS. Generated roles such as prefix and suffix only explain how the final selector is assembled.">
          <ConditionFamilyOverview />
        </ConditionLearningStep>
        <ConditionLearningStep id="compile" number="02" title="Follow one token into CSS" note={`Read ${WALKTHROUGH_TOKEN} as relation + pseudo-class + viewport query. Each condition must match, so the chain has AND semantics.`}>
          <div className={familyExamplesClassName}>
            <ConditionAnatomy />
            <ConditionResolution />
          </div>
        </ConditionLearningStep>
        <ConditionLearningStep id="selector" number="03" title="Track selector ownership" note="Keep target-local state inside the target segment. A later @ condition returns to the classed subject; relation conditions instead describe ancestor or sibling context.">
          <div className={familyExamplesClassName}>
            <TargetConditionComparison />
            <RelationConditionDemo />
            <RootLanguageExample />
          </div>
        </ConditionLearningStep>
        <ConditionLearningStep id="guardrails" number="04" title="Combining conditions safely" note="Use these boundaries when several conditions share one utility token.">
          <ConditionGuardrails />
        </ConditionLearningStep>
        <span hidden data-source={conditionsReferenceSourceHint} />
      </div>
    </DemoCanvasWithReference>
  );
}
