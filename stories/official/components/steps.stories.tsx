import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-steps.json";

const UPCOMING_MARKER = "bg-color:neutral-100 text-color:neutral-900 border-color:neutral-500";
const CONNECTOR = `step-connector ${tone.line}`;

function renderStepItem({ body, current, currentLabel = "Current", index, label }: { body: string; current?: boolean; currentLabel?: string; index: number; label: string }) {
  return (
    <li aria-current={current ? "step" : undefined} className="step" key={index}>
      <div className="step-row">
        <span aria-hidden="true" className={CONNECTOR} />
        <span className={`step-marker ${current ? tone.solid : UPCOMING_MARKER}`}>{index}</span>
        <div className="step-content">
          <strong className="step-title text-color:neutral-950">
            {label} {current && <span className="text-caption font-weight:4x">({currentLabel})</span>}
          </strong>
          <p className="text-caption text-color:neutral-900">{body}</p>
        </div>
      </div>
    </li>
  );
}

const rows = [
  specimenRow("step-group", [
    {
      caption: "step-group · step · step-row · step-marker · step-connector · step-title · step-content — Focus the sequence and use arrow keys if it overflows.",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the ordered sequence can overflow at large text sizes and needs keyboard scrolling.
        <ol aria-label="Checkout steps" className="step-group look-ring@focus-visible" tabIndex={0}>
          {renderStepItem({ body: "Create your account", current: true, index: 1, label: "Register" })}
          {renderStepItem({ body: "Select a workspace tier", index: 2, label: "Choose plan" })}
          {renderStepItem({ body: "Confirm the order", index: 3, label: "Purchase" })}
        </ol>
      ),
    },
  ]),
  specimenRow("terminal connector", [
    {
      caption: "step-connector — Hidden on the first step. Focus the sequence and use arrow keys if it overflows.",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the connector example can overflow at large text sizes and needs keyboard scrolling.
        <ol aria-label="Step connector example" className="step-group look-ring@focus-visible" tabIndex={0}>
          {renderStepItem({ body: "No connector before the first step", current: true, index: 1, label: "First" })}
          {renderStepItem({ body: "Connected to the preceding step", index: 2, label: "Second" })}
        </ol>
      ),
    },
  ]),
  specimenRow("step-group--vertical", [
    {
      caption: "step-group--vertical@md — the row and connector change direction together at md",
      node: (
        <ol className="step-group step-group--vertical@md w:[20rem] max-w:100%">
          {renderStepItem({ body: "Prepare the first version", current: true, index: 1, label: "Draft" })}
          {renderStepItem({ body: "Check the responsive layout", index: 2, label: "Review" })}
        </ol>
      ),
    },
    {
      caption: "step-group--vertical — A vertical progress sequence with shrinkable content",
      node: (
        <ol className="step-group step-group--vertical w:[20rem] max-w:100%">
          {renderStepItem({ body: "Prepare the first version", current: true, index: 1, label: "Draft" })}
          {renderStepItem({ body: "OneVeryLongUnbrokenWordCanWrapWithoutWideningTheWholeStep", index: 2, label: "Review" })}
          {renderStepItem({ body: "Ready for publication", index: 3, label: "Publish" })}
        </ol>
      ),
    },
    {
      caption: "dir=rtl — Logical alignment and connectors mirror with document direction",
      node: (
        <ol className="step-group step-group--vertical" dir="rtl" lang="ar">
          {renderStepItem({ body: "مسودة", current: true, currentLabel: "الحالية", index: 1, label: "البدء" })}
          {renderStepItem({ body: "مراجعة المحتوى", index: 2, label: "المراجعة" })}
        </ol>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--steps", rows, ["step-group-step-step-row-step-marker-step-connector-step-title-step-content", "step-connector", "step-group-vertical-md", "step-group-vertical", "dir-rtl"], learningRules, "steps"),
});

export const Steps = meta.story({ name: "steps" });
