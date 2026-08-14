import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoFrameClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";

const examplesClassName = "d:grid gap:5x";
const buttonClassName =
  "appearance:none justify-self:start p-y:[10px] p-x:[14px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] text-color:inherit font-family:inherit font-size:inherit line-height:inherit cursor:pointer outline-offset:3";
const sampleFrameClassName = `${demoFrameClassName} m:0 p:3x line-height:[1.6]`;

export function ScreenReaderDemo() {
  return (
    <DemoCanvas
      title="screen-reader"
      intro={
        <>
          The bare sr-only shortcut hides content visually while assistive technology still reads it, and sr-visible returns it to the normal visual flow. The hiding stack uses the legacy{" "}
          <a href="https://www.w3.org/TR/css-masking-1/#clip-property" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C clip property
          </a>{" "}
          alongside sizing, overflow, and wrapping resets.
        </>
      }
      examplesNote="Assistive-only context with sr-only, and a focus-revealed skip link restored by sr-visible."
    >
      <div className={examplesClassName}>
        <LabeledSample label={<TokenLabel>sr-only</TokenLabel>}>
          <p className={sampleFrameClassName}>
            <span data-screen-reader-shortcut="sr-only" className="sr-only">
              Screen reader only:{" "}
            </span>
            <strong>Published</strong>
          </p>
        </LabeledSample>
        <LabeledSample label={<TokenLabel>sr-only</TokenLabel>}>
          <button type="button" className={buttonClassName}>
            <span data-screen-reader-shortcut="sr-only" className="sr-only">
              Open account settings:{" "}
            </span>
            Edit profile
          </button>
        </LabeledSample>
        <LabeledSample label={<TokenLabel>sr-only sr-visible@focus</TokenLabel>}>
          <a data-screen-reader-shortcut="sr-visible" href="#screen-reader-demo-target" className={`sr-only sr-visible@focus ${buttonClassName}`}>
            Skip to example target
          </a>
          <p id="screen-reader-demo-target" tabIndex={-1} className={sampleFrameClassName}>
            Focused skip links use sr-visible to re-enter the visual layout.
          </p>
        </LabeledSample>
      </div>
    </DemoCanvas>
  );
}
