import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { DemoCanvasWithReference, DemoSection } from "../_shared/DemoCanvas";
import { demoChip, demoFrame, demoFrameClassName } from "../_shared/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "../_shared/generatedGuidance";
import { rulePreviewRow, rulePreviewRowClassName } from "../_shared/RuleTokenGallery";
import { StandardGeneratedTokenReference, standardGeneratedRows } from "../_shared/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups } from "../_shared/StandardStorySections";
import { BrowserGatedCssNote } from "../_shared/SupportNotes";
import tables from "../_vocab/tables.generated.json";

const frame = demoFrame;
const chip = { ...demoChip, padding: "6px 10px", background: "#fff" } as const;
const accentComparisonClassName = "d:grid gap:2x";
const accentGroupClassName = `${demoFrameClassName} d:flex flex-wrap:wrap gap:[10px_16px] align-items:center min-w:0 m:0 border-width:0`;
const accentLegendClassName = "p:0 m-b:1x font-family:mono font-size:[12.5px] font-weight:7x text-color:$teacss-accent";
const accentControlClassName = "d:inline-flex gap:[6px] align-items:center min-w:0";
const adjustmentExampleSamplesClassName = "d:grid gap:3x min-w:0 min-w:0@>*";
const caretColorInputClassName = `${demoFrameClassName} box-sizing:border w:[240px] max-w:full`;
const colorSchemePanelClassName = "box-sizing:border outline outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] p:3x";
const colorSchemeDefaultPanelClassName = `${colorSchemePanelClassName} bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]`;
const colorSchemeInputClassName = "box-sizing:border w:[180px] max-w:full";
export const adjustmentsTable = { ...tables.adjustments, ...tables.navigations } as GeneratedVocabTable;

type AdjustmentExampleGroup = CoreExampleGroup<ReactNode>;
type AdjustmentDemoSectionProps = {
  children: ReactNode;
  label: string;
  note?: ReactNode;
};

// Per-property demos: each renders above its property's reference list.

const appearanceValues = [
  ["none", "Remove native control chrome so the element can be fully custom styled."],
  ["auto", "Use the browser's normal native appearance for this control."],
  ["base", "Use the generic base control appearance where the browser supports it."],
  ["base-select", "Use the base select-control appearance where supported."],
  ["textfield", "Ask the control to render like a text input."],
  ["menulist-button", "Ask the control to render like the button portion of a menu list."],
  ["button", "Ask the control to render like a native button."],
  ["searchfield", "Ask the control to render like a native search input."],
  ["textarea", "Ask the control to render like a multi-line text area."],
  ["push-button", "Ask the control to render like a push button."],
  ["slider-horizontal", "Ask the control to render like a horizontal slider."],
  ["checkbox", "Ask the control to render like a checkbox."],
  ["radio", "Ask the control to render like a radio button."],
  ["square-button", "Ask the control to render like a compact square button."],
  ["menulist", "Ask the control to render like a menu-list select."],
  ["listbox", "Ask the control to render like a list box."],
  ["meter", "Ask the control to render like a meter."],
  ["progress-bar", "Ask the control to render like a progress bar."],
  ["inherit", "Copy the parent's appearance value."],
  ["initial", "Reset appearance to its CSS initial value."],
  ["revert", "Roll appearance back to the value from a lower cascade origin."],
  ["revert-layer", "Roll appearance back across earlier cascade layers."],
  ["unset", "Use inherit when inherited, otherwise use the initial value."],
] as const;

const appearanceGuidanceByValue = new Map<string, ReactNode>(appearanceValues);

function paletteColorGuidance(property: string, value: string) {
  if (value === "transparent") return `Makes ${property} transparent.`;
  if (value === "current") return `Uses currentColor, so ${property} follows the element's text color.`;
  if (value === "black" || value === "white") return `Uses literal ${value} for ${property}.`;
  return `Uses the ${value} palette color for ${property}.`;
}

