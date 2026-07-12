import type { CSSProperties, ReactNode } from "react";
import { demoCompactFrameClassName, demoCompactFrame as frame, TokenLabel } from "./DemoPrimitives";
import { PositioningCanvas } from "./PositioningGuidance";
import { type StandardGeneratedExampleGroup, standardGeneratedReferenceRow } from "./StandardGeneratedSections";
import { BrowserGatedCssNote } from "./SupportNotes";

const box = { background: "#0f766e", color: "#fff", padding: "6px 10px" } as const;
const anchorSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const anchorSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 280px", minWidth: 0 };
const anchorSampleLabelClassName = "m:0 d:flex flex-wrap:wrap gap:1x align-items:center font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)] overflow-wrap:anywhere word-break:break-word";
const anchorSurface: CSSProperties = { ...frame, position: "relative", minHeight: 148, padding: 14, overflow: "hidden", boxSizing: "border-box", display: "grid", placeItems: "center" };
const anchorTarget: CSSProperties = { ...box, minWidth: 116, minHeight: 34, display: "grid", placeItems: "center", textAlign: "center", boxSizing: "border-box" };
const anchorCallout: CSSProperties = { ...box, position: "absolute", top: 14, left: 14, minWidth: 104, background: "#0ea5e9", boxShadow: "0 8px 18px rgb(15 23 42 / 0.16)", textAlign: "center" };
const anchorMutedTarget: CSSProperties = { ...anchorTarget, background: "color-mix(in oklab, currentColor 18%, transparent)", color: "color-mix(in oklab, currentColor 58%, transparent)" };

function anchorPosition(anchor: string, area = "top"): CSSProperties {
  return { positionAnchor: anchor, positionArea: area } as CSSProperties;
}

function AnchorToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function AnchorTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p className={anchorSampleLabelClassName}>
      {tokens.map((token) => (
        <AnchorToken key={token} className={token} />
      ))}
    </p>
  );
}

function AnchorNamePairSample({ anchor, calloutLabel, className, surfaceStyle, targetLabel, targetStyle, tokens = [className] }: { anchor: string; calloutLabel: ReactNode; className: string; surfaceStyle?: CSSProperties; targetLabel: ReactNode; targetStyle?: CSSProperties; tokens?: readonly string[] }) {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={{ ...anchorSurface, ...surfaceStyle }}>
        <span className={className} style={{ ...anchorTarget, ...targetStyle }}>
          {targetLabel}
        </span>
        <span style={{ ...anchorCallout, ...anchorPosition(anchor), transform: "translateY(-4px)" }}>{calloutLabel}</span>
      </div>
    </div>
  );
}

function AnchorNameMultiSample() {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={["anchor-name:[--anchor,_--tooltip]"]} />
      <div style={anchorSurface}>
        <span className="anchor-name:[--anchor,_--tooltip]" style={{ ...anchorTarget, minWidth: 150 }}>
          shared target
        </span>
        <span style={{ ...anchorCallout, ...anchorPosition("--anchor"), left: 16, background: "#0ea5e9" }}>--anchor</span>
        <span style={{ ...anchorCallout, ...anchorPosition("--tooltip", "bottom"), top: "auto", bottom: 14, left: "auto", right: 14, background: "#14b8a6" }}>--tooltip</span>
      </div>
    </div>
  );
}

function AnchorNameNoneSample() {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={["anchor-name:none"]} />
      <div style={anchorSurface}>
        <span className="anchor-name:none" style={anchorMutedTarget}>
          not an anchor
        </span>
        <span style={{ ...anchorCallout, background: "#64748b", opacity: 0.72 }}>no target name</span>
      </div>
    </div>
  );
}

