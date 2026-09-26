import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { CircleCheckIcon, InfoIcon } from "lucide-react";
import preview from "#.storybook/preview";

const INFO = "border-color:$color-general bg-color:$color-background text-color:$color-foreground";
const SUCCESS = "border-color:$color-success bg-color:$color-background text-color:$color-foreground";
const rows = [
  specimenRow("alert", [
    {
      caption: "alert — content stays readable with or without a decorative status icon",
      node: (
        <div className="vstack gap:2 w:[26rem] max-w:100%">
          <div className={`alert ${tone.card}`}>
            <span>Nothing else to show here.</span>
          </div>
          <div className={`alert ${INFO}`}>
            <InfoIcon aria-hidden="true" focusable="false" />
            <div>
              <div className="alert-title">Plan pricing updated</div>
              <p className={`alert-description ${tone.muted}`}>The new price appears on your next invoice.</p>
            </div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("with an action", [
    {
      caption: "alert — the action stays outside the live status region; narrow layouts stack it below the message",
      node: (
        <div className={`alert ${SUCCESS} w:[30rem] max-w:100% grid-columns:1@[&:has(>svg):has(>:is(button,a))]@max-sm p:2@max-sm overflow-wrap:anywhere`}>
          <CircleCheckIcon aria-hidden="true" focusable="false" />
          <div role="status">
            <p className="alert-title">Deployment complete</p>
            <p className={`alert-description ${tone.muted}`}>All 14 checks passed for commit 0553826.</p>
          </div>
          <button className={`btn ${tone.outline} max-w:100% white-space:normal@max-sm h:auto@max-sm min-h:9@max-sm p-y:2@max-sm`} type="button">
            View deployment log
          </button>
        </div>
      ),
    },
  ]),
  specimenRow("overridden", [
    {
      caption: "alert gap:2 p:2 rd:0 — unconditional utilities beat the structural class, so the padding and radius are the consumer's whenever they want them",
      node: (
        <div className={`alert ${tone.card} gap:2 p:2 rd:0 w:[26rem] max-w:100%`}>
          <InfoIcon aria-hidden="true" focusable="false" />
          <span>Tighter, squarer, same grid.</span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  component: VariantGrid,
  args: { rows },
});

export const Alert = meta.story({ name: "alert" });
