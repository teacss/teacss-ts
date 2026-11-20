import { specimenRow, tone } from "@teacss/storybooks";
import { CircleCheckIcon, InfoIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./alert.usage.json";

const INFO = "border-color:general-900 bg-color:neutral-100 text-color:neutral-950";
const SUCCESS = "border-color:success-900 bg-color:neutral-100 text-color:neutral-950";
const rows = [
  specimenRow("alert", [
    {
      caption: "alert — content stays readable with or without a decorative status icon",
      node: (
        <div className="stack-column gap:2 w:[26rem] max-w:100%">
          <div className={`alert ${tone.text}`}>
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
          <button className={`btn btn--outline max-w:100% white-space:normal@max-sm h:auto@max-sm min-h:9@max-sm p-y:2@max-sm`} type="button">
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
        <div className={`alert ${tone.text} gap:2 p:2 rd:0 w:[26rem] max-w:100%`}>
          <InfoIcon aria-hidden="true" focusable="false" />
          <span>Tighter, squarer, same grid.</span>
        </div>
      ),
    },
  ]),
  specimenRow("state alerts", [
    {
      caption: "alert--failure · alert--warning · alert--success · alert--general — a state border, title and icon color; a grouped title still takes it and the action keeps its column",
      node: (
        <div className="stack-column gap:3 w:[28rem] max-w:100%">
          <div className="alert alert--failure" role="alert">
            <div>
              <h3 className="alert-title">Couldn’t delete “Q3 budget”</h3>
              <p className="alert-description">Grace Hopper is reviewing it. You can delete it after the review closes.</p>
            </div>
            <button className="btn btn--outline" type="button">
              View review
            </button>
          </div>
          <div className="alert alert--warning">
            <h3 className="alert-title">Budget exceeds the limit</h3>
            <p className="alert-description">Submitting sends it to a second approver.</p>
          </div>
          <div className="alert alert--success">
            <h3 className="alert-title">Import finished</h3>
            <p className="alert-description">412 rows were added.</p>
          </div>
          <div className="alert alert--general">
            <h3 className="alert-title">Scheduled maintenance</h3>
            <p className="alert-description">Reports refresh after 02:00 UTC.</p>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--alert", rows, ["alert", "alert-2", "alert-gap-2-p-2-rd-0", "alert-failure-alert-warning-alert-success-alert-general"], usage, "alert"),
});

export const Alert = meta.story({ name: "alert" });
