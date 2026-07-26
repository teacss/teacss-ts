import { DemoCanvas } from "../_shared/DemoCanvas";
import { demoFrameClassName, LabeledSample, TokenLabel } from "../_shared/DemoPrimitives";

const loadingCardClassName = `${demoFrameClassName} box-sizing:border-box w:full max-w:[560px] d:grid gap:4x`;

export function SkeletonDemo() {
  return (
    <DemoCanvas
      title="skeleton"
      intro={
        <>
          The bare skeleton shortcut turns ordinary placeholder markup into a non-interactive animated loading surface while keeping empty, inline, and nested-content shapes predictable. Its motion follows{" "}
          <a href="https://www.w3.org/TR/css-animations-1/" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Animations
          </a>
          .
        </>
      }
      examplesNote="Finished loading-state composition using the shortcut on empty, inline, and descendant-bearing elements."
    >
      <LabeledSample label={<TokenLabel>skeleton</TokenLabel>}>
        <div role="status" aria-busy="true" aria-label="Loading Northstar team summary" data-skeleton-example="" className={loadingCardClassName}>
          <div aria-hidden="true" className="d:grid gap:4x">
            <div className="hstack gap:3x min-w:0">
              <div data-skeleton-children="" data-skeleton-animation="" className="skeleton w:[48px] h:[48px] radius:full flex-shrink:0 d:grid place-items:center">
                <span>Northstar team</span>
              </div>
              <div className="vstack gap:2x flex:1 min-w:0">
                <span data-skeleton-empty="" className="skeleton w:[42%]" />
                <span data-skeleton-empty="" className="skeleton w:[72%]" />
              </div>
            </div>

            <p className="m:0 font-size:[13px] line-height:[1.6] text-color:[color-mix(in_oklab,currentColor_58%,transparent)]">
              Preparing{" "}
              <span data-inline-skeleton="" className="skeleton">
                recent activity
              </span>{" "}
              for your workspace.
            </p>
          </div>
        </div>
      </LabeledSample>
    </DemoCanvas>
  );
}
