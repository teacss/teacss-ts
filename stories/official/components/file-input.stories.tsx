import { blockActivation, specimenRow, tone } from "@teacss/storybooks";
import { CloudUploadIcon } from "lucide-react";
import { useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-file-input.json";

const BUTTON = "bg-color:neutral-150@[&::file-selector-button] text-color:neutral-950@[&::file-selector-button] border-color:neutral-500@[&::file-selector-button]";

function DropzoneDemo() {
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <label className={`dropzone border-style:solid@data-dragover border-color:neutral-900 bg-color:neutral-100 text-color:neutral-950 w:[24rem] max-w:100%`}>
      <input className="dropzone-input" onChange={(event) => setFileName(event.currentTarget.files?.[0]?.name ?? null)} type="file" />
      <span className="dropzone-content">
        <CloudUploadIcon aria-hidden="true" className="w:6 h:6" />
        Drop a file here or choose one
        <span aria-hidden="true" className={`dropzone-selection ${tone.muted}`} dir="auto">
          {fileName ?? "No file selected"}
        </span>
      </span>
    </label>
  );
}

const rows = [
  specimenRow("file-input", [
    {
      caption: "file-input — labelled native picker with an accepted file contract",
      node: (
        <div className="field w:[22rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="file-avatar">
            Avatar
          </label>
          <input accept="image/png,image/jpeg" aria-describedby="file-avatar-hint" className={`file-input ${tone.input} ${BUTTON}`} id="file-avatar" type="file" />
          <p className={`field-hint ${tone.muted}`} id="file-avatar-hint">
            PNG or JPEG. Validate file size in your upload handler.
          </p>
        </div>
      ),
    },
  ]),
  specimenRow("dropzone", [
    {
      caption: "dropzone · dropzone-input · dropzone-content — visible text labels the native picker; border-style:solid@data-dragover marks a drag in progress",
      node: <DropzoneDemo />,
    },
    {
      captionKind: "text",
      caption: "disabled nested input — unavailable dropzone state",
      node: (
        <label className={`dropzone border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950 w:[24rem] max-w:100%`}>
          <input className="dropzone-input" disabled type="file" />
          <span className="dropzone-content">Uploads unavailable</span>
        </label>
      ),
    },
  ]),
  specimenRow("::file-selector-button", [
    {
      caption: "painted and unpainted native selector buttons",
      node: (
        <>
          <input aria-label="Painted selector button" className={`file-input ${tone.input} ${BUTTON} w:[16rem]`} type="file" />
          <input aria-label="Unpainted selector button" className={`file-input ${tone.input} w:[16rem]`} type="file" />
        </>
      ),
    },
    {
      caption: "consumer-provided selector divider colour",
      node: <input aria-label="Divider between button and field" className={`file-input ${tone.input} border-color:failure-900@[&::file-selector-button] w:[16rem]`} type="file" />,
    },
  ]),
  specimenRow("direction", [
    {
      caption: 'dir="rtl" — m-e:3 and border-e-width:1 are logical, so the button and its divider move to the right together',
      node: (
        <div dir="rtl" className="w:[16rem]">
          <input aria-label="Right to left file input" className={`file-input ${tone.input} ${BUTTON}`} type="file" />
        </div>
      ),
    },
  ]),
  specimenRow("state", [
    {
      caption: "disabled · aria-disabled — both dim the whole shell; the ARIA example stays focusable while blockActivation prevents the file picker",
      node: (
        <>
          <input aria-label="Disabled file input" className={`file-input ${tone.input} ${BUTTON} w:[16rem]`} disabled type="file" />
          <input aria-disabled="true" aria-label="Aria-disabled file input" className={`file-input ${tone.input} ${BUTTON} w:[16rem]`} onClick={blockActivation} type="file" />
        </>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--file-input", rows, ["file-input", null, "disabled-nested-input", "painted-and-unpainted-native-selector-buttons", "consumer-provided-selector-divider-colour", "dir-rtl", "disabled-aria-disabled"], learningRules, "file-input"),
});

export const FileInput = meta.story({ name: "file-input" });