function cursorGuidance(value: string) {
  const cascade = cascadeGuidance("cursor", value);
  if (cascade) return cascade;
  if (value === "auto") return "Lets the browser pick the cursor from the element and context.";
  if (value === "default") return "Shows the platform's default arrow cursor.";
  if (value === "none") return "Hides the cursor while it is over the element.";
  if (value === "context-menu") return "Indicates that a context menu is available.";
  if (value === "help") return "Indicates that help or more information is available.";
  if (value === "pointer") return "Indicates a clickable link or button-like target.";
  if (value === "progress") return "Shows that work is happening while the page remains usable.";
  if (value === "wait") return "Shows that the user should wait before interacting.";
  if (value === "cell") return "Indicates selectable table cells or grid cells.";
  if (value === "crosshair") return "Shows a precise crosshair for drawing or targeting.";
  if (value === "text") return "Indicates horizontal text can be selected or edited.";
  if (value === "vertical-text") return "Indicates vertical text can be selected or edited.";
  if (value === "alias") return "Indicates the drag action will create an alias or shortcut.";
  if (value === "copy") return "Indicates the drag action will copy the item.";
  if (value === "move") return "Indicates the drag action will move the item.";
  if (value === "no-drop") return "Indicates the dragged item cannot be dropped here.";
  if (value === "not-allowed") return "Indicates the action is unavailable at this target.";
  if (value === "grab") return "Indicates something can be grabbed and dragged.";
  if (value === "grabbing") return "Indicates something is currently being dragged.";
  if (value === "all-scroll") return "Indicates the content can be scrolled in any direction.";
  if (value === "col-resize") return "Indicates a column edge can be dragged horizontally.";
  if (value === "row-resize") return "Indicates a row edge can be dragged vertically.";
  if (["n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize"].includes(value)) return `Indicates resizing toward the ${value.replace("-resize", "").toUpperCase()} edge or corner.`;
  if (value === "ew-resize") return "Indicates horizontal east-west resizing.";
  if (value === "ns-resize") return "Indicates vertical north-south resizing.";
  if (value === "nesw-resize") return "Indicates diagonal resizing between the north-east and south-west corners.";
  if (value === "nwse-resize") return "Indicates diagonal resizing between the north-west and south-east corners.";
  if (value === "zoom-in") return "Indicates the target can zoom in.";
  if (value === "zoom-out") return "Indicates the target can zoom out.";
  return `Shows the ${value} cursor.`;
}

