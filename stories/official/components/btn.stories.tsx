import { blockActivation, specimenRow } from "@teacss/storybooks";
import { SettingsIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { Specimen } from "../../../packages-integrations/storybooks/src/Specimen";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-btn.json";
import { ButtonLoading } from "./ButtonLoading";
import loadingSource from "./ButtonLoading.tsx?raw";

const variants = ["btn--primary", "btn--outline", "btn--neutral", "btn--minimal", "btn--general", "btn--success", "btn--warning", "btn--failure"];
const contexts = [
  ["Create a workspace for your team.", "Create workspace"],
  ["Hairline surface style: an ordinary action with a neutral boundary.", "Edit profile"],
  ["Layered surface style: an ordinary action with a neutral fill.", "Edit profile"],
  ["A low-emphasis action beside the workspace details.", "View activity"],
  ["Information: the scheduled maintenance window has changed.", "View details"],
  ["Ready for approval: all required checks passed.", "Approve request"],
  ["Warning: two services are still using the previous release.", "Deploy anyway"],
  ["Danger zone: deleting this workspace permanently removes its data.", "Delete workspace"],
];
const rows = [
  ...variants.map((variant, index) =>
    specimenRow(variant, [
      {
        caption: contexts[index][0],
        node: (
          <div className="stack-column gap:2 ali:start">
            <p className="prose-2x m:0">{contexts[index][0]}</p>
            <button className={`btn ${variant}`} type="button">
              {contexts[index][1]}
            </button>
          </div>
        ),
      },
    ]),
  ),
  specimenRow("btn--large", [
    {
      captionKind: "text",
      caption: "Marketing call to action — 48px minimum height, 18px label and 24px inline padding. Keep application labels at 1x–3x.",
      node: (
        <button className="btn btn--primary btn--large" type="button">
          Create workspace
        </button>
      ),
    },
  ]),
  {
    label: "btn-spinner",
    specimens: [
      <Specimen key="loading" captionKind="text" caption="Loading — busy immediately; keep the label visible for 500ms before mounting the spinner. Try fast, slow and failed requests." code={loadingSource}>
        <ButtonLoading />
      </Specimen>,
    ],
  },
  specimenRow("btn", [
    {
      caption: "btn — the whole geometry at the default size",
      node: (
        <button className={`btn btn--primary`} type="button">
          Save changes
        </button>
      ),
    },
    {
      caption: "btn--outline — a visible neutral control boundary",
      node: (
        <button className={`btn btn--outline`} type="button">
          Edit profile
        </button>
      ),
    },
    {
      caption: "btn on an anchor — the structural class removes the user-agent underline",
      node: (
        <a className={`btn btn--outline`} href="#btn-account">
          Account
        </a>
      ),
    },
  ]),
  specimenRow("icon", [
    {
      caption: "control-icon \u2014 sizes every svg inside and takes it out of the hit test",
      node: (
        <button className={`btn btn--outline`} type="button">
          <SettingsIcon />
          Open settings
        </button>
      ),
    },
    {
      caption: "Icon-only buttons compose their square geometry directly",
      node: (
        <button aria-label="Open settings" className={`btn aspect-ratio:square p-x:0 btn--outline`} type="button">
          <SettingsIcon />
        </button>
      ),
    },
  ]),
  specimenRow("state", [
    {
      caption: "aria-pressed — native toggle state without a presentation modifier",
      node: (
        <button aria-pressed="true" className={`btn btn--primary`} type="button">
          Pin workspace
        </button>
      ),
    },
    {
      caption: "disabled — uploading is impossible until a file is selected.",
      node: (
        <div className="stack-column gap:2 ali:start">
          <p className="prose-2x m:0" id="upload-file-reason">
            Select a file before uploading.
          </p>
          <button aria-describedby="upload-file-reason" className="btn btn--primary" disabled type="button">
            Upload file
          </button>
        </div>
      ),
    },
    {
      caption: "aria-disabled — retain focus while event blocking prevents pointer and keyboard activation; show the reason.",
      node: (
        <div className="stack-column gap:2 ali:start">
          <p className="prose-2x m:0" id="publish-access-reason">
            Ask a workspace owner for publishing access.
          </p>
          <button aria-describedby="publish-access-reason" aria-disabled="true" className="btn btn--primary" onClick={blockActivation} type="button">
            Publish page
          </button>
        </div>
      ),
    },
    {
      caption: "Press changes the color immediately without resizing the button",
      node: (
        <button className={`btn btn--primary`} type="button">
          Save draft
        </button>
      ),
    },
  ]),
  specimenRow("compact", [
    {
      caption: "compact — 24px controls with 14/20 text at every width; set it on a toolbar or table and every control inside follows",
      node: (
        <span className="compact d:inline-flex gap:2 ali:center">
          <button className={`btn btn--primary`} type="button">
            Apply filters
          </button>
          <button className="btn btn--outline@surface-hairline btn--neutral@surface-layered" type="button">
            Edit selection
          </button>
        </span>
      ),
    },
  ]),
  specimenRow("busy with its label", [
    {
      caption: "btn-spinner--inline — shown already busy: the label stays and the mounted spinner sits beside it; it appears 500ms after aria-busy turns on",
      node: (
        <button aria-busy="true" aria-disabled="true" className="btn btn--primary" type="button">
          <span>Submit for review</span>
          <svg aria-hidden="true" className="loading btn-spinner btn-spinner--inline" viewBox="0 0 16 16">
            <path d="M8 1a7 7 0 0 1 7 7" fill="none" stroke="currentColor" />
          </svg>
        </button>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--btn", rows, [...variants, "large", "loading", "solid-button", "outline-button", "anchor", "labelled-icon", "icon-only", "pressed", "disabled", "aria-disabled", "press-color", "compact", "btn-spinner-inline"], learningRules, "btn", {
    loading: {
      code: () => loadingSource,
      tokens: () => ["btn", "btn--primary", "btn-spinner", "loading", "select", "stack-column", "gap:2", "ali:start", "prose-2x", "m:0"],
    },
  }),
});

export const Btn = meta.story({ name: "btn" });