function AnchorNameGlobalKeywordsSample() {
  const tokens = ["anchor-name:inherit", "anchor-name:initial", "anchor-name:revert", "anchor-name:revert-layer", "anchor-name:unset"] as const;

  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={{ ...anchorSurface, minHeight: 104, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", justifyContent: "flex-start" }}>
        <span className="anchor-name:inherit" style={anchorTarget}>
          inherit
        </span>
        <span className="anchor-name:initial" style={anchorTarget}>
          initial
        </span>
        <span className="anchor-name:revert" style={anchorTarget}>
          revert
        </span>
        <span className="anchor-name:revert-layer" style={anchorTarget}>
          revert-layer
        </span>
        <span className="anchor-name:unset" style={anchorTarget}>
          unset
        </span>
      </div>
    </div>
  );
}

const anchorNameExtraReferenceRows = [
  standardGeneratedReferenceRow("anchor-name:--menu", "anchor-name:--menu;", "Registers a custom dashed-ident anchor name."),
  standardGeneratedReferenceRow("anchor-name:[--anchor,_--tooltip]", "anchor-name:--anchor, --tooltip;", "Uses bracket syntax for multiple anchor names."),
  standardGeneratedReferenceRow("anchor-name:$anchor", "anchor-name:var(--anchor);", "Reads the anchor name from a CSS variable."),
  standardGeneratedReferenceRow("anchor-name:inherit", "anchor-name:inherit;", "Inherits the anchor-name value."),
  standardGeneratedReferenceRow("anchor-name:initial", "anchor-name:initial;", "Resets anchor-name to its initial value."),
  standardGeneratedReferenceRow("anchor-name:revert", "anchor-name:revert;", "Reverts anchor-name through the cascade."),
  standardGeneratedReferenceRow("anchor-name:revert-layer", "anchor-name:revert-layer;", "Reverts anchor-name through the current cascade layer."),
  standardGeneratedReferenceRow("anchor-name:unset", "anchor-name:unset;", "Unsets anchor-name through inheritance rules."),
];

const anchorNameExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Named anchors",
    note: "anchor-name:* registers an element as a named target that anchor-positioned UI can reference.",
    samples: [
      {
        key: "anchor-name-named",
        node: (
          <div style={anchorSamples}>
            <AnchorNamePairSample className="anchor-name:--anchor" anchor="--anchor" targetLabel="anchor" calloutLabel="position-anchor:--anchor" />
            <AnchorNamePairSample className="anchor-name:--tooltip" anchor="--tooltip" targetLabel="tooltip anchor" calloutLabel="position-anchor:--tooltip" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Multiple anchor names",
    note: "Bracket syntax preserves a comma-separated anchor-name list when one element needs to expose more than one target name.",
    samples: [{ key: "anchor-name-multiple", node: <AnchorNameMultiSample /> }],
  },
  {
    title: "Disabled anchor",
    note: "anchor-name:none removes any anchor target name from the element.",
    samples: [{ key: "anchor-name-none", node: <AnchorNameNoneSample /> }],
  },
  {
    title: "Authored values",
    note: "Custom dashed identifiers and CSS variables cover component-specific anchor names beyond the generated examples.",
    samples: [
      {
        key: "anchor-name-authored",
        node: (
          <div style={anchorSamples}>
            <AnchorNamePairSample className="anchor-name:--menu" anchor="--menu" targetLabel="menu anchor" calloutLabel="--menu" />
            <AnchorNamePairSample className="anchor-name:$anchor" anchor="--menu" targetLabel="$anchor" calloutLabel="var(--anchor)" surfaceStyle={{ "--anchor": "--menu" } as CSSProperties} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when the anchor name should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "anchor-name-globals", node: <AnchorNameGlobalKeywordsSample /> }],
  },
];

export function AnchorNameDemo() {
  return (
    <PositioningCanvas
      title="anchor-name"
      intro="Names an element as a CSS anchor that other elements can be positioned against."
      property="anchor-name"
      label="anchor-name:"
      note="Anchor names are setup utilities: they register an element as a target for CSS anchor positioning before position-anchor and position-area place related UI."
      exampleGroups={anchorNameExampleGroups}
      extraReferenceRows={anchorNameExtraReferenceRows}
    />
  );
}

const anchorScopeSurface: CSSProperties = { ...frame, minHeight: 148, padding: 12, overflow: "auto", boxSizing: "border-box", display: "grid", gap: 10 };
const anchorScopeBoundary: CSSProperties = { border: "1px dashed color-mix(in oklab, currentColor 28%, transparent)", background: "color-mix(in oklab, currentColor 4%, transparent)", padding: 10, minHeight: 104, display: "grid", gap: 8, alignContent: "start" };
const anchorScopeCaption: CSSProperties = { margin: 0, fontSize: 11.5, color: "color-mix(in oklab, currentColor 58%, transparent)" };
const anchorScopeTargets: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" };
const anchorScopeTarget: CSSProperties = { ...anchorTarget, minWidth: 116, minHeight: 30 };
const anchorScopeHint: CSSProperties = { margin: 0, fontSize: 11.5, color: "color-mix(in oklab, currentColor 62%, transparent)" };

function AnchorScopeBoundarySample({ children, className, hint, label, surfaceStyle, tokens = [className] }: { children: ReactNode; className: string; hint: ReactNode; label: ReactNode; surfaceStyle?: CSSProperties; tokens?: readonly string[] }) {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={{ ...anchorScopeSurface, ...surfaceStyle }}>
        <div className={className} style={anchorScopeBoundary}>
          <p style={anchorScopeCaption}>{label}</p>
          <div style={anchorScopeTargets}>{children}</div>
        </div>
        <p style={anchorScopeHint}>{hint}</p>
      </div>
    </div>
  );
}

function AnchorScopeTarget({ className, label, muted = false }: { className: string; label: ReactNode; muted?: boolean }) {
  return (
    <span className={className} style={muted ? { ...anchorScopeTarget, background: "#64748b" } : anchorScopeTarget}>
      {label}
    </span>
  );
}

function AnchorScopeGlobalKeywordsSample() {
  const tokens = ["anchor-scope:inherit", "anchor-scope:initial", "anchor-scope:revert", "anchor-scope:revert-layer", "anchor-scope:unset"] as const;

  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={{ ...anchorScopeSurface, minHeight: 108, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", alignItems: "center" }}>
        <span className="anchor-scope:inherit" style={anchorScopeTarget}>
          inherit
        </span>
        <span className="anchor-scope:initial" style={anchorScopeTarget}>
          initial
        </span>
        <span className="anchor-scope:revert" style={anchorScopeTarget}>
          revert
        </span>
        <span className="anchor-scope:revert-layer" style={anchorScopeTarget}>
          revert-layer
        </span>
        <span className="anchor-scope:unset" style={anchorScopeTarget}>
          unset
        </span>
      </div>
    </div>
  );
}

const anchorScopeExtraReferenceRows = [
  standardGeneratedReferenceRow("anchor-scope:--menu", "anchor-scope:--menu;", "Scopes one custom dashed-ident anchor name to the current subtree."),
  standardGeneratedReferenceRow("anchor-scope:[--anchor,_--tooltip]", "anchor-scope:--anchor, --tooltip;", "Uses bracket syntax for a comma-separated list of scoped anchor names."),
  standardGeneratedReferenceRow("anchor-scope:$scope", "anchor-scope:var(--scope);", "Reads the scoped anchor name or list from a CSS variable."),
  standardGeneratedReferenceRow("anchor-scope:inherit", "anchor-scope:inherit;", "Inherits the anchor-scope value."),
  standardGeneratedReferenceRow("anchor-scope:initial", "anchor-scope:initial;", "Resets anchor-scope to its initial value."),
  standardGeneratedReferenceRow("anchor-scope:revert", "anchor-scope:revert;", "Reverts anchor-scope through the cascade."),
  standardGeneratedReferenceRow("anchor-scope:revert-layer", "anchor-scope:revert-layer;", "Reverts anchor-scope through the current cascade layer."),
  standardGeneratedReferenceRow("anchor-scope:unset", "anchor-scope:unset;", "Unsets anchor-scope through inheritance rules."),
];

const anchorScopeExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Default scope",
    note: "anchor-scope:none keeps descendant anchor names discoverable through normal anchor lookup.",
    samples: [
      {
        key: "anchor-scope-none",
        node: (
          <AnchorScopeBoundarySample className="anchor-scope:none" label="default lookup" hint="Descendant --anchor remains available to positioned UI outside this component boundary.">
            <AnchorScopeTarget className="anchor-name:--anchor" label="--anchor" />
          </AnchorScopeBoundarySample>
        ),
      },
    ],
  },
  {
    title: "Scope all anchors",
    note: "anchor-scope:all contains every descendant anchor name inside the component subtree.",
    samples: [
      {
        key: "anchor-scope-all",
        node: (
          <AnchorScopeBoundarySample className="anchor-scope:all" label="local component boundary" hint="Both descendant anchor names are scoped locally instead of leaking to sibling layouts.">
            <AnchorScopeTarget className="anchor-name:--anchor" label="--anchor" />
            <AnchorScopeTarget className="anchor-name:--tooltip" label="--tooltip" />
          </AnchorScopeBoundarySample>
        ),
      },
    ],
  },
  {
    title: "Named scope",
    note: "anchor-scope:--anchor scopes one named anchor while leaving other names on the default lookup path.",
    samples: [
      {
        key: "anchor-scope-named",
        node: (
          <AnchorScopeBoundarySample className="anchor-scope:--anchor" label="only --anchor is local" hint="The selected --anchor name is contained; --tooltip continues to use normal lookup.">
            <AnchorScopeTarget className="anchor-name:--anchor" label="scoped --anchor" />
            <AnchorScopeTarget className="anchor-name:--tooltip" label="open --tooltip" muted />
          </AnchorScopeBoundarySample>
        ),
      },
    ],
  },
  {
    title: "Multiple scoped names",
    note: "Bracket syntax keeps a multi-name anchor-scope list as one TeaCSS value.",
    samples: [
      {
        key: "anchor-scope-multiple",
        node: (
          <AnchorScopeBoundarySample className="anchor-scope:[--anchor,_--tooltip]" label="two local names" hint="The emitted CSS scopes --anchor and --tooltip from the same boundary.">
            <AnchorScopeTarget className="anchor-name:--anchor" label="--anchor" />
            <AnchorScopeTarget className="anchor-name:--tooltip" label="--tooltip" />
          </AnchorScopeBoundarySample>
        ),
      },
    ],
  },
  {
    title: "Authored values",
    note: "Custom dashed identifiers and CSS variables cover component-specific scope names beyond the generated examples.",
    samples: [
      {
        key: "anchor-scope-authored",
        node: (
          <div style={anchorSamples}>
            <AnchorScopeBoundarySample className="anchor-scope:--menu" label="custom menu scope" hint="Use a component-specific dashed identifier when only that anchor name should be local.">
              <AnchorScopeTarget className="anchor-name:--menu" label="--menu" />
            </AnchorScopeBoundarySample>
            <AnchorScopeBoundarySample className="anchor-scope:$scope" label="variable scope" hint="A CSS variable can provide the anchor name or list used by anchor-scope." surfaceStyle={{ "--scope": "--menu" } as CSSProperties}>
              <AnchorScopeTarget className="anchor-name:--menu" label="var(--scope)" />
            </AnchorScopeBoundarySample>
          </div>
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when the scope should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "anchor-scope-globals", node: <AnchorScopeGlobalKeywordsSample /> }],
  },
];

export function AnchorScopeDemo() {
  return (
    <PositioningCanvas
      title="anchor-scope"
      intro="Limits which named anchors can be found from a subtree, so repeated component anchors do not leak into sibling layouts."
      property="anchor-scope"
      label="anchor-scope:"
      note="Use anchor scope on a component boundary when its internal anchor names should stay local to that subtree."
      exampleGroups={anchorScopeExampleGroups}
      extraReferenceRows={anchorScopeExtraReferenceRows}
    />
  );
}

const anchorDemoGridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap:[10px] align-items:start min-w:0";
const anchorDemoSampleClassName = "d:grid gap:[6px] min-w:0 max-w:full";
const anchorDemoSurfaceClassName = `${demoCompactFrameClassName} position:relative anchor-scope:all min-w:0 min-h:[164px] d:grid place-items:center overflow:hidden box-sizing:border`;
const anchorDemoTargetClassName = "d:grid place-items:center min-w:[78px] min-h:[34px] p-y:[6px] p-x:[10px] bg-color:#0f766e text-color:#fff text-align:center box-sizing:border font-size:[12px] font-weight:[650]";
const anchorDemoPanelLayoutClassName = "d:grid place-items:center p-y:[7px] p-x:[10px] text-align:center box-sizing:border font-size:[12px] font-weight:[650] box-shadow:[0_10px_22px_color-mix(in_oklab,black_16%,transparent)]";
const anchorDemoPanelClassName = `${anchorDemoPanelLayoutClassName} min-w:[104px] max-w:[142px] min-h:[38px] bg-color:#0ea5e9 text-color:#fff`;
const anchorDemoGuideClassName = "position:absolute i-t:2x i-l:2x m:0 max-w:[calc(100%_-_16px)] font-size:[11.5px] line-height:[1.35] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]";
const anchorReferenceSurfaceClassName = `${demoCompactFrameClassName} min-w:0 min-h:[92px] d:flex flex-wrap:wrap gap:2x align-content:center align-items:center box-sizing:border`;
const anchorReferenceChipClassName = "min-w:0 max-w:full p-y:[6px] p-x:[9px] bg-color:[color-mix(in_oklab,currentColor_8%,transparent)] text-color:[color-mix(in_oklab,currentColor_72%,transparent)] font-family:mono font-size:[11.5px] overflow-wrap:anywhere word-break:break-word";
const anchorReferenceNoteClassName = "m:0 font-size:[12px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]";

function AnchorStructureReference({ className, message, sourceHint, support, tokens }: { className?: string; message: ReactNode; sourceHint?: string; support?: ReactNode; tokens: readonly string[] }) {
  return (
    <div className={anchorDemoSampleClassName} data-structural-fallback="">
      {sourceHint ? <span hidden data-source={sourceHint} /> : null}
      <AnchorTokenRow tokens={tokens} />
      <div className={className ? `${anchorReferenceSurfaceClassName} ${className}` : anchorReferenceSurfaceClassName}>
        {tokens.map((token) => (
          <span className={`${anchorReferenceChipClassName} ${token}`} key={token}>
            {token.slice(token.indexOf(":") + 1).replaceAll("_", " ")}
          </span>
        ))}
      </div>
      <p className={anchorReferenceNoteClassName}>Structure reference only: {message}</p>
      {support}
    </div>
  );
}

function PositionAnchorPairSample({ anchorClassName, anchorLabel, className, panelLabel, surfaceClassName, tokens = [className] }: { anchorClassName: string; anchorLabel: ReactNode; className: string; panelLabel: ReactNode; surfaceClassName?: string; tokens?: readonly string[] }) {
  return (
    <div className={anchorDemoSampleClassName}>
      <AnchorTokenRow tokens={tokens} />
      <div className={surfaceClassName ? `${anchorDemoSurfaceClassName} ${surfaceClassName}` : anchorDemoSurfaceClassName} data-anchor-demo="live">
        <span className={anchorDemoGuideClassName}>Live CSS anchor placement</span>
        <span className={`${anchorClassName} ${anchorDemoTargetClassName}`}>{anchorLabel}</span>
        <span className={`position:absolute ${className} position-area:top ${anchorDemoPanelClassName}`}>{panelLabel}</span>
      </div>
    </div>
  );
}

function PositionAnchorAutoSample() {
  return (
    <AnchorStructureReference
      tokens={["position-anchor:auto"]}
      message="auto needs an implicit anchor association supplied by the surrounding component; this card does not hand-place a panel and pretend that association exists."
      support={<BrowserGatedCssNote property="position-anchor" value="auto" effect="an implicit anchor relationship without the required anchor() setup" />}
    />
  );
}

function PositionAnchorGlobalKeywordsSample() {
  const tokens = ["position-anchor:inherit", "position-anchor:initial", "position-anchor:revert", "position-anchor:revert-layer", "position-anchor:unset"] as const;

  return <AnchorStructureReference tokens={tokens} message="cascade keywords change how the anchor name is sourced; they are inspectable syntax here, not five fabricated placements." />;
}

const positionAnchorExtraReferenceRows = [
  standardGeneratedReferenceRow("position-anchor:--menu", "position-anchor:--menu;", "Binds the positioned element to a custom dashed-ident anchor name."),
  standardGeneratedReferenceRow("position-anchor:[--menu]", "position-anchor:var(--menu);", "Uses bracket syntax for an authored value; a bracketed custom property becomes var(--menu)."),
  standardGeneratedReferenceRow("position-anchor:$anchor", "position-anchor:var(--anchor);", "Reads the anchor name from a CSS variable."),
  standardGeneratedReferenceRow("position-anchor:inherit", "position-anchor:inherit;", "Inherits the position-anchor value."),
  standardGeneratedReferenceRow("position-anchor:initial", "position-anchor:initial;", "Resets position-anchor to its initial value."),
  standardGeneratedReferenceRow("position-anchor:revert", "position-anchor:revert;", "Reverts position-anchor through the cascade."),
  standardGeneratedReferenceRow("position-anchor:revert-layer", "position-anchor:revert-layer;", "Reverts position-anchor through the current cascade layer."),
  standardGeneratedReferenceRow("position-anchor:unset", "position-anchor:unset;", "Unsets position-anchor through inheritance rules."),
];

const positionAnchorExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Named anchors",
    note: "position-anchor:* chooses which named anchor the positioned panel should use before position-area places it.",
    samples: [
      {
        key: "position-anchor-named",
        node: (
          <div className={anchorDemoGridClassName}>
            <PositionAnchorPairSample className="position-anchor:--anchor" anchorClassName="anchor-name:--anchor" anchorLabel="--anchor" panelLabel="targets --anchor" />
            <PositionAnchorPairSample className="position-anchor:--tooltip" anchorClassName="anchor-name:--tooltip" anchorLabel="--tooltip" panelLabel="targets --tooltip" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Auto anchor",
    note: "position-anchor:auto uses the default anchor lookup behavior instead of binding to a named anchor.",
    samples: [{ key: "position-anchor-auto", node: <PositionAnchorAutoSample /> }],
  },
  {
    title: "Authored values",
    note: "Custom dashed identifiers, bracket values, and CSS variables cover component-specific anchor names beyond the generated examples.",
    samples: [
      {
        key: "position-anchor-authored",
        node: (
          <div className={anchorDemoGridClassName}>
            <PositionAnchorPairSample className="position-anchor:--menu" anchorClassName="anchor-name:--menu" anchorLabel="--menu" panelLabel="custom --menu" />
            <PositionAnchorPairSample className="position-anchor:[--menu]" anchorClassName="anchor-name:--menu" anchorLabel="--menu" panelLabel="var(--menu)" surfaceClassName="$menu:--menu" />
            <PositionAnchorPairSample className="position-anchor:$anchor" anchorClassName="anchor-name:--menu" anchorLabel="--menu" panelLabel="var(--anchor)" surfaceClassName="$anchor:--menu" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when the selected anchor should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "position-anchor-globals", node: <PositionAnchorGlobalKeywordsSample /> }],
  },
];

export function PositionAnchorDemo() {
  return (
    <PositioningCanvas
      title="position-anchor"
      intro="Binds a positioned element to a named anchor for anchor positioning."
      property="position-anchor"
      label="position-anchor:"
      note="Position anchors connect a positioned element to a named anchor before position-area chooses where it sits."
      exampleGroups={positionAnchorExampleGroups}
      extraReferenceRows={positionAnchorExtraReferenceRows}
    />
  );
}

const positionAreaGridClassName = "d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap:[10px] min-w:0";
const positionAreaSurfaceClassName = `${demoCompactFrameClassName} position:relative anchor-scope:--anchor min-w:0 min-h:[164px] d:grid place-items:center overflow:hidden box-sizing:border`;
const positionAreaAnchorClassName = `${anchorDemoTargetClassName} anchor-name:--anchor bg-color:#134e4a z-index:1`;
const positionAreaPanelClassName = `${anchorDemoPanelLayoutClassName} min-w:[82px] max-w:[112px] min-h:[38px] bg-color:#14b8a6 text-color:#fff z-index:2`;
const positionAreaSourceHint =
  "position-area:center position-area:top position-area:bottom position-area:left position-area:right position-area:start position-area:end position-area:self-start position-area:self-end position-area:block-start position-area:block-end position-area:inline-start position-area:inline-end position-area:x-start position-area:x-end position-area:y-start position-area:y-end position-area:span-start position-area:span-end position-area:span-self-start position-area:span-self-end position-area:span-all position-area:span-x-start position-area:span-x-end position-area:span-y-start position-area:span-y-end position-area:span-block-start position-area:span-block-end position-area:span-inline-start position-area:span-inline-end position-area:[top_left] position-area:[bottom_right] position-area:none position-area:$area position-area:inherit position-area:initial position-area:revert position-area:revert-layer position-area:unset";

function PositionAreaLiveSample({ token }: { token: string }) {
  return (
    <div className={positionAreaSurfaceClassName} data-anchor-demo="live" data-anchor-value={token}>
      <span className={positionAreaAnchorClassName}>anchor</span>
      <span className={`position:absolute position-anchor:--anchor ${token} ${positionAreaPanelClassName}`}>{token.slice("position-area:".length).replaceAll("_", " ")}</span>
    </div>
  );
}

function PositionAreaLiveGrid({ className, tokens }: { className?: string; tokens: readonly string[] }) {
  return (
    <div className={className ? `${anchorDemoSampleClassName} ${className}` : anchorDemoSampleClassName}>
      <span hidden data-source={positionAreaSourceHint} />
      <AnchorTokenRow tokens={tokens} />
      <div className={positionAreaGridClassName}>
        {tokens.map((token) => (
          <PositionAreaLiveSample key={token} token={token} />
        ))}
      </div>
    </div>
  );
}

function PositionAreaGlobalKeywordsSample() {
  const tokens = ["position-area:inherit", "position-area:initial", "position-area:revert", "position-area:revert-layer", "position-area:unset"] as const;

  return <AnchorStructureReference tokens={tokens} sourceHint={positionAreaSourceHint} message="cascade keywords affect how the preferred area is sourced; this row does not hand-place five boxes and label them as live results." />;
}

const positionAreaPhysicalTokens = ["position-area:center", "position-area:top", "position-area:bottom", "position-area:left", "position-area:right"] as const;
const positionAreaLogicalTokens = ["position-area:start", "position-area:end", "position-area:self-start", "position-area:self-end", "position-area:block-start", "position-area:block-end", "position-area:inline-start", "position-area:inline-end"] as const;
const positionAreaAxisTokens = ["position-area:x-start", "position-area:x-end", "position-area:y-start", "position-area:y-end"] as const;
const positionAreaSpanTokens = [
  "position-area:span-start",
  "position-area:span-end",
  "position-area:span-self-start",
  "position-area:span-self-end",
  "position-area:span-all",
  "position-area:span-x-start",
  "position-area:span-x-end",
  "position-area:span-y-start",
  "position-area:span-y-end",
  "position-area:span-block-start",
  "position-area:span-block-end",
  "position-area:span-inline-start",
  "position-area:span-inline-end",
] as const;
const positionAreaPairTokens = ["position-area:[top_left]", "position-area:[bottom_right]"] as const;
const positionAreaAuthoredTokens = ["position-area:none", "position-area:$area"] as const;

const positionAreaExtraReferenceRows = [
  standardGeneratedReferenceRow("position-area:self-start", "position-area:self-start;", "Targets the self-start region of the anchor positioning grid."),
  standardGeneratedReferenceRow("position-area:self-end", "position-area:self-end;", "Targets the self-end region of the anchor positioning grid."),
  standardGeneratedReferenceRow("position-area:span-start", "position-area:span-start;", "Spans from the start side of the anchor positioning grid."),
  standardGeneratedReferenceRow("position-area:span-end", "position-area:span-end;", "Spans from the end side of the anchor positioning grid."),
  standardGeneratedReferenceRow("position-area:span-self-start", "position-area:span-self-start;", "Spans from the self-start side of the anchor positioning grid."),
  standardGeneratedReferenceRow("position-area:span-self-end", "position-area:span-self-end;", "Spans from the self-end side of the anchor positioning grid."),
  standardGeneratedReferenceRow("position-area:x-start", "position-area:x-start;", "Targets the x-axis start region."),
  standardGeneratedReferenceRow("position-area:x-end", "position-area:x-end;", "Targets the x-axis end region."),
  standardGeneratedReferenceRow("position-area:span-x-start", "position-area:span-x-start;", "Spans from the x-axis start region."),
  standardGeneratedReferenceRow("position-area:span-x-end", "position-area:span-x-end;", "Spans from the x-axis end region."),
  standardGeneratedReferenceRow("position-area:y-start", "position-area:y-start;", "Targets the y-axis start region."),
  standardGeneratedReferenceRow("position-area:y-end", "position-area:y-end;", "Targets the y-axis end region."),
  standardGeneratedReferenceRow("position-area:span-y-start", "position-area:span-y-start;", "Spans from the y-axis start region."),
  standardGeneratedReferenceRow("position-area:span-y-end", "position-area:span-y-end;", "Spans from the y-axis end region."),
  standardGeneratedReferenceRow("position-area:block-end", "position-area:block-end;", "Targets the logical block-end region."),
  standardGeneratedReferenceRow("position-area:span-block-start", "position-area:span-block-start;", "Spans from the logical block-start region."),
  standardGeneratedReferenceRow("position-area:span-block-end", "position-area:span-block-end;", "Spans from the logical block-end region."),
  standardGeneratedReferenceRow("position-area:inline-start", "position-area:inline-start;", "Targets the logical inline-start region."),
  standardGeneratedReferenceRow("position-area:span-inline-start", "position-area:span-inline-start;", "Spans from the logical inline-start region."),
  standardGeneratedReferenceRow("position-area:span-inline-end", "position-area:span-inline-end;", "Spans from the logical inline-end region."),
  standardGeneratedReferenceRow("position-area:$area", "position-area:var(--area);", "Reads the preferred anchor-position area from a CSS variable."),
  standardGeneratedReferenceRow("position-area:inherit", "position-area:inherit;", "Inherits the position-area value."),
  standardGeneratedReferenceRow("position-area:initial", "position-area:initial;", "Resets position-area to its initial value."),
  standardGeneratedReferenceRow("position-area:revert", "position-area:revert;", "Reverts position-area through the cascade."),
  standardGeneratedReferenceRow("position-area:revert-layer", "position-area:revert-layer;", "Reverts position-area through the current cascade layer."),
  standardGeneratedReferenceRow("position-area:unset", "position-area:unset;", "Unsets position-area through inheritance rules."),
];

const positionAreaExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Physical regions",
    note: "Each card uses a real named anchor, position-anchor, absolute positioning, and the displayed position-area class; no inset or transform draws the result.",
    samples: [
      {
        key: "position-area-support",
        node: <BrowserGatedCssNote property="position-area" value="top" effect="identical live anchor placement in every browser" />,
      },
      { key: "position-area-physical", node: <PositionAreaLiveGrid tokens={positionAreaPhysicalTokens} /> },
    ],
  },
  {
    title: "Logical regions",
    note: "Logical keywords follow writing mode and self-alignment. Each isolated card lets its own class place the panel so repeated anchor names cannot cross between examples.",
    samples: [{ key: "position-area-logical", node: <PositionAreaLiveGrid tokens={positionAreaLogicalTokens} /> }],
  },
  {
    title: "Axis regions",
    note: "x-* and y-* keywords select an explicit axis region, with the live browser-computed placement shown in each card.",
    samples: [{ key: "position-area-axis", node: <PositionAreaLiveGrid tokens={positionAreaAxisTokens} /> }],
  },
  {
    title: "Span regions",
    note: "Span keywords enlarge the available anchor-positioning region. The actual positioned panels remain isolated so overlapping values do not fake a comparison.",
    samples: [{ key: "position-area-span", node: <PositionAreaLiveGrid tokens={positionAreaSpanTokens} /> }],
  },
  {
    title: "Arbitrary pairs",
    note: "Bracket syntax emits two-word values; the browser places both panels from the real position-area declaration.",
    samples: [{ key: "position-area-pairs", node: <PositionAreaLiveGrid tokens={positionAreaPairTokens} /> }],
  },
  {
    title: "Disabled and authored values",
    note: "none has no position-area placement to visualize. The variable card sets --area:top and lets position-area:$area produce a real top placement.",
    samples: [
      { key: "position-area-none", node: <AnchorStructureReference tokens={[positionAreaAuthoredTokens[0]]} message="none intentionally removes the preferred anchor area, so a diagram claiming a particular side would be misleading." /> },
      { key: "position-area-variable", node: <PositionAreaLiveGrid className="$area:top" tokens={[positionAreaAuthoredTokens[1]]} /> },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when the selected area should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "position-area-globals", node: <PositionAreaGlobalKeywordsSample /> }],
  },
];

export function PositionAreaDemo() {
  return (
    <PositioningCanvas
      title="position-area"
      intro="Places an anchor-positioned element on a region of the anchor's grid."
      property="position-area"
      label="position-area:"
      note="Position area chooses the preferred region around an anchor; arbitrary pairs use bracket syntax when the area needs two words."
      exampleGroups={positionAreaExampleGroups}
      extraReferenceRows={positionAreaExtraReferenceRows}
    />
  );
}

const positionVisibilitySurfaceClassName = `${demoCompactFrameClassName} position:relative anchor-scope:all min-w:0 min-h:[172px] d:grid place-items:center overflow:hidden box-sizing:border`;
const positionVisibilityPanelClassName = `${anchorDemoPanelLayoutClassName} w:[122px] min-w:0 min-h:[54px] bg-color:#f8fafc text-color:#111827 border-width:1 border-style:solid border-color:[color-mix(in_oklab,#0f766e_60%,currentColor)]`;
const positionVisibilityStatusClassName = "d:grid gap:[3px] min-w:0 p-y:[7px] p-x:[9px] border-l-width:3 border-l-style:solid border-l-color:$teacss-accent bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] font-size:[11.5px] line-height:[1.4] text-color:[color-mix(in_oklab,currentColor_68%,transparent)]";

type PositionVisibilityAnchorState = "edge" | "visible";

function PositionVisibilitySample({
  anchorClassName,
  anchorLabel,
  anchorState,
  className,
  expectation,
  panelArea = "position-area:right",
  panelDetail,
  panelTitle,
  positionAnchorClassName,
  surfaceClassName,
  tokens = [className],
}: {
  anchorClassName: string;
  anchorLabel: string;
  anchorState: PositionVisibilityAnchorState;
  className: string;
  expectation: ReactNode;
  panelArea?: string;
  panelDetail: string;
  panelTitle: string;
  positionAnchorClassName: string;
  surfaceClassName?: string;
  tokens?: readonly string[];
}) {
  const surfaceClasses = surfaceClassName ? `${positionVisibilitySurfaceClassName} ${surfaceClassName}` : positionVisibilitySurfaceClassName;
  const anchorClasses = anchorState === "edge" ? `${anchorClassName} ${anchorDemoTargetClassName} position:absolute i-t:[72px] i-r:2x` : `${anchorClassName} ${anchorDemoTargetClassName}`;

  return (
    <div className={anchorDemoSampleClassName}>
      <AnchorTokenRow tokens={tokens} />
      <div className={surfaceClasses} data-anchor-demo="live">
        <span className={anchorDemoGuideClassName}>{anchorState === "edge" ? "Live overflow boundary" : "Live anchor guard"}</span>
        <span className={anchorClasses}>{anchorLabel}</span>
        <span className={`position:absolute ${positionAnchorClassName} ${panelArea} ${className} ${positionVisibilityPanelClassName}`} data-anchor-live-panel="">
          <strong className="font-size:[12px]">{panelTitle}</strong>
          <span className="font-size:[11.5px] font-weight:normal">{panelDetail}</span>
        </span>
      </div>
      <div className={positionVisibilityStatusClassName} data-structural-fallback="">
        <strong>Expected when supported</strong>
        <span>{expectation}</span>
        <span>This status text is a reference, not a manually hidden clone; the real panel above decides whether it paints.</span>
      </div>
    </div>
  );
}

const positionVisibilityGlobalTokens = ["position-vis:inherit", "position-vis:initial", "position-vis:revert", "position-vis:revert-layer", "position-vis:unset"] as const;
const positionVisibilityGlobalSourceHint = "position-vis:inherit position-vis:initial position-vis:revert position-vis:revert-layer position-vis:unset";
const positionVisibilityConditionalSourceHint = "position-vis:anchors-valid position-vis:anchors-visible position-vis:[anchors-valid_no-overflow]";

function PositionVisibilityGlobalKeywordsSample() {
  return <AnchorStructureReference tokens={positionVisibilityGlobalTokens} sourceHint={positionVisibilityGlobalSourceHint} message="cascade keywords change how a guard is sourced; they do not define five distinct anchor states to draw." />;
}

const positionVisibilityExtraReferenceRows = [standardGeneratedReferenceRow("position-vis:$visibility", "position-visibility:var(--visibility);", "Reads the position-visibility guard from a CSS variable.")];

const positionVisibilityExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Anchor state guards",
    note: "always uses a real anchor-positioned panel. The conditional anchor-state guards stay explicit references when this compact static card cannot prove their required invalid, scrolled, or occluded state.",
    samples: [
      {
        key: "position-visibility-anchors-valid-reference",
        node: (
          <AnchorStructureReference
            tokens={["position-vis:anchors-valid"]}
            sourceHint={positionVisibilityConditionalSourceHint}
            message="current Chromium reports CSS.supports(&quot;position-visibility&quot;, &quot;anchors-valid&quot;) as false, so this card keeps the emitted class inspectable without claiming that a missing anchor was hidden live."
            support={<BrowserGatedCssNote property="position-visibility" value="anchors-valid" effect="a live invalid-anchor suppression" />}
          />
        ),
      },
      {
        key: "position-visibility-anchors-visible-reference",
        node: (
          <AnchorStructureReference
            tokens={["position-vis:anchors-visible"]}
            message="anchors-visible needs a real scrolling or occlusion context. A visibility:hidden anchor would trigger separate anchor hiding behavior, so this card does not use that shortcut as fake proof."
            support={<BrowserGatedCssNote property="position-visibility" value="anchors-visible" effect="a guaranteed scroll or occlusion suppression in this static card" />}
          />
        ),
      },
      {
        key: "position-visibility-always-live",
        node: (
          <PositionVisibilitySample
            anchorClassName="anchor-name:--visible-anchor"
            anchorLabel="visible anchor"
            anchorState="visible"
            className="position-vis:always"
            expectation="The real panel remains painted beside its visible anchor."
            panelDetail="always"
            panelTitle="panel remains"
            positionAnchorClassName="position-anchor:--visible-anchor"
          />
        ),
      },
    ],
  },
  {
    title: "Overflow guard",
    note: "no-overflow suppresses an anchored panel when its chosen placement would exceed the relevant viewport or scrollport.",
    samples: [
      {
        key: "position-visibility-overflow",
        node: (
          <PositionVisibilitySample
            anchorClassName="anchor-name:--overflow-anchor"
            anchorLabel="edge anchor"
            anchorState="edge"
            className="position-vis:no-overflow"
            expectation="The right-side anchored panel exceeds the available position area, so the browser suppresses it."
            panelDetail="would overflow"
            panelTitle="guarded panel"
            positionAnchorClassName="position-anchor:--overflow-anchor"
          />
        ),
      },
    ],
  },
  {
    title: "Combined guards",
    note: "Bracket syntax emits both guard keywords, but a browser must support every member before this becomes a live combined guard.",
    samples: [
      {
        key: "position-visibility-combined",
        node: (
          <AnchorStructureReference
            tokens={["position-vis:[anchors-valid_no-overflow]"]}
            message="the combined value includes anchors-valid, which current Chromium does not accept; no hand-hidden panel stands in for that unsupported behavior."
            support={<BrowserGatedCssNote property="position-visibility" value="anchors-valid no-overflow" effect="a live two-condition guard" />}
          />
        ),
      },
    ],
  },
  {
    title: "Authored values",
    note: "CSS variables keep the selected position-visibility guard configurable per component instance.",
    samples: [
      {
        key: "position-visibility-authored",
        node: (
          <PositionVisibilitySample
            anchorClassName="anchor-name:--variable-anchor"
            anchorLabel="variable anchor"
            anchorState="visible"
            className="position-vis:$visibility"
            expectation="--visibility resolves to always, so the real panel remains painted."
            panelDetail="var(--visibility)"
            panelTitle="panel remains"
            positionAnchorClassName="position-anchor:--variable-anchor"
            surfaceClassName="$visibility:always"
          />
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when the guard should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "position-visibility-globals", node: <PositionVisibilityGlobalKeywordsSample /> }],
  },
];

