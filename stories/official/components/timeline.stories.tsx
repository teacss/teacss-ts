import { specimenRow, tone } from "@teacss/storybooks";
import { CircleCheckIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-timeline.json";

const RULE = "bg-color:neutral-500";
const MUTED = "text-caption text-color:neutral-900";
const VERTICAL = "timeline timeline--vertical w:100% max-w:[24rem] container-type:inline-size";
const ITEM = "timeline-item grid-columns:[auto_minmax(0,1fr)]@container-max-[18rem] grid-rows:[auto_auto_auto]@container-max-[18rem] grid-column-start:1@container-max-[18rem]@[&>hr:first-child] grid-column-start:1@container-max-[18rem]@[&>hr:last-child]";
const START = "timeline-start max-w:100% overflow-wrap:anywhere grid-area:[1/2/2/3]@container-max-[18rem] justify-self:start@container-max-[18rem]";
const END = "timeline-end max-w:100% overflow-wrap:anywhere grid-area:[3/2/4/3]@container-max-[18rem] justify-self:start@container-max-[18rem]";
const MIDDLE = "timeline-middle grid-column-start:1@container-max-[18rem]";
const BOX = "timeline-box p-x:1@container-max-[18rem]";
const ICON = "w:5 h:5 w:[24px]@container-max-[18rem] h:[24px]@container-max-[18rem]";
const rows = [
  specimenRow("composition", [
    {
      caption: "timeline · timeline-item · timeline-start · timeline-middle · timeline-end — A horizontal ordered timeline; focus it and use the arrow keys to scroll on narrow screens",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the labelled scroll region needs keyboard access to off-screen events.
        <section aria-label="Release milestones" className="scroll-x max-w:100% p:1" tabIndex={0}>
          <ol className="timeline">
            <li className="timeline-item">
              <div className={`timeline-start ${MUTED}`}>2021</div>
              <div className={`timeline-middle ${tone.accent}`}>
                <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
              </div>
              <div className={`timeline-end timeline-box ${tone.card}`}>First commit</div>
              <hr className={RULE} role="presentation" />
            </li>
            <li className="timeline-item">
              <hr className={RULE} role="presentation" />
              <div className={`timeline-start ${MUTED}`}>2023</div>
              <div className={`timeline-middle ${tone.accent}`}>
                <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
              </div>
              <div className={`timeline-end timeline-box ${tone.card}`}>Public beta</div>
              <hr className={RULE} role="presentation" />
            </li>
            <li className="timeline-item">
              <hr className={RULE} role="presentation" />
              <div className={`timeline-start ${MUTED}`}>2025</div>
              <div className={`timeline-middle ${tone.accent}`}>
                <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
              </div>
              <div className={`timeline-end timeline-box ${tone.card}`}>1.0</div>
            </li>
          </ol>
        </section>
      ),
    },
  ]),
  specimenRow("timeline--vertical", [
    {
      caption: "timeline--vertical — Two-sided events become a single content column in narrow containers",
      node: (
        <ol className={VERTICAL}>
          <li className={ITEM}>
            <div className={`${START} ${MUTED}`}>2021</div>
            <div className={`${MIDDLE} ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className={ICON} />
            </div>
            <div className={`${END} ${BOX} ${tone.card}`}>First commit</div>
            <hr className={RULE} role="presentation" />
          </li>
          <li className={ITEM}>
            <hr className={RULE} role="presentation" />
            <div className={`${START} ${MUTED}`}>2023</div>
            <div className={`${MIDDLE} ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className={ICON} />
            </div>
            <div className={`${END} ${BOX} ${tone.card}`}>Public beta</div>
            <hr className={RULE} role="presentation" />
          </li>
          <li className={ITEM}>
            <hr className={RULE} role="presentation" />
            <div className={`${START} ${MUTED}`}>2025</div>
            <div className={`${MIDDLE} ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className={ICON} />
            </div>
            <div className={`${END} ${BOX} ${tone.card}`}>1.0</div>
          </li>
        </ol>
      ),
    },
  ]),
  specimenRow("timeline-box", [
    {
      caption: "timeline-box — Bordered events can appear on either side; narrow containers retain their reading order in one column",
      node: (
        <ol className={VERTICAL}>
          <li className={ITEM}>
            <div className={`${START} ${BOX} ${tone.card}`}>Ticket opened</div>
            <div className={`${MIDDLE} ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className={ICON} />
            </div>
            <div className={`${END} ${MUTED}`}>09:04</div>
            <hr className={RULE} role="presentation" />
          </li>
          <li className={ITEM}>
            <hr className={RULE} role="presentation" />
            <div className={`${START} ${MUTED}`}>11:20</div>
            <div className={`${MIDDLE} ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className={ICON} />
            </div>
            <div className={`${END} ${BOX} ${tone.card}`}>Assigned to on-call</div>
          </li>
        </ol>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--timeline", rows, ["timeline-timeline-item-timeline-start-timeline-middle-timeline-end", "timeline-vertical", "timeline-box"], learningRules, "timeline"),
});

export const Timeline = meta.story({ name: "timeline" });
