import type { CSSProperties, ReactNode } from "react";
import { demoCompactFrame as frame, TokenLabel } from "./DemoPrimitives";
import { PositioningCanvas } from "./PositioningGuidance";
import { type StandardGeneratedExampleGroup, standardGeneratedReferenceRow } from "./StandardGeneratedSections";

const box = { background: "#0f766e", color: "#fff", padding: "6px 10px" } as const;
const displaySamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const displaySample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 190px", minWidth: 0 };
const displaySampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const displaySurface: CSSProperties = { ...frame, minHeight: 74, padding: 12, overflow: "auto", boxSizing: "border-box" };
const displayTextSurface: CSSProperties = { ...frame, minHeight: 74, padding: 12, overflow: "auto", boxSizing: "border-box", lineHeight: 1.8 };

function DisplayToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function DisplayContainerSample({ className, children, style }: { className: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={displaySample}>
      <p style={displaySampleLabel}>
        <DisplayToken className={className} />
      </p>
      <div className={className} style={{ ...displaySurface, ...style }}>
        {children}
      </div>
    </div>
  );
}

function DisplayTextSample({ className, children, style }: { className: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={displaySample}>
      <p style={displaySampleLabel}>
        <DisplayToken className={className} />
      </p>
      <div style={displayTextSurface}>
        text{" "}
        <span className={className} style={{ ...box, width: 92, ...style }}>
          {children}
        </span>{" "}
        text wraps beside it
      </div>
    </div>
  );
}

function DisplayNoneSample({ className }: { className: string }) {
  return (
    <div style={displaySample}>
      <p style={displaySampleLabel}>
        <DisplayToken className={className} />
      </p>
      <div style={{ ...displaySurface, display: "flex", gap: 8, alignItems: "center" }}>
        <span style={box}>before</span>
        <span className={className} style={box}>
          removed
        </span>
        <span style={box}>after</span>
      </div>
    </div>
  );
}

const displayExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Flex and grid containers",
    note: "display:flex creates a one-dimensional flex container. display:grid creates a two-dimensional grid container.",
    samples: [
      {
        key: "display-containers",
        node: (
          <div style={displaySamples}>
            <DisplayContainerSample className="display:flex" style={{ gap: 8, alignItems: "center" }}>
              <span style={box}>a</span>
              <span style={box}>b</span>
            </DisplayContainerSample>
            <DisplayContainerSample className="display:grid" style={{ gap: 8, gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              <span style={box}>1</span>
              <span style={box}>2</span>
              <span style={box}>3</span>
            </DisplayContainerSample>
          </div>
        ),
      },
    ],
  },
  {
    title: "Inline participation",
    note: "display:inline-block stays in text flow while accepting width and height. display:inline flows as text and ignores normal box sizing.",
    samples: [
      {
        key: "display-inline",
        node: (
          <div style={displaySamples}>
            <DisplayTextSample className="display:inline-block">inline-block</DisplayTextSample>
            <DisplayTextSample className="display:inline">inline</DisplayTextSample>
          </div>
        ),
      },
    ],
  },
  {
    title: "Removed boxes",
    note: "display:none removes the element and its children from layout and painting, so adjacent content closes the gap.",
    samples: [{ key: "display-none", node: <DisplayNoneSample className="display:none" /> }],
  },
  {
    title: "Bare aliases",
    note: "Bare display keywords emit the same display CSS when the shorter class is easier to read in markup.",
    samples: [
      {
        key: "display-bare",
        node: (
          <div style={displaySamples}>
            <DisplayContainerSample className="flex" style={{ gap: 8, alignItems: "center" }}>
              <span style={box}>flex</span>
              <span style={box}>alias</span>
            </DisplayContainerSample>
            <DisplayNoneSample className="hidden" />
          </div>
        ),
      },
    ],
  },
];

const boxSizingSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const boxSizingSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 245px", minWidth: 0 };
const boxSizingSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const boxSizingSurface: CSSProperties = { ...frame, minHeight: 128, padding: 14, overflow: "auto", boxSizing: "border-box" };
const boxSizingGuide: CSSProperties = { width: 160, height: 5, borderRadius: 2, background: "color-mix(in oklab, currentColor 16%, transparent)" };

function BoxSizingToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function BoxSizingSample({ className, label }: { className: string; label: string }) {
  return (
    <div style={boxSizingSample}>
      <p style={boxSizingSampleLabel}>
        <BoxSizingToken className={className} />
      </p>
      <div style={boxSizingSurface}>
        <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
          <span style={{ fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>declared width: 160px</span>
          <span aria-hidden="true" style={boxSizingGuide} />
          <div className={className} style={{ ...box, width: 160, padding: 16, border: "4px solid #134e4a" }}>
            {label}
          </div>
        </div>
      </div>
    </div>
  );
}

const boxSizingExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "TeaCSS shorthands",
    note: "box-sizing:border emits border-box and keeps padding and border inside the declared width. box-sizing:content emits content-box and adds padding and border outside it.",
    samples: [
      {
        key: "box-sizing-shorthands",
        node: (
          <div style={boxSizingSamples}>
            <BoxSizingSample className="box-sizing:border" label="outer stays 160px" />
            <BoxSizingSample className="box-sizing:content" label="outer grows" />
          </div>
        ),
      },
    ],
  },
  {
    title: "CSS keyword spellings",
    note: "box-sizing:border-box and box-sizing:content-box keep the full CSS keyword visible when that is clearer than the shorthand.",
    samples: [
      {
        key: "box-sizing-keywords",
        node: (
          <div style={boxSizingSamples}>
            <BoxSizingSample className="box-sizing:border-box" label="border-box" />
            <BoxSizingSample className="box-sizing:content-box" label="content-box" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Bare aliases",
    note: "border-box and content-box emit the same box-sizing CSS without the property prefix.",
    samples: [
      {
        key: "box-sizing-aliases",
        node: (
          <div style={boxSizingSamples}>
            <BoxSizingSample className="border-box" label="border-box" />
            <BoxSizingSample className="content-box" label="content-box" />
          </div>
        ),
      },
    ],
  },
];

const floatSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const floatSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 245px", minWidth: 0 };
const floatSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const floatSurface: CSSProperties = { ...frame, minHeight: 118, padding: 12, overflow: "auto", boxSizing: "border-box", lineHeight: 1.55, unicodeBidi: "plaintext" };
const floatCopy = "Inline content wraps around the floated box and then continues below it when the line needs more space.";

function FloatToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function FloatWrapSample({ className, dir = "ltr", label }: { className: string; dir?: "ltr" | "rtl"; label: string }) {
  const side = className.includes("right") || className.endsWith(":end") || className.endsWith("inline-end") ? "end" : "start";
  const margin = side === "end" ? { marginInlineStart: 10 } : { marginInlineEnd: 10 };

  return (
    <div style={floatSample}>
      <p style={floatSampleLabel}>
        <FloatToken className={className} />
      </p>
      <div dir={dir} style={floatSurface}>
        <span style={{ display: "block", marginBottom: 6, fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>dir={dir}</span>
        <span className={className} style={{ ...box, ...margin, marginBlockEnd: 6 }}>
          {label}
        </span>
        {floatCopy} {floatCopy}
      </div>
    </div>
  );
}

function FloatNoneSample() {
  return (
    <div style={floatSample}>
      <p style={floatSampleLabel}>
        <FloatToken className="float:none" />
      </p>
      <div style={floatSurface}>
        <span>Text stays in normal flow before </span>
        <span className="float:none" style={box}>
          none
        </span>
        <span> and after the element; no side wrapping slot is created.</span>
      </div>
    </div>
  );
}

const floatExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Physical sides",
    note: "float:left and float:right pin the box to the physical side so following inline content wraps around it.",
    samples: [
      {
        key: "float-physical",
        node: (
          <div style={floatSamples}>
            <FloatWrapSample className="float:left" label="left" />
            <FloatWrapSample className="float:right" label="right" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical shorthands",
    note: "float:start and float:end map to logical inline-start and inline-end, so the side follows the element direction.",
    samples: [
      {
        key: "float-logical-shorthands",
        node: (
          <div style={floatSamples}>
            <FloatWrapSample className="float:start" label="start" />
            <FloatWrapSample className="float:end" dir="rtl" label="end" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical keywords",
    note: "float:inline-start and float:inline-end expose the CSS logical keywords directly when that spelling is clearer.",
    samples: [
      {
        key: "float-logical-keywords",
        node: (
          <div style={floatSamples}>
            <FloatWrapSample className="float:inline-start" dir="rtl" label="inline-start" />
            <FloatWrapSample className="float:inline-end" label="inline-end" />
          </div>
        ),
      },
    ],
  },
  {
    title: "No floating",
    note: "float:none keeps the element in normal flow so surrounding inline content does not wrap around a floated side.",
    samples: [{ key: "float-none", node: <FloatNoneSample /> }],
  },
];

const clearSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const clearSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 245px", minWidth: 0 };
const clearSampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const clearSurface: CSSProperties = { ...frame, minHeight: 136, padding: 12, overflow: "auto", boxSizing: "border-box", lineHeight: 1.45, unicodeBidi: "plaintext" };
const clearLine: CSSProperties = { margin: "8px 0 0", padding: "6px 8px", background: "color-mix(in oklab, #0f766e 10%, transparent)", border: "1px solid color-mix(in oklab, #0f766e 42%, transparent)", color: "#134e4a", fontWeight: 650 };

function ClearToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function ClearSample({ className, dir = "ltr", floats, label }: { className: string; dir?: "ltr" | "rtl"; floats: readonly { className: string; label: string }[]; label: string }) {
  return (
    <div style={clearSample}>
      <p style={clearSampleLabel}>
        <ClearToken className={className} />
      </p>
      <div dir={dir} style={clearSurface}>
        <span dir="ltr" style={{ display: "block", marginBottom: 6, fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>
          dir={dir}
        </span>
        {floats.map((item) => {
          const isEnd = item.className.includes("right") || item.className.endsWith(":end") || item.className.endsWith("inline-end");
          const margin = isEnd ? { marginInlineStart: 8 } : { marginInlineEnd: 8 };

          return (
            <span key={item.className} className={item.className} style={{ ...box, ...margin, marginBlockEnd: 6 }}>
              {item.label}
            </span>
          );
        })}
        <p dir="ltr" style={{ margin: 0 }}>
          Text before the clearing box wraps beside the floated sibling.
        </p>
        <div className={className} style={clearLine}>
          {label}
        </div>
        <p dir="ltr" style={{ margin: "6px 0 0", fontSize: 12.5, color: "color-mix(in oklab, currentColor 58%, transparent)" }}>
          Following content starts after the clear decision.
        </p>
      </div>
    </div>
  );
}

const clearExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Physical sides",
    note: "clear:left clears earlier left floats. clear:right clears earlier right floats. clear:both clears either physical side.",
    samples: [
      {
        key: "clear-physical",
        node: (
          <div style={clearSamples}>
            <ClearSample className="clear:left" floats={[{ className: "float:left", label: "left float" }]} label="clear:left" />
            <ClearSample className="clear:right" floats={[{ className: "float:right", label: "right float" }]} label="clear:right" />
            <ClearSample
              className="clear:both"
              floats={[
                { className: "float:left", label: "left float" },
                { className: "float:right", label: "right float" },
              ]}
              label="clear:both"
            />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical shorthands",
    note: "clear:start and clear:end map to logical inline-start and inline-end, following the element direction.",
    samples: [
      {
        key: "clear-logical-shorthands",
        node: (
          <div style={clearSamples}>
            <ClearSample className="clear:start" floats={[{ className: "float:start", label: "start float" }]} label="clear:start" />
            <ClearSample className="clear:end" dir="rtl" floats={[{ className: "float:end", label: "end float" }]} label="clear:end" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical keywords",
    note: "clear:inline-start and clear:inline-end expose the CSS logical keywords directly when that spelling is clearer.",
    samples: [
      {
        key: "clear-logical-keywords",
        node: (
          <div style={clearSamples}>
            <ClearSample className="clear:inline-start" dir="rtl" floats={[{ className: "float:inline-start", label: "inline-start float" }]} label="clear:inline-start" />
            <ClearSample className="clear:inline-end" floats={[{ className: "float:inline-end", label: "inline-end float" }]} label="clear:inline-end" />
          </div>
        ),
      },
    ],
  },
  {
    title: "No clearing",
    note: "clear:none leaves the element in normal flow, so it does not wait for preceding floats to finish.",
    samples: [{ key: "clear-none", node: <ClearSample className="clear:none" floats={[{ className: "float:left", label: "left float" }]} label="clear:none" /> }],
  },
];

const visibilitySamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const visibilitySample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 220px", minWidth: 0 };
const visibilitySampleLabel: CSSProperties = { margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const visibilitySurface: CSSProperties = { ...frame, minHeight: 74, padding: 12, overflow: "auto", boxSizing: "border-box" };

function VisibilityToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function VisibilityInlineSample({ className, target = "target" }: { className: string; target?: string }) {
  return (
    <div style={visibilitySample}>
      <p style={visibilitySampleLabel}>
        <VisibilityToken className={className} />
      </p>
      <div style={{ ...visibilitySurface, display: "flex", gap: 8, alignItems: "center" }}>
        <span style={box}>before</span>
        <span className={className} style={box}>
          {target}
        </span>
        <span style={box}>after</span>
      </div>
    </div>
  );
}

function VisibilityCollapseSample({ className }: { className: string }) {
  return (
    <div style={visibilitySample}>
      <p style={visibilitySampleLabel}>
        <VisibilityToken className={className} />
      </p>
      <div style={visibilitySurface}>
        <table style={{ borderCollapse: "collapse", minWidth: 180 }}>
          <tbody>
            <tr>
              <td style={box}>row 1</td>
            </tr>
            <tr className={className}>
              <td style={box}>row 2</td>
            </tr>
            <tr>
              <td style={box}>row 3</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

const visibilityExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Visibility keywords",
    note: "vis:visible paints the element normally. vis:hidden hides painting while preserving the element's layout slot.",
    samples: [
      {
        key: "visibility-keywords",
        node: (
          <div style={visibilitySamples}>
            <VisibilityInlineSample className="vis:visible" target="visible" />
            <VisibilityInlineSample className="vis:hidden" target="hidden" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Bare aliases",
    note: "visible and invisible emit the same common visibility states without the vis: prefix.",
    samples: [
      {
        key: "visibility-aliases",
        node: (
          <div style={visibilitySamples}>
            <VisibilityInlineSample className="visible" target="visible" />
            <VisibilityInlineSample className="invisible" target="invisible" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Table collapse",
    note: "vis:collapse collapses table rows or columns where supported; otherwise it behaves much like hidden.",
    samples: [{ key: "visibility-collapse", node: <VisibilityCollapseSample className="vis:collapse" /> }],
  },
];

const positionSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const positionSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 230px", minWidth: 0 };
const positionSampleLabel: CSSProperties = { margin: 0, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const positionSurface: CSSProperties = { ...frame, minHeight: 92, padding: 12, overflow: "hidden", boxSizing: "border-box" };

function PositionToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function PositionTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p style={positionSampleLabel}>
      {tokens.map((token) => (
        <PositionToken key={token} className={token} />
      ))}
    </p>
  );
}

function PositionFlowSample({ className, label }: { className: string; label: string }) {
  return (
    <div style={positionSample}>
      <PositionTokenRow tokens={[className, "top:1x", "left:2x"]} />
      <div style={{ ...positionSurface, minHeight: 86, display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ ...box, opacity: 0.52 }}>before</span>
        <span className={`${className} top:1x left:2x`} style={box}>
          {label}
        </span>
        <span style={{ ...box, opacity: 0.52 }}>after</span>
      </div>
    </div>
  );
}

function PositionCornerSample({ containerClassName, childClassName }: { containerClassName: string; childClassName: string }) {
  return (
    <div style={positionSample}>
      <PositionTokenRow tokens={[containerClassName, childClassName, "top:2x", "right:2x"]} />
      <div className={containerClassName} style={{ ...positionSurface, minHeight: 104 }}>
        <span style={{ fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>containing block</span>
        <span className={`${childClassName} top:2x right:2x z-index:10`} style={box}>
          top-right
        </span>
        <span className={`${childClassName} bottom:2x left:2x z-index:10`} style={box}>
          bottom-left
        </span>
      </div>
    </div>
  );
}

function PositionFixedSample({ className }: { className: string }) {
  return (
    <div style={positionSample}>
      <PositionTokenRow tokens={[className, "top:2x", "right:2x"]} />
      <div style={{ ...positionSurface, minHeight: 96, position: "relative", transform: "translateZ(0)" }}>
        <span style={{ fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>transformed viewport</span>
        <span className={`${className} top:2x right:2x z-index:10`} style={box}>
          fixed
        </span>
      </div>
    </div>
  );
}

function PositionStickySample({ className }: { className: string }) {
  return (
    <div style={positionSample}>
      <PositionTokenRow tokens={[className, "top:0"]} />
      <div style={{ ...positionSurface, height: 128, overflow: "auto", padding: 0 }}>
        <div className={`${className} top:0 z-index:10`} style={box}>
          sticky header
        </div>
        <div style={{ padding: 8, display: "grid", gap: 6 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} style={{ ...box, background: "#2dd4bf" }}>
              row {i + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const positionExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Normal and relative flow",
    note: "position:static keeps the normal flow box and ignores inset offsets. position:relative keeps its slot but can be nudged by inset utilities.",
    samples: [
      {
        key: "position-flow",
        node: (
          <div style={positionSamples}>
            <PositionFlowSample className="position:static" label="static" />
            <PositionFlowSample className="position:relative" label="relative" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Absolute positioning",
    note: "position:absolute removes the child from normal flow and positions it against the nearest positioned ancestor.",
    samples: [
      {
        key: "position-absolute",
        node: <PositionCornerSample containerClassName="position:relative" childClassName="position:absolute" />,
      },
    ],
  },
  {
    title: "Viewport and sticky layers",
    note: "position:fixed pins to the viewport. position:sticky flows normally until the scroll container reaches the chosen inset.",
    samples: [
      {
        key: "position-layered",
        node: (
          <div style={positionSamples}>
            <PositionFixedSample className="position:fixed" />
            <PositionStickySample className="position:sticky" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Bare aliases",
    note: "Bare position keywords emit the same CSS when the shorter class is easier to read in markup.",
    samples: [
      {
        key: "position-bare",
        node: (
          <div style={positionSamples}>
            <PositionCornerSample containerClassName="relative" childClassName="absolute" />
            <PositionStickySample className="sticky" />
          </div>
        ),
      },
    ],
  },
];

const zIndexSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 260px", minWidth: 0 };
const zIndexSampleLabel: CSSProperties = { margin: 0, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const zIndexSurface: CSSProperties = { ...frame, minHeight: 156, padding: 12, overflow: "hidden", boxSizing: "border-box", position: "relative", isolation: "isolate" };
const zIndexGuide: CSSProperties = { position: "absolute", inset: "42px 16px 28px", border: "1px dashed color-mix(in oklab, currentColor 22%, transparent)", background: "color-mix(in oklab, currentColor 4%, transparent)" };
const zIndexLayer: CSSProperties = { ...box, minWidth: 78, textAlign: "center", boxShadow: "0 10px 22px rgb(15 23 42 / 0.18)", border: "1px solid rgb(255 255 255 / 0.24)" };

type ZIndexLayer = {
  className: string;
  label: string;
  style: CSSProperties;
};

function ZIndexToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function ZIndexTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p style={zIndexSampleLabel}>
      {tokens.map((token) => (
        <ZIndexToken key={token} className={token} />
      ))}
    </p>
  );
}

function ZIndexStackSample({ layers, surfaceStyle }: { layers: readonly ZIndexLayer[]; surfaceStyle?: CSSProperties }) {
  return (
    <div style={zIndexSample}>
      <ZIndexTokenRow tokens={layers.map((layer) => layer.className)} />
      <div className="relative" style={{ ...zIndexSurface, ...surfaceStyle }}>
        <span style={{ position: "absolute", top: 12, left: 12, fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>same stacking context</span>
        <span aria-hidden="true" style={zIndexGuide} />
        <span className="absolute z-index:auto" style={{ ...zIndexLayer, top: 54, left: 20, background: "#64748b" }}>
          baseline
        </span>
        {layers.map((layer) => (
          <span key={layer.className} className={`absolute ${layer.className}`} style={{ ...zIndexLayer, ...layer.style }}>
            {layer.label}
          </span>
        ))}
      </div>
    </div>
  );
}

const zIndexExtraReferenceRows = [
  standardGeneratedReferenceRow("z-index:5", "z-index:5;", "Uses any numeric stacking level through the z-index: dynamic form."),
  standardGeneratedReferenceRow("z-index:[5]", "z-index:5;", "Uses bracket syntax for an exact z-index value."),
  standardGeneratedReferenceRow("z-index:$layer", "z-index:var(--layer);", "Reads the stacking level from a CSS variable."),
  standardGeneratedReferenceRow("z-index:inherit", "z-index:inherit;", "Inherits the z-index value from the parent."),
  standardGeneratedReferenceRow("z-index:initial", "z-index:initial;", "Resets z-index to its initial value."),
  standardGeneratedReferenceRow("z-index:revert", "z-index:revert;", "Reverts z-index to the previous cascade origin."),
  standardGeneratedReferenceRow("z-index:revert-layer", "z-index:revert-layer;", "Reverts z-index within the current cascade layer."),
  standardGeneratedReferenceRow("z-index:unset", "z-index:unset;", "Unsets z-index according to the normal cascade rules."),
];

const zIndexExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Stacking levels",
    note: "z-index:1, z-index:10, and z-index:100 assign positive stacking levels. Larger values paint above lower values in the same stacking context.",
    samples: [
      {
        key: "z-index-levels",
        node: (
          <ZIndexStackSample
            layers={[
              { className: "z-index:1", label: "z-index:1", style: { top: 64, left: 88, background: "#14b8a6" } },
              { className: "z-index:10", label: "z-index:10", style: { top: 82, left: 146, background: "#0f766e" } },
              { className: "z-index:100", label: "z-index:100", style: { top: 100, left: 204, background: "#134e4a" } },
            ]}
          />
        ),
      },
    ],
  },
  {
    title: "Auto and negative",
    note: "z-index:auto keeps normal stacking order. z-index:-1 places a positioned element behind auto and positive siblings inside the same stacking context.",
    samples: [
      {
        key: "z-index-auto-negative",
        node: (
          <ZIndexStackSample
            layers={[
              { className: "z-index:-1", label: "z-index:-1", style: { top: 76, left: 92, background: "#334155" } },
              { className: "z-index:auto", label: "z-index:auto", style: { top: 96, left: 150, background: "#0f766e" } },
            ]}
          />
        ),
      },
    ],
  },
  {
    title: "Authored values",
    note: "z-index:<num> accepts numeric levels. Brackets preserve an exact value, and $ variables read the level from a CSS custom property.",
    samples: [
      {
        key: "z-index-authored",
        node: (
          <ZIndexStackSample
            surfaceStyle={{ "--layer": 20 } as CSSProperties}
            layers={[
              { className: "z-index:5", label: "z-index:5", style: { top: 70, left: 92, background: "#0ea5e9" } },
              { className: "z-index:[5]", label: "z-index:[5]", style: { top: 88, left: 150, background: "#0284c7" } },
              { className: "z-index:$layer", label: "z-index:$layer", style: { top: 106, left: 208, background: "#0f766e" } },
            ]}
          />
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available through z-index: when the stacking level should come from inheritance, reset, or cascade rollback.",
    samples: [
      {
        key: "z-index-globals",
        node: (
          <ZIndexStackSample
            surfaceStyle={{ zIndex: 12 }}
            layers={[
              { className: "z-index:inherit", label: "inherit", style: { top: 58, left: 54, background: "#0f766e" } },
              { className: "z-index:initial", label: "initial", style: { top: 82, left: 116, background: "#64748b" } },
              { className: "z-index:revert", label: "revert", style: { top: 106, left: 172, background: "#475569" } },
              { className: "z-index:revert-layer", label: "revert-layer", style: { top: 58, left: 238, background: "#334155" } },
              { className: "z-index:unset", label: "unset", style: { top: 116, left: 300, background: "#134e4a" } },
            ]}
          />
        ),
      },
    ],
  },
];

// Per-property demos keep reference tokens and visual examples together; each
// token carries its specific usage explanation in the hover card.

export function DisplayDemo() {
  return (
    <PositioningCanvas
      title="display"
      intro="Switches the box's outer/inner display mode — flex, grid, inline-block, inline, and none."
      property="display"
      label="display: / display"
      note="Display controls whether a box behaves like block, inline, flex, grid, table, ruby, list item, contents, or none. Bare aliases emit the same display CSS."
      exampleGroups={displayExampleGroups}
    />
  );
}

export function PositionDemo() {
  return (
    <PositioningCanvas
      title="position"
      intro="Pins a positioned child to its containing block, and keeps a sticky element in view while scrolling."
      property="position"
      label="position: / bare shorthands"
      note="Choose how the element participates in normal flow before using inset, z-index, or sticky offsets."
      exampleGroups={positionExampleGroups}
    />
  );
}

export function VisibilityDemo() {
  return (
    <PositioningCanvas
      title="visibility"
      intro="Hides an element while keeping (or collapsing) its layout space."
      property="visibility"
      label="vis:"
      note="Visibility changes painting without removing the element from layout. Bare aliases cover the common visible, invisible, and collapse states."
      exampleGroups={visibilityExampleGroups}
    />
  );
}

export function FloatDemo() {
  return <PositioningCanvas title="float" intro="Floats the element so surrounding text wraps around it." property="float" label="float:" note="Float pulls a box to one side and lets inline content wrap around it. Logical values follow writing mode." exampleGroups={floatExampleGroups} />;
}

export function BoxSizingDemo() {
  return (
    <PositioningCanvas
      title="box-sizing"
      intro="Decides whether width/height include padding and border. `border-box` and `content-box` are also available as bare values (no prefix)."
      property="box-sizing"
      label="box-sizing:"
      note="Box sizing utilities choose whether width and height include padding and border. Bare `border-box` and `content-box` are grouped separately below."
      exampleGroups={boxSizingExampleGroups}
    />
  );
}

export function ClearDemo() {
  return <PositioningCanvas title="clear" intro="Pushes the element below any preceding floated siblings." property="clear" label="clear:" note="Clear moves an element below earlier floats. Logical values clear the start or end side for the current writing mode." exampleGroups={clearExampleGroups} />;
}

export function ZIndexDemo() {
  return (
    <PositioningCanvas
      title="z-index"
      intro="Controls stacking order of positioned, overlapping boxes."
      property="z-index"
      label="z-index:"
      note="z-index only compares boxes inside the same stacking context, so it works best with positioned or stacking-context elements."
      exampleGroups={zIndexExampleGroups}
      extraReferenceRows={zIndexExtraReferenceRows}
    />
  );
}

const overlaySamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const overlaySample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 320px", minWidth: 0 };
const overlaySampleLabel: CSSProperties = { margin: 0, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };

function OverlayToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function OverlayTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p style={overlaySampleLabel}>
      {tokens.map((token) => (
        <OverlayToken key={token} className={token} />
      ))}
    </p>
  );
}

function OverlayLayerSample({ className, panelStyle, state, supporting, tokens = [className] }: { className: string; panelStyle?: CSSProperties; state: "closing" | "removed"; supporting: string; tokens?: readonly string[] }) {
  const isClosing = state === "closing";

  return (
    <div style={overlaySample}>
      <OverlayTokenRow tokens={tokens} />
      <div style={{ ...frame, position: "relative", minHeight: 172, overflow: "hidden", display: "grid", gridTemplateColumns: "minmax(0, 1fr) 132px", gap: 12, alignItems: "stretch" }}>
        <div style={{ display: "grid", gap: 7, alignContent: "start", minWidth: 0 }}>
          <div style={{ height: 10, width: "68%", borderRadius: 2, background: "color-mix(in oklab, currentColor 16%, transparent)" }} />
          <div style={{ height: 10, width: "92%", borderRadius: 2, background: "color-mix(in oklab, currentColor 10%, transparent)" }} />
          <div style={{ height: 10, width: "78%", borderRadius: 2, background: "color-mix(in oklab, currentColor 10%, transparent)" }} />
          <span style={{ ...box, width: "fit-content", marginTop: 8 }}>open popover</span>
          <p style={{ margin: "8px 0 0", fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)" }}>{supporting}</p>
        </div>

        <div style={{ position: "relative", minHeight: 132, border: "1px solid color-mix(in oklab, currentColor 12%, transparent)", background: "color-mix(in oklab, currentColor 4%, transparent)" }}>
          {isClosing ? <div style={{ position: "absolute", inset: 0, background: "rgb(15 23 42 / 0.28)" }} /> : null}
          <div
            className={className}
            style={{
              position: "absolute",
              insetInline: 14,
              top: isClosing ? 26 : 70,
              minHeight: 74,
              display: "grid",
              alignContent: "center",
              justifyItems: "center",
              gap: 4,
              padding: 12,
              border: "1px solid color-mix(in oklab, #0f766e 58%, currentColor)",
              background: isClosing ? "#f8fafc" : "color-mix(in oklab, currentColor 8%, transparent)",
              color: isClosing ? "#111827" : "color-mix(in oklab, currentColor 45%, transparent)",
              boxShadow: isClosing ? "0 18px 38px rgb(15 23 42 / 0.24)" : "none",
              opacity: isClosing ? 1 : 0.54,
              outline: isClosing ? "3px solid rgb(20 184 166 / 0.22)" : "1px dashed color-mix(in oklab, currentColor 22%, transparent)",
              ...panelStyle,
            }}
          >
            <strong style={{ fontSize: 12.5 }}>{isClosing ? "top-layer panel" : "no overlay panel"}</strong>
            <span style={{ fontSize: 11.5 }}>{isClosing ? "discrete exit" : "removed immediately"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function OverlayGlobalKeywordsSample() {
  const tokens = ["overlay:inherit", "overlay:initial", "overlay:revert", "overlay:revert-layer", "overlay:unset"] as const;

  return (
    <div style={overlaySample}>
      <OverlayTokenRow tokens={tokens} />
      <div style={{ ...frame, minHeight: 136, display: "grid", gap: 8, alignContent: "start", overflow: "auto" }}>
        <p style={{ margin: 0, fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)" }}>Cascade keywords choose where the overlay value comes from while keeping the same top-layer transition surface.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <span className="overlay:inherit" style={{ ...box, minWidth: 86, textAlign: "center" }}>
            inherit
          </span>
          <span className="overlay:initial" style={{ ...box, minWidth: 86, textAlign: "center" }}>
            initial
          </span>
          <span className="overlay:revert" style={{ ...box, minWidth: 86, textAlign: "center" }}>
            revert
          </span>
          <span className="overlay:revert-layer" style={{ ...box, minWidth: 86, textAlign: "center" }}>
            revert-layer
          </span>
          <span className="overlay:unset" style={{ ...box, minWidth: 86, textAlign: "center" }}>
            unset
          </span>
        </div>
      </div>
    </div>
  );
}

const overlayExtraReferenceRows = [standardGeneratedReferenceRow("overlay:[auto]", "overlay:auto;", "Uses bracket syntax for an exact overlay value."), standardGeneratedReferenceRow("overlay:$overlay", "overlay:var(--overlay);", "Reads the overlay value from a CSS variable.")];

const overlayExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Top-layer transition states",
    note: "overlay:auto preserves top-layer rendering during a discrete exit. overlay:none lets the panel disappear immediately.",
    samples: [
      {
        key: "overlay-keywords",
        node: (
          <div style={overlaySamples}>
            <OverlayLayerSample className="overlay:auto" state="closing" supporting="The page stays dimmed while the panel finishes its exit." />
            <OverlayLayerSample className="overlay:none" state="removed" supporting="The page returns to normal immediately because no overlay exit state is kept." />
          </div>
        ),
      },
    ],
  },
  {
    title: "Authored values",
    note: "Bracket syntax preserves an exact overlay value. $ variables allow a custom property to decide whether the top-layer overlay is kept.",
    samples: [
      {
        key: "overlay-authored",
        node: (
          <div style={overlaySamples}>
            <OverlayLayerSample className="overlay:[auto]" state="closing" supporting="Bracket syntax emits the exact auto value for the discrete overlay exit." />
            <OverlayLayerSample className="overlay:$overlay" panelStyle={{ "--overlay": "auto" } as CSSProperties} state="closing" supporting="The custom property resolves to auto, so the panel remains represented during exit." />
          </div>
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when overlay should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "overlay-globals", node: <OverlayGlobalKeywordsSample /> }],
  },
];

export function OverlayDemo() {
  return (
    <PositioningCanvas
      title="overlay"
      intro="Controls whether a top-layer element remains rendered as an overlay while display or overlay changes transition discretely."
      property="overlay"
      label="overlay:"
      note="Overlay utilities are useful for discrete top-layer exits, where a popover or dialog needs to remain represented during its closing transition."
      exampleGroups={overlayExampleGroups}
      extraReferenceRows={overlayExtraReferenceRows}
    />
  );
}

const insetSamples: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start" };
const insetSample: CSSProperties = { display: "grid", gap: 6, flex: "1 1 220px", minWidth: 0 };
const insetSampleLabel: CSSProperties = { margin: 0, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", fontSize: 12, color: "color-mix(in oklab, currentColor 58%, transparent)", overflowWrap: "anywhere", wordBreak: "break-word" };
const insetSurface: CSSProperties = { ...frame, position: "relative", minHeight: 112, padding: 12, overflow: "hidden", boxSizing: "border-box" };
const insetTarget: CSSProperties = { ...box, minWidth: 78, minHeight: 30, boxSizing: "border-box", display: "grid", placeItems: "center", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 12, lineHeight: 1.2, textAlign: "center", whiteSpace: "nowrap" };

function InsetToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function InsetTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p style={insetSampleLabel}>
      {tokens.map((token) => (
        <InsetToken key={token} className={token} />
      ))}
    </p>
  );
}

function InsetBoxSample({ className, dir, label = className, style, surfaceStyle, tokens = [className] }: { className: string; dir?: "ltr" | "rtl"; label?: ReactNode; style?: CSSProperties; surfaceStyle?: CSSProperties; tokens?: readonly string[] }) {
  return (
    <div style={insetSample}>
      <InsetTokenRow tokens={tokens} />
      <div dir={dir} className="relative" style={{ ...insetSurface, ...surfaceStyle }}>
        <span className={`absolute ${className}`} style={{ ...insetTarget, ...style }}>
          {label}
        </span>
      </div>
    </div>
  );
}

const insetExtraReferenceRows = [
  standardGeneratedReferenceRow("top:1/2", "top:50%;", "Offsets the physical top edge by half of the containing block."),
  standardGeneratedReferenceRow("top:[10px]", "top:10px;", "Uses bracket syntax for an exact top offset."),
  standardGeneratedReferenceRow("top:$gap", "top:var(--gap);", "Reads the physical top offset from a CSS variable."),
];

const insetExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "All sides",
    note: "inset:* pins every edge of an absolutely positioned child inside its positioned parent.",
    samples: [
      {
        key: "inset-all-sides",
        node: (
          <div style={insetSamples}>
            <InsetBoxSample className="inset:4x" label="inset:4x" />
          </div>
        ),
      },
    ],
  },
  {
    title: "Axis shorthands",
    note: "inset-x:* writes logical inline offsets. inset-y:* writes logical block offsets.",
    samples: [
      {
        key: "inset-axis",
        node: (
          <div style={insetSamples}>
            <InsetBoxSample className="inset-x:4x" label="inset-x:4x" style={{ top: 34, height: 30 }} />
            <InsetBoxSample className="inset-y:4x" label="inset-y:4x" style={{ left: 64, width: 94 }} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Physical edges",
    note: "top, right, bottom, and left target one physical side directly.",
    samples: [
      {
        key: "inset-physical",
        node: (
          <div style={insetSamples}>
            <InsetBoxSample className="top:2x" label="top:2x" style={{ left: 20 }} />
            <InsetBoxSample className="right:2x" label="right:2x" style={{ top: 34 }} />
            <InsetBoxSample className="bottom:2x" label="bottom:2x" style={{ left: 20 }} />
            <InsetBoxSample className="left:2x" label="left:2x" style={{ top: 34 }} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical inline edges",
    note: "inset-x-start:* and inset-x-end:* write logical inline offsets, so the physical side follows writing direction.",
    samples: [
      {
        key: "inset-logical-edges",
        node: (
          <div style={insetSamples}>
            <InsetBoxSample className="inset-x-start:2x" label="inset-x-start:2x" style={{ top: 34, minWidth: 138 }} />
            <InsetBoxSample className="inset-x-end:2x" label="inset-x-end:2x" style={{ top: 34, minWidth: 128 }} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical block edges",
    note: "inset-y-start:* and inset-y-end:* target one logical block side.",
    samples: [
      {
        key: "inset-logical-block-edges",
        node: (
          <div style={insetSamples}>
            <InsetBoxSample className="inset-y-start:2x" label="inset-y-start:2x" style={{ left: 20, minWidth: 132 }} />
            <InsetBoxSample className="inset-y-end:2x" label="inset-y-end:2x" style={{ left: 20, minWidth: 124 }} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Supported value forms",
    note: "Inset offsets accept auto, full, fractions, negative spacing, bracket values, and CSS variables.",
    samples: [
      {
        key: "inset-supported-forms",
        node: (
          <div style={insetSamples}>
            <InsetBoxSample className="top:auto" label="top:auto" style={{ left: 20 }} />
            <InsetBoxSample className="top:full" label="top:full" style={{ left: 20, transform: "translateY(-100%)" }} />
            <InsetBoxSample className="top:1/2" label="top:1/2" style={{ left: 20, transform: "translateY(-50%)" }} />
            <InsetBoxSample className="top:-2x" label="top:-2x" style={{ left: 20 }} />
            <InsetBoxSample className="top:[10px]" label="top:[10px]" style={{ left: 20 }} />
            <InsetBoxSample className="top:$gap" label="top:$gap" surfaceStyle={{ "--gap": "22px" } as CSSProperties} style={{ left: 20 }} />
          </div>
        ),
      },
    ],
  },
];

export function InsetDemo() {
  return (
    <PositioningCanvas
      title="inset"
      intro="Offsets positioned elements with the spacing axis model: all edges, logical axes, logical edges, or physical edges."
      property="inset"
      label="inset: / inset-x: / inset-y: / inset-*-*: / physical edges"
      note="Inset utilities live in the spacing family because their values are distances. They affect positioned elements; top/right/bottom/left are physical edges, while inset-x/inset-y follow logical axes."
      exampleGroups={insetExampleGroups}
      extraReferenceRows={insetExtraReferenceRows}
    />
  );
}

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

const positionTryFallbacksGlobalTokens = ["position-try-fallbacks:inherit", "position-try-fallbacks:initial", "position-try-fallbacks:revert", "position-try-fallbacks:revert-layer", "position-try-fallbacks:unset"] as const;

function PositionTryFallbacksGlobalKeywordsSample() {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={positionTryFallbacksGlobalTokens} />
      <div style={{ ...anchorScopeSurface, minHeight: 108, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", alignItems: "center" }}>
        <span className="position-try-fallbacks:inherit" style={anchorScopeTarget}>
          inherit
        </span>
        <span className="position-try-fallbacks:initial" style={anchorScopeTarget}>
          initial
        </span>
        <span className="position-try-fallbacks:revert" style={anchorScopeTarget}>
          revert
        </span>
        <span className="position-try-fallbacks:revert-layer" style={anchorScopeTarget}>
          revert-layer
        </span>
        <span className="position-try-fallbacks:unset" style={anchorScopeTarget}>
          unset
        </span>
      </div>
    </div>
  );
}

const positionTryFallbacksExtraReferenceRows = [
  standardGeneratedReferenceRow("position-try-fallbacks:flip-x", "position-try-fallbacks:flip-x;", "Tries the opposite physical x-axis side when the preferred placement does not fit."),
  standardGeneratedReferenceRow("position-try-fallbacks:flip-y", "position-try-fallbacks:flip-y;", "Tries the opposite physical y-axis side when the preferred placement does not fit."),
  standardGeneratedReferenceRow("position-try-fallbacks:span-all", "position-try-fallbacks:span-all;", "Uses a spanning anchor-position area as a fallback candidate."),
  standardGeneratedReferenceRow("position-try-fallbacks:$fallbacks", "position-try-fallbacks:var(--fallbacks);", "Reads the fallback placement list from a CSS variable."),
  standardGeneratedReferenceRow("position-try-fallbacks:inherit", "position-try-fallbacks:inherit;", "Inherits the position-try-fallbacks list."),
  standardGeneratedReferenceRow("position-try-fallbacks:initial", "position-try-fallbacks:initial;", "Resets position-try-fallbacks to its initial value."),
  standardGeneratedReferenceRow("position-try-fallbacks:revert", "position-try-fallbacks:revert;", "Reverts position-try-fallbacks through the cascade."),
  standardGeneratedReferenceRow("position-try-fallbacks:revert-layer", "position-try-fallbacks:revert-layer;", "Reverts position-try-fallbacks through the current cascade layer."),
  standardGeneratedReferenceRow("position-try-fallbacks:unset", "position-try-fallbacks:unset;", "Unsets position-try-fallbacks through inheritance rules."),
];

const positionTryFallbacksExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Preferred placement",
    note: "position-try-fallbacks:none keeps only the preferred placement, so an overflowing panel has no alternate candidate.",
    samples: [
      {
        key: "position-try-fallbacks-none",
        node: <PositionTryFallbackSample className="position-try-fallbacks:none" scene={<PositionTryFallbackScene className="position-try-fallbacks:none" result="preferred overflows" detail="no fallback" steps={["preferred"]} placement="clipped" />} />,
      },
    ],
  },
  {
    title: "Built-in flips",
    note: "Flip keywords try the opposite block, inline, logical start, or physical axis side when the preferred side is crowded.",
    samples: [
      {
        key: "position-try-fallbacks-flips",
        node: (
          <div style={anchorSamples}>
            <PositionTryFallbackSample className="position-try-fallbacks:flip-block" scene={<PositionTryFallbackScene className="position-try-fallbacks:flip-block" result="flipped block" detail="below anchor" steps={["preferred", "flip-block"]} placement="block" />} />
            <PositionTryFallbackSample className="position-try-fallbacks:flip-inline" scene={<PositionTryFallbackScene className="position-try-fallbacks:flip-inline" result="flipped inline" detail="left side" steps={["preferred", "flip-inline"]} placement="inline" />} />
            <PositionTryFallbackSample className="position-try-fallbacks:flip-start" scene={<PositionTryFallbackScene className="position-try-fallbacks:flip-start" result="flipped start" detail="logical start" steps={["preferred", "flip-start"]} placement="start" />} />
            <PositionTryFallbackSample className="position-try-fallbacks:flip-x" scene={<PositionTryFallbackScene className="position-try-fallbacks:flip-x" result="flipped x" detail="physical x" steps={["preferred", "flip-x"]} placement="x" />} />
            <PositionTryFallbackSample className="position-try-fallbacks:flip-y" scene={<PositionTryFallbackScene className="position-try-fallbacks:flip-y" result="flipped y" detail="physical y" steps={["preferred", "flip-y"]} placement="y" />} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Area fallback placements",
    note: "Position-area keywords can be used directly as fallback candidates when a specific anchor grid region should be tried.",
    samples: [
      {
        key: "position-try-fallbacks-areas",
        node: (
          <div style={anchorSamples}>
            <PositionTryFallbackSample className="position-try-fallbacks:top" scene={<PositionTryFallbackScene className="position-try-fallbacks:top" result="top area" detail="above anchor" steps={["preferred", "top"]} placement="top" />} />
            <PositionTryFallbackSample className="position-try-fallbacks:inline-end" scene={<PositionTryFallbackScene className="position-try-fallbacks:inline-end" result="inline end" detail="right side" steps={["preferred", "inline-end"]} placement="inlineEnd" />} />
            <PositionTryFallbackSample className="position-try-fallbacks:span-all" scene={<PositionTryFallbackScene className="position-try-fallbacks:span-all" result="span all" detail="full area" steps={["preferred", "span-all"]} placement="span" />} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Custom fallback names",
    note: "Dashed identifiers reference named @position-try options for project-specific placement recipes.",
    samples: [
      {
        key: "position-try-fallbacks-custom",
        node: <PositionTryFallbackSample className="position-try-fallbacks:--fallback" scene={<PositionTryFallbackScene className="position-try-fallbacks:--fallback" result="named try option" detail="--fallback" steps={["preferred", "--fallback"]} placement="named" />} />,
      },
    ],
  },
  {
    title: "Ordered and variable lists",
    note: "Bracket syntax preserves a comma-separated fallback list; CSS variables keep the list configurable per component.",
    samples: [
      {
        key: "position-try-fallbacks-lists",
        node: (
          <div style={anchorSamples}>
            <PositionTryFallbackSample
              className="position-try-fallbacks:[flip-inline_flip-block,_--fallback]"
              scene={<PositionTryFallbackScene className="position-try-fallbacks:[flip-inline_flip-block,_--fallback]" result="ordered fallback" detail="third option" steps={["flip-inline", "flip-block", "--fallback"]} placement="ordered" />}
            />
            <PositionTryFallbackSample
              className="position-try-fallbacks:$fallbacks"
              surfaceStyle={{ "--fallbacks": "flip-block" } as CSSProperties}
              scene={<PositionTryFallbackScene className="position-try-fallbacks:$fallbacks" result="variable list" detail="var(--fallbacks)" steps={["preferred", "var(--fallbacks)"]} placement="block" />}
            />
          </div>
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when the fallback list should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "position-try-fallbacks-globals", node: <PositionTryFallbacksGlobalKeywordsSample /> }],
  },
];

export function PositionTryFallbacksDemo() {
  return (
    <PositioningCanvas
      title="position-try-fallbacks"
      intro="Lists fallback placements for an anchor-positioned element when its preferred placement does not fit."
      property="position-try-fallbacks"
      label="position-try-fallbacks:"
      note="Fallback lists give an anchored panel alternate placements when the preferred side is clipped or crowded."
      exampleGroups={positionTryFallbacksExampleGroups}
      extraReferenceRows={positionTryFallbacksExtraReferenceRows}
    />
  );
}

function PositionTryOrderCandidate({ active, className, title, detail, style }: { active: boolean; className: string; title: string; detail: string; style: Record<string, string | number> }) {
  return (
    <div
      className={active ? className : undefined}
      style={{
        position: "absolute",
        display: "grid",
        alignContent: "center",
        justifyItems: "center",
        gap: 2,
        padding: 8,
        border: active ? "1px solid color-mix(in oklab, #0f766e 62%, currentColor)" : "1px dashed color-mix(in oklab, currentColor 26%, transparent)",
        background: active ? "#f8fafc" : "color-mix(in oklab, currentColor 4%, transparent)",
        color: active ? "#111827" : "color-mix(in oklab, currentColor 52%, transparent)",
        boxShadow: active ? "0 12px 28px rgb(15 23 42 / 0.14)" : "none",
        ...style,
      }}
    >
      <strong style={{ fontSize: 12 }}>{title}</strong>
      <span style={{ fontSize: 11.5 }}>{detail}</span>
    </div>
  );
}

function PositionTryOrderScene({ className, metric, active }: { className: string; metric: string; active: "first" | "wide" | "tall" | "block" | "inline" }) {
  return (
    <div style={{ ...frame, minHeight: 166, display: "grid", gridTemplateColumns: "minmax(126px, 0.75fr) minmax(238px, 1.25fr)", gap: 12, alignItems: "stretch", overflow: "hidden" }}>
      <div style={{ display: "grid", alignContent: "center", gap: 8, minWidth: 0 }}>
        <strong style={{ fontSize: 12.5 }}>{metric}</strong>
        <span style={{ fontSize: 11.5, lineHeight: 1.35, color: "color-mix(in oklab, currentColor 58%, transparent)" }}>The highlighted candidate is the one this ordering mode prefers.</span>
      </div>

      <div style={{ position: "relative", minHeight: 142, border: "1px solid color-mix(in oklab, currentColor 12%, transparent)", background: "linear-gradient(135deg, color-mix(in oklab, currentColor 6%, transparent), color-mix(in oklab, currentColor 2%, transparent))", overflow: "hidden" }}>
        <span style={{ ...box, position: "absolute", insetBlockStart: 57, insetInlineStart: "44%", fontSize: 12 }}>anchor</span>
        <PositionTryOrderCandidate active={active === "first"} className={className} title="source order" detail="first fit" style={{ insetBlockStart: 16, insetInlineStart: 12, width: 88, minHeight: 42 }} />
        <PositionTryOrderCandidate active={active === "wide" || active === "inline"} className={className} title={active === "inline" ? "inline axis" : "more width"} detail="wide slot" style={{ insetBlockStart: 16, insetInlineEnd: 10, width: 104, minHeight: 42 }} />
        <PositionTryOrderCandidate active={active === "tall" || active === "block"} className={className} title={active === "block" ? "block axis" : "more height"} detail="tall slot" style={{ insetBlockEnd: 12, insetInlineStart: 40, width: 88, minHeight: 64 }} />
      </div>
    </div>
  );
}

function PositionTryOrderSample({ className, scene, surfaceStyle, tokens = [className] }: { className: string; scene: ReactNode; surfaceStyle?: CSSProperties; tokens?: readonly string[] }) {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={tokens} />
      <div style={surfaceStyle}>{scene}</div>
    </div>
  );
}

const positionTryOrderGlobalTokens = ["position-try-order:inherit", "position-try-order:initial", "position-try-order:revert", "position-try-order:revert-layer", "position-try-order:unset"] as const;

function PositionTryOrderGlobalKeywordsSample() {
  return (
    <div style={anchorSample}>
      <AnchorTokenRow tokens={positionTryOrderGlobalTokens} />
      <div style={{ ...anchorScopeSurface, minHeight: 108, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "center", alignItems: "center" }}>
        <span className="position-try-order:inherit" style={anchorScopeTarget}>
          inherit
        </span>
        <span className="position-try-order:initial" style={anchorScopeTarget}>
          initial
        </span>
        <span className="position-try-order:revert" style={anchorScopeTarget}>
          revert
        </span>
        <span className="position-try-order:revert-layer" style={anchorScopeTarget}>
          revert-layer
        </span>
        <span className="position-try-order:unset" style={anchorScopeTarget}>
          unset
        </span>
      </div>
    </div>
  );
}

const positionTryOrderExtraReferenceRows = [
  standardGeneratedReferenceRow("position-try-order:[most-width]", "position-try-order:most-width;", "Uses bracket syntax for an exact authored ordering keyword."),
  standardGeneratedReferenceRow("position-try-order:$order", "position-try-order:var(--order);", "Reads the fallback ordering mode from a CSS variable."),
];

const positionTryOrderExampleGroups: readonly StandardGeneratedExampleGroup[] = [
  {
    title: "Declared order",
    note: "position-try-order:normal keeps the declared fallback order: the first candidate that fits wins.",
    samples: [
      {
        key: "position-try-order-normal",
        node: <PositionTryOrderSample className="position-try-order:normal" scene={<PositionTryOrderScene className="position-try-order:normal" metric="source order" active="first" />} />,
      },
    ],
  },
  {
    title: "Physical available size",
    note: "most-width and most-height choose the fitting candidate with the most physical horizontal or vertical room.",
    samples: [
      {
        key: "position-try-order-physical-size",
        node: (
          <div style={anchorSamples}>
            <PositionTryOrderSample className="position-try-order:most-width" scene={<PositionTryOrderScene className="position-try-order:most-width" metric="more width" active="wide" />} />
            <PositionTryOrderSample className="position-try-order:most-height" scene={<PositionTryOrderScene className="position-try-order:most-height" metric="more height" active="tall" />} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Logical available size",
    note: "most-block-size and most-inline-size follow writing mode instead of fixed physical width or height.",
    samples: [
      {
        key: "position-try-order-logical-size",
        node: (
          <div style={anchorSamples}>
            <PositionTryOrderSample className="position-try-order:most-block-size" scene={<PositionTryOrderScene className="position-try-order:most-block-size" metric="block axis" active="block" />} />
            <PositionTryOrderSample className="position-try-order:most-inline-size" scene={<PositionTryOrderScene className="position-try-order:most-inline-size" metric="inline axis" active="inline" />} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Authored values",
    note: "Bracket syntax and CSS variables keep the ordering mode explicit when it is supplied by component data.",
    samples: [
      {
        key: "position-try-order-authored",
        node: (
          <div style={anchorSamples}>
            <PositionTryOrderSample className="position-try-order:[most-width]" scene={<PositionTryOrderScene className="position-try-order:[most-width]" metric="bracket value" active="wide" />} />
            <PositionTryOrderSample className="position-try-order:$order" surfaceStyle={{ "--order": "most-height" } as CSSProperties} scene={<PositionTryOrderScene className="position-try-order:$order" metric="variable order" active="tall" />} />
          </div>
        ),
      },
    ],
  },
  {
    title: "Global keywords",
    note: "Global cascade keywords are available when fallback ordering should inherit, reset, or roll back through the cascade.",
    samples: [{ key: "position-try-order-globals", node: <PositionTryOrderGlobalKeywordsSample /> }],
  },
];

export function PositionTryOrderDemo() {
  return (
    <PositioningCanvas
      title="position-try-order"
      intro="Ranks anchor-position fallback candidates when more than one placement can fit."
      property="position-try-order"
      label="position-try-order:"
      note="Try order controls how the browser chooses among multiple successful anchor fallback placements."
      exampleGroups={positionTryOrderExampleGroups}
      extraReferenceRows={positionTryOrderExtraReferenceRows}
    />
  );
}
