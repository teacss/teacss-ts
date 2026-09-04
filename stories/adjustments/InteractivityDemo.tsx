import { DemoCanvasWithReference, DemoSection } from "@teacss/storybooks/standard/DemoCanvas";
import { demoFrameClassName } from "@teacss/storybooks/standard/DemoPrimitives";
import { cascadeGuidance, type GeneratedVocabTable } from "@teacss/storybooks/standard/generatedGuidance";
import { rulePreviewRowClassName } from "@teacss/storybooks/standard/RuleTokenGallery";
import { StandardGeneratedTokenReference, standardGeneratedRows } from "@teacss/storybooks/standard/StandardGeneratedSections";
import { type CoreExampleGroup, CoreExampleGroups } from "@teacss/storybooks/standard/StandardStorySections";
import { BrowserGatedCssNote } from "@teacss/storybooks/standard/SupportNotes";
import { Children, Fragment, isValidElement, type ReactNode } from "react";
import adjustmentsGeneratedTable from "../_vocab/tables.generated/adjustments.json";

const accentComparisonClassName = "d:grid gap:2x";
const accentGroupClassName = `${demoFrameClassName} d:flex flex-wrap:wrap gap:[10px_16px] align-items:center min-w:0 m:0 border-width:0`;
const accentLegendClassName = "p:0 m-b:1x font-family:mono font-size:[12.5px] font-weight:7x text-color:$teacss-accent";
const accentControlClassName = "d:inline-flex gap:[6px] align-items:center min-w:0";
const adjustmentExampleSamplesClassName = "d:grid gap:3x min-w:0 min-w:0@>*";
const caretColorInputClassName = `${demoFrameClassName} box-sizing:border-box w:[240px] max-w:100%`;
const colorSchemePanelClassName = "box-sizing:border-box outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,currentColor_13%,transparent)] p:3x";
const colorSchemeDefaultPanelClassName = `${colorSchemePanelClassName} bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]`;
const colorSchemeInputClassName = "box-sizing:border-box w:[180px] max-w:100%";
export const adjustmentsTable = adjustmentsGeneratedTable as GeneratedVocabTable;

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
  ["checkbox", "Ask the control to render like a checkbox."],
  ["radio", "Ask the control to render like a radio button."],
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
  if (value.startsWith("[")) return `Uses an explicit CSS color for ${property}.`;
  if (value.startsWith("$")) {
    const [name, fallback] = value.slice(1).split("|", 2);
    return fallback ? `Reads ${property} from --${name}, falling back to ${fallback}.` : `Reads ${property} from the --${name} CSS variable.`;
  }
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
  if (property === "caret-color") {
    if (value === "[black_white]") return "Uses the current CSS UI 4 two-color form: a black block caret with white text where the caret overlaps the next character.";
    return paletteColorGuidance(property, value);
  }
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

  if (property === "caret-shape") {
    if (value === "auto") return "Let the browser choose the insertion caret shape.";
    if (value === "bar") return "Render the caret as the usual vertical bar.";
    if (value === "block") return "Render the caret as a block over the next character.";
    if (value === "underscore") return "Render the caret as an underscore below the text.";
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
          <input aria-label="Teal accent range" className="accent-color:teal-500" type="range" defaultValue={60} />
        </fieldset>
        <fieldset className={accentGroupClassName} data-accent-group="pink-500">
          <legend className={accentLegendClassName}>accent-color:pink-500</legend>
          <label className={accentControlClassName}>
            <input className="accent-color:pink-500" type="checkbox" defaultChecked /> checkbox
          </label>
          <label className={accentControlClassName}>
            <input className="accent-color:pink-500" type="radio" defaultChecked /> radio
          </label>
          <input aria-label="Pink accent range" className="accent-color:pink-500" type="range" defaultValue={40} />
        </fieldset>
      </div>
    </InteractivityCanvas>
  );
}

export function CaretColorDemo() {
  return (
    <InteractivityCanvas
      title="caret-color"
      intro="Colors the text-insertion caret and, in the current CSS UI 4 draft, can also color text overlapped by a block caret."
      property="caret-color"
      label="caret-color:"
      note="Use one color for ordinary carets. The bracketed two-color form applies the second color to text under a block caret in supporting browsers."
    >
      <div className={rulePreviewRowClassName}>
        <input aria-label="Pink insertion caret" className={`caret-color:pink-500 ${caretColorInputClassName}`} defaultValue="focus to see the pink caret" />
        <input aria-label="Block caret with explicit overlap color" className={`caret-shape:block caret-color:[black_white] ${caretColorInputClassName}`} defaultValue="focus and move the block caret" />
      </div>
      <BrowserGatedCssNote property="caret-color" value="black white" effect="the two-color block-caret overlap treatment" />
    </InteractivityCanvas>
  );
}

export function ColorSchemeDemo() {
  return (
    <InteractivityCanvas title="color-scheme" intro="Opts a subtree into the browser's light or dark UI for native widgets." property="color-scheme" label="color-scheme:" note="Color scheme affects browser-rendered native widgets such as inputs, selects, scrollbars, and form control internals.">
      <div className={rulePreviewRowClassName}>
        <div className={`color-scheme:light ${colorSchemePanelClassName} bg-color:white text-color:gray-950`}>
          <input aria-label="Light color-scheme field" className={colorSchemeInputClassName} defaultValue="light native widgets" />
        </div>
        <div className={`color-scheme:dark ${colorSchemePanelClassName} bg-color:gray-850 text-color:white`}>
          <input aria-label="Dark color-scheme field" className={colorSchemeInputClassName} defaultValue="dark native widgets" />
        </div>
        <div className={`color-scheme:light-dark ${colorSchemeDefaultPanelClassName}`}>
          <input aria-label="Light and dark color-scheme field" className={colorSchemeInputClassName} defaultValue="light dark support" />
        </div>
      </div>
    </InteractivityCanvas>
  );
}
