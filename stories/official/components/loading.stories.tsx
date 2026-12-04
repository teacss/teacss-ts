import { specimenRow, tone } from "@teacss/storybooks";
import { LoaderCircleIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./loading.usage.json";

const rows = [
  specimenRow("loading", [
    {
      caption: "loading-shell · loading — status semantics stay outside the rotating glyph, with visible words beside it",
      node: (
        <span className="loading-shell" role="status">
          <LoaderCircleIcon aria-hidden="true" className={`loading ${tone.accent}`} />
          <span className="label-2x">Loading the report</span>
        </span>
      ),
    },
    {
      captionKind: "text",
      caption: "muted tone — appearance remains consumer-owned",
      node: (
        <span className="loading-shell" role="status">
          <span aria-hidden="true" className={`loading ${tone.muted}`}>
            <LoaderCircleIcon className="d:block w:100% h:100%" />
          </span>
          <span className="label-2x text-color:neutral-900">Loading comments</span>
        </span>
      ),
    },
  ]),
  specimenRow("in a control", [
    {
      caption: "btn · loading — aria-busy keeps the label, width and focus; btn-spinner sits beside it",
      node: (
        <button aria-busy="true" aria-disabled="true" className="btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm btn--outline" type="button">
          <span>Save changes</span>
          <svg aria-hidden="true" className="loading btn-spinner" viewBox="0 0 16 16">
            <path d="M8 1a7 7 0 0 1 7 7" fill="none" stroke="currentColor" />
          </svg>
        </button>
      ),
    },
    {
      caption: "inline loading aligns with surrounding text",
      node: (
        <p className="prose-2x m:0 text-color:neutral-950">
          Building the index{" "}
          <span aria-hidden="true" className={`loading ${tone.accent}`}>
            <LoaderCircleIcon className="d:block w:100% h:100%" />
          </span>{" "}
          please wait.
        </p>
      ),
    },
  ]),
  specimenRow("overridden", [
    {
      caption: "loading w:12 — consumer-owned size override",
      node: (
        <span className="loading-shell" role="status">
          <span aria-hidden="true" className={`loading ${tone.accent} w:12`}>
            <LoaderCircleIcon className="d:block w:100% h:100%" />
          </span>
          <span className="label-2x">Loading the dashboard</span>
        </span>
      ),
    },
  ]),
  specimenRow("delayed", [
    {
      caption: "loading--delayed — appears 500ms after it is inserted, so a quick response shows no spinner",
      node: (
        <span className="stack-row-inline gap:2 label-2x text-color:neutral-950">
          <span aria-hidden="true" className="loading loading--delayed">
            <LoaderCircleIcon className="d:block w:100% h:100%" />
          </span>
          Checking the balance
        </span>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--loading", rows, ["loading-shell-loading", "muted-tone", "btn-loading", "inline-loading-aligns-with-surrounding-text", "loading-w-12", "loading-delayed"], usage, "loading"),
});

export const Loading = meta.story({ name: "loading" });