export function PositionVisibilityDemo() {
  return (
    <PositioningCanvas
      title="position-visibility"
      intro="Controls when an anchor-positioned element is hidden because its anchor is invalid, invisible, or overflowing."
      property="position-visibility"
      label="position-vis:"
      note="Position visibility guards anchor-positioned UI when anchors are missing, hidden, or would push the panel out of the available area."
      exampleGroups={positionVisibilityExampleGroups}
      extraReferenceRows={positionVisibilityExtraReferenceRows}
    />
  );
}

const tryStepClassName = "p-y:[3px] p-x:[6px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_16%,transparent)] bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] text-color:[color-mix(in_oklab,currentColor_68%,transparent)] font-size:[11.5px] font-weight:5x";
const positionTrySceneClassName = `${demoCompactFrameClassName} d:grid gap:[10px] min-w:0 overflow:hidden box-sizing:border`;
const positionTryInfoClassName = "d:grid gap:[5px] min-w:0";
const positionTryStepsClassName = "d:flex flex-wrap:wrap gap:[5px] min-w:0";
const positionTrySurfaceClassName = "position:relative anchor-scope:--try-anchor min-w:0 min-h:[176px] overflow:hidden border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const positionTryAnchorPlacementClassNames = {
  right: "i-t:[72px] i-r:2x",
  top: "i-t:2x i-l:[calc(50%_-_36px)]",
} as const;
const positionTryPanelClassName = `${anchorDemoPanelLayoutClassName} w:[126px] min-w:0 min-h:[54px] bg-color:#f8fafc text-color:#111827 border-width:1 border-style:solid border-color:[color-mix(in_oklab,#0f766e_62%,currentColor)]`;

