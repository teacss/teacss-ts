import type { CSSProperties, ReactNode } from "react";
import { demoCompactFrame as frame, TokenLabel } from "./DemoPrimitives";
import { PositioningCanvas } from "./PositioningGuidance";
import { type StandardGeneratedExampleGroup, standardGeneratedReferenceRow } from "./StandardGeneratedSections";

const box = { background: "#0f766e", color: "#fff", padding: "6px 10px" } as const;
const anchorSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const anchorSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 280px", minWidth: 0 };
const anchorSampleLabel: CSSProperties = { margin: 0, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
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
    <p style={anchorSampleLabel}>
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

const positionAnchorSurface: CSSProperties = { ...anchorSurface, minHeight: 156, placeItems: "stretch", alignItems: "stretch", padding: 14 };
const positionAnchorTarget: CSSProperties = { ...anchorTarget, position: "absolute", insetInlineStart: 18, insetBlockStart: 58, minWidth: 118 };
const positionAnchorPanel: CSSProperties = { ...anchorCallout, insetInlineStart: "auto", insetBlockStart: "auto", insetInlineEnd: 16, insetBlockEnd: 16, top: "auto", left: "auto", minWidth: 152, boxShadow: "0 10px 22px rgb(15 23 42 / 0.16)" };
const positionAnchorGuide: CSSProperties = { position: "absolute", insetInlineStart: 14, insetBlockStart: 12, fontSize: 11.5, color: "color-mix(in oklab, currentColor 58%, transparent)" };
const positionAnchorLine: CSSProperties = { position: "absolute", insetInlineStart: 122, insetInlineEnd: 168, insetBlockStart: 76, height: 1, background: "color-mix(in oklab, currentColor 18%, transparent)" };

function PositionAnchorPairSample({ anchorClassName, anchorLabel, className, panelLabel, surfaceStyle, tokens = [className] }: { anchorClassName: string; anchorLabel: ReactNode; className: string; panelLabel: ReactNode; surfaceStyle?: CSSProperties; tokens?: readonly string[] }) {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={{ ...positionAnchorSurface, ...surfaceStyle }}>
        <span style={positionAnchorGuide}>anchor target + positioned panel</span>
        <span aria-hidden="true" style={positionAnchorLine} />
        <span className={anchorClassName} style={positionAnchorTarget}>
          {anchorLabel}
        </span>
        <span className={`${className} position-area:top`} style={positionAnchorPanel}>
          {panelLabel}
        </span>
      </div>
    </div>
  );
}

function PositionAnchorAutoSample() {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={["position-anchor:auto"]} />
      <div style={positionAnchorSurface}>
        <span style={positionAnchorGuide}>default anchor selection</span>
        <span className="anchor-name:--anchor" style={positionAnchorTarget}>
          --anchor
        </span>
        <span className="position-anchor:auto position-area:top" style={{ ...positionAnchorPanel, background: "#64748b" }}>
          auto
        </span>
      </div>
    </div>
  );
}

