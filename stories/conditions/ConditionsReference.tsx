import type { CSSProperties, ReactNode } from "react";
// Import the vocab maps from their individual files (not the conditions index) —
// the index re-exports resolvers that pull in core runtime (node:crypto via hash),
// which can't bundle for the browser. These files carry only type-only core imports.
import { DEFAULT_BREAKPOINTS } from "../../packages-presets/preset-standard/src/conditions/breakpoint";
import { DEFAULT_CONTAINERS } from "../../packages-presets/preset-standard/src/conditions/container";
import { DIRECTIONS, MEDIA_FEATURES } from "../../packages-presets/preset-standard/src/conditions/media";
import { PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "../../packages-presets/preset-standard/src/conditions/pseudo";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";

// A reference for the whole `@` condition axis. Most rows are sourced directly
// from the live vocabulary maps (pseudo / media / direction / supports / breakpoints
// / containers) so the page can't drift; the pattern-based kinds (relations,
// attributes, negation, selector pieces) are shown with representative examples.
// `&` denotes the styled element (the classed subject).

const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const muted = "color-mix(in oklab, currentColor 56%, transparent)";
const hairline = "color-mix(in oklab, currentColor 12%, transparent)";
const chipBg = "color-mix(in oklab, currentColor 7%, transparent)";
const accent = "#0f766e";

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
    <section style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "grid", gap: 2, paddingBottom: 6, borderBottom: `1px solid ${hairline}` }}>
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>
          {title} <span style={{ color: muted, fontWeight: 400, fontSize: 12 }}>· {rows.length}</span>
        </h3>
        <p style={{ margin: 0, fontSize: 12, color: muted }}>{intro}</p>
      </div>
      <div style={{ display: "grid", gap: 1 }}>
        {rows.map((r) => (
          <div key={r.token} style={{ display: "grid", gridTemplateColumns: "minmax(150px, 0.8fr) 1.5fr", gap: 12, alignItems: "baseline", padding: "3px 0" }}>
            <code style={{ fontFamily: mono, fontSize: 12, color: accent, background: chipBg, padding: "2px 7px", justifySelf: "start", whiteSpace: "nowrap" }}>{r.token}</code>
            <div style={{ fontFamily: mono, fontSize: 12, lineHeight: 1.5, minWidth: 0 }}>
              <span style={{ wordBreak: "break-word" }}>{r.out}</span>
              {r.note ? <span style={{ display: "block", fontFamily: sans, color: muted, fontSize: 11.5 }}>{r.note}</span> : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ConditionsReference(): ReactNode {
  const total = SECTIONS.reduce((n, s) => n + s.rows.length, 0);
  const wrap: CSSProperties = { display: "grid", gap: 24, fontFamily: sans, fontSize: 14, lineHeight: 1.5, maxWidth: 880 };
  const reference = (
    <section style={wrap}>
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
          The <code style={{ fontFamily: mono }}>@</code> condition axis: every selector, state, or environment relative to the classed element. Stack conditions with more <code style={{ fontFamily: mono }}>@</code>, negate with <code style={{ fontFamily: mono }}>@!</code>, and read{" "}
          <code style={{ fontFamily: mono }}>&</code> as the styled element. TeaCSS selector conditions map to the matching model in{" "}
          <a href="https://www.w3.org/TR/selectors-4/" target="_blank" rel="noreferrer" style={{ color: accent }}>
            W3C Selectors Level 4
          </a>
          .
        </>
      }
      reference={reference}
    >
      <DemoSection label="bg-color:red-500@hover@md" note="A condition follows the utility it modifies. Read this as: apply the background color only when the hover state and the @md breakpoint both match.">
        <div style={{ border: `1px solid ${hairline}`, padding: 14, background: "color-mix(in oklab, currentColor 3%, transparent)" }}>
          <code style={{ fontFamily: mono }}>bg-color:red-500@hover@md</code>
        </div>
      </DemoSection>
      <DemoSection label="@!disabled / @group-hover / @container-sm" note={`Open Token reference for ${total} condition forms across ${SECTIONS.length} groups, including negation, relation, media, breakpoint, and container conditions.`}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {["@!disabled", "@group-hover", "@container-sm", "@supports(display:grid)", "@[.parent_&]"].map((token) => (
            <code key={token} style={{ fontFamily: mono, fontSize: 12, color: accent, background: chipBg, padding: "3px 8px" }}>
              {token}
            </code>
          ))}
        </div>
      </DemoSection>
    </DemoCanvasWithReference>
  );
}
