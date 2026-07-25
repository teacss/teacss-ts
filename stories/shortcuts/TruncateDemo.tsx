import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoFrameClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";

const sampleClassName = "box-sizing:border-box p-x:3x p-y:2x radius:2x bg-color:[color-mix(in_oklab,#0f766e_14%,transparent)] outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,#0f766e_42%,transparent)]";

export function TruncateDemo() {
  return (
    <DemoCanvas
      title="truncate"
      intro={
        <>
          The bare truncate shortcut provides a predictable single-line ellipsis while ordinary utilities remain available for explicit overrides. Its text-overflow behavior follows{" "}
          <a href="https://www.w3.org/TR/css-overflow-3/#text-overflow" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Overflow
          </a>
          .
        </>
      }
      examplesNote="Single-line truncation in a constrained inline space."
    >
      <LabeledSample label={<TokenLabel>truncate</TokenLabel>}>
        <div className={`${demoFrameClassName} p:3x`}>
          <p data-truncate-shortcut="truncate" className={`truncate w:full max-w:[260px] ${sampleClassName}`}>
            A long interface label stays on one line and ends with an ellipsis when the available space runs out.
          </p>
        </div>
      </LabeledSample>
    </DemoCanvas>
  );
}