function TryStep({ children }: { children: string }) {
  return <span className={tryStepClassName}>{children}</span>;
}

function PositionTryLiveSample({
  anchorPlacement,
  className,
  detail,
  panelLabel,
  preferredArea,
  steps,
  surfaceClassName,
  tokens = [className],
}: {
  anchorPlacement: keyof typeof positionTryAnchorPlacementClassNames;
  className: string;
  detail: ReactNode;
  panelLabel: string;
  preferredArea: string;
  steps: readonly string[];
  surfaceClassName?: string;
  tokens?: readonly string[];
}) {
  const sceneClassName = surfaceClassName ? `${positionTrySceneClassName} ${surfaceClassName}` : positionTrySceneClassName;

  return (
    <div className={anchorDemoSampleClassName}>
      <AnchorTokenRow tokens={tokens} />
      <div className={sceneClassName}>
        <div className={positionTryInfoClassName}>
          <strong className="font-size:[12.5px]">Real candidate list</strong>
          <span className="font-size:[11.5px] line-height:[1.4] text-color:[color-mix(in_oklab,currentColor_62%,transparent)]">{detail}</span>
          <div className={positionTryStepsClassName}>
            {steps.map((step) => (
              <TryStep key={step}>{step}</TryStep>
            ))}
          </div>
        </div>
        <div className={positionTrySurfaceClassName} data-anchor-demo="live">
          <span className={anchorDemoGuideClassName}>Live overflow boundary</span>
          <span className={`anchor-name:--try-anchor position:absolute ${positionTryAnchorPlacementClassNames[anchorPlacement]} ${anchorDemoTargetClassName}`}>anchor</span>
          <span className={`position:absolute position-anchor:--try-anchor ${preferredArea} ${className} ${positionTryPanelClassName}`} data-anchor-live-panel="">
            {panelLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

const positionTryGlobalTokens = ["position-try:inherit", "position-try:initial", "position-try:revert", "position-try:revert-layer", "position-try:unset"] as const;
const positionTryGlobalSourceHint = "position-try:inherit position-try:initial position-try:revert position-try:revert-layer position-try:unset";

function PositionTryGlobalKeywordsSample() {
  return <AnchorStructureReference tokens={positionTryGlobalTokens} sourceHint={positionTryGlobalSourceHint} message="cascade keywords source the shorthand through inheritance or rollback; they are not separate fallback geometries to draw." />;
}

const positionTryExtraReferenceRows = [
  standardGeneratedReferenceRow("position-try:[most-height_flip-block]", "position-try:most-height flip-block;", "Sets the try order and fallback list together in the shorthand."),
  standardGeneratedReferenceRow("position-try:--fallback", "position-try:--fallback;", "References a named @position-try option."),
  standardGeneratedReferenceRow("position-try:$try", "position-try:var(--try);", "Reads the complete position-try shorthand value from a CSS variable."),
  standardGeneratedReferenceRow("position-try:inherit", "position-try:inherit;", "Inherits both position-try subproperties."),
  standardGeneratedReferenceRow("position-try:initial", "position-try:initial;", "Resets both position-try subproperties to their initial values."),
  standardGeneratedReferenceRow("position-try:revert", "position-try:revert;", "Reverts both position-try subproperties through the cascade."),
  standardGeneratedReferenceRow("position-try:revert-layer", "position-try:revert-layer;", "Reverts both position-try subproperties through the current cascade layer."),
  standardGeneratedReferenceRow("position-try:unset", "position-try:unset;", "Unsets both position-try subproperties through inheritance rules."),
];

const positionTryExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Fallback shorthand",
    note: "Every panel starts with a real preferred position-area. The displayed position-try class—not a top/left drawing—lets the browser keep or replace that area when it does not fit.",
    samples: [
      {
        key: "position-try-support",
        node: <BrowserGatedCssNote property="position-try" value="flip-block" effect="identical fallback selection in every browser" />,
      },
      {
        key: "position-try-fallbacks-live",
        node: (
          <div className={anchorDemoGridClassName}>
            <PositionTryLiveSample anchorPlacement="top" className="position-try:none" detail="The preferred top area is kept because this shorthand supplies no fallback candidate." panelLabel="top / no fallback" preferredArea="position-area:top" steps={["preferred: top", "none"]} />
            <PositionTryLiveSample anchorPlacement="top" className="position-try:flip-block" detail="The top area is too short for the panel, so a supporting browser can flip it to block-end." panelLabel="flip-block panel" preferredArea="position-area:top" steps={["preferred: top", "flip-block"]} />
            <PositionTryLiveSample anchorPlacement="right" className="position-try:top" detail="The right area is too narrow, so top is supplied as the fallback area." panelLabel="top fallback panel" preferredArea="position-area:right" steps={["preferred: right", "top"]} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Order and fallback together",
    note: "Bracket syntax emits the real order and fallback list. The compact cards constrain an edge so the browser has an actual overflow decision to make.",
    samples: [
      {
        key: "position-try-order-fallbacks",
        node: (
          <div className={anchorDemoGridClassName}>
            <PositionTryLiveSample anchorPlacement="top" className="position-try:[most-height_flip-block]" detail="most-height orders the candidates; flip-block supplies the alternate side." panelLabel="ordered block panel" preferredArea="position-area:top" steps={["most-height", "flip-block"]} />
            <PositionTryLiveSample
              anchorPlacement="right"
              className="position-try:[most-width_flip-inline,_--fallback]"
              detail="most-width orders the list; flip-inline is usable even when the later named option is not defined in this story."
              panelLabel="ordered inline panel"
              preferredArea="position-area:right"
              steps={["most-width", "flip-inline", "--fallback"]}
            />
          </div>
        ),
      },
    ],
  },
  {
    title: "Named and variable values",
    note: "A dashed identifier only becomes a live fallback when a matching @position-try rule exists. The variable example resolves to flip-block and drives a real placement.",
    samples: [
      {
        key: "position-try-authored",
        node: (
          <div className={anchorDemoGridClassName}>
            <AnchorStructureReference
              tokens={["position-try:--fallback"]}
              message="this story deliberately has no matching @position-try --fallback rule, so drawing a chosen side would falsely claim a live result."
              support={<BrowserGatedCssNote property="position-try" value="--fallback" effect="a named fallback without a matching @position-try rule" />}
            />
            <PositionTryLiveSample
              anchorPlacement="top"
              className="position-try:$try"
              detail="--try resolves to flip-block on this card; the real panel can move below the top-edge anchor."
              panelLabel="variable flip panel"
              preferredArea="position-area:top"
              steps={["preferred: top", "var(--try)"]}
              surfaceClassName="$try:flip-block"
            />
          </div>
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when the shorthand should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "position-try-globals", node: <PositionTryGlobalKeywordsSample /> }],
  },
];

export function PositionTryDemo() {
  return (
    <PositioningCanvas
      title="position-try"
      intro="Sets anchor-position fallback order and fallback candidates with one shorthand."
      property="position-try"
      label="position-try:"
      note="The shorthand is useful when the try order and fallback list belong together as one anchor-positioning decision."
      exampleGroups={positionTryExampleGroups}
      extraReferenceRows={positionTryExtraReferenceRows}
    />
  );
}