function PositionAnchorGlobalKeywordsSample() {
  const tokens = ["position-anchor:inherit", "position-anchor:initial", "position-anchor:revert", "position-anchor:revert-layer", "position-anchor:unset"] as const;

  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={{ ...anchorScopeSurface, minHeight: 108, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", alignItems: "center" }}>
        <span className="position-anchor:inherit" style={anchorScopeTarget}>
          inherit
        </span>
        <span className="position-anchor:initial" style={anchorScopeTarget}>
          initial
        </span>
        <span className="position-anchor:revert" style={anchorScopeTarget}>
          revert
        </span>
        <span className="position-anchor:revert-layer" style={anchorScopeTarget}>
          revert-layer
        </span>
        <span className="position-anchor:unset" style={anchorScopeTarget}>
          unset
        </span>
      </div>
    </div>
  );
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
          <div style={anchorSamples}>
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
          <div style={anchorSamples}>
            <PositionAnchorPairSample className="position-anchor:--menu" anchorClassName="anchor-name:--menu" anchorLabel="--menu" panelLabel="custom --menu" />
            <PositionAnchorPairSample className="position-anchor:[--menu]" anchorClassName="anchor-name:--menu" anchorLabel="--menu" panelLabel="var(--menu)" surfaceStyle={{ "--menu": "--menu" } as CSSProperties} />
            <PositionAnchorPairSample className="position-anchor:$anchor" anchorClassName="anchor-name:--menu" anchorLabel="--menu" panelLabel="var(--anchor)" surfaceStyle={{ "--anchor": "--menu" } as CSSProperties} />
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

const positionAreaSurface: CSSProperties = { ...frame, position: "relative", minHeight: 178, padding: 12, overflow: "hidden", boxSizing: "border-box" };
const positionAreaAnchor: CSSProperties = { ...anchorTarget, position: "absolute", insetInlineStart: "50%", insetBlockStart: "50%", minWidth: 82, minHeight: 34, transform: "translate(-50%, -50%)", background: "#134e4a", zIndex: 1 };
const positionAreaChip: CSSProperties = { ...box, position: "absolute", minWidth: 94, textAlign: "center", boxShadow: "0 8px 18px rgb(15 23 42 / 0.12)", zIndex: 2 };
const positionAreaGuideLine: CSSProperties = { position: "absolute", insetInlineStart: 12, insetInlineEnd: 12, insetBlockStart: "50%", height: 1, background: "color-mix(in oklab, currentColor 12%, transparent)" };
const positionAreaGuideColumn: CSSProperties = { position: "absolute", insetBlockStart: 12, insetBlockEnd: 12, insetInlineStart: "50%", width: 1, background: "color-mix(in oklab, currentColor 12%, transparent)" };
const positionAreaTokenSurface: CSSProperties = { ...frame, minHeight: 132, padding: 12, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", alignItems: "center", boxSizing: "border-box" };
const positionAreaTokenChip: CSSProperties = { ...box, minWidth: 104, textAlign: "center" };

function PositionAreaMapSample({ children, tokens }: { children: ReactNode; tokens: readonly string[] }) {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={positionAreaSurface}>
        <span aria-hidden="true" style={positionAreaGuideLine} />
        <span aria-hidden="true" style={positionAreaGuideColumn} />
        <span className="anchor-name:--anchor" style={positionAreaAnchor}>
          anchor
        </span>
        {children}
      </div>
    </div>
  );
}

function PositionAreaChip({ className, label, style }: { className: string; label: ReactNode; style: CSSProperties }) {
  return (
    <span className={`position-anchor:--anchor ${className}`} style={{ ...positionAreaChip, ...style }}>
      {label}
    </span>
  );
}

function PositionAreaTokenCloudSample({ surfaceStyle, tokens }: { surfaceStyle?: CSSProperties; tokens: readonly string[] }) {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={{ ...positionAreaTokenSurface, ...surfaceStyle }}>
        <span className="anchor-name:--anchor" style={{ ...positionAreaTokenChip, background: "#134e4a" }}>
          anchor
        </span>
        {tokens.map((token) => (
          <span className={`position-anchor:--anchor ${token}`} key={token} style={positionAreaTokenChip}>
            {token.slice("position-area:".length)}
          </span>
        ))}
      </div>
    </div>
  );
}

function PositionAreaGlobalKeywordsSample() {
  const tokens = ["position-area:inherit", "position-area:initial", "position-area:revert", "position-area:revert-layer", "position-area:unset"] as const;

  return <PositionAreaTokenCloudSample tokens={tokens} />;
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
    note: "Physical keywords choose the top, bottom, left, right, or center area around the anchor.",
    samples: [
      {
        key: "position-area-physical",
        node: (
          <PositionAreaMapSample tokens={positionAreaPhysicalTokens}>
            <PositionAreaChip className="position-area:top" label="top" style={{ insetInlineStart: "50%", insetBlockStart: 12, transform: "translateX(-50%)" }} />
            <PositionAreaChip className="position-area:bottom" label="bottom" style={{ insetInlineStart: "50%", insetBlockEnd: 12, transform: "translateX(-50%)" }} />
            <PositionAreaChip className="position-area:left" label="left" style={{ insetInlineStart: 12, insetBlockStart: "50%", transform: "translateY(-50%)" }} />
            <PositionAreaChip className="position-area:right" label="right" style={{ insetInlineEnd: 12, insetBlockStart: "50%", transform: "translateY(-50%)" }} />
            <PositionAreaChip className="position-area:center" label="center" style={{ insetInlineStart: "50%", insetBlockStart: "50%", minHeight: 72, minWidth: 132, display: "grid", alignItems: "end", transform: "translate(-50%, -50%)", background: "#14b8a6", zIndex: 0 }} />
          </PositionAreaMapSample>
        ),
      },
    ],
  },
  {
    title: "Logical regions",
    note: "Logical keywords follow writing mode and self-alignment instead of hard-coding physical sides.",
    samples: [
      {
        key: "position-area-logical",
        node: (
          <div style={anchorSamples}>
            <PositionAreaTokenCloudSample tokens={positionAreaLogicalTokens} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Axis regions",
    note: "x-* and y-* keywords select the explicit axis start or end region.",
    samples: [
      {
        key: "position-area-axis",
        node: (
          <PositionAreaMapSample tokens={positionAreaAxisTokens}>
            <PositionAreaChip className="position-area:x-start" label="x-start" style={{ insetInlineStart: 12, insetBlockStart: "50%", transform: "translateY(-50%)" }} />
            <PositionAreaChip className="position-area:x-end" label="x-end" style={{ insetInlineEnd: 12, insetBlockStart: "50%", transform: "translateY(-50%)" }} />
            <PositionAreaChip className="position-area:y-start" label="y-start" style={{ insetInlineStart: "50%", insetBlockStart: 12, transform: "translateX(-50%)" }} />
            <PositionAreaChip className="position-area:y-end" label="y-end" style={{ insetInlineStart: "50%", insetBlockEnd: 12, transform: "translateX(-50%)" }} />
          </PositionAreaMapSample>
        ),
      },
    ],
  },
  {
    title: "Span regions",
    note: "Span keywords let the positioned element occupy a larger region from a side, axis, or logical edge.",
    samples: [{ key: "position-area-span", node: <PositionAreaTokenCloudSample tokens={positionAreaSpanTokens} /> }],
  },
  {
    title: "Arbitrary pairs",
    note: "Bracket syntax preserves two-word position-area pairs such as top left and bottom right.",
    samples: [
      {
        key: "position-area-pairs",
        node: (
          <PositionAreaMapSample tokens={positionAreaPairTokens}>
            <PositionAreaChip className="position-area:[top_left]" label="top left" style={{ insetInlineStart: 12, insetBlockStart: 12 }} />
            <PositionAreaChip className="position-area:[bottom_right]" label="bottom right" style={{ insetInlineEnd: 12, insetBlockEnd: 12 }} />
          </PositionAreaMapSample>
        ),
      },
    ],
  },
  {
    title: "Disabled and authored values",
    note: "position-area:none clears the preferred area; CSS variables keep component-specific placement configurable.",
    samples: [{ key: "position-area-authored", node: <PositionAreaTokenCloudSample surfaceStyle={{ "--area": "top" } as CSSProperties} tokens={positionAreaAuthoredTokens} /> }],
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

function PositionVisibilityScene({ className, anchorLabel, panelTitle, panelDetail, status, overflow = false, dimAnchor = false, combined = false }: { className: string; anchorLabel: string; panelTitle: string; panelDetail: string; status: string; overflow?: boolean; dimAnchor?: boolean; combined?: boolean }) {
  const suppressed = status === "suppressed";

  return (
    <div style={{ ...frame, minHeight: 152, display: "grid", gridTemplateColumns: "minmax(110px, 0.85fr) minmax(170px, 1.15fr)", gap: 12, alignItems: "stretch", overflow: "hidden" }}>
      <div style={{ display: "grid", alignContent: "center", gap: 8, minWidth: 0 }}>
        <span style={{ fontSize: 11.5, color: "color-mix(in oklab, currentColor 58%, transparent)" }}>{combined ? "two guards" : status}</span>
        <span
          style={{
            ...box,
            width: "fit-content",
            opacity: dimAnchor ? 0.42 : 1,
            outline: anchorLabel === "missing anchor" ? "1px dashed color-mix(in oklab, currentColor 34%, transparent)" : undefined,
            background: anchorLabel === "missing anchor" ? "transparent" : box.background,
            color: anchorLabel === "missing anchor" ? "color-mix(in oklab, currentColor 58%, transparent)" : box.color,
          }}
        >
          {anchorLabel}
        </span>
      </div>

      <div style={{ position: "relative", minHeight: 124, border: "1px solid color-mix(in oklab, currentColor 12%, transparent)", background: "linear-gradient(135deg, color-mix(in oklab, currentColor 6%, transparent), color-mix(in oklab, currentColor 2%, transparent))", overflow: overflow ? "hidden" : "visible" }}>
        <span style={{ position: "absolute", insetInlineStart: 10, insetBlockStart: 8, fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>{overflow ? "viewport edge" : "anchor field"}</span>
        <div
          className={className}
          style={{
            position: "absolute",
            insetBlockStart: 42,
            insetInlineStart: overflow ? "58%" : "18%",
            width: 126,
            minHeight: 62,
            display: "grid",
            alignContent: "center",
            justifyItems: "center",
            gap: 3,
            padding: 10,
            border: suppressed ? "1px dashed color-mix(in oklab, currentColor 30%, transparent)" : "1px solid color-mix(in oklab, #0f766e 60%, currentColor)",
            background: suppressed ? "color-mix(in oklab, currentColor 4%, transparent)" : "#f8fafc",
            color: suppressed ? "color-mix(in oklab, currentColor 52%, transparent)" : "#111827",
            opacity: suppressed ? 0.52 : 1,
            boxShadow: suppressed ? "none" : "0 12px 28px rgb(15 23 42 / 0.14)",
          }}
        >
          <strong style={{ fontSize: 12 }}>{panelTitle}</strong>
          <span style={{ fontSize: 11.5, textAlign: "center" }}>{panelDetail}</span>
        </div>
      </div>
    </div>
  );
}

function PositionVisibilitySample({ className, scene, surfaceStyle, tokens = [className] }: { className: string; scene: ReactNode; surfaceStyle?: CSSProperties; tokens?: readonly string[] }) {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={surfaceStyle}>{scene}</div>
    </div>
  );
}

const positionVisibilityGlobalTokens = ["position-vis:inherit", "position-vis:initial", "position-vis:revert", "position-vis:revert-layer", "position-vis:unset"] as const;

function PositionVisibilityGlobalKeywordsSample() {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={positionVisibilityGlobalTokens} />
      <div style={{ ...anchorScopeSurface, minHeight: 108, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", alignItems: "center" }}>
        <span className="position-vis:inherit" style={anchorScopeTarget}>
          inherit
        </span>
        <span className="position-vis:initial" style={anchorScopeTarget}>
          initial
        </span>
        <span className="position-vis:revert" style={anchorScopeTarget}>
          revert
        </span>
        <span className="position-vis:revert-layer" style={anchorScopeTarget}>
          revert-layer
        </span>
        <span className="position-vis:unset" style={anchorScopeTarget}>
          unset
        </span>
      </div>
    </div>
  );
}

const positionVisibilityExtraReferenceRows = [standardGeneratedReferenceRow("position-vis:$visibility", "position-visibility:var(--visibility);", "Reads the position-visibility guard from a CSS variable.")];

const positionVisibilityExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Anchor state guards",
    note: "always keeps the positioned panel represented, while anchors-valid and anchors-visible suppress it when the anchor cannot resolve or is not visible.",
    samples: [
      {
        key: "position-visibility-anchor-state",
        node: (
          <div style={anchorSamples}>
            <PositionVisibilitySample className="position-vis:always" scene={<PositionVisibilityScene className="position-vis:always" anchorLabel="visible anchor" panelTitle="panel remains" panelDetail="always" status="visible" />} />
            <PositionVisibilitySample className="position-vis:anchors-valid" scene={<PositionVisibilityScene className="position-vis:anchors-valid" anchorLabel="missing anchor" panelTitle="panel hidden" panelDetail="invalid anchor" status="suppressed" />} />
            <PositionVisibilitySample className="position-vis:anchors-visible" scene={<PositionVisibilityScene className="position-vis:anchors-visible" anchorLabel="hidden anchor" panelTitle="panel hidden" panelDetail="anchor not visible" status="suppressed" dimAnchor />} />
          </div>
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
        node: <PositionVisibilitySample className="position-vis:no-overflow" scene={<PositionVisibilityScene className="position-vis:no-overflow" anchorLabel="edge anchor" panelTitle="panel hidden" panelDetail="would overflow" status="suppressed" overflow />} />,
      },
    ],
  },
  {
    title: "Combined guards",
    note: "Bracket syntax keeps multiple guard keywords together when the anchor must resolve and the positioned panel must fit.",
    samples: [
      {
        key: "position-visibility-combined",
        node: <PositionVisibilitySample className="position-vis:[anchors-valid_no-overflow]" scene={<PositionVisibilityScene className="position-vis:[anchors-valid_no-overflow]" anchorLabel="valid anchor" panelTitle="panel allowed" panelDetail="valid + fits" status="visible" combined />} />,
      },
    ],
  },
  {
    title: "Authored values",
    note: "CSS variables keep the selected position-visibility guard configurable per component instance.",
    samples: [
      {
        key: "position-visibility-authored",
        node: <PositionVisibilitySample className="position-vis:$visibility" surfaceStyle={{ "--visibility": "always" } as CSSProperties} scene={<PositionVisibilityScene className="position-vis:$visibility" anchorLabel="variable guard" panelTitle="panel remains" panelDetail="var(--visibility)" status="visible" />} />,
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

function TryStep({ children, active = false }: { children: string; active?: boolean }) {
  return (
    <span
      style={{
        padding: "3px 6px",
        border: active ? "1px solid color-mix(in oklab, #0f766e 70%, currentColor)" : "1px solid color-mix(in oklab, currentColor 16%, transparent)",
        background: active ? "#0f766e" : "color-mix(in oklab, currentColor 4%, transparent)",
        color: active ? "#fff" : "color-mix(in oklab, currentColor 62%, transparent)",
        fontSize: 11.5,
        fontWeight: active ? 650 : 500,
      }}
    >
      {children}
    </span>
  );
}

function PositionTryFallbackScene({ className, result, detail, steps, placement }: { className: string; result: string; detail: string; steps: string[]; placement: "clipped" | "block" | "inline" | "start" | "x" | "y" | "top" | "inlineEnd" | "span" | "named" | "ordered" }) {
  const panelStyle =
    placement === "clipped"
      ? { insetBlockStart: -8, insetInlineEnd: 18, opacity: 0.58 }
      : placement === "block"
        ? { insetBlockStart: 76, insetInlineEnd: 18 }
        : placement === "inline"
          ? { insetBlockStart: 38, insetInlineStart: 10, width: 112 }
          : placement === "start"
            ? { insetBlockStart: 38, insetInlineStart: 10, width: 112 }
            : placement === "x"
              ? { insetBlockStart: 38, insetInlineStart: 10, width: 112 }
              : placement === "y"
                ? { insetBlockStart: 84, insetInlineEnd: 18 }
                : placement === "top"
                  ? { insetBlockStart: 22, insetInlineStart: "42%" }
                  : placement === "inlineEnd"
                    ? { insetBlockStart: 54, insetInlineEnd: 8 }
                    : placement === "span"
                      ? { insetBlockStart: 56, insetInlineStart: 28, insetInlineEnd: 28, width: "auto" }
                      : placement === "named"
                        ? { insetBlockStart: 74, insetInlineStart: 12, width: 118 }
                        : { insetBlockStart: 72, insetInlineStart: 22, width: 118 };

  return (
    <div style={{ ...frame, minHeight: 166, display: "grid", gridTemplateColumns: "minmax(128px, 0.85fr) minmax(220px, 1.15fr)", gap: 12, alignItems: "stretch", overflow: "hidden" }}>
      <div style={{ display: "grid", alignContent: "center", gap: 10, minWidth: 0 }}>
        <strong style={{ fontSize: 12.5 }}>{result}</strong>
        <span style={{ fontSize: 11.5, lineHeight: 1.35, color: "color-mix(in oklab, currentColor 58%, transparent)" }}>{detail}</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {steps.map((step, index) => (
            <TryStep key={step} active={index === steps.length - 1}>
              {step}
            </TryStep>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", minHeight: 142, border: "1px solid color-mix(in oklab, currentColor 12%, transparent)", background: "linear-gradient(135deg, color-mix(in oklab, currentColor 6%, transparent), color-mix(in oklab, currentColor 2%, transparent))", overflow: "hidden" }}>
        <span style={{ position: "absolute", insetBlockStart: 9, insetInlineStart: 10, fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>viewport edge</span>
        <span style={{ ...box, position: "absolute", insetBlockStart: 34, insetInlineEnd: 18, fontSize: 12 }}>anchor</span>
        <span style={{ position: "absolute", insetBlockStart: -10, insetInlineEnd: 18, width: 116, minHeight: 46, display: "grid", placeItems: "center", border: "1px dashed color-mix(in oklab, currentColor 30%, transparent)", color: "color-mix(in oklab, currentColor 48%, transparent)", fontSize: 11.5 }}>
          preferred
        </span>
        <div
          className={className}
          style={{
            position: "absolute",
            width: 126,
            minHeight: 52,
            display: "grid",
            alignContent: "center",
            justifyItems: "center",
            gap: 3,
            padding: 9,
            border: "1px solid color-mix(in oklab, #0f766e 62%, currentColor)",
            background: "#f8fafc",
            color: "#111827",
            boxShadow: "0 12px 28px rgb(15 23 42 / 0.14)",
            ...panelStyle,
          }}
        >
          <strong style={{ fontSize: 12 }}>{result}</strong>
          <span style={{ fontSize: 11.5 }}>{detail}</span>
        </div>
      </div>
    </div>
  );
}

function PositionTryFallbackSample({ className, scene, surfaceStyle, tokens = [className] }: { className: string; scene: ReactNode; surfaceStyle?: CSSProperties; tokens?: readonly string[] }) {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={surfaceStyle}>{scene}</div>
    </div>
  );
}

const positionTryGlobalTokens = ["position-try:inherit", "position-try:initial", "position-try:revert", "position-try:revert-layer", "position-try:unset"] as const;

function PositionTryGlobalKeywordsSample() {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={positionTryGlobalTokens} />
      <div style={{ ...anchorScopeSurface, minHeight: 108, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", alignItems: "center" }}>
        <span className="position-try:inherit" style={anchorScopeTarget}>
          inherit
        </span>
        <span className="position-try:initial" style={anchorScopeTarget}>
          initial
        </span>
        <span className="position-try:revert" style={anchorScopeTarget}>
          revert
        </span>
        <span className="position-try:revert-layer" style={anchorScopeTarget}>
          revert-layer
        </span>
        <span className="position-try:unset" style={anchorScopeTarget}>
          unset
        </span>
      </div>
    </div>
  );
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
    note: "position-try:* sets the fallback list and leaves position-try-order at its initial normal order when no order value is supplied.",
    samples: [
      {
        key: "position-try-fallbacks",
        node: (
          <div style={anchorSamples}>
            <PositionTryFallbackSample className="position-try:none" scene={<PositionTryFallbackScene className="position-try:none" result="preferred overflows" detail="no fallback" steps={["preferred"]} placement="clipped" />} />
            <PositionTryFallbackSample className="position-try:flip-block" scene={<PositionTryFallbackScene className="position-try:flip-block" result="flipped block" detail="below anchor" steps={["preferred", "flip-block"]} placement="block" />} />
            <PositionTryFallbackSample className="position-try:top" scene={<PositionTryFallbackScene className="position-try:top" result="top area" detail="above anchor" steps={["preferred", "top"]} placement="top" />} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Order and fallback together",
    note: "Bracket syntax keeps the order keyword and fallback list together when the shorthand needs both pieces.",
    samples: [
      {
        key: "position-try-order-fallbacks",
        node: (
          <div style={anchorSamples}>
            <PositionTryFallbackSample className="position-try:[most-height_flip-block]" scene={<PositionTryFallbackScene className="position-try:[most-height_flip-block]" result="most height" detail="flip block" steps={["most-height", "flip-block"]} placement="block" />} />
            <PositionTryFallbackSample
              className="position-try:[most-width_flip-inline,_--fallback]"
              scene={<PositionTryFallbackScene className="position-try:[most-width_flip-inline,_--fallback]" result="wide then named" detail="fallback list" steps={["most-width", "flip-inline", "--fallback"]} placement="ordered" />}
            />
          </div>
        ),
      },
    ],
  },
  {
    title: "Named and variable values",
    note: "Dashed identifiers reference named @position-try rules; CSS variables can hold a complete shorthand value.",
    samples: [
      {
        key: "position-try-authored",
        node: (
          <div style={anchorSamples}>
            <PositionTryFallbackSample className="position-try:--fallback" scene={<PositionTryFallbackScene className="position-try:--fallback" result="named try option" detail="--fallback" steps={["preferred", "--fallback"]} placement="named" />} />
            <PositionTryFallbackSample className="position-try:$try" surfaceStyle={{ "--try": "flip-block" } as CSSProperties} scene={<PositionTryFallbackScene className="position-try:$try" result="variable shorthand" detail="var(--try)" steps={["preferred", "var(--try)"]} placement="block" />} />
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