export function interactivityGuidance(property: string, value: string, className: string) {
  const cascade = cascadeGuidance(property, value);
  if (cascade) return cascade;

  if (property === "accent-color") return paletteColorGuidance(property, value);
  if (property === "appearance") return appearanceGuidanceByValue.get(value) ?? `Uses ${className} to set appearance to ${value}.`;
  if (property === "caret-color") return paletteColorGuidance(property, value);
  if (property === "cursor") return cursorGuidance(value);

  if (property === "user-select") {
    if (value === "auto") return "Let the browser choose normal selection behavior for the element.";
    if (value === "text") return "Force ordinary text selection when an ancestor disables it.";
    if (value === "none") return "Prevent accidental text selection on drag handles, buttons, and custom controls.";
    if (value === "contain") return "Keep a selection from escaping outside this element where supported.";
    if (value === "all") return "Select the whole block at once, useful for copyable commands or tokens.";
  }

  if (property === "pointer-events") {
    if (value === "auto") return "Use the normal hit-testing behavior for HTML elements.";
    if (value === "none") return "Make the element transparent to pointer hit-testing so clicks pass through.";
    if (value === "all") return "Make an SVG element respond anywhere in its painted or unpainted shape.";
    if (value === "visiblePainted") return "SVG hit-testing: only visible painted fill or stroke can receive events.";
    if (value === "visibleFill") return "SVG hit-testing: only the visible fill area can receive events.";
    if (value === "visibleStroke") return "SVG hit-testing: only the visible stroke can receive events.";
    if (value === "visible") return "SVG hit-testing: visible fill or stroke geometry can receive events.";
    if (value === "painted") return "SVG hit-testing: painted fill or stroke can receive events, even if hidden by visibility.";
    if (value === "fill") return "SVG hit-testing: the fill geometry is the click target.";
    if (value === "stroke") return "SVG hit-testing: the stroke geometry is the click target.";
    if (value === "bounding-box") return "SVG hit-testing: the element's bounding box is the click target.";
  }

  if (property === "resize") {
    if (value === "none") return "Remove the resize handle.";
    if (value === "both") return "Allow resizing in both physical axes.";
    if (value === "horizontal") return "Allow width-only resizing.";
    if (value === "vertical") return "Allow height-only resizing.";
    if (value === "block") return "Allow resizing in the logical block axis.";
    if (value === "inline") return "Allow resizing in the logical inline axis.";
    if (value === "x") return "TeaCSS alias for resize:horizontal.";
    if (value === "y") return "TeaCSS alias for resize:vertical.";
  }

  if (property === "touch-action") {
    if (value === "auto") return "Let the browser handle all normal browser gestures.";
    if (value === "none") return "Disable browser gestures so a custom gesture surface can handle touch input.";
    if (value === "pan-x") return "Allow horizontal panning only.";
    if (value === "pan-y") return "Allow vertical panning only.";
    if (value === "pan-left") return "Allow panning that starts toward the left.";
    if (value === "pan-right") return "Allow panning that starts toward the right.";
    if (value === "pan-up") return "Allow panning that starts upward.";
    if (value === "pan-down") return "Allow panning that starts downward.";
    if (value === "pinch-zoom") return "Allow pinch zooming while restricting other gestures through neighboring values.";
    if (value === "manipulation") return "Allow panning and pinch zooming while disabling double-tap zoom delays.";
  }

  if (property === "color-scheme") {
    if (value === "normal") return "Use the page's normal color-scheme negotiation.";
    if (value === "light") return "Tell native widgets to render in light mode.";
    if (value === "dark") return "Tell native widgets to render in dark mode.";
    if (value === "light-dark") return "Support light first, then dark if the environment chooses it.";
    if (value === "dark-light") return "Support dark first, then light if the environment chooses it.";
    if (value === "only-light") return "Force only the light scheme for this subtree.";
    if (value === "only-dark") return "Force only the dark scheme for this subtree.";
  }

  if (property === "field-sizing") {
    if (value === "fixed") return "Keep the form control at its specified width and height.";
    if (value === "content") return "Let the control become content-sized where supported.";
  }

  if (property === "user-drag") {
    if (value === "auto") return "Let the browser decide whether the element can be dragged.";
    if (value === "element") return "Allow the element itself to be dragged where WebKit supports it.";
    if (value === "none") return "Prevent the element from being picked up as a draggable item.";
  }

  if (property === "caret-shape") {
    if (value === "auto") return "Let the browser choose the insertion caret shape.";
    if (value === "bar") return "Render the caret as the usual vertical bar.";
    if (value === "block") return "Render the caret as a block over the next character.";
    if (value === "underscore") return "Render the caret as an underscore below the text.";
  }

  if (property === "spatial-navigation-contain") {
    if (value === "auto") return "Keeps the browser default: scroll containers become spatial navigation containers.";
    if (value === "contain") return "Forces this element to become a spatial navigation container, keeping directional focus search local first.";
  }

  if (property === "spatial-navigation-action") {
    if (value === "auto") return "Lets the browser decide whether a direction key should move focus or scroll the container.";
    if (value === "focus") return "Moves focus to the nearest candidate in the direction, even if the container could scroll.";
    if (value === "scroll") return "When the focused element is the scroll container, scrolls it instead of moving focus to descendants.";
  }

  if (property === "spatial-navigation-function") {
    if (value === "normal") return "Uses the default distance-based spatial navigation algorithm.";
    if (value === "grid") return "Uses a grid-oriented algorithm that favors aligned candidates in the requested direction.";
  }

  if (property === "dynamic-range-limit") {
    if (value === "standard") return "Maps the brightest rendered color back to HDR reference white, matching standard dynamic range.";
    if (value === "no-limit") return "Lets HDR content use the available display headroom above reference white.";
    if (value === "constrained") return "Allows some HDR highlight headroom while keeping mixed SDR and HDR content comfortable.";
    if (value.startsWith("[dynamic-range-limit-mix(")) return "Uses the bracket escape for the HDR dynamic-range-limit-mix() function.";
  }

  if (property === "print-color-adjust") {
    if (value === "economy") return "Allow the browser to simplify colors and backgrounds for printing.";
    if (value === "exact") return "Ask the browser to preserve colors and backgrounds exactly when printing.";
  }

  return `Uses ${className} to set ${property} to ${value}.`;
}

