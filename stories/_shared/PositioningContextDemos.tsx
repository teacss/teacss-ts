import type { CSSProperties, ReactNode } from "react";
import { demoCompactFrameClassName, TokenLabel } from "./DemoPrimitives";
import { PositioningCanvas } from "./PositioningGuidance";
import { type StandardGeneratedExampleGroup, standardGeneratedReferenceRow } from "./StandardGeneratedSections";
import { BrowserGatedNote } from "./SupportNotes";

const boxClassName = "bg-color:[#0f766e] text-color:white p-y:[6px] p-x:[10px]";
const samplesClassName = "d:flex flex-wrap:wrap gap:[10px] align-items:start";
const sampleLabelClassName = "m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)] overflow-wrap:anywhere word-break:break-word";
const surfaceClassName = `${demoCompactFrameClassName} box-sizing:border-box overflow:auto overscroll:contain scrollbar-width:thin`;
const mutedLabelClassName = "d:block m-b:[6px] font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]";
const displaySampleClassName = "d:grid gap:[6px] flex:[1_1_190px] min-w:0 max-w:full";

function DisplayToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function DisplayContainerSample({ className, children, layoutClassName = "" }: { className: string; children: ReactNode; layoutClassName?: string }) {
  return (
    <div className={displaySampleClassName}>
      <p className={sampleLabelClassName}>
        <DisplayToken className={className} />
      </p>
      <div className={`${className} ${layoutClassName} ${surfaceClassName} min-h:[74px] p:3x`} data-display-surface={className}>
        {children}
      </div>
    </div>
  );
}

function DisplayTextSample({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={displaySampleClassName}>
      <p className={sampleLabelClassName}>
        <DisplayToken className={className} />
      </p>
      <div className={`${surfaceClassName} min-h:[74px] p:3x line-height:[1.8]`}>
        text{" "}
        <span className={`${className} ${boxClassName} w:[92px]`} data-display-target={className}>
          {children}
        </span>{" "}
        text wraps beside it
      </div>
    </div>
  );
}

function DisplayNoneSample({ className }: { className: string }) {
  return (
    <div className={displaySampleClassName}>
      <p className={sampleLabelClassName}>
        <DisplayToken className={className} />
      </p>
      <div className={`${surfaceClassName} min-h:[74px] p:3x d:flex gap:2x align-items:center`}>
        <span className={boxClassName}>before</span>
        <span className={`${className} ${boxClassName}`} data-display-target={className}>
          removed
        </span>
        <span className={boxClassName}>after</span>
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
          <div className={samplesClassName}>
            <DisplayContainerSample className="d:flex" layoutClassName="gap:2x align-items:center">
              <span className={boxClassName}>a</span>
              <span className={boxClassName}>b</span>
            </DisplayContainerSample>
            <DisplayContainerSample className="d:grid" layoutClassName="gap:2x grid-columns:[repeat(3,minmax(0,1fr))]">
              <span className={boxClassName}>1</span>
              <span className={boxClassName}>2</span>
              <span className={boxClassName}>3</span>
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
          <div className={samplesClassName}>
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

const boxSizingSampleClassName = "d:grid gap:[6px] flex:[1_1_245px] min-w:0 max-w:full";

function BoxSizingToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function BoxSizingSample({ className, label }: { className: string; label: string }) {
  return (
    <div className={boxSizingSampleClassName}>
      <p className={sampleLabelClassName}>
        <BoxSizingToken className={className} />
      </p>
      <div className={`${surfaceClassName} min-h:[128px] p:[14px]`}>
        <div className="d:grid gap:2x justify-items:start">
          <span className="font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]">declared width: 160px</span>
          <span aria-hidden="true" className="w:[160px] h:[5px] radius:[2px] bg-color:[color-mix(in_oklab,currentColor_16%,transparent)]" />
          <div className={`${className} ${boxClassName} w:[160px] p:4x border-width:4 border-style:solid border-color:[#134e4a]`} data-box-sizing-target={className}>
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
          <div className={samplesClassName}>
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
          <div className={samplesClassName}>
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
          <div className={samplesClassName}>
            <BoxSizingSample className="border-box" label="border-box" />
            <BoxSizingSample className="content-box" label="content-box" />
          </div>
        ),
      },
    ],
  },
];

