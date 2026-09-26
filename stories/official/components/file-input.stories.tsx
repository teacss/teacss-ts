import { blockActivation, specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { CloudUploadIcon } from "lucide-react";
import { useState } from "react";
import preview from "#.storybook/preview";

const BUTTON = "bg-color:$color-neutral-background@[&::file-selector-button] text-color:$color-foreground@[&::file-selector-button] border-color:$color-border@[&::file-selector-button]";

function DropzoneDemo() {
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <label className={`dropzone border-color:$color-neutral-border-strong bg-color:$color-background text-color:$color-foreground w:[24rem] max-w:100%`}>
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
      caption: "dropzone · dropzone-input · dropzone-content — visible text labels the native picker",
      node: <DropzoneDemo />,
    },
    {
      caption: "disabled nested input — unavailable dropzone state",
      node: (
        <label className={`dropzone border-color:$color-border bg-color:$color-background text-color:$color-foreground w:[24rem] max-w:100%`}>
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
      node: <input aria-label="Divider between button and field" className={`file-input ${tone.input} border-color:$color-failure@[&::file-selector-button] w:[16rem]`} type="file" />,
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
  component: VariantGrid,
  args: { rows },
});

export const FileInput = meta.story({ name: "file-input" });
