import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoFrameClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";

const examplesClassName = "d:grid gap:4x";
const rowClassName = "d:flex flex-wrap:wrap gap:4x align-items:center";
const markClassName = "inline-centered w:6x h:6x rd:1x bg-color:[color-mix(in_oklab,#0f766e_10%,transparent)] text-color:[#0f766e]";
const buttonClassName = "hstack gap:2x p-x:3x p-y:2x rd:2x font-size:[12px] font-weight:7x text-color:[#0f766e] bg-color:[color-mix(in_oklab,#0f766e_10%,transparent)]";

const chevrons = ["chevron-up", "chevron-down", "chevron-left", "chevron-right"] as const;
const triangles = ["triangle-up", "triangle-down", "triangle-left", "triangle-right"] as const;

export function ArrowDemo() {
  return (
    <DemoCanvas
      title="arrow"
      intro={
        <>
          Eight fixed shortcuts draw a directional mark on the element's <code>::after</code>. A chevron is a square showing only its right and bottom borders, so the visible ink is one corner, rotated until that corner points where the name says — the corner rests pointing south-east and the individual{" "}
          <a href="https://drafts.csswg.org/css-transforms-2/#propdef-rotate" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Transforms <code>rotate</code>
          </a>{" "}
          property turns clockwise, so <code>chevron-down</code> is 45deg. A triangle is the same box filled and clipped to three corners, so <code>w</code> and <code>h</code> still mean its size. Both take the surrounding text color and carry no spacing or opacity of their own, so ordinary utilities size and place
          them.
        </>
      }
      examplesNote="Four stroked chevrons, four solid triangles, then the marks composed into controls."
    >
      <div className={examplesClassName}>
        <LabeledSample label={<TokenLabel>chevron-up chevron-down chevron-left chevron-right</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            {chevrons.map((name) => (
              <span key={name} data-arrow-shortcut={name} className={`${markClassName} ${name}`} />
            ))}
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>triangle-up triangle-down triangle-left triangle-right</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            {triangles.map((name) => (
              <span key={name} data-arrow-shortcut={name} className={`${markClassName} ${name}`} />
            ))}
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>composed with a label</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            <span className={`${buttonClassName} chevron-right`}>Continue</span>
            <span className={`${buttonClassName} triangle-down`}>More</span>
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>the mark is on ::after, so utilities aimed at it carry @::after</TokenLabel>}>
          <div className={`${demoFrameClassName} ${rowClassName}`}>
            <span className={`${markClassName} triangle-right w:4@::after h:4@::after`} />
            <span className={`${markClassName} chevron-down opacity:50@::after`} />
            <span className={`${markClassName} triangle-up text-color:[#b91c1c]`} />
          </div>
        </LabeledSample>
      </div>
    </DemoCanvas>
  );
}
