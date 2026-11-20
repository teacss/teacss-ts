import { specimenRow, tone } from "@teacss/storybooks";
import { EllipsisIcon, UserIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./list.usage.json";

const SURFACE = "border-width:1 border-color:neutral-500 rd:4x bg-color:neutral-100 text-color:neutral-950";
const MEDIA_TONE = "bg-color:neutral-150 text-color:neutral-900 border-color:neutral-500";
// A shared row divider stays straight; standalone rows keep their default radius.
const RULE = "border-t-width:1 border-color:neutral-500 rd-t:0";
const ACTION = "btn aspect-ratio:square p-x:0 border-color:transparent";

const rows = [
  specimenRow("list composition", [
    {
      captionKind: "code",
      caption: "list · list-row · list-media · list-content · list-title · list-description",
      node: (
        <ul className={`list ${SURFACE} w:[26rem] max-w:100%`}>
          <li className="list-row">
            <span className={`list-media list-media--icon ${MEDIA_TONE}`}>
              <UserIcon />
            </span>
            <div className="list-content">
              <h3 className="list-title">Ada Kim</h3>
              <p className={`list-description ${tone.muted}`}>Product designer</p>
            </div>
            <button aria-label="More actions for Ada Kim" className={ACTION} type="button">
              <EllipsisIcon aria-hidden="true" />
            </button>
          </li>
          <li className={`list-row ${RULE}`}>
            <span className={`list-media list-media--image ${MEDIA_TONE}`}>
              <img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23b4b4b4'/%3E%3C/svg%3E" />
            </span>
            <div className="list-content">
              <h3 className="list-title">Bo Nguyen</h3>
              <p className={`list-description ${tone.muted}`}>Engineering lead</p>
            </div>
            <button aria-label="More actions for Bo Nguyen" className={ACTION} type="button">
              <EllipsisIcon aria-hidden="true" />
            </button>
          </li>
        </ul>
      ),
    },
  ]),
  specimenRow("list-col-wrap", [
    {
      caption: "list-col-wrap — secondary content starts on a new row",
      node: (
        <ul className={`list ${SURFACE} w:[26rem] max-w:100%`}>
          <li className="list-row">
            <span className={`list-media list-media--icon ${MEDIA_TONE}`}>
              <UserIcon />
            </span>
            <div className="list-content">
              <h3 className="list-title">Release 4.2</h3>
            </div>
            <time className={`label-1x ${tone.muted}`} dateTime="2026-11-20T09:15Z" title="20 Nov 2026, 09:15 UTC">
              2 hours ago
            </time>
            <p className={`list-col-wrap m:0 prose-1x ${tone.muted}`}>The description starts on its own row.</p>
          </li>
        </ul>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--list", rows, ["list-list-row-list-media-list-content-list-title-list-description", "list-col-wrap"], usage, "list"),
});

export const List = meta.story({ name: "list" });
