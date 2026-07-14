import type { ReactNode } from "react";
// Import the vocab maps from their individual files (not the conditions index) —
// the index re-exports resolvers that pull in core runtime (node:crypto via hash),
// which can't bundle for the browser. These files carry only type-only core imports.
import { DEFAULT_BREAKPOINTS } from "../../packages-presets/preset-standard/src/conditions/breakpoint";
import { DEFAULT_CONTAINERS } from "../../packages-presets/preset-standard/src/conditions/container";
import { DIRECTIONS, MEDIA_FEATURES } from "../../packages-presets/preset-standard/src/conditions/media";
import { PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "../../packages-presets/preset-standard/src/conditions/pseudo";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { conditionsReferenceSourceHint } from "./ConditionsReference.source";

// A reference for the whole `@` condition axis. Most rows are sourced directly
// from the live vocabulary maps (pseudo / media / direction / supports / breakpoints
// / containers) so the page can't drift; the pattern-based kinds (relations,
// attributes, negation, selector pieces) are shown with representative examples.
// `&` denotes the styled element (the classed subject).

const referenceClassName = "d:grid gap:6x max-w:[880px] font-family:sans font-size:[14px] line-height:[1.5]";
const sectionClassName = "d:grid gap:2x";
const sectionHeaderClassName = "d:grid gap:[2px] p-b:[6px] border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const sectionTitleClassName = "m:0 font-size:[14px] font-weight:6x";
const sectionCountClassName = "font-size:[12px] font-weight:4x text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const sectionIntroClassName = "m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const rowsClassName = "d:grid gap:[1px] min-w:0";
const rowClassName = "d:grid grid-columns:[minmax(150px,0.8fr)_minmax(0,1.5fr)] grid-columns:[minmax(0,1fr)]@max-[520px] gap:3x align-items:baseline p-y:[3px] min-w:0";
const tokenClassName = "justify-self:start max-w:full p-y:[2px] p-x:[7px] bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] text-color:teal-700 font-family:mono font-size:[12px] white-space:normal overflow-wrap:anywhere word-break:break-word";
const outputClassName = "min-w:0 font-family:mono font-size:[12px] line-height:[1.5]";
const outputValueClassName = "overflow-wrap:anywhere word-break:break-word";
const outputNoteClassName = "d:block font-family:sans font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_56%,transparent)]";
const introCodeClassName = "font-family:mono";
const introLinkClassName = "text-color:teal-700";
const conditionChipRowClassName = "d:flex flex-wrap:wrap gap:2x";
const conditionChipClassName = "p-y:[3px] p-x:2x bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] text-color:teal-700 font-family:mono font-size:[12px] overflow-wrap:anywhere word-break:break-word";

type Row = { token: string; out: string; note?: string };

const entriesToRows = (map: Record<string, string>, token: (k: string) => string, out: (v: string, k: string) => string): Row[] => Object.entries(map).map(([k, v]) => ({ token: token(k), out: out(v, k) }));

// ── map-sourced rows ────────────────────────────────────────────────────────
const pseudoRows = entriesToRows(
  PSEUDO_CLASSES,
  (k) => `@${k}`,
  (v) => `&${v}`,
);
const pseudoFnRows = entriesToRows(
  PSEUDO_FUNCTIONS,
  (k) => `@${k}-[…]`,
  (v) => `&${v}(…)`,
);
const stateRows = entriesToRows(
  STATE_ATTRS,
  (k) => `@${k}`,
  (v) => `&${v}`,
);
const directionRows = entriesToRows(
  DIRECTIONS,
  (k) => `@${k}`,
  (v) => `${v.trim()} &`,
);
const mediaRows: Row[] = [
  { token: "@dark", out: ".dark &", note: "class-triggered; OS preference via @os-dark" },
  { token: "@light", out: ".light &" },
  ...entriesToRows(
    MEDIA_FEATURES,
    (k) => `@${k}`,
    (v) => v,
  ),
];
const breakpointRows: Row[] = [
  ...Object.entries(DEFAULT_BREAKPOINTS).map(([k, v]) => ({ token: `@${k}`, out: `@media (min-width: ${v})` })),
  ...Object.entries(DEFAULT_BREAKPOINTS).map(([k, v]) => ({ token: `@max-${k}`, out: `@media (max-width: ${v})` })),
  { token: "@min-[600px]", out: "@media (min-width: 600px)", note: "arbitrary" },
  { token: "@max-[600px]", out: "@media (max-width: 600px)", note: "arbitrary" },
];
const containerRows: Row[] = [
  ...Object.entries(DEFAULT_CONTAINERS).map(([k, v]) => ({ token: `@container-${k}`, out: `@container (min-width: ${v})` })),
  { token: "@container-max-sm", out: "@container (max-width: 24rem)" },
  { token: "@container-sm/sidebar", out: "@container sidebar (min-width: 24rem)", note: "named container" },
  { token: "@container-min-[475px]", out: "@container (min-width: 475px)", note: "arbitrary" },
];

// ── pattern-based rows (representative) ─────────────────────────────────────
const relationRows: Row[] = [
  { token: "@group-hover", out: ".group:hover &", note: "any ancestor .group state" },
  { token: "@group-hover/card", out: ".group\\/card:hover &", note: "named group" },
  { token: "@group-has-[a]", out: ".group:has(a) &" },
  { token: "@group-aria-checked", out: '.group[aria-checked="true"] &' },
  { token: "@group-data-active", out: ".group[data-active] &" },
  { token: "@peer-checked", out: ".peer:checked ~ &", note: "preceding sibling .peer" },
  { token: "@peer-aria-[expanded=true]", out: '.peer[aria-expanded="true"] ~ &' },
  { token: "@in-focus", out: ":where(:focus) &", note: "marker-less ancestor" },
  { token: "@in-aria-checked", out: ':where([aria-checked="true"]) &' },
];
const attributeRows: Row[] = [
  { token: "@aria-checked", out: '&[aria-checked="true"]', note: "booleans: busy checked disabled expanded grabbed hidden pressed readonly required selected" },
  { token: "@aria-[expanded=true]", out: '&[aria-expanded="true"]', note: "arbitrary" },
  { token: "@data-active", out: "&[data-active]", note: "boolean presence (any name)" },
  { token: "@data-[size=large]", out: '&[data-size="large"]', note: "arbitrary key=value" },
];
const negationRows: Row[] = [
  { token: "@!disabled", out: "&:not(:disabled)", note: "negate a suffix condition" },
  { token: "@!forced-colors", out: "@media not (forced-colors: active)", note: "negate a media at-rule" },
  { token: "@!supports(display:grid)", out: "@supports not (display:grid)" },
];
const selectorRows: Row[] = [
  { token: "@.is-active", out: "&.is-active", note: "own class / id" },
  { token: "@#main", out: "&#main" },
  { token: "@::before", out: "&::before", note: "any ::pseudo-element (::after ::placeholder ::marker ::selection ::backdrop …)" },
  { token: "@>li", out: "& > li", note: "child target (the target is styled)" },
  { token: "@_p", out: "& p", note: "descendant" },
  { token: "@+span", out: "& + span", note: "next sibling" },
  { token: "@~span", out: "& ~ span", note: "subsequent sibling" },
  { token: "@>*", out: "& > *", note: "all direct children" },
  { token: "@_*", out: "& *", note: "all descendants" },
  { token: "@[.parent_&]", out: ".parent &", note: "arbitrary selector (& implicit at front)" },
];
const atRuleRows: Row[] = [
  { token: "@media(min-width:600px)", out: "@media (min-width:600px)", note: "query passed through verbatim" },
  { token: "@supports(display:grid)", out: "@supports (display:grid)" },
  { token: "@container(min-width:30rem)", out: "@container (min-width:30rem)" },
];

const SECTIONS: { title: string; intro: string; rows: Row[] }[] = [
  { title: "Pseudo-classes", intro: "Interaction / form / structural state on the element itself.", rows: pseudoRows },
  { title: "Pseudo-class functions", intro: "Take an arg in [ ] — e.g. @nth-[2n+1].", rows: pseudoFnRows },
  { title: "Element state", intro: "Attribute-presence states.", rows: stateRows },
  { title: "Relations (group / peer / in)", intro: "An ancestor or sibling's state drives the styled element.", rows: relationRows },
  { title: "Attributes (aria / data)", intro: "Attribute selectors on the subject.", rows: attributeRows },
  { title: "Direction", intro: "Ancestor [dir].", rows: directionRows },
  { title: "Media features", intro: "Wrap the rule in an @media (or @starting-style).", rows: mediaRows },
  { title: "Responsive breakpoints", intro: "Viewport min/max-width. Bare = viewport (container uses @container-*).", rows: breakpointRows },
  { title: "Container queries", intro: "Size relative to the nearest query container.", rows: containerRows },
  { title: "At-rules", intro: "Bare feature shortcuts + functional pass-through.", rows: atRuleRows },
  { title: "Negation (@!)", intro: "Prefix ! negates: suffixes → :not(), at-rules → not (…).", rows: negationRows },
  { title: "Selector pieces", intro: "Own class/id, pseudo-elements, target combinators, arbitrary selectors.", rows: selectorRows },
];

function Section({ title, intro, rows }: { title: string; intro: string; rows: Row[] }) {
  return (
    <section className={sectionClassName}>
      <div className={sectionHeaderClassName}>
        <h3 className={sectionTitleClassName}>
          {title} <span className={sectionCountClassName}>· {rows.length}</span>
        </h3>
        <p className={sectionIntroClassName}>{intro}</p>
      </div>
      <div className={rowsClassName}>
        {rows.map((r) => (
          <div key={r.token} className={rowClassName}>
            <code className={tokenClassName}>{r.token}</code>
            <div className={outputClassName}>
              <span className={outputValueClassName}>{r.out}</span>
              {r.note ? <span className={outputNoteClassName}>{r.note}</span> : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ConditionsReference(): ReactNode {
  const total = SECTIONS.reduce((n, s) => n + s.rows.length, 0);
  const reference = (
    <section className={referenceClassName}>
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
          The <code className={introCodeClassName}>@</code> condition axis: every selector, state, or environment relative to the classed element. Stack conditions with more <code className={introCodeClassName}>@</code>, negate with <code className={introCodeClassName}>@!</code>, and read{" "}
          <code className={introCodeClassName}>&</code> as the styled element. TeaCSS selector conditions map to the matching model in{" "}
          <a href="https://www.w3.org/TR/selectors-4/" target="_blank" rel="noreferrer" className={introLinkClassName}>
            W3C Selectors Level 4
          </a>
          .
        </>
      }
      reference={reference}
    >
      <DemoSection label="bg-color:red-500@hover@md" note="A condition follows the utility it modifies. The control becomes red only when hover and @md both match; focus-visible provides the equivalent keyboard interaction.">
        <span hidden data-source={conditionsReferenceSourceHint} />
        <button
          type="button"
          data-condition-live=""
          className="bg-color:red-500@hover@md bg-color:red-500@focus-visible@md text-color:white@hover@md text-color:white@focus-visible@md appearance:none box-sizing:border-box min-h:[48px] p:[14px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)] font-family:mono font-size:[13px] text-align:left cursor:pointer outline-offset:3 transition:full transition-property:colors"
        >
          bg-color:red-500@hover@md
        </button>
      </DemoSection>
      <DemoSection label="@!disabled / @group-hover / @container-sm" note={`Open Token reference for ${total} condition forms across ${SECTIONS.length} groups, including negation, relation, media, breakpoint, and container conditions.`}>
        <div className={conditionChipRowClassName}>
          {["@!disabled", "@group-hover", "@container-sm", "@supports(display:grid)", "@[.parent_&]"].map((token) => (
            <code key={token} className={conditionChipClassName}>
              {token}
            </code>
          ))}
        </div>
      </DemoSection>
    </DemoCanvasWithReference>
  );
}
