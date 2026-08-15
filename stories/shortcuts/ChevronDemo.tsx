import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoFrameClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";

const examplesClassName = "d:grid gap:4x";
const rowClassName = "d:flex flex-wrap:wrap gap:4x align-items:center";
const markClassName = "inline-centered w:6x h:6x rd:1x bg-color:[color-mix(in_oklab,#0f766e_10%,transparent)] text-color:[#0f766e]";
const buttonClassName = "hstack gap:2x p-x:3x p-y:2x rd:2x font-size:[12px] font-weight:7x text-color:[#0f766e] bg-color:[color-mix(in_oklab,#0f766e_10%,transparent)]";

export function ChevronDemo() {
  return (
    <DemoCanvas
      title="chevron"
      intro={
        <>
          Four fixed shortcuts draw a directional chevron on the element's <code>::after</code>: a square showing only its right and bottom borders, so the visible ink is one corner, rotated until that corner points where the name says. The corner rests pointing south-east and the individual{" "}
          <a href="https://drafts.csswg.org/css-transforms-2/#propdef-rotate" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Transforms <code>rotate</code>
          </a>{" "}
          property turns clockwise, so <code>chevron-down</code> is 45deg and each further quarter turn moves one step round. The mark takes the surrounding text color through <code>currentColor</code> and carries no spacing or opacity of its own, so ordinary utilities size and place it.
        </>
      }
      examplesNote="Each direction on its own, then the mark composed into a control."
    >
      <div className={examplesClassName}>
        <LabeledSample label={<TokenLabel>chevron-up</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            <span data-chevron-shortcut="chevron-up" className={`${markClassName} chevron-up`} />
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>chevron-down</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            <span data-chevron-shortcut="chevron-down" className={`${markClassName} chevron-down`} />
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>chevron-left</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            <span data-chevron-shortcut="chevron-left" className={`${markClassName} chevron-left`} />
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>chevron-right</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            <span data-chevron-shortcut="chevron-right" className={`${markClassName} chevron-right`} />
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>composed with a label</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            <span className={`${buttonClassName} chevron-right`}>Continue</span>
            <span className={`${buttonClassName} chevron-down`}>More</span>
          </div>
        </LabeledSample>
      </div>
    </DemoCanvas>
  );
}
