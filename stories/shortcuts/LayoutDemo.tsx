import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoFrameClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";

const examplesClassName = "d:grid gap:4x";
const itemClassName = "box-sizing:border-box p-x:3x p-y:2x rd:2x bg-color:[color-mix(in_oklab,#0f766e_14%,transparent)] outline-style:solid outline-width:1 outline-color:[color-mix(in_oklab,#0f766e_42%,transparent)] font-size:[12px] font-weight:7x";

export function LayoutDemo() {
  return (
    <DemoCanvas
      title="layout"
      intro={
        <>
          Official shortcuts use bare class names without a colon. These four fixed shortcuts cover common flexbox arrangements while ordinary utilities remain available for spacing, sizing, and overrides. Their alignment model follows{" "}
          <a href="https://www.w3.org/TR/css-flexbox-1/" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Flexible Box Layout
          </a>
          .
        </>
      }
      examplesNote="Four finished samples showing the default layout shortcut arrangements."
    >
      <div className={examplesClassName}>
        <LabeledSample label={<TokenLabel>hstack</TokenLabel>}>
          <div data-layout-shortcut="hstack" className={`${demoFrameClassName} hstack gap:2x`}>
            <span className={itemClassName}>One</span>
            <span className={itemClassName}>Two</span>
            <span className={itemClassName}>Three</span>
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>vstack</TokenLabel>}>
          <div data-layout-shortcut="vstack" className={`${demoFrameClassName} vstack gap:2x`}>
            <span className={itemClassName}>One</span>
            <span className={itemClassName}>Two</span>
            <span className={itemClassName}>Three</span>
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>centered</TokenLabel>}>
          <div data-layout-shortcut="centered" className={`${demoFrameClassName} centered min-block-size:[120px]`}>
            <span className={itemClassName}>Centered</span>
          </div>
        </LabeledSample>

        <LabeledSample label={<TokenLabel>inline-centered</TokenLabel>}>
          <div className={demoFrameClassName}>
            Before{" "}
            <span data-layout-shortcut="inline-centered" className={`${itemClassName} inline-centered min-block-size:[44px]`}>
              Inline centered
            </span>{" "}
            after
          </div>
        </LabeledSample>
      </div>
    </DemoCanvas>
  );
}
