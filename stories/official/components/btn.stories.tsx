import { blockActivation, specimenRow } from "@teacss/storybooks";
import { SettingsIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { Specimen } from "../../../packages-integrations/storybooks/src/Specimen";
import { officialStory } from "../officialLearning";
import { ButtonLoading } from "./ButtonLoading";
import loadingSource from "./ButtonLoading.tsx?raw";
import usage from "./btn.usage.json";

const variants = ["btn--primary", "btn--outline", "btn--neutral", "btn--minimal", "btn--general", "btn--success", "btn--warning", "btn--failure"];
const plain = (text: string, label: string, variant: string) =>
  [
    text,
    <div className="stack-column gap:2 ali:start">
      <p className="prose-2x m:0">{text}</p>
      <button className={`btn ${variant}`} type="button">
        {label}
      </button>
    </div>,
  ] as const;
const contexts = [
  plain("Create a workspace for your team.", "Create workspace", "btn--primary"),
  plain("Hairline surface style: an ordinary action with a neutral boundary.", "Edit profile", "btn--outline"),
  plain("Layered surface style: an ordinary action with a neutral fill.", "Edit profile", "btn--neutral"),
  plain("A low-emphasis action beside the workspace details.", "View activity", "btn--minimal"),
  [
    "btn--general — inside the general alert it acts on",
    <div className="alert alert--general w:[30rem] max-w:100%">
      <div>
        <h3 className="alert-title">New billing contact</h3>
        <p className="alert-description">Invoices from 1 Dec go to finance@example.com.</p>
      </div>
      <button className="btn btn--general" type="button">
        View details
      </button>
    </div>,
  ],
  [
    "btn--success — the one state button of an approval, beside a minimal alternative",
    <div className="surface-panel stack-column gap:3 p:4 w:[30rem] max-w:100%">
      <h3 className="heading-3x m:0">Approve “Q3 budget”?</h3>
      <p className="prose-2x m:0">Finance can spend up to USD 48,000 once you approve.</p>
      <div className="stack-wrap gap:2">
        <button className="btn btn--success" type="button">
          Approve budget
        </button>
        <button className="btn btn--minimal" type="button">
          Request changes
        </button>
      </div>
    </div>,
  ],
  [
    "btn--warning — inside the warning alert that states what proceeding ships",
    <div className="alert alert--warning w:[30rem] max-w:100%">
      <div>
        <h3 className="alert-title">3 checks failed on build 412</h3>
        <p className="alert-description">Deploying now ships the failing build to production.</p>
      </div>
      <button className="btn btn--warning" type="button">
        Deploy anyway
      </button>
    </div>,
  ],
  [
    "btn--failure — inside a confirmation dialog, with a minimal Cancel",
    <div aria-describedby="btn-delete-body" aria-labelledby="btn-delete-title" className="surface-dialog stack-column gap:3 p:4 w:[30rem] max-w:100%" role="alertdialog">
      <h3 className="heading-3x m:0" id="btn-delete-title">
        Delete workspace “Acme”?
      </h3>
      <p className="prose-2x m:0" id="btn-delete-body">
        This deletes 4 projects and 312 files. You can’t undo this.
      </p>
      <div className="stack-wrap gap:2 juc:end">
        <button className="btn btn--minimal" type="button">
          Cancel
        </button>
        <button className="btn btn--failure" type="button">
          Delete workspace
        </button>
      </div>
    </div>,
  ],
] as const;
const rows = [
  ...variants.map((variant, index) =>
    specimenRow(variant, [
      {
        caption: contexts[index][0],
        node: contexts[index][1],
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
          <button className="btn btn--outline" type="button">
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
  ...officialStory("official-components--btn", rows, [...variants, "large", "loading", "solid-button", "outline-button", "anchor", "labelled-icon", "icon-only", "pressed", "disabled", "aria-disabled", "press-color", "compact", "btn-spinner-inline"], usage, "btn", {
    loading: {
      code: () => loadingSource,
      tokens: () => ["btn", "btn--primary", "btn-spinner", "loading", "select", "stack-column", "gap:2", "ali:start", "prose-2x", "m:0"],
    },
  }),
});

export const Btn = meta.story({ name: "btn" });