const floatSampleClassName = "d:grid gap:[6px] flex:[1_1_245px] min-w:0 max-w:full";
const floatCopy = "Inline content wraps around the floated box and then continues below it when the line needs more space.";

function FloatToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function FloatWrapSample({ className, dir = "ltr", label }: { className: string; dir?: "ltr" | "rtl"; label: string }) {
  const side = className.includes("right") || className.endsWith(":end") || className.endsWith("inline-end") ? "end" : "start";
  const marginClassName = side === "end" ? "m-s:[10px]" : "m-e:[10px]";

  return (
    <div className={floatSampleClassName}>
      <p className={sampleLabelClassName}>
        <FloatToken className={className} />
      </p>
      <div dir={dir} className={`${surfaceClassName} min-h:[118px] p:3x line-height:[1.55] unicode-bidi:plaintext`} data-float-surface={dir}>
        <span className={mutedLabelClassName}>dir={dir}</span>
        <span className={`${className} ${boxClassName} ${marginClassName} m-b:[6px]`} data-float-target={className}>
          {label}
        </span>
        {floatCopy} {floatCopy}
      </div>
    </div>
  );
}

function FloatNoneSample() {
  return (
    <div className={floatSampleClassName}>
      <p className={sampleLabelClassName}>
        <FloatToken className="float:none" />
      </p>
      <div className={`${surfaceClassName} min-h:[118px] p:3x line-height:[1.55] unicode-bidi:plaintext`} data-float-surface="ltr">
        <span>Text stays in normal flow before </span>
        <span className={`float:none ${boxClassName}`} data-float-target="float:none">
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
          <div className={samplesClassName}>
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
          <div className={samplesClassName}>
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
          <div className={samplesClassName}>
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

const clearSampleClassName = "d:grid gap:[6px] flex:[1_1_245px] min-w:0 max-w:full";
const clearLineClassName = "m:[8px_0_0] p-y:[6px] p-x:2x bg-color:[color-mix(in_oklab,#0f766e_10%,transparent)] border-width:1 border-style:solid border-color:[color-mix(in_oklab,#0f766e_42%,transparent)] text-color:[#134e4a] font-weight:[650]";

function ClearToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function ClearSample({ className, dir = "ltr", floats, label }: { className: string; dir?: "ltr" | "rtl"; floats: readonly { className: string; label: string }[]; label: string }) {
  return (
    <div className={clearSampleClassName}>
      <p className={sampleLabelClassName}>
        <ClearToken className={className} />
      </p>
      <div dir={dir} className={`${surfaceClassName} min-h:[136px] p:3x line-height:[1.45] unicode-bidi:plaintext`}>
        <span dir="ltr" className={mutedLabelClassName}>
          dir={dir}
        </span>
        {floats.map((item) => {
          const isEnd = item.className.includes("right") || item.className.endsWith(":end") || item.className.endsWith("inline-end");
          const marginClassName = isEnd ? "m-s:2x" : "m-e:2x";

          return (
            <span key={item.className} className={`${item.className} ${boxClassName} ${marginClassName} m-b:[6px]`}>
              {item.label}
            </span>
          );
        })}
        <p dir="ltr" className="m:0">
          Text before the clearing box wraps beside the floated sibling.
        </p>
        <div className={`${className} ${clearLineClassName}`} data-clear-target={className}>
          {label}
        </div>
        <p dir="ltr" className="m:[6px_0_0] font-size:[12.5px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]">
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
          <div className={samplesClassName}>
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
          <div className={samplesClassName}>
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
          <div className={samplesClassName}>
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

const visibilitySampleClassName = "d:grid gap:[6px] flex:[1_1_220px] min-w:0 max-w:full";

function VisibilityToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function VisibilityInlineSample({ className, target = "target" }: { className: string; target?: string }) {
  return (
    <div className={visibilitySampleClassName}>
      <p className={sampleLabelClassName}>
        <VisibilityToken className={className} />
      </p>
      <div className={`${surfaceClassName} min-h:[74px] p:3x d:flex gap:2x align-items:center`}>
        <span className={boxClassName}>before</span>
        <span className={`${className} ${boxClassName}`} data-visibility-target={className}>
          {target}
        </span>
        <span className={boxClassName}>after</span>
      </div>
    </div>
  );
}

function VisibilityCollapseSample({ className }: { className: string }) {
  return (
    <div className={visibilitySampleClassName}>
      <p className={sampleLabelClassName}>
        <VisibilityToken className={className} />
      </p>
      <div className={`${surfaceClassName} min-h:[74px] p:3x`}>
        <table className="border-collapse:collapse min-w:[180px]" data-visibility-table={className}>
          <tbody>
            <tr>
              <td className={boxClassName}>row 1</td>
            </tr>
            <tr className={className}>
              <td className={boxClassName}>row 2</td>
            </tr>
            <tr>
              <td className={boxClassName}>row 3</td>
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
          <div className={samplesClassName}>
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

const positionSampleClassName = "d:grid gap:[6px] flex:[1_1_230px] min-w:0 max-w:full";
const positionSampleLabelClassName = `${sampleLabelClassName} d:flex flex-wrap:wrap gap:1x align-items:center`;
const positionSurfaceClassName = `${demoCompactFrameClassName} box-sizing:border-box overflow:hidden`;

function PositionToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function PositionTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p className={positionSampleLabelClassName}>
      {tokens.map((token) => (
        <PositionToken key={token} className={token} />
      ))}
    </p>
  );
}

function PositionFlowSample({ className, label }: { className: string; label: string }) {
  return (
    <div className={positionSampleClassName}>
      <PositionTokenRow tokens={[className, "i-t:1x", "i-l:2x"]} />
      <div className={`${positionSurfaceClassName} min-h:[86px] p:3x d:flex gap:2x align-items:center`}>
        <span className={`${boxClassName} opacity:52`}>before</span>
        <span className={`${className} i-t:1x i-l:2x ${boxClassName}`} data-position-flow={className}>
          {label}
        </span>
        <span className={`${boxClassName} opacity:52`}>after</span>
      </div>
    </div>
  );
}

function PositionCornerSample({ containerClassName, childClassName }: { containerClassName: string; childClassName: string }) {
  return (
    <div className={positionSampleClassName}>
      <PositionTokenRow tokens={[containerClassName, childClassName, "i-t:2x", "i-r:2x"]} />
      <div className={`${containerClassName} ${positionSurfaceClassName} min-h:[104px] p:3x`} data-position-corner-context={containerClassName}>
        <span className="font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]">containing block</span>
        <span className={`${childClassName} i-t:2x i-r:2x z-index:10 ${boxClassName}`}>top-right</span>
        <span className={`${childClassName} i-b:2x i-l:2x z-index:10 ${boxClassName}`}>bottom-left</span>
      </div>
    </div>
  );
}

function PositionFixedSample({ className }: { className: string }) {
  return (
    <div className={positionSampleClassName}>
      <PositionTokenRow tokens={[className, "i-t:2x", "i-r:2x"]} />
      <div className={`${positionSurfaceClassName} relative transform:[translateZ(0)] min-h:[96px] p:3x`} data-position-fixed-context="transformed-containing-block">
        <span className="font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]">transformed containing block</span>
        <span className={`${className} i-t:2x i-r:2x z-index:10 ${boxClassName}`} data-position-fixed-target={className}>
          fixed
        </span>
      </div>
    </div>
  );
}

function PositionStickySample({ className }: { className: string }) {
  return (
    <div className={positionSampleClassName}>
      <PositionTokenRow tokens={[className, "i-t:0"]} />
      <div className={`${demoCompactFrameClassName} box-sizing:border-box h:[128px] overflow:auto overscroll-y:contain scrollbar-width:thin`} data-position-sticky-scroll={className}>
        <div className={`${className} i-t:0 z-index:10 ${boxClassName}`} data-position-sticky-target={className}>
          sticky header
        </div>
        <div className="p:2x d:grid gap:[6px]">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className={`${boxClassName} bg-color:[#2dd4bf]`}>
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
          <div className={samplesClassName}>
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
          <div className={samplesClassName}>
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
          <div className={samplesClassName}>
            <PositionCornerSample containerClassName="relative" childClassName="absolute" />
            <PositionStickySample className="sticky" />
          </div>
        ),
      },
    ],
  },
];

const zIndexSampleClassName = "d:grid gap:[6px] flex:[1_1_260px] min-w:0 max-w:full";
const zIndexSurfaceClassName = `${demoCompactFrameClassName} min-h:[156px] p:3x overflow:hidden box-sizing:border-box relative isolation:isolate`;
const zIndexLayerClassName = `${boxClassName} min-w:[78px] text-align:center box-shadow:[0_10px_22px_rgb(15_23_42_/_0.18)] border-width:1 border-style:solid border-color:[rgb(255_255_255_/_0.24)]`;

type ZIndexLayer = {
  className: string;
  label: string;
  positionClassName: string;
  toneClassName: string;
};

function ZIndexToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function ZIndexTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p className={positionSampleLabelClassName}>
      {tokens.map((token) => (
        <ZIndexToken key={token} className={token} />
      ))}
    </p>
  );
}