function isAdjustmentDemoSection(child: ReactNode): child is React.ReactElement<AdjustmentDemoSectionProps> {
  return isValidElement<AdjustmentDemoSectionProps>(child) && child.type === DemoSection;
}

function adjustmentExampleGroupsFromChildren(children: ReactNode, fallbackTitle: ReactNode, fallbackNote: ReactNode) {
  const groups: AdjustmentExampleGroup[] = [];
  const leading: ReactNode[] = [];

  for (const child of Children.toArray(children)) {
    if (isAdjustmentDemoSection(child)) {
      groups.push({
        title: fallbackTitle,
        note: child.props.note,
        samples: [child.props.children],
      });
      continue;
    }

    leading.push(child);
  }

  if (!groups.length) {
    return {
      groups: [{ title: fallbackTitle, note: fallbackNote, samples: [children] }],
      leading: [],
    };
  }

  return { groups, leading };
}

function AdjustmentCoreExamples({ groups, leading }: { groups: readonly AdjustmentExampleGroup[]; leading?: readonly ReactNode[] }) {
  return (
    <>
      {leading?.length ? (
        <div data-adjustment-example-samples="" className={adjustmentExampleSamplesClassName}>
          {leading}
        </div>
      ) : null}
      <CoreExampleGroups
        groups={groups}
        listAttribute="data-adjustment-example-list"
        renderSamples={(group) => (
          <div data-adjustment-example-samples="" className={adjustmentExampleSamplesClassName}>
            {group.samples.map((sample, index) => (
              <Fragment key={index}>{sample}</Fragment>
            ))}
          </div>
        )}
        rowAttribute="data-adjustment-example-row"
      />
    </>
  );
}

export function AdjustmentGeneratedCanvas({
  children,
  examplesNote = "Core adjustment examples: representative authored examples for the main TeaCSS forms on this page.",
  intro,
  note,
  property,
  referenceNote,
  title,
}: {
  children: ReactNode;
  examplesNote?: ReactNode;
  intro: ReactNode;
  note: ReactNode;
  property: string;
  referenceNote?: ReactNode;
  title: ReactNode;
}) {
  const rows = standardGeneratedRows(adjustmentsTable, property, (value, className) => interactivityGuidance(property, value, className));
  const examples = adjustmentExampleGroupsFromChildren(children, property, note);

  return (
    <DemoCanvasWithReference title={title} intro={intro} examplesNote={examplesNote} reference={<StandardGeneratedTokenReference anchorPrefix={`adjustments-${property}`} property={property} rows={rows} />} referenceNote={referenceNote ?? `CSS keywords, TeaCSS-supported forms, and global keywords for ${property}.`}>
      <AdjustmentCoreExamples groups={examples.groups} leading={examples.leading} />
    </DemoCanvasWithReference>
  );
}

function InteractivityCanvas({ title, intro, property, note, children }: { title: string; intro: ReactNode; property: string; label?: ReactNode; note: ReactNode; children: ReactNode }) {
  return (
    <AdjustmentGeneratedCanvas intro={intro} note={note} property={property} title={title}>
      {children}
    </AdjustmentGeneratedCanvas>
  );
}

