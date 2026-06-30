import type { CSSProperties } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleGuidanceTable, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

const box: CSSProperties = {
  display: "inline-block",
  minWidth: 128,
  padding: "10px 14px",
  borderRadius: 6,
  cursor: "pointer",
  textAlign: "center",
};

const demoRow: CSSProperties = { ...rulePreviewRow, gap: 12 };

// Transition classes only show their effect during a state change. These demos
// keep background, opacity, and transform in classes so hover states are not
// masked by inline styles.

export function TransitionDemo() {
  return (
    <DemoCanvas title="transition" intro="The transition keyword animates property changes with sensible defaults. Scoped forms limit which properties animate. Hover each box.">
      <DemoSection label="transition / transition:colors" note="Use the transition class being described on the element that changes on hover.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="transition"
            rows={[
              {
                className: "transition",
                guidance: "Use for common interactive UI where color, opacity, shadow, and transform changes should animate instead of snapping.",
                css: "transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter;transition-timing-function:ease;transition-duration:150ms;",
              },
              {
                className: "transition:colors",
                guidance: "Use when only color-related properties should animate; transform or layout changes still snap.",
              },
            ]}
          />
          <div style={demoRow}>
            <div className="transition transition-duration:300 scale:110@hover text-color:white bg-color:violet-700" style={box}>
              hover scale
            </div>
            <div className="transition:colors transition-duration:300 bg-color:violet-700 bg-color:green-600@hover text-color:white" style={box}>
              hover color
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionPropertyDemo() {
  return (
    <DemoCanvas title="transition-property" intro="transition-property lists which CSS properties animate. Hover each box to compare the scoped property lists.">
      <DemoSection label="transition-property:*" note="The animated change must be one of the properties named by transition-property.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="transition-property"
            rows={[
              {
                className: "transition-property:transform",
                guidance: "Use when motion comes from transform, translate, scale, or rotate changes.",
                css: "transition-property:transform, translate, scale, rotate;",
              },
              {
                className: "transition-property:colors",
                guidance: "Use when only foreground, background, border, outline, decoration, fill, or stroke color should animate.",
                css: "transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;",
              },
            ]}
          />
          <div style={demoRow}>
            <div className="transition-property:transform transition-duration:400 rotate:12@hover text-color:white bg-color:violet-700" style={box}>
              hover rotate
            </div>
            <div className="transition-property:colors transition-duration:400 bg-color:violet-700 bg-color:pink-500@hover text-color:white" style={box}>
              hover color
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionBehaviorDemo() {
  return (
    <DemoCanvas title="transition-behavior" intro="transition-behavior:discrete lets discrete properties participate in a transition instead of flipping instantly. Hover the box.">
      <DemoSection label="transition-behavior:discrete" note="The demo toggles display on hover; allow-discrete keeps the display change tied to the transition timeline.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="transition-behavior"
            rows={[
              {
                className: "transition-behavior:normal",
                guidance: "Default behavior; discrete properties such as display switch without a transition timeline.",
                css: "transition-behavior:normal;",
              },
              {
                className: "transition-behavior:discrete",
                guidance: "Use with a transition when a discrete property such as display or overlay needs transition-aware timing.",
                css: "transition-behavior:allow-discrete;",
              },
            ]}
          />
          <div className="transition transition-duration:500 transition-behavior:discrete display:none@hover text-color:white bg-color:violet-700" style={box}>
            hover hides after timing
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionTimingFunctionDemo() {
  return (
    <DemoCanvas title="transition-timing-function" intro="The timing function sets the easing curve of a transition: the pacing between start and end. Hover each box.">
      <DemoSection label="transition-timing:*" note="Every sample moves the same distance and duration; only the easing curve changes.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="transition-timing"
            rows={[
              { className: "transition-timing:linear", guidance: "Use for constant speed with no acceleration.", css: "transition-timing-function:linear;" },
              { className: "transition-timing:ease-in-out", guidance: "Use for UI motion that starts softly, speeds up, then settles.", css: "transition-timing-function:var(--timing-ease-in-out);" },
              { className: "transition-timing:step-end", guidance: "Use when the change should jump at the end of the duration.", css: "transition-timing-function:step-end;" },
            ]}
          />
          <div style={demoRow}>
            <div className="transition transition-duration:700 transition-timing:linear translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
              linear
            </div>
            <div className="transition transition-duration:700 transition-timing:ease-in-out translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
              ease-in-out
            </div>
            <div className="transition transition-duration:700 transition-timing:step-end translate:[18px,0]@hover text-color:white bg-color:violet-700" style={box}>
              step-end
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionDurationDemo() {
  return (
    <DemoCanvas title="transition-duration" intro="transition-duration sets how long a property change takes to play out. Hover each box.">
      <DemoSection label="transition-duration:*" note="Every sample changes opacity on hover; the duration controls how quickly the fade completes.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="transition-duration"
            rows={[
              { className: "transition-duration:75", guidance: "Use for near-instant feedback where animation should barely be perceived.", css: "transition-duration:75ms;" },
              { className: "transition-duration:300", guidance: "Use for standard UI transitions that need to be noticeable but quick.", css: "transition-duration:300ms;" },
              { className: "transition-duration:700", guidance: "Use for emphasized motion where users should be able to follow the change.", css: "transition-duration:700ms;" },
            ]}
          />
          <div style={demoRow}>
            <div className="transition transition-duration:75 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
              75ms
            </div>
            <div className="transition transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
              300ms
            </div>
            <div className="transition transition-duration:700 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
              700ms
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function TransitionDelayDemo() {
  return (
    <DemoCanvas title="transition-delay" intro="transition-delay waits before the transition starts. Hover each box.">
      <DemoSection label="transition-delay:*" note="Every sample fades on hover; the delay controls how long it waits before the fade begins.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="transition-delay"
            rows={[
              { className: "transition-delay:75", guidance: "Use for a tiny stagger that still feels immediate.", css: "transition-delay:75ms;" },
              { className: "transition-delay:200", guidance: "Use when a response should feel intentionally deferred.", css: "transition-delay:200ms;" },
              { className: "transition-delay:500", guidance: "Use sparingly for staged or choreographed UI motion.", css: "transition-delay:500ms;" },
            ]}
          />
          <div style={demoRow}>
            <div className="transition transition-delay:75 transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
              delay 75
            </div>
            <div className="transition transition-delay:200 transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
              delay 200
            </div>
            <div className="transition transition-delay:500 transition-duration:300 opacity:50@hover text-color:white bg-color:violet-700" style={box}>
              delay 500
            </div>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