function ZIndexStackSample({ layers, variables }: { layers: readonly ZIndexLayer[]; variables?: CSSProperties }) {
  return (
    <div className={zIndexSampleClassName}>
      <ZIndexTokenRow tokens={layers.map((layer) => layer.className)} />
      <div className={zIndexSurfaceClassName} data-z-index-context="isolated" style={variables}>
        <span className="absolute i-t:3x i-l:3x font-size:[11.5px] text-color:[color-mix(in_oklab,currentColor_55%,transparent)]">same stacking context</span>
        <span aria-hidden="true" className="absolute i-t:[42px] i-r:[16px] i-b:[28px] i-l:[16px] border-width:1 border-style:dashed border-color:[color-mix(in_oklab,currentColor_22%,transparent)] bg-color:[color-mix(in_oklab,currentColor_4%,transparent)]" />
        <span className={`absolute z-index:auto i-t:[54px] i-l:[20px] bg-color:[#64748b] ${zIndexLayerClassName}`} data-z-index-stack="z-index:auto">
          baseline
        </span>
        {layers.map((layer) => (
          <span key={layer.className} className={`absolute ${layer.className} ${layer.positionClassName} ${layer.toneClassName} ${zIndexLayerClassName}`} data-z-index-stack={layer.className}>
            {layer.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function ZIndexCascadeSample() {
  const tokens = ["z-index:inherit", "z-index:initial", "z-index:revert", "z-index:revert-layer", "z-index:unset"] as const;

  return (
    <div className={zIndexSampleClassName}>
      <ZIndexTokenRow tokens={tokens} />
      <div className={`${demoCompactFrameClassName} min-h:[156px] p:3x d:grid gap:2x align-content:start overflow:auto`}>
        <p className="m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]">Cascade keywords resolve from this parent or the cascade. They do not imply a different painted overlap by themselves.</p>
        <div className="z-index:12 d:flex flex-wrap:wrap gap:2x">
          {tokens.map((token) => (
            <span key={token} className={`${token} ${boxClassName} min-w:[86px] text-align:center`} data-z-index-cascade={token} data-example-mode="cascade-reference">
              {token.slice("z-index:".length)}
            </span>
          ))}
        </div>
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
              { className: "z-index:1", label: "z-index:1", positionClassName: "i-t:[64px] i-l:[88px]", toneClassName: "bg-color:[#14b8a6]" },
              { className: "z-index:10", label: "z-index:10", positionClassName: "i-t:[82px] i-l:[146px]", toneClassName: "bg-color:[#0f766e]" },
              { className: "z-index:100", label: "z-index:100", positionClassName: "i-t:[100px] i-l:[204px]", toneClassName: "bg-color:[#134e4a]" },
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
              { className: "z-index:-1", label: "z-index:-1", positionClassName: "i-t:[76px] i-l:[92px]", toneClassName: "bg-color:[#334155]" },
              { className: "z-index:auto", label: "z-index:auto", positionClassName: "i-t:[96px] i-l:[150px]", toneClassName: "bg-color:[#0f766e]" },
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
            variables={{ "--layer": 20 } as CSSProperties}
            layers={[
              { className: "z-index:5", label: "z-index:5", positionClassName: "i-t:[70px] i-l:[92px]", toneClassName: "bg-color:[#0ea5e9]" },
              { className: "z-index:[5]", label: "z-index:[5]", positionClassName: "i-t:[88px] i-l:[150px]", toneClassName: "bg-color:[#0284c7]" },
              { className: "z-index:$layer", label: "z-index:$layer", positionClassName: "i-t:[106px] i-l:[208px]", toneClassName: "bg-color:[#0f766e]" },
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
        node: <ZIndexCascadeSample />,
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

const overlaySampleClassName = "d:grid gap:[6px] flex:[1_1_320px] min-w:0 max-w:full";

function OverlayToken({ className }: { className: string }) {
  return <TokenLabel>{className}</TokenLabel>;
}

function OverlayTokenRow({ tokens }: { tokens: readonly string[] }) {
  return (
    <p className={positionSampleLabelClassName}>
      {tokens.map((token) => (
        <OverlayToken key={token} className={token} />
      ))}
    </p>
  );
}

function OverlayLayerSample({ className, supporting, tokens = [className], variables }: { className: string; supporting: string; tokens?: readonly string[]; variables?: CSSProperties }) {
  return (
    <div className={overlaySampleClassName}>
      <OverlayTokenRow tokens={tokens} />
      <article className={`${demoCompactFrameClassName} box-sizing:border-box min-h:[172px] p:3x d:grid gap:2x align-content:start overflow:auto`} data-overlay-fallback={className} data-example-mode="ordinary-flow-fallback">
        <strong className="font-size:[12.5px]">Static top-layer reference</strong>
        <div className={`${className} ${boxClassName} min-h:[54px] d:grid place-items:center text-align:center`} data-overlay-target={className} style={variables}>
          declared {className}
        </div>
        <p className="m:0 font-size:[12px] line-height:[1.45] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]">{supporting}</p>
        <p className="m:0 font-size:[12px] line-height:[1.45] text-color:[#0f766e]">A visible difference requires a real dialog or popover entering or leaving the top layer through a discrete transition.</p>
      </article>
    </div>
  );
}

function OverlayGlobalKeywordsSample() {
  const tokens = ["overlay:inherit", "overlay:initial", "overlay:revert", "overlay:revert-layer", "overlay:unset"] as const;

  return (
    <div className={overlaySampleClassName}>
      <OverlayTokenRow tokens={tokens} />
      <div className={`${demoCompactFrameClassName} min-h:[136px] p:3x d:grid gap:2x align-content:start overflow:auto`}>
        <p className="m:0 font-size:[12px] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]">Cascade keywords choose where the overlay value comes from. They do not create a top-layer lifecycle or visible transition on these ordinary elements.</p>
        <div className="d:flex flex-wrap:wrap gap:2x">
          <span className={`overlay:inherit ${boxClassName} min-w:[86px] text-align:center`} data-overlay-fallback="overlay:inherit" data-example-mode="ordinary-flow-fallback">
            inherit
          </span>
          <span className={`overlay:initial ${boxClassName} min-w:[86px] text-align:center`} data-overlay-fallback="overlay:initial" data-example-mode="ordinary-flow-fallback">
            initial
          </span>
          <span className={`overlay:revert ${boxClassName} min-w:[86px] text-align:center`} data-overlay-fallback="overlay:revert" data-example-mode="ordinary-flow-fallback">
            revert
          </span>
          <span className={`overlay:revert-layer ${boxClassName} min-w:[86px] text-align:center`} data-overlay-fallback="overlay:revert-layer" data-example-mode="ordinary-flow-fallback">
            revert-layer
          </span>
          <span className={`overlay:unset ${boxClassName} min-w:[86px] text-align:center`} data-overlay-fallback="overlay:unset" data-example-mode="ordinary-flow-fallback">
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
          <>
            <div className={samplesClassName}>
              <OverlayLayerSample className="overlay:auto" supporting="auto preserves top-layer representation only while an actual discrete exit transition is running." />
              <OverlayLayerSample className="overlay:none" supporting="none does not preserve that top-layer representation during an actual discrete exit transition." />
            </div>
            <BrowserGatedNote>Static preview: overlay needs a real top-layer lifecycle. These ordinary-flow cards keep the classes inspectable without pretending that a dialog or popover is closing.</BrowserGatedNote>
          </>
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
          <div className={samplesClassName}>
            <OverlayLayerSample className="overlay:[auto]" supporting="Bracket syntax emits the exact auto value for use in a real top-layer transition." />
            <OverlayLayerSample className="overlay:$overlay" variables={{ "--overlay": "auto" } as CSSProperties} supporting="The custom property resolves to auto for a real top-layer transition." />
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
