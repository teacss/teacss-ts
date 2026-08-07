import type { ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoSampleGridClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";
import { ruleFrameClassName } from "../_shared/RuleTokenGallery";
import { type CoreExampleGroup, CoreExampleGroups } from "../_shared/StandardStorySections";

const resetSampleClassName = "flex-grow:1 flex-shrink:1 flex-basis:[180px] min-w:0";
const resetPreviewFrameClassName = `${ruleFrameClassName} min-h:[104px] d:grid place-items:center p:4x overflow:hidden`;
const resetListClassName = "d:grid gap:1x min-w:[180px]";
const resetControlStackClassName = "d:grid gap:[10px] w:[min(100%,320px)]";

const hostileResetCss = `
:where([data-reset-profile="heading"]) {
  font: bold 2rem serif;
}
:where([data-reset-profile="link"]) {
  color: #2563eb;
  text-decoration: underline;
}
:where([data-reset-profile="button"], [data-reset-profile="input-text"], [data-reset-profile="select"], [data-reset-profile="textarea"]) {
  appearance: auto;
  border-radius: 8px;
  background: #e5e7eb;
  font: menu;
}
:where([data-reset-profile="list"]) {
  list-style: disc outside;
}
:where([data-reset-profile="list-item"]) {
  display: list-item;
  text-align: center;
}
`;

function HeadingProfileSample() {
  return (
    <LabeledSample className={resetSampleClassName} label={<TokenLabel>reset-heading</TokenLabel>}>
      <div className={resetPreviewFrameClassName}>
        <h2 className="reset-heading" data-reset-profile="heading" role="presentation">
          Heading primitive
        </h2>
      </div>
    </LabeledSample>
  );
}

function ControlProfileSample() {
  return (
    <LabeledSample
      className={resetSampleClassName}
      label={
        <>
          <TokenLabel>reset-button</TokenLabel> · <TokenLabel>reset-input-text</TokenLabel> · <TokenLabel>reset-select</TokenLabel>
        </>
      }
    >
      <div className={resetPreviewFrameClassName} id="reset-interactive-sample">
        <div className={resetControlStackClassName}>
          <a className="text-color:inherit decoration-line:none" data-reset-profile="link" href="#reset-interactive-sample">
            Anchor primitive
          </a>
          <button className="reset-button" data-reset-profile="button" type="button">
            Button primitive
          </button>
          <input className="reset-input-text" data-reset-profile="input-text" aria-label="Text input primitive" placeholder="Text input primitive" type="text" />
          <select className="reset-select" data-reset-profile="select" aria-label="Select primitive" defaultValue="one">
            <option value="one">Select primitive</option>
            <option value="two">Second option</option>
          </select>
          <textarea className="reset-textarea" data-reset-profile="textarea" aria-label="Textarea primitive" defaultValue="Textarea primitive" />
        </div>
      </div>
    </LabeledSample>
  );
}

function ListProfileSample({ element }: { element: "ol" | "ul" | "menu" }) {
  const List = element;

  return (
    <LabeledSample
      className={resetSampleClassName}
      label={
        <>
          <TokenLabel>reset-list</TokenLabel> on {`<${element}>`}
        </>
      }
    >
      <div className={resetPreviewFrameClassName}>
        <List className={`reset-list ${resetListClassName}`} data-reset-profile="list">
          <li className="d:block text-align:unset" data-reset-profile="list-item">
            First item
          </li>
          <li className="d:block text-align:unset" data-reset-profile="list-item">
            Second item
          </li>
        </List>
      </div>
    </LabeledSample>
  );
}

const resetExampleGroups = [
  {
    title: "Text and controls",
    note: "Each profile removes selected browser defaults from the current element on top of the reset preflight. reset-input-text is only for text-like inputs; button-like input types use reset-button. A link needs no profile — text-color:inherit decoration-line:none says it directly.",
    samples: [<HeadingProfileSample key="reset-heading" />, <ControlProfileSample key="reset-controls" />],
  },
  {
    title: "List elements",
    note: "reset-list removes markers from any list container. List items need no profile: d:block text-align:unset states the two declarations directly.",
    samples: [<ListProfileSample key="reset-list-ul" element="ul" />, <ListProfileSample key="reset-list-ol" element="ol" />, <ListProfileSample key="reset-list-menu" element="menu" />],
  },
] as const satisfies readonly CoreExampleGroup<ReactNode>[];

function ResetExamplesSection() {
  return (
    <>
      <CoreExampleGroups groups={resetExampleGroups} listAttribute="data-reset-example-list" renderSamples={(group) => <div className={demoSampleGridClassName}>{group.samples}</div>} rowAttribute="data-reset-example-row" />
      <style>{hostileResetCss}</style>
    </>
  );
}

export function ResetDemo(): ReactNode {
  return (
    <DemoCanvas
      title="reset"
      intro={
        <>
          The standard preset's reset preflight automatically establishes shared box sizing, zero margin, zero padding, a zero-width solid border, and the document-root and shadow-host baseline. The six reset profiles layer on top of it as element-specific deltas. They are bare class names, not property:value
          utilities: reset is not a CSS property, and each profile is an opaque bundle whose output cannot be inferred from its name. A profile exists only where ordinary utilities cannot express the delta — reset-heading needs the font shorthand, reset-list the list-style shorthand, and the control profiles
          -webkit-appearance and font: inherit. Native control appearance follows{" "}
          <a href="https://www.w3.org/TR/css-ui-4/#appearance-switching" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Basic User Interface
          </a>
          .
        </>
      }
      examplesNote="These profiles use explicit TeaCSS declarations and do not reset outlines or add focus selectors. With preflights disabled, only the element-specific declarations are emitted, so provide an equivalent baseline when a complete reset is required."
    >
      <ResetExamplesSection />
    </DemoCanvas>
  );
}
