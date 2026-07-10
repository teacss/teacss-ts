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
    note: "d:flex creates a one-dimensional flex container. d:grid creates a two-dimensional grid container.",
    samples: [
      {
        key: "display-containers",
        node: (
          <div style={displaySamples}>
            <DisplayContainerSample className="d:flex" style={{ gap: 8, alignItems: "center" }}>
              <span style={box}>a</span>
              <span style={box}>b</span>
            </DisplayContainerSample>
            <DisplayContainerSample className="d:grid" style={{ gap: 8, gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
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
    note: "d:inline-block stays in text flow while accepting width and height. d:inline flows as text and ignores normal box sizing.",
    samples: [
      {
        key: "display-inline",
        node: (
          <div style={displaySamples}>
            <DisplayTextSample className="d:inline-block">inline-block</DisplayTextSample>
            <DisplayTextSample className="d:inline">inline</DisplayTextSample>
          </div>
        ),
      },
    ],
  },
  {
    title: "Removed boxes",
    note: "d:none removes the element and its children from layout and painting, so adjacent content closes the gap.",
    samples: [{ key: "display-none", node: <DisplayNoneSample className="d:none" /> }],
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
      <PositionTokenRow tokens={[className, "i-t:1x", "i-l:2x"]} />
      <div style={{ ...positionSurface, minHeight: 86, display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ ...box, opacity: 0.52 }}>before</span>
        <span className={`${className} i-t:1x i-l:2x`} style={box}>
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
      <PositionTokenRow tokens={[containerClassName, childClassName, "i-t:2x", "i-r:2x"]} />
      <div className={containerClassName} style={{ ...positionSurface, minHeight: 104 }}>
        <span style={{ fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>containing block</span>
        <span className={`${childClassName} i-t:2x i-r:2x z-index:10`} style={box}>
          top-right
        </span>
        <span className={`${childClassName} i-b:2x i-l:2x z-index:10`} style={box}>
          bottom-left
        </span>
      </div>
    </div>
  );
}

function PositionFixedSample({ className }: { className: string }) {
  return (
    <div style={positionSample}>
      <PositionTokenRow tokens={[className, "i-t:2x", "i-r:2x"]} />
      <div style={{ ...positionSurface, minHeight: 96, position: "relative", transform: "translateZ(0)" }}>
        <span style={{ fontSize: 11.5, color: "color-mix(in oklab, currentColor 55%, transparent)" }}>transformed viewport</span>
        <span className={`${className} i-t:2x i-r:2x z-index:10`} style={box}>
          fixed
        </span>
      </div>
    </div>
  );
}

function PositionStickySample({ className }: { className: string }) {
  return (
    <div style={positionSample}>
      <PositionTokenRow tokens={[className, "i-t:0"]} />
      <div style={{ ...positionSurface, height: 128, overflow: "auto", padding: 0 }}>
        <div className={`${className} i-t:0 z-index:10`} style={box}>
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
      label="d:"
      note="Use d: to choose whether a box behaves like block, inline, flex, grid, table, ruby, list item, contents, or none."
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
      note="Visibility changes painting without removing the element from layout. Use the explicit vis: prefix for visible, hidden, and collapse states."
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