function SpatialNavGrid({ className, label, caption, activeIndex = 4 }: { className: string; label: string; caption: string; activeIndex?: number }) {
  const cells = ["A", "B", "C", "D", "E", "F"];

  return (
    <div className={className} style={{ ...frame, display: "grid", gap: 8, minWidth: 210 }}>
      <strong>{label}</strong>
      <span style={{ color: "#52525b", fontSize: 13 }}>{caption}</span>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(38px, 1fr))", gap: 6 }}>
        {cells.map((cell, index) => (
          <button key={cell} type="button" style={{ ...chip, borderColor: index === activeIndex ? "#0f766e" : "#d4d4d8", boxShadow: index === activeIndex ? "0 0 0 2px #ccfbf1" : undefined }}>
            {cell}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CursorDemo() {
  return (
    <InteractivityCanvas title="cursor" intro="Sets the mouse cursor shown when hovering the element." property="cursor" label="cursor:" note="Cursor utilities communicate what kind of mouse interaction is available. Hover the representative chips after the value list to see common shapes.">
      <div style={{ ...frame, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <span className="cursor:pointer" style={chip}>
          pointer
        </span>
        <span className="cursor:grab" style={chip}>
          grab
        </span>
        <span className="cursor:move" style={chip}>
          move
        </span>
        <span className="cursor:text" style={chip}>
          text
        </span>
        <span className="cursor:crosshair" style={chip}>
          crosshair
        </span>
        <span className="cursor:help" style={chip}>
          help
        </span>
        <span className="cursor:not-allowed" style={chip}>
          not-allowed
        </span>
        <span className="cursor:wait" style={chip}>
          wait
        </span>
        <span className="cursor:progress" style={chip}>
          progress
        </span>
        <span className="cursor:zoom-in" style={chip}>
          zoom-in
        </span>
        <span className="cursor:col-resize" style={chip}>
          col-resize
        </span>
        <span className="cursor:ns-resize" style={chip}>
          ns-resize
        </span>
      </div>
    </InteractivityCanvas>
  );
}

export function AccentColorDemo() {
  return (
    <InteractivityCanvas title="accent-color" intro="Tints native form controls without restyling them from scratch." property="accent-color" label="accent-color:" note="Accent color accepts TeaCSS palette values plus transparent, currentColor, black, and white. It affects native form controls that expose an accent.">
      <div className={accentComparisonClassName}>
        <fieldset className={accentGroupClassName} data-accent-group="teal-500">
          <legend className={accentLegendClassName}>accent-color:teal-500</legend>
          <label className={accentControlClassName}>
            <input className="accent-color:teal-500" type="checkbox" defaultChecked /> checkbox
          </label>
          <label className={accentControlClassName}>
            <input className="accent-color:teal-500" type="radio" defaultChecked /> radio
          </label>
          <input className="accent-color:teal-500" type="range" defaultValue={60} />
        </fieldset>
        <fieldset className={accentGroupClassName} data-accent-group="pink-500">
          <legend className={accentLegendClassName}>accent-color:pink-500</legend>
          <label className={accentControlClassName}>
            <input className="accent-color:pink-500" type="checkbox" defaultChecked /> checkbox
          </label>
          <label className={accentControlClassName}>
            <input className="accent-color:pink-500" type="radio" defaultChecked /> radio
          </label>
          <input className="accent-color:pink-500" type="range" defaultValue={40} />
        </fieldset>
      </div>
    </InteractivityCanvas>
  );
}

export function CaretColorDemo() {
  return (
    <InteractivityCanvas title="caret-color" intro="Colors the text-insertion caret in editable fields." property="caret-color" label="caret-color:" note="Caret color accepts the TeaCSS palette plus transparent, currentColor, black, and white. Click into the field to see the representative color.">
      <input className={`caret-color:pink-500 ${caretColorInputClassName}`} defaultValue="click to see the caret" />
    </InteractivityCanvas>
  );
}

export function CaretShapeDemo() {
  return (
    <InteractivityCanvas title="caret-shape" intro="Renders the text caret as a bar, block, or underscore." property="caret-shape" label="caret-shape:" note="Caret shape changes the insertion marker in editable text fields where the browser supports it. Click into the field to inspect the representative block value.">
      <input className="caret-shape:block caret-color:teal-500" defaultValue="block-shaped caret" style={{ ...frame, width: 240 }} />
    </InteractivityCanvas>
  );
}

export function UserSelectDemo() {
  return (
    <InteractivityCanvas title="user-select" intro="Controls whether text can be selected with the mouse or keyboard." property="user-select" label="user-select:" note="Selection utilities are useful when a surface alternates between readable text, copyable snippets, and drag-like controls.">
      <div style={{ display: "grid", gap: 8 }}>
        <p className="user-select:none" style={{ ...frame, margin: 0 }}>
          try to select this drag handle text
        </p>
        <p className="user-select:all" style={{ ...frame, margin: 0 }}>
          click once to select this whole copyable token
        </p>
        <p className="user-select:text" style={{ ...frame, margin: 0 }}>
          select any part of this normal paragraph freely
        </p>
      </div>
    </InteractivityCanvas>
  );
}

export function PointerEventsDemo() {
  return (
    <InteractivityCanvas title="pointer-events" intro="Controls whether an element responds to mouse and pointer input." property="pointer-events" label="pointer-events:" note="HTML mostly uses auto or none; SVG adds paint-aware click target values for fill, stroke, and bounding boxes.">
      <div style={rulePreviewRow}>
        <button type="button" className="pointer-events:auto" style={frame}>
          normal click target
        </button>
        <button type="button" className="pointer-events:none" style={{ ...frame, opacity: 0.6, cursor: "default" }}>
          pass-through target
        </button>
        <svg className="pointer-events:stroke" aria-label="SVG stroke click target" viewBox="0 0 120 64" style={{ ...frame, width: 160, height: 88 }}>
          <title>SVG stroke click target</title>
          <circle cx="60" cy="32" r="22" fill="transparent" stroke="#0f766e" strokeWidth="14" />
        </svg>
      </div>
    </InteractivityCanvas>
  );
}

export function ResizeDemo() {
  return (
    <InteractivityCanvas title="resize" intro="Lets the user drag-resize an element, in one or both axes." property="resize" label="resize:" note="Physical values name screen axes; logical values follow writing mode. TeaCSS also keeps x/y aliases for horizontal/vertical.">
      <div style={rulePreviewRow}>
        <textarea className="resize:both" defaultValue="both axes" style={{ ...frame, width: 180, height: 60 }} />
        <textarea className="resize:horizontal" defaultValue="horizontal only" style={{ ...frame, width: 180, height: 60 }} />
        <textarea className="resize:vertical" defaultValue="vertical only" style={{ ...frame, width: 180, height: 60 }} />
        <textarea className="resize:none" defaultValue="no handle" style={{ ...frame, width: 180, height: 60 }} />
      </div>
    </InteractivityCanvas>
  );
}

export function AppearanceDemo() {
  return (
    <InteractivityCanvas title="appearance" intro="Strips a control's native chrome so it can be styled from scratch." property="appearance" label="appearance:" note="Appearance utilities choose the browser-native control style, or remove it for custom styling.">
      <div style={rulePreviewRow}>
        <select className="appearance:auto" defaultValue="native" style={{ ...frame, width: 190 }}>
          <option value="native">appearance:auto</option>
        </select>
        <select className="appearance:none" defaultValue="custom" style={{ ...frame, width: 190, borderRadius: 0, border: "2px solid #0f766e" }}>
          <option value="custom">appearance:none</option>
        </select>
        <input className="appearance:searchfield" type="search" defaultValue="searchfield" style={{ ...frame, width: 190 }} />
        <label style={{ ...frame, display: "flex", gap: 8, alignItems: "center" }}>
          <input className="appearance:checkbox" type="checkbox" defaultChecked /> checkbox
        </label>
        <label style={{ ...frame, display: "flex", gap: 8, alignItems: "center" }}>
          <input className="appearance:radio" type="radio" defaultChecked /> radio
        </label>
        <meter className="appearance:meter" min={0} max={100} value={72} style={{ ...frame, width: 190 }}>
          72%
        </meter>
        <progress className="appearance:progress-bar" max={100} value={52} style={{ ...frame, width: 190 }}>
          52%
        </progress>
      </div>
    </InteractivityCanvas>
  );
}

export function TouchActionDemo() {
  return (
    <InteractivityCanvas
      title="touch-action"
      intro="Declares which touch gestures the browser may handle on the element."
      property="touch-action"
      label="touch-action:"
      note="Touch action is a contract with the browser: keep browser gestures when the page should scroll or zoom, remove them for a custom gesture surface."
    >
      <div style={rulePreviewRow}>
        <div className="touch-action:auto" style={frame}>
          browser gestures allowed
        </div>
        <div className="touch-action:pan-x" style={frame}>
          horizontal pan surface
        </div>
        <div className="touch-action:pan-y" style={frame}>
          vertical pan surface
        </div>
        <div className="touch-action:none" style={frame}>
          custom gesture surface
        </div>
      </div>
    </InteractivityCanvas>
  );
}

export function ColorSchemeDemo() {
  return (
    <InteractivityCanvas title="color-scheme" intro="Opts a subtree into the browser's light or dark UI for native widgets." property="color-scheme" label="color-scheme:" note="Color scheme affects browser-rendered native widgets such as inputs, selects, scrollbars, and form control internals.">
      <div className={rulePreviewRowClassName}>
        <div className={`color-scheme:light ${colorSchemePanelClassName} bg-color:white text-color:zinc-900`}>
          <input className={colorSchemeInputClassName} defaultValue="light native widgets" />
        </div>
        <div className={`color-scheme:dark ${colorSchemePanelClassName} bg-color:zinc-800 text-color:zinc-50`}>
          <input className={colorSchemeInputClassName} defaultValue="dark native widgets" />
        </div>
        <div className={`color-scheme:light-dark ${colorSchemeDefaultPanelClassName}`}>
          <input className={colorSchemeInputClassName} defaultValue="light dark support" />
        </div>
      </div>
    </InteractivityCanvas>
  );
}

export function FieldSizingDemo() {
  return (
    <InteractivityCanvas title="field-sizing" intro="Lets a form control size itself to its content instead of a fixed box." property="field-sizing" label="field-sizing:" note="Fixed controls obey the declared box; content-sized controls can grow to fit their own value in supported browsers.">
      <div style={rulePreviewRow}>
        <input className="field-sizing:fixed" defaultValue="fixed width control" style={{ ...frame, width: 180 }} />
        <input className="field-sizing:content" defaultValue="content-sized control" style={frame} />
      </div>
    </InteractivityCanvas>
  );
}

export function UserDragDemo() {
  return (
    <InteractivityCanvas title="user-drag" intro="Controls whether an element can be picked up and dragged with the mouse (WebKit)." property="user-drag" label="user-drag:" note="User drag is WebKit-specific. It controls whether an element itself can become the dragged item.">
      <BrowserGatedCssNote property="user-drag" value="none" effect="a guaranteed drag-disable behavior outside WebKit-compatible implementations" />
      <div style={{ ...frame, display: "flex", gap: 8 }}>
        <span style={chip}>draggable (default)</span>
        <span className="user-drag:none" style={chip}>
          user-drag:none
        </span>
      </div>
    </InteractivityCanvas>
  );
}

export function PrintColorAdjustDemo() {
  return (
    <InteractivityCanvas
      title="print-color-adjust"
      intro="Tells the browser whether it may strip backgrounds and colors to save ink when printing."
      property="print-color-adjust"
      label="print-color-adjust:"
      note="Print color adjustment only affects printed output. Use exact when color is part of the information, not just decoration."
    >
      <div className="print-color-adjust:exact bg-color:teal-500" style={{ ...frame, color: "#fff" }}>
        prints its background exactly
      </div>
    </InteractivityCanvas>
  );
}

export function DynamicRangeLimitDemo() {
  const panels = [
    { token: "dynamic-range-limit:standard", label: "standard", caption: "Clamp highlights to reference white.", background: "#fef3c7", color: "#713f12" },
    { token: "dynamic-range-limit:constrained", label: "constrained", caption: "Keep highlights moderated in mixed media.", background: "#ccfbf1", color: "#134e4a" },
    { token: "dynamic-range-limit:no-limit", label: "no-limit", caption: "Allow the display's HDR headroom.", background: "#dbeafe", color: "#1e3a8a" },
  ] as const;

  return (
    <InteractivityCanvas
      title="dynamic-range-limit"
      intro="Controls how much HDR highlight range descendants may use."
      property="dynamic-range-limit"
      label="dynamic-range-limit:"
      note="Dynamic range limit is inherited. Use the keywords for broad SDR/HDR policy, or a bracketed dynamic-range-limit-mix() function when a gradual mix is needed."
    >
      <div style={{ ...frame, display: "grid", gap: 8, maxWidth: 620 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
          {panels.map((panel) => (
            <div key={panel.token} className={panel.token} style={{ border: "1px solid #d4d4d8", background: panel.background, color: panel.color, padding: 12 }}>
              <strong style={{ display: "block", marginBottom: 6 }}>{panel.label}</strong>
              <span style={{ fontSize: 13, lineHeight: 1.35 }}>{panel.caption}</span>
            </div>
          ))}
        </div>
        <code className="dynamic-range-limit:[dynamic-range-limit-mix(standard_40%,no-limit_60%)]" style={{ display: "block", padding: "8px 10px", background: "#f4f4f5", border: "1px solid #d4d4d8", whiteSpace: "normal" }}>
          dynamic-range-limit: dynamic-range-limit-mix(standard 40%, no-limit 60%)
        </code>
      </div>
    </InteractivityCanvas>
  );
}

export function SpatialNavigationContainDemo() {
  return (
    <InteractivityCanvas
      title="spatial-navigation-contain"
      intro="Creates a boundary for directional focus navigation."
      property="spatial-navigation-contain"
      label="spatial-navigation-contain:"
      note="Use contain when a related grid, menu, or remote-control surface should search its own focusable items before jumping to surrounding controls."
    >
      <BrowserGatedCssNote property="spatial-navigation-contain" value="contain" effect="guaranteed live directional focus containment" />
      <div style={rulePreviewRow}>
        <SpatialNavGrid className="spatial-navigation-contain:auto" label="auto" caption="Uses default container discovery." />
        <SpatialNavGrid className="spatial-navigation-contain:contain" label="contain" caption="Keeps directional focus local first." />
      </div>
    </InteractivityCanvas>
  );
}

export function SpatialNavigationActionDemo() {
  return (
    <InteractivityCanvas
      title="spatial-navigation-action"
      intro="Chooses whether directional navigation moves focus or scrolls a scroll container."
      property="spatial-navigation-action"
      label="spatial-navigation-action:"
      note="Set action on a scroll container when a direction key should consistently favor focus movement, scrolling, or the browser default."
    >
      <BrowserGatedCssNote property="spatial-navigation-action" value="focus" effect="guaranteed live keyboard directional navigation behavior" />
      <div style={rulePreviewRow}>
        <div className="spatial-navigation-action:auto" style={{ ...frame, display: "grid", gap: 8, maxHeight: 120, overflowY: "auto", minWidth: 180 }}>
          <strong>auto</strong>
          <span>browser chooses focus or scroll</span>
          <button type="button" style={chip}>
            first item
          </button>
          <button type="button" style={chip}>
            second item
          </button>
        </div>
        <div className="spatial-navigation-action:focus" style={{ ...frame, display: "grid", gap: 8, maxHeight: 120, overflowY: "auto", minWidth: 180 }}>
          <strong>focus</strong>
          <span>move to the next focus target</span>
          <button type="button" style={chip}>
            nearby item
          </button>
          <button type="button" style={chip}>
            aligned item
          </button>
        </div>
        <div className="spatial-navigation-action:scroll" style={{ ...frame, display: "grid", gap: 8, maxHeight: 120, overflowY: "auto", minWidth: 180 }}>
          <strong>scroll</strong>
          <span>scroll container first</span>
          <div style={{ height: 88, display: "grid", alignContent: "end" }}>
            <button type="button" style={chip}>
              lower item
            </button>
          </div>
        </div>
      </div>
    </InteractivityCanvas>
  );
}

export function SpatialNavigationFunctionDemo() {
  return (
    <InteractivityCanvas
      title="spatial-navigation-function"
      intro="Chooses the algorithm used to pick the next directional focus target."
      property="spatial-navigation-function"
      label="spatial-navigation-function:"
      note="Use normal for distance-based selection, or grid when aligned rows and columns should be favored by directional focus navigation."
    >
      <BrowserGatedCssNote property="spatial-navigation-function" value="grid" effect="a guaranteed live spatial-navigation algorithm change" />
      <div style={rulePreviewRow}>
        <SpatialNavGrid className="spatial-navigation-function:normal" label="normal" caption="Nearest candidate wins by distance." activeIndex={1} />
        <SpatialNavGrid className="spatial-navigation-function:grid" label="grid" caption="Grid-oriented movement favors alignment." activeIndex={3} />
      </div>
    </InteractivityCanvas>
  );
}
